# 07 — Dados e efeitos financeiros

## Estado e autoridade

Documento técnico complementar à arquitetura 04. Consolida modelo de domínio, modelo relacional, efeitos de conta e read models. As regras financeiras de produto em 02 prevalecem. Estado: baseline técnico da V1 consolidado para orientar a Fase 7 e a implementação posterior. A utilização de `account_effects` com FKs tipadas está aprovada. Este documento fecha as regras de modelação e integridade, mas não é um schema executável, não substitui testes DDL em MySQL 8.4 e não autoriza migrations ou implementação.

## Modelo de domínio e dados — baseline técnico V1

Esta secção traduz as regras aprovadas em conceitos de domínio e relações persistentes. É o baseline lógico para a implementação posterior, não uma autorização para criar migrations ou código antes da Fase 7. Os nomes abaixo são nomes conceptuais; os nomes físicos de tabelas, colunas, chaves e enums seguem as convenções do Starter Kit sem enfraquecer as invariantes definidas.

### Princípios de modelação

1. **Separar compromisso, liquidação e efeito financeiro.** Uma operação/obrigação descreve o que deve ser pago ou recebido; cada liquidação regista o valor, a conta e a data efetiva; os efeitos nas contas são derivados e ligados à liquidação que os originou.
2. **Não guardar saldos como fonte de verdade.** Saldo de conta, saldo em aberto, dívida/disponível do cartão, saldo credor, totais de fatura e projeção da Rota são calculados a partir dos registos de origem. Materializações são read models reconstruíveis.
3. **Preservar factos efetivos.** Alterar ou remover um compromisso não apaga pagamentos/recebimentos reais nem os respetivos efeitos nas contas. Corrigir uma liquidação incorreta significa alterar/remover o próprio registo de liquidação; uma devolução real é um novo acontecimento. Para pagamentos de fatura, a interface usa uma única ação de correção, mas o domínio distingue correção de registo sem saída efetiva e reversão de dinheiro que efetivamente voltou.
4. **Distinguir operações com semânticas diferentes.** Pagamento de despesa, recebimento de receita, transferência, pagamento de fatura, estorno comercial, correção de compra e antecipação de prestações não são variantes intercambiáveis de um movimento genérico.
5. **Isolar por utilizador.** Todas as entidades financeiras pertencem ao utilizador ou a um agregado inequivocamente pertencente a esse utilizador. Toda a leitura, escrita e relação entre IDs é autorizada no backend.
6. **Usar montantes finais em DECIMAL(19,2)** e Brick Math para aritmética decimal. Não usar floats/doubles; datas civis e timestamps seguem a política de timezone já aprovada.

### Núcleos do domínio

#### Utilizador e preferências

- **User:** identidade e propriedade dos dados.
- **UserPreferences:** moeda global, timezone IANA, aparência, visibilidade global dos valores e modo inicial de Transações. Preferências pertencem ao utilizador; não são propriedades de contas financeiras.
- Nome de apresentação e e-mail de acesso pertencem ao perfil do utilizador, respeitando a confirmação do novo e-mail. A unicidade global de endereços é assegurada pelo registo de endereços reivindicados; o endereço principal e um endereço pendente são distinguidos por tipo. Os desafios de alteração guardam apenas o hash do token, validade e estado de consumo/cancelamento. O endereço pendente é libertado quando o pedido expira ou é cancelado, preservando-se o histórico do desafio. A confirmação converte a reserva pendente em principal e atualiza `users.email` e `email_verified_at` atomicamente.

Não criar um perfil financeiro paralelo nem armazenar preferências globais em cada conta.

#### Contas, categorias e operações comuns

- **Account:** conta BANK, CASH ou WALLET, com nome/descrição, preferência `show_on_dashboard` (boolean, predefinição `true`) e ciclo de vida ativa/arquivada/encerrada. `show_on_dashboard` controla apenas a apresentação da conta na Principal; não altera a inclusão no saldo consolidado, a Rota Financeira, o saldo calculado nem a disponibilidade da conta para operações. Contas arquivadas não são apresentadas na Principal, independentemente desta preferência. O saldo é derivado dos efeitos financeiros realizados associados à conta. O saldo inicial, quando informado na criação, é um `AccountOpeningBalance` separado, nunca uma coluna de saldo. Cartões de crédito não são contas elegíveis para o saldo consolidado.
- **Category:** categoria de DESPESA ou RECEITA, com nome, chave de ícone (`icon_key`), natureza FIXA/VARIÁVEL e estado ativo/arquivado. Não existe hierarquia, categoria-pai ou subcategoria; cada categoria é independente.
- **FinancialOperation:** compromisso/operação de despesa ou receita, com valor total, data prevista/vencimento, categoria obrigatória compatível, descrição opcional e estado operacional derivado do saldo em aberto e das datas. Não representa por si só uma saída/entrada efetiva na conta.
- **Settlement:** registo individual de pagamento ou recebimento associado a exatamente uma obrigação: uma `FinancialOperation` comum ou uma `Installment` de plano fora do cartão. Guarda o valor liquidado, a conta ativa utilizada e a data efetiva. Cada obrigação pode ter zero, uma ou várias liquidações. A soma não pode exceder o respetivo valor em aberto.
- **FinancialEffect:** representação persistida do efeito efetivo produzido numa conta por uma ação financeira confirmada. Deve manter referência ao acontecimento de origem (por exemplo, liquidação, transferência ou saldo de abertura), conta, data efetiva, direção e montante. É a base para reconstruir saldos; não é uma segunda operação editável de forma independente.
- **Transfer:** agregado próprio que liga duas contas distintas e ativas do mesmo utilizador, com valor e data efetiva únicos. Na V1 só representa uma transferência já realizada; não há agendamento, recorrência ou pernas independentes. Produz atomicamente duas pernas/efeitos correspondentes (saída na origem e entrada no destino), ambas confirmadas ou nenhuma. É neutra no saldo consolidado e não recebe categoria. Correção/remoção atua sobre o agregado inteiro.
- **AccountOpeningBalance:** lançamento efetivo de abertura, representado no histórico como `ACCOUNT_OPENING_BALANCE`, efeito `INCREASE`, associado a uma conta e data efetiva. Não é receita nem campo isolado de saldo inicial. O registo original pode ser corrigido ou removido; saldos e projeções são reconstruídos a partir dos efeitos válidos. A alteração mantém histórico técnico, sem exigir entidade de auditoria exposta na interface.

A associação da categoria ao movimento é obrigatória para despesas/receitas. A natureza analítica é lida da categoria atualmente associada, conforme a regra aprovada para atualização de classificações históricas; não duplicar a natureza em cada operação sem necessidade demonstrada.

#### Recorrências e parcelamentos fora do cartão

- **RecurrenceSeries:** definição da recorrência comum de despesa ou receita (frequência semanal, mensal ou anual) e regras de edição/exclusão por âmbito.
- **RecurrenceOccurrence:** ocorrência individual associada à série, com o compromisso correspondente e as suas próprias liquidações. Ocorrências efetivadas/liquidadas preservam os efeitos; alterações futuras afetam apenas o saldo não liquidado conforme as regras aprovadas.
- **InstallmentPlan:** agregado que guarda tipo DESPESA/RECEITA, descrição, valor total original, categoria independente, quantidade de prestações, primeira data de vencimento e periodicidade semanal/mensal/anual. A categoria/natureza pertence ao plano e é herdada por todas as prestações.
- **Installment:** prestação individual do plano, com valor, vencimento, estado/saldo próprios e associação a liquidações. Cada prestação é uma unidade operacional em Transações; a obrigação original/plano é contexto, não uma segunda linha financeira. As liquidações são registadas pelo módulo Settlements, com a prestação como origem tipada. A primeira prestação pode ter liquidação inicial parcial/total criada atomicamente com o plano.
- Uma prestação parcialmente paga conserva as liquidações existentes; só o saldo restante pode ser reprogramado. Prestações totalmente pagas não podem ser redistribuídas nem recriadas pela edição do plano.

A forma de materializar ocorrências futuras de recorrência (criação antecipada ou geração sob procura) e o detalhe físico da reconfiguração de prestações ainda exigem decisão de implementação; ambas as opções devem preservar a semântica acima e impedir duplicação.

#### Cartões, compras e faturas

- **CreditCard:** cartão manual com nome/descrição, limite total, bandeira opcional, dia de fechamento, dia de vencimento e estado operacional (ativo/encerrado/arquivado). A conta preferencial para pagamento é opcional/anulável; quando informada, pertence ao mesmo utilizador e tem de estar ativa na associação. Só é pré-selecionada enquanto estiver ativa. Sem conta preferencial, o cartão pode ser criado e o formulário de pagamento exige a seleção de uma conta ativa. No pagamento, o utilizador pode escolher outra conta ativa. Um indicador de cartão padrão para novas compras é opcional e exclusivo por utilizador. A dívida atual, o limite utilizado, o limite disponível e o saldo credor são derivados; não são saldos bancários.
- **CardInvoice:** fatura/ciclo de um cartão, com datas de fechamento e vencimento. O estado ABERTA/FECHADA/EM ATRASO/PAGA é calculado pelas datas e saldo em aberto, não alterado manualmente.
- **CardPurchase:** compra original introduzida pelo utilizador, com descrição, data, valor total, categoria ativa de DESPESA e cartão. Uma compra à vista ou parcelada é a origem da obrigação no cartão; as prestações ficam distribuídas pelas faturas mensais correspondentes.
- **CardOpeningBalance:** obrigação inicial de cartão que representa dívida anterior não identificada, associada a uma fatura/ciclo e a uma data de referência. Quando a origem de parte do saldo é identificada, a parcela correspondente é substituída por uma compra passada, anterior ao registo do cartão, e pelas respetivas prestações, reduzindo o saldo agregado sem duplicar a obrigação; o remanescente continua não identificado na fatura. A compra parcelada pode ter prestações em faturas atuais e futuras; prestações anteriores à referência são apenas informação histórica, sem criar obrigações ou movimentos. A identificação não permite registar compras novas nem editar livremente o remanescente. Não é compra fictícia, despesa categorizada, pagamento nem saldo bancário. A identificação posterior não reabre a reconstrução inicial.
- **CardUnidentifiedFutureCommitment:** conceito de obrigação agregada ao nível do cartão que representa prestações futuras já comprometidas, mas cuja origem detalhada ainda não é conhecida. Existe separadamente das faturas e dos ciclos; não é compra, despesa categorizada, pagamento nem efeito bancário. O seu montante integra o capital comprometido e o cálculo do limite utilizado/disponível. Quando uma parcela é identificada, inclusive depois da confirmação inicial, o agregado é reduzido na mesma operação em que são criadas as compras/prestações correspondentes, preservando o compromisso total sem duplicação; esta reconciliação não reabre a reconstrução inicial. A edição livre do montante que continue sem origem identificada não está aprovada. É um conceito de domínio; não determina por si só a criação de uma tabela autónoma.
- **CardHistoryReconstructionDraft:** conceito de domínio para guardar o progresso não confirmado da reconstrução inicial de um cartão. Os seus dados permanecem separados das obrigações e dos efeitos financeiros efetivos; não integram saldos, faturas, limite utilizado/disponível nem `account_effects`. A persistência do rascunho não obriga a uma tabela autónoma.
- **CardHistoryReconstruction:** conceito de agrupamento/comando para confirmar atomicamente a reconstrução completa, podendo combinar compras anteriores identificadas, prestações e obrigações de saldo anterior não identificado. A confirmação promove os dados do rascunho a factos financeiros numa única transação; falha não pode deixar promoção parcial e o rascunho deve permanecer recuperável. É uma fronteira de consistência; não implica necessariamente uma tabela própria.
- **CardPurchaseInstallment:** prestação individual da compra parcelada, associada ao ciclo/fatura em que foi incluída. Depois de faturada, a prestação não pode ser cancelada/removida autonomamente; a edição do seu valor afeta apenas essa prestação.
- **InvoicePayment:** pagamento individual de uma fatura, com valor, conta de origem ativa e data efetiva. Cada pagamento produz o efeito de saída na conta pelo montante integral efetivamente pago. As alocações reduzem a obrigação até zero; a parte do pagamento não alocada por exceder o saldo em aberto origina uma `CardCreditSource` de saldo credor do cartão. Pagamentos múltiplos e parciais são preservados individualmente.
- **InvoicePaymentReversal:** reversão efetiva, parcial ou total, ligada a um pagamento original, com valor, data em que o dinheiro voltou e conta ativa que recebeu a entrada. A parte que reverte alocações originais repõe a obrigação da mesma fatura; a parte que reverte sobrepagamento reduz a `CardCreditSource` correspondente. Se o crédito já tiver sido aplicado a faturas posteriores, desfaz essas aplicações por ordem inversa de aplicação (LIFO), restaurando o saldo em aberto sem alterar pagamentos feitos nessas faturas. Não elimina o facto do pagamento inicial. Uma correção de pagamento que nunca saiu da conta atua sobre o próprio pagamento, não cria InvoicePaymentReversal.
- **CardRefund:** estorno comercial individual ligado à compra original, com valor, data efetiva e fatura/ciclo de destino. Estornos parciais/múltiplos são permitidos; o acumulado não excede a compra original. O crédito é aplicado uma única vez à fatura indicada; excedentes integram o saldo credor do cartão, nunca uma receita ou entrada bancária.
- **FutureInstallmentCancellation:** registo explícito de cancelamento de prestações ainda não incluídas em qualquer fatura. Não cria crédito adicional. Não se aplica a prestações já faturadas.
- **InstallmentAdvance:** operação de antecipação que transfere prestações consecutivas ainda não faturadas dos ciclos originais para uma fatura de destino elegível do mesmo cartão. O desconto opcional é um crédito na fatura de destino. Editar/cancelar a antecipação recompõe a distribuição sem duplicar obrigações nem alterar pagamentos já feitos.
- **CardCreditSource / CardCreditApplication / CardCreditBalance:** conceitos para representar a origem, aplicação única e saldo credor transportável de créditos (estornos, descontos de antecipação e excedentes de pagamentos/correções). No sobrepagamento, a origem do crédito é a parcela do `InvoicePayment` que excede o total alocado; não criar uma segunda saída de conta nem um pagamento fictício. O crédito permanece associado ao cartão; não é receita, dinheiro em conta ou pagamento. O modelo físico deve preservar a origem de cada crédito e impedir que o mesmo montante seja aplicado mais de uma vez.

A compra, as prestações, os estornos, os cancelamentos elegíveis, as antecipações, os pagamentos de fatura e os créditos têm relações explícitas entre si. Não os colapsar num único registo genérico de movimento nem duplicar a obrigação entre ciclos.

### Relações essenciais e invariantes

- User 1:N Accounts, Categories, FinancialOperations, RecurrenceSeries, InstallmentPlans e CreditCards.
- Category pertence a User e possui tipo DESPESA/RECEITA; não existem relações hierárquicas entre categorias.
- FinancialOperation 1:N Settlements e Installment 1:N Settlements; cada Settlement referencia exatamente uma destas duas origens, utiliza uma Account ativa e origina um único efeito efetivo correspondente. A soma de liquidações é validada sob transação/lock contra o saldo em aberto da obrigação.
- Transfer liga duas Accounts ativas do mesmo utilizador e origina exatamente duas pernas/efeitos de sinal oposto, mesmo valor e mesma data efetiva. A operação é atómica e as pernas não têm ciclo de vida independente. Correção e remoção preservam a integridade do par.
- AccountOpeningBalance é corrigível/removível como registo original. A alteração não pode ser representada por movimento compensatório; deve reconstruir saldos e read models históricos afetados, preservando todos os outros acontecimentos efetivos.
- InstallmentPlan 1:N Installments; cada Installment pode ter várias liquidações, preservando cada parcela efetiva.
- RecurrenceSeries 1:N RecurrenceOccurrences; cada ocorrência mantém a sua própria obrigação e liquidações.
- CreditCard 1:N CardInvoices e CardPurchases; CardPurchase 1:N CardPurchaseInstallments e 1:N CardRefunds.
- CardInvoice agrega prestações/obrigações e créditos atribuídos ao ciclo; InvoicePayment 1:N por fatura e cada pagamento referencia a conta e a data efetiva.
- InstallmentAdvance referencia a compra/prestações selecionadas, ciclos de origem e fatura de destino; a seleção da V1 é contígua e não pode sobrepor antecipações ativas.
- Cada referência entre entidades deve validar o mesmo proprietário/utilizador e, quando aplicável, o mesmo cartão. Integridade referencial não substitui autorização por utilizador.
- `CreditCard.preferred_payment_account_id` é nullable. Quando não é NULL, referencia uma conta BANK/CASH/WALLET do mesmo utilizador; a conta tem de estar ativa quando a associação é criada ou substituída explicitamente. A ausência da associação não impede criar o cartão. Se a conta for arquivada posteriormente, a referência histórica mantém-se, deixa de ser sugerida no formulário e não bloqueia a edição de outros campos do cartão. Em cada pagamento, se não houver conta preferencial ativa, o utilizador seleciona uma conta ativa.
- A preferência `is_default` é opcional e exclusiva por utilizador; a troca do cartão padrão é atómica e não altera compras já registadas.
- A soma das liquidações de uma operação não excede o valor total vigente. A edição do total nunca pode reduzi-lo abaixo do já liquidado.
- O saldo em aberto de uma obrigação é derivado: valor vigente menos liquidações efetivas e demais créditos que, pelas regras próprias, reduzem essa obrigação.
- Créditos de cartão são aplicados uma única vez. Saldo credor não pode tornar uma fatura negativa; o excedente permanece associado ao cartão para ciclos seguintes.
- A alteração de destino de estorno retira a aplicação do ciclo de origem e cria a aplicação no destino na mesma operação atómica, preservando o registo do estorno e todos os pagamentos.
- A edição/cancelamento de antecipação recompõe os ciclos envolvidos numa transação atómica; não pode duplicar prestações nem apagar pagamentos.
- A exclusão de compromissos remove apenas a parte não liquidada. Efeitos financeiros efetivos e respetivas ligações de origem permanecem preservados.
- Nenhuma operação financeira multi-registo pode ficar parcialmente aplicada. Usar transação de base de dados, bloqueios coerentes e idempotência nos comandos suscetíveis de repetição.

### Efeitos e read models

Este documento especifica a separação entre factos de domínio, efeitos de conta derivados e read models. A proposta de módulos proprietários, dependências e responsabilidades de ficheiros está em `04 — Arquitetura`.

Princípios obrigatórios:

- factos de domínio são a fonte de verdade;
- efeitos de conta são derivados e não editáveis;
- read models são consultas/projeções reconstruíveis, sem autoridade para alterar o domínio;
- consistência financeira confirmada na V1 é síncrona;
- cada contexto de leitura tem contrato e responsabilidade próprios.

Não duplicar aqui a especificação dos efeitos, payloads ou consultas. Consultar os documentos técnicos dedicados.

### Modelo físico relacional — baseline técnico V1

Este baseline fecha a fronteira lógica do modelo físico para a V1. Não é um schema executável nem uma migration. Os nomes são nomes lógicos de tabelas; durante a implementação podem ser adaptados às convenções do Laravel Starter Kit desde que preservem as FKs, constraints, unicidade e invariantes definidas aqui.

#### Identidade, propriedade e chaves

- Manter as tabelas de identidade/autenticação fornecidas pelo Laravel Starter Kit. Preferências do Orbe ficam numa relação 1:1 com o utilizador (user_preferences), sem duplicar credenciais.
- Para entidades financeiras, usar uma chave interna numérica BIGINT UNSIGNED e FKs InnoDB. IDs numéricos nunca substituem autorização: todas as consultas e mutações filtram pelo utilizador proprietário e verificam a propriedade de cada relação recebida.
- A API deve serializar IDs como strings para evitar perda de precisão em clientes JavaScript. Não usar IDs sequenciais como mecanismo de segurança.
- Entidades de negócio com dono direto devem guardar user_id. Entidades filhas devem validar também que o pai pertence ao mesmo utilizador; cartão, fatura, compra, prestação e crédito devem validar a mesma cadeia de propriedade/cartão.

#### Tabelas lógicas do baseline

- user_preferences: moeda global, timezone IANA, aparência, visibilidade global dos valores e modo inicial de Transações.
- accounts: nome/descrição, tipo BANK/CASH/WALLET e estado operacional. Não persistir saldo corrente como fonte de verdade. O saldo inicial é um registo separado em `account_opening_balances`, criado atomicamente quando informado.
- categories: nome, `icon_key` opcional, tipo DESPESA/RECEITA, natureza FIXA/VARIÁVEL e estado. Não existe `parent_category_id` nem relação hierárquica.
- financial_operations: compromisso comum de despesa/receita, valor vigente, vencimento/data prevista, categoria e descrição opcional; estado derivado. Não guardar o saldo em aberto como valor autoritativo.
- settlements: cada pagamento/recebimento individual, com valor, conta e data efetiva; `financial_operation_id` ou `installment_id` preenchido, nunca ambos. O contrato físico impõe exatamente uma origem com CHECK e FKs compostas por utilizador. Não incorporar várias liquidações num único campo agregado. O limite de soma é validado no caso de uso sob transação/lock, pois depende de múltiplas linhas.
- idempotency_records: registo técnico de comandos financeiros por utilizador, tipo de comando e chave; guarda hash canónico do payload, referência do resultado confirmado e timestamp. UNIQUE `(user_id, command_type, idempotency_key)`. Não guarda o payload bruto nem dados desnecessários; permanece enquanto o facto financeiro de origem for retido.
- account_opening_balances: registo original de abertura por conta, corrigível/removível conforme regra aprovada. Deve existir no máximo um registo vigente por conta; correções preservam histórico técnico.
- transfers: operação única com conta de origem, conta de destino, valor e data efetiva. Não criar entidade de pernas com estados independentes; os efeitos são derivados atomicamente da transferência.
- recurrence_series e recurrence_occurrences: série com tipo DESPESA/RECEITA, atributos da obrigação-base, frequência WEEKLY/MONTHLY/YEARLY e término INDEFINITE ou FINITE com número de ocorrências; ocorrências materializadas individualmente e ligadas às respetivas operações. A chave de idempotência da ocorrência impede duplicação por série/data.
- installment_plans e installments: plano (tipo, descrição, valor total, categoria, quantidade, primeira data e periodicidade) e prestações individuais; cada prestação herda a categoria do plano e pode ter várias liquidações preservadas.
- credit_cards, card_invoices, card_purchases, card_purchase_installments: cartão manual (nome, limite, bandeira opcional, dias de fechamento/vencimento, conta preferencial de pagamento opcional/anulável e cartão padrão opcional). `preferred_payment_account_id` aceita NULL; quando preenchido, tem FK composta para conta do mesmo utilizador e a conta tem de estar ativa na associação. A preferência de cartão padrão é única por utilizador e validada transacionalmente. `credit_cards` inclui `future_unidentified_commitment_amount DECIMAL(19,2) NOT NULL DEFAULT 0.00`, com CHECK para valor maior ou igual a zero, que persiste o montante agregado de `CardUnidentifiedFutureCommitment` diretamente no cartão. O valor não pertence a uma fatura/ciclo e não é efeito bancário; integra o capital comprometido e o limite utilizado. Inclui ciclos, compra original e prestações distribuídas por fatura.
- card_opening_balances: obrigações de saldo anterior não identificado, sempre pendentes e associadas a um ciclo.
- invoice_payments e invoice_payment_allocations: pagamentos individuais e alocações explícitas às obrigações que liquidam.
- invoice_payment_reversals e invoice_payment_reversal_allocations: reversões efetivas ligadas ao pagamento original e às alocações repostas.
- card_refunds: estornos comerciais ligados à compra e ao ciclo de destino; aplicações/créditos devem ser identificáveis sem duplicação.
- card_credit_applications: aplicação individual de cada crédito a uma obrigação/fatura, com unicidade que impeça aplicar o mesmo crédito mais de uma vez.
- card_credit_sources: origens de crédito rastreáveis (estorno, desconto de antecipação, excedente de pagamento/correção), com montante original. O montante aplicado e o saldo credor disponível são derivados das alocações; não manter uma coluna de saldo independente.
- card_credit_reversal_applications: ligação entre reversão de pagamento e aplicações de crédito que devem ser desfeitas; identifica a fatura cujo saldo em aberto é restaurado. Crédito ainda não aplicado é retirado diretamente da origem.

- installment_advances: antecipação e seleção contígua das prestações; a relação com prestações/ciclos deve permitir reconstruir a distribuição e cancelar/editar atomicamente.
- future_installment_cancellations: registo de cancelamento explícito de prestações ainda não faturadas, quando necessário para preservar a origem e impedir regeneração.

Esta decomposição separa agregados com ciclos de vida distintos. Os nomes/tabelas podem ser ajustados na implementação, desde que preservem os ciclos de vida, a propriedade, as relações tipadas e todas as constraints/invariantes do baseline.

#### Efeitos de conta e integridade referencial

A utilização de `account_effects` como projeção derivada com FKs tipadas foi aprovada. O desenho lógico das FKs, constraints e chaves compostas em MySQL 8.4 está consolidado nas secções seguintes e no fecho técnico deste documento. A instalação e prova DDL continuam dependentes da fundação e não autorizam migrations nesta fase.

#### Transações e concorrência

- Cada comando financeiro multi-registo é uma única transação InnoDB: validar propriedade/estado, bloquear os agregados afetados, recalcular limites/somas, persistir alterações e atualizar/inutilizar projeções antes do commit.
- Para evitar corrida entre dois pagamentos simultâneos, bloquear a obrigação/fatura relevante antes de validar saldo em aberto e inserir liquidação/alocações. A validação não pode depender de uma leitura sem lock seguida de escrita.
- Idempotência deve ser limitada ao âmbito do utilizador e do tipo de comando. A mesma chave com o mesmo conteúdo devolve o resultado original; a mesma chave com conteúdo diferente é conflito e não repete efeitos.
- Correção/remoção de transferência bloqueia a transferência e ambas as contas; correção do saldo de abertura bloqueia a conta e o registo de abertura; correções de cartão bloqueiam cartão, faturas, pagamentos/alocações e créditos envolvidos numa ordem consistente.
- A reconciliação de `CardUnidentifiedFutureCommitment` bloqueia a linha do `credit_cards` correspondente (`SELECT ... FOR UPDATE`) antes de validar o montante disponível. Na mesma transação, cria as compras/prestações identificadas e reduz `future_unidentified_commitment_amount` exatamente pelo montante reconciliado. A parcela reconciliada não pode exceder o remanescente; a atualização do agregado e a criação das obrigações confirmam-se em conjunto.
- Falha em qualquer passo implica rollback integral: nunca deixar uma perna de transferência, liquidação, alocação, crédito ou reconciliação de compromisso parcialmente aplicada.

#### Política de eliminação e histórico

- Exclusão definitiva é exceção, permitida apenas onde as regras funcionais dizem que não há histórico associado.
- Operações com liquidações efetivas não podem ser apagadas em cascata. A exclusão do compromisso preserva liquidações e efeitos reais.
- Transferências podem ser corrigidas/removidas como operação inteira segundo a regra aprovada; os dois efeitos correspondentes são atualizados/removidos na mesma transação.
- Saldo de abertura pode ser corrigido/removido no registo original, mantendo histórico técnico no backend. Esse histórico não constitui um movimento financeiro compensatório.
- Preferir restrições FK explícitas (RESTRICT/NO ACTION) em relações financeiras; evitar CASCADE indiscriminado em entidades com efeitos, pagamentos, alocações ou histórico.

### Verificações dependentes da implementação

As decisões de modelação e integridade estão fechadas neste documento. Depois da criação da fundação, ainda será necessário executar:

- criação das migrations InnoDB e prova das FKs compostas, CHECKs, índices únicos e regras RESTRICT/NO ACTION em MySQL 8.4 real;
- testes concorrentes em conexões MySQL independentes para liquidações, alocações, créditos, reversões, transferências e idempotência;
- medição de consultas, índices e planos de execução com dados representativos, antes de decidir se algum read model deve ser materializado;
- reconstrução/reconciliação de account_effects e read models, com evidência de que o processo é idempotente e não altera factos de origem.

Estes pontos são critérios de execução/aceitação, não decisões em aberto da Fase 6 nem autorização para criar migrations.

### Referência histórica de compatibilidade

A matriz e os detalhes da auditoria do Orbe anterior/Mobills estão em [referências/compatibilidade-orbe-mobills.md](referencias/compatibilidade-orbe-mobills.md). A referência é histórica e não normativa. O modelo V2 deste documento e as decisões funcionais de 02 prevalecem sobre qualquer comportamento antigo.

## 1. Fonte de verdade e separação de conceitos

A fonte de verdade são os registos operacionais que representam acontecimentos introduzidos e confirmados pelo utilizador: liquidações, transferências, saldos de abertura, pagamentos de fatura, reversões efetivas e demais factos de domínio.

A arquitetura distingue três camadas:

1. **Factos de domínio:** o que aconteceu ou foi assumido como compromisso pelo utilizador. São persistidos nos módulos proprietários.
2. **Efeitos de conta:** representação derivada das consequências efetivas desses factos sobre contas BANK/CASH/WALLET.
3. **Read models:** projeções específicas para responder às consultas de páginas, relatórios e à Rota Financeira.

Efeitos e read models não podem ser alterados diretamente pelo utilizador nem tornar-se fontes independentes. Devem poder ser reconstruídos a partir dos factos de domínio.

Uma obrigação pendente, compra de cartão, crédito de cartão ou previsão não é, por si só, um efeito efetivo numa conta bancária.

## 2. Alternativas para representar efeitos de conta

### Alternativa A — consultar diretamente eventos tipados

Cada consulta de saldo combina, por `UNION ALL` ou mecanismo equivalente, os eventos que afetam contas: liquidações, pernas de transferências, saldos de abertura, pagamentos de fatura e reversões efetivas.

**Vantagens**

- Não duplica a representação dos efeitos em tabela própria.
- A relação com o facto de origem é naturalmente tipada e referencial.
- Não exige sincronizar uma tabela de efeitos adicional.

**Desvantagens**

- A lógica de composição repete-se em saldo por conta, saldo consolidado, Rota e reconciliação, salvo criação de views/consultas comuns.
- A adição de um novo tipo de evento exige alterar várias consultas ou a view central.
- Consultas temporais e agregações podem ficar mais complexas; performance e planos de execução precisam de validação com dados representativos.
- Uma view SQL central pode tornar-se outro ponto de concentração se acumular regras e projeções de várias páginas.

### Alternativa B — tabela derivada de efeitos com FKs tipadas

Uma tabela conceptual `account_effects` representa cada consequência efetiva numa conta. Cada linha aponta para exatamente um facto de origem através de uma FK tipada; não usa `source_type/source_id` polimórfico sem FK.

Origens possíveis na V1:

- `settlement_id` para liquidações de operações comuns e prestações fora do cartão;
- `transfer_id` + `transfer_leg` para cada uma das duas pernas de uma transferência;
- `account_opening_balance_id` para saldo de abertura;
- `invoice_payment_id` para pagamento de fatura;
- `invoice_payment_reversal_id` para reversão efetiva de pagamento.

Campos conceptuais mínimos: identificador, utilizador, conta, data efetiva, direção, montante, referências tipadas opcionais e papel da perna quando a origem for transferência. A direção e o montante são derivados do facto de origem; não são editáveis de forma independente.

A estrutura deve impor:

- exatamente uma FK de origem preenchida;
- FK válida para impedir órfãos;
- para transferência, exatamente uma linha por papel `OUT` e `IN`, com unicidade por transferência/papel;
- unicidade adequada para impedir geração duplicada do efeito de um mesmo facto;
- montante positivo e direção explícita, evitando sinal ambíguo;
- isolamento por utilizador e compatibilidade entre utilizador, conta e origem, garantidos por constraints relacionais possíveis e validação transacional no backend.

MySQL 8.4 suporta `CHECK` constraints e FKs; o desenho lógico final e as suas limitações estão fechados no contrato físico deste documento. A compatibilidade executável deve ser provada por migrations/testes em MySQL 8.4 depois da fundação. Uma constraint não substitui validações de domínio que dependem de várias linhas, somas ou concorrência.

**Vantagens**

- Saldo e Rota consultam uma representação uniforme, indexável por conta/data.
- Uma única fonte de consulta para efeitos efetivos, sem duplicar a lógica de composição em cada read model.
- FKs tipadas mantêm integridade referencial e permitem localizar a origem de cada efeito.
- A tabela pode ser reconstruída e comparada com os factos de origem.

**Desvantagens**

- Duplica dados derivados e exige disciplina de escrita/reconstrução.
- Cada novo tipo de origem exige nova FK/constraint e atualização da tabela.
- A transação de cada comando tem de criar, corrigir ou remover os efeitos correspondentes atomicamente.
- O modelo físico e as constraints são mais elaborados do que a alternativa A.

### Decisão técnica — aprovada

**Aprovada a Alternativa B para a V1:** utilizar `account_effects` como projeção derivada dos factos de domínio, com referências tipadas por FKs, não como ledger autoritativo.

A tabela uniforme foi aceite para servir as consultas temporais de saldo por conta, saldo consolidado e Rota Financeira. A aprovação depende das seguintes condições obrigatórias:

1. Os factos de origem continuam a ser a única fonte de verdade.
2. Não existem comandos CRUD nem edição independente de `account_effects`.
3. O efeito é criado, corrigido ou removido na mesma transação do facto de origem.
4. Cada efeito tem exatamente uma origem tipada e válida; polimorfismo livre `source_type/source_id` sem FK não é aceite.
5. Transferências produzem exatamente dois efeitos opostos, na mesma transação, um por cada perna.
6. Existe processo idempotente de reconstrução e reconciliação que compara efeitos derivados com os factos de origem.
7. O desenho físico das FKs, constraints e chaves compostas está consolidado no contrato MySQL 8.4 deste documento. A sua prova executável ocorre antes da aceitação das migrations, sem reabrir a decisão de usar uma projeção derivada com integridade referencial.

A aprovação é arquitetural. Não autoriza implementação; esta permanece bloqueada até existir autorização expressa do utilizador.

## 2.1. Resumo da decisão física de account_effects

A decisão de usar account_effects como projeção derivada com FKs tipadas está aprovada. A tabela contém uma linha por efeito, com utilizador, conta, data efetiva, direção, montante positivo e origem tipada exclusiva. Transferências usam duas linhas, identificadas por transfer_id + transfer_leg (OUT/IN).

As constraints de propriedade, unicidade, exatamente uma origem, associação conta/origem e limites das CHECKs estão consolidadas em **Fecho técnico do modelo e constraints MySQL 8.4**, no final deste documento. Essa secção é a especificação normativa única do modelo físico; este resumo não cria uma segunda variante.

As invariantes funcionais são:

- os factos de domínio continuam a ser a única fonte de verdade;
- account_effects não tem CRUD nem edição independente;
- a escrita/correção/remoção do efeito ocorre na mesma transação do facto;
- FKs tipadas e compostas impedem efeitos órfãos ou associados a outro utilizador;
- uma liquidação, abertura, pagamento de fatura ou reversão origina no máximo um efeito; uma transferência origina exatamente duas pernas;
- qualquer diferença entre migration e este contrato deve ser corrigida antes de aceitar a implementação.

## 3. Semântica dos read models

### Account Balance e página Contas

- Account Balance devolve saldo atual por conta ativa e saldo atual consolidado das contas ativas BANK/CASH/WALLET. Cartões de crédito e contas arquivadas ficam fora do consolidado.
- O saldo é a soma dos efeitos efetivos até à data de referência; a resposta identifica a data e a moeda global do utilizador.
- A página Contas apresenta o saldo atual consolidado e os saldos atuais individuais. A ordenação das contas ativas é alfabética pelo nome; não existe reordenação manual na V1.
- O saldo previsto é apresentado apenas no resumo consolidado e é obtido da projeção da Rota Financeira até ao final do mês selecionado. Mudar o mês altera apenas o horizonte da projeção, nunca o saldo atual.
- Não existe projeção individual por conta na V1. Obrigações e valores a receber pendentes não têm conta atribuída antecipadamente; cada Settlement identifica a conta ativa efetivamente utilizada e a data real.
- Contas arquivadas mantêm saldo próprio e histórico consultável, mas não integram o consolidado nem a Rota enquanto arquivadas. Contas encerradas permanecem consultáveis e indisponíveis para novas operações.
- O detalhe da conta apresenta contagens de receitas, despesas e transferências efetivas associadas à conta. O saldo de abertura não é contado como receita. Uma transferência é contada uma vez em cada conta participante; o drill-down conduz aos movimentos efetivos correspondentes.
- A correção do saldo de abertura altera ou remove o facto original, recompõe saldos e projeções afetados e não cria receita/despesa compensatória.

### Transactions

- Uma obrigação/operação é apresentada como uma linha lógica; as suas liquidações são detalhadas dentro do detalhe, não como despesas/receitas independentes na listagem.
- Transferência é apresentada como uma operação lógica única, não duas linhas independentes.
- A listagem não expõe `account_effects` como movimentos técnicos.
- Cada item da listagem inclui `group_date`, calculada pelo servidor: data prevista enquanto a obrigação estiver pendente ou parcialmente liquidada; data efetiva da última liquidação quando estiver integralmente liquidada.
- O cliente agrupa visualmente os itens por `group_date`; não calcula a data de agrupamento nem reconstrói a situação financeira. Uma operação parcialmente liquidada permanece numa única linha, independentemente do número de liquidações.
- O detalhe pode combinar compromisso, liquidações, estado derivado e ações permitidas para aquele tipo/estado.
- Data prevista e data efetiva permanecem distintas; as datas efetivas individuais das liquidações continuam disponíveis no detalhe.
- Filtros e estados devem corresponder estritamente aos aprovados em `03 — Interface` e `02 — Regras financeiras`.

### Cards e Invoices

- Compra de cartão é contabilizada como consumo uma única vez; pagamento da fatura é movimento de tesouraria, não nova despesa.
- O limite utilizado considera prestações faturadas e futuras ainda em dívida; o limite é comprometido pelo principal total da compra parcelada e recuperado conforme pagamentos/créditos reduzem essa dívida.
- Sobrepagamento cria uma origem de crédito ligada ao pagamento; reversão do sobrepagamento desfaz aplicações posteriores desse mesmo crédito pela ordem inversa, restaurando os saldos das faturas afetadas sem apagar pagamentos.
- Um `InvoicePayment` produz efeito de saída na conta pelo montante integral efetivamente pago, mesmo quando esse montante excede a obrigação da fatura. As alocações reduzem a obrigação até zero; o excedente é registado como crédito do cartão, sem tornar a fatura negativa.
- A reversão produz efeito de entrada na conta pelo montante efetivamente devolvido e repõe a obrigação da mesma fatura segundo as alocações originais. Se a parcela excedente do pagamento tiver sido aplicada em faturas posteriores, a reversão desfaz essas aplicações por ordem inversa (LIFO, mais recente primeiro), restaura os saldos em aberto das faturas destino sem alterar os pagamentos reais nelas e só depois repõe o remanescente na obrigação original.
- O read model distingue valor bruto, créditos aplicados, pagamentos e saldo em aberto.
- Pagamentos e reversões são apresentados individualmente e associados às respetivas alocações.
- Excesso de pagamento ou crédito comercial é representado como saldo credor do cartão, não como entrada numa conta bancária.
- Reconstrução de histórico apresenta origem dos valores reconstruídos e mantém todos os valores introduzidos como pendentes, conforme decisão aprovada.
- Limite disponível, dívida e saldo credor são derivados; não são campos editáveis.

### Financial Route

- Devolve a sequência diária já calculada pelo backend.
- O consolidado inclui apenas contas ativas BANK/CASH/WALLET.
- Efeitos efetivos são considerados na data efetiva.
- Apenas o saldo ainda não liquidado permanece projetado na data original prevista/vencimento.
- Liquidações tardias recompõem retroativamente os dias afetados: retiram o valor da previsão original e colocam-no na data efetiva.
- Transferências são neutras no consolidado.
- Compras de cartão afetam a Rota através das faturas, não no momento da compra.
- A compra e as prestações são factos de origem consultados no contexto da respetiva fatura; não constituem linhas individuais do read model geral de Transações. O read model geral de Transações inclui faturas apenas depois do fechamento, nos estados FECHADA, EM ATRASO e PAGA, preservando as faturas pagas no histórico.
- A Rota projeta a obrigação agregada das faturas abertas e futuras na data de vencimento de cada ciclo. O valor projetado acompanha as compras e prestações associadas à fatura até ao momento da consulta. As faturas fechadas continuam projetadas pelo saldo em aberto; pagamentos efetivos são refletidos na data real e reduzem a obrigação no vencimento. Não criar efeitos na Rota na data individual da compra.
- Horizonte, granularidade e comportamento de datas seguem as decisões aprovadas em `02` e `03`.
- Não guardar snapshots imutáveis de previsões como fonte de verdade.

### Dashboard

- Compõe apenas os indicadores definidos em `01` e `03`.
- Cada indicador identifica o contexto temporal (valor atual, período realizado ou projeção).
- Deve reutilizar semânticas de origem e evitar recalcular regras próprias.
- Drill-down leva aos movimentos que compõem o indicador e preserva o período/filtros.

### Reports

- Agregam valores realizados por período, tipo, categoria e natureza.
- Transferências são excluídas.
- Pagamentos de fatura não são contabilizados como despesa de consumo.
- Categorias arquivadas continuam disponíveis na leitura histórica.
- Totais permitem drill-down para os factos de origem.
- Receitas versus Despesas é um indicador analítico do período, não saldo de conta nem substituto da Rota.

## 4. Estratégia de materialização e consistência

Recomendação V1:

- Manter consultas de leitura específicas por contexto como primeira opção.
- Materializar apenas quando a medição demonstrar custo relevante ou quando a recomposição diária da Rota justificar uma projeção persistida.
- Qualquer materialização deve ter chave/escopo explícito, versão ou marca de atualização e origem reconstruível.
- Mutação financeira invalida ou atualiza as projeções afetadas de forma síncrona no mesmo fluxo transacional quando estas forem necessárias para resposta imediata.
- Se a projeção de leitura não puder ser atualizada na mesma transação, a aplicação deve recalculá-la antes de devolver resposta confirmada ou ler de forma que garanta consistência com os factos acabados de gravar.
- Não introduzir filas, eventos distribuídos, CQRS framework ou cache distribuído por antecipação.

A escolha entre consulta direta e materialização será baseada em consultas reais, índices e planos de execução, não em pressupostos abstratos de escala.

## 5. Recomposição retroativa e dependências

A alteração de um facto pode afetar vários dias, períodos e páginas. A recomposição deve ser explícita e limitada ao âmbito afetado:

- Liquidação adicionada/corrigida/removida: saldo da conta, consolidado, Movimentos, Dashboard/Relatórios aplicáveis e todos os dias da Rota dependentes da data efetiva e da obrigação.
- Vencimento/valor da obrigação alterado: saldo em aberto, Movimentos, indicadores e sequência diária da Rota desde a data mais antiga afetada.
- Transferência corrigida/removida: efeitos de ambas as contas e saldo consolidado; nunca recompor apenas uma perna.
- Saldo de abertura corrigido/removido: saldo da conta e todos os períodos da Rota dependentes desse saldo inicial.
- Pagamento/reversão de fatura: conta de origem/destino, fatura, cartão, créditos, Dashboard e Rota quando a obrigação da fatura mudar.

O mecanismo de invalidação/recomposição não deve residir num único serviço que conheça todos os módulos. Cada comando publica, dentro da fronteira da aplicação, o conjunto explícito de contextos de leitura afetados; os respetivos handlers atualizam ou invalidam apenas as suas projeções. Na V1, essa coordenação permanece síncrona e local ao monólito.

## 6. Paginação, filtros e drill-down

- Paginação e ordenação são responsabilidade da query do read model, não do componente React.
- Ordenação deve ser estável, com desempate por identificador.
- O contrato declara contexto temporal, filtros aplicados e metadados de paginação.
- Filtros só podem existir se aprovados para a página.
- Drill-down preserva período e filtros do indicador/agrupamento.
- Não devolver entidades Eloquent completas nem relações ilimitadas; devolver o payload específico da página/detalhe.

## 7. Critérios de aceitação técnica

- Não existe escrita independente em `account_effects`.
- Cada efeito possui exatamente uma origem tipada e válida.
- Transferência produz exatamente dois efeitos opostos na mesma transação.
- Uma falha parcial não deixa apenas uma perna ou um efeito persistido.
- Os efeitos podem ser reconstruídos e reconciliados sem alterar os factos de origem.
- Uma mutação confirmada não deixa saldo, fatura ou Rota visivelmente desatualizados.
- Movimentos não duplica obrigação e liquidação nem expõe efeitos técnicos.
- Compra de cartão e pagamento de fatura não duplicam despesa nos relatórios.
- Rota recompõe retroativamente liquidações tardias e alterações de vencimento/valor.
- Cada read model tem consulta, contrato, proprietário e testes próprios.
- A camada de leitura não contém comandos nem regras de mutação.

## Fecho técnico do modelo e constraints MySQL 8.4

O desenho relacional necessário à V1 está fechado como contrato de implementação. Os nomes finais podem seguir as convenções do Starter Kit, mas as garantias seguintes são obrigatórias e não podem ser enfraquecidas.

### Constraints de linha e FKs

- Todas as tabelas financeiras usam InnoDB. IDs internos BIGINT UNSIGNED; colunas de uma FK coincidem em tipo e sinal; montantes finais DECIMAL(19,2) NOT NULL; datas civis DATE e timestamps UTC.
- Todas as entidades de negócio incluem user_id diretamente ou através do agregado proprietário. Tabelas-pai expõem chaves candidatas UNIQUE(user_id, id), e as FKs entre entidades financeiras incluem user_id como primeira coluna da chave composta. Quando o vínculo exige mesma conta ou tipo, a chave composta inclui também account_id/type.
- Preferir ON DELETE RESTRICT/NO ACTION para factos financeiros; não usar CASCADE indiscriminado. Propriedade e autorização também são sempre validadas no backend.
- Usar CHECK para invariantes locais, incluindo amount > 0, contas de transferência distintas e combinação de colunas nullable. Não usar CHECK para somas, relações entre tabelas, estado de outra linha ou autorização.
- Não usar MATCH FULL/PARTIAL/SIMPLE nem source_type/source_id polimórfico como substituto de FKs tipadas.
- Categories: UNIQUE(user_id, id, type). Não existe FK parent_category_id nem restrição de profundidade.
- Preferred payment account: FK composta (user_id, preferred_payment_account_id) para accounts(user_id,id). Tipo BANK/CASH/WALLET e estado ativo são validados na criação/substituição explícita; o vínculo continua válido historicamente depois de a conta ser arquivada.
- Cartão padrão: unicidade por utilizador é representada por user_default_credit_cards, com user_id como PK e credit_card_id UNIQUE, FK composta para credit_cards(user_id,id). Ausência da linha significa nenhum cartão padrão; o read model deriva is_default. A troca bloqueia o utilizador e confirma que o cartão está ativo.
- Saldo de abertura: UNIQUE(account_id), permitindo no máximo um registo de abertura vigente por conta.

### Liquidações e account_effects

- settlements tem financial_operation_id e installment_id individualmente nullable, mas exatamente um preenchido. CHECK obrigatório: ((financial_operation_id IS NOT NULL AND installment_id IS NULL) OR (financial_operation_id IS NULL AND installment_id IS NOT NULL)).
- As FKs para a obrigação e a conta incluem user_id. settlements expõe UNIQUE(user_id,id,account_id) para permitir que account_effects referencie a mesma liquidação, proprietário e conta pela FK composta (user_id, settlement_id, account_id). amount é positivo.
- Cada settlement origina exatamente um account_effect, imposto por UNIQUE(settlement_id).
- account_effects exige CHECK que aceite exatamente uma origem tipada: settlement_id; transfer_id + transfer_leg; account_opening_balance_id; invoice_payment_id; ou invoice_payment_reversal_id. transfer_id e transfer_leg estão ambos preenchidos ou ambos NULL; amount > 0; direção pertence a domínio fechado e é coerente com a perna.
- Criar FKs compostas por proprietário e, onde aplicável, por proprietário + conta. Criar UNIQUE separado para cada coluna nullable de origem (settlement_id, account_opening_balance_id, invoice_payment_id, invoice_payment_reversal_id) e UNIQUE(transfer_id,transfer_leg). MySQL permite múltiplos NULL num índice UNIQUE, pelo que estes índices podem coexistir sem colisão entre tipos de origem.
- Transferências exigem CHECK(source_account_id <> destination_account_id), FKs para ambas as contas do mesmo utilizador e exatamente dois efeitos na mesma transação. A correspondência OUT/origem e IN/destino é validada sob lock.
- A soma de settlements, alocações de pagamentos, aplicações de créditos e reversões é uma regra entre várias linhas: nunca depende de CHECK. Bloquear o agregado pai com SELECT ... FOR UPDATE, validar total e inserir/corrigir factos e efeitos na mesma transação.

### Integridade de pagamentos e créditos de cartão

- Cada InvoicePayment pertence a exatamente uma fatura, cartão e utilizador; a conta de saída pertence ao mesmo utilizador e está ativa no registo do pagamento.
- invoice_payment_allocations liga cada pagamento às obrigações efetivamente cobertas. Cada linha aponta para exatamente uma origem tipada de obrigação faturada (prestação de compra ou saldo anterior identificado como card_opening_balance), com FKs compostas por utilizador e cartão. Usar CHECK de exatamente uma origem e UNIQUE por combinação pagamento+obrigação, com índices separados para card_purchase_installment_id e card_opening_balance_id. Evitar origem polimórfica sem FK.
- O total alocado não excede o pagamento; o total alocado a uma obrigação não excede o saldo em aberto. São invariantes entre linhas: bloquear pagamento, fatura e obrigações afetadas sob lock antes de validar e gravar.
- Cada InvoicePayment gera um único account_effect de saída; cada reversão efetiva gera um único account_effect de entrada ligado ao seu registo de reversão. Uma correção de pagamento que nunca saiu da conta corrige/remove o original e não cria reversão/entrada.
- card_credit_sources deve guardar origem rastreável através de referências tipadas: card_refund_id, installment_advance_id ou invoice_payment_id, exatamente uma por registo, com CHECK equivalente e FKs compostas por user_id/cartão quando aplicável. Criar UNIQUE separado para cada coluna de origem nullable, impedindo que o mesmo estorno, desconto de antecipação ou pagamento gere fontes duplicadas; vários NULL continuam permitidos pelos índices UNIQUE de MySQL. O tipo da origem diferencia estorno comercial, desconto de antecipação e excedente de pagamento/correção; não é uma receita.
- card_credit_applications liga uma origem a uma fatura do mesmo cartão. Usar UNIQUE(card_credit_source_id, card_invoice_id), FKs compostas para proprietário/cartão e amount positivo. A soma de aplicações não pode exceder a origem, validada sob lock.
- invoice_payment_reversal_allocations liga a reversão às alocações originais que estão a ser repostas, com UNIQUE(invoice_payment_reversal_id, invoice_payment_allocation_id). A soma revertida não excede o montante ainda reversível de cada alocação; validar sob lock. O crédito de sobrepagamento aplicado em faturas posteriores é desfeito LIFO, sem alterar pagamentos reais dessas faturas.
- Reversões de pagamento, aplicações de crédito, origem do crédito e faturas afetadas são processadas na mesma transação InnoDB. O estado/total visível é atualizado ou lido novamente antes de devolver sucesso.

### Unicidade dos agregados e concorrência

| Área                | Constraint                                                      | Validação complementar                                                    |
| ------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Idempotência        | UNIQUE(user_id, command_type, idempotency_key)                  | Hash igual devolve resultado; hash diferente gera IDEMPOTENCY_KEY_REUSED. |
| Recorrências        | UNIQUE(recurrence_series_id, occurrence_date)                   | Gerador bloqueia a série e cria a ocorrência uma vez.                     |
| Planos              | UNIQUE(installment_plan_id, sequence_number)                    | Quantidade, calendário e total exatos.                                    |
| Faturas             | UNIQUE(credit_card_id, cycle_key)                               | Ciclo pertence ao cartão e segue calendário aprovado.                     |
| Prestações cartão   | UNIQUE(card_purchase_id, installment_number)                    | Uma prestação pertence a um único ciclo.                                  |
| Créditos            | UNIQUE(card_credit_source_id, card_invoice_id)                  | Soma aplicada não excede a origem; bloqueio da origem.                    |
| Aplicação revertida | UNIQUE(invoice_payment_reversal_id, card_credit_application_id) | Reversão LIFO, sem alterar pagamentos reais na fatura destino.            |
| Abertura            | UNIQUE(account_id)                                              | Correções preservam auditoria técnica separada.                           |

Idempotency records guardam hash canónico, utilizador, tipo, chave e referência do resultado confirmado na mesma transação dos factos; não guardam payload bruto e não expiram por TTL arbitrário. Para sobrepagamento, o crédito é uma origem rastreável, nunca receita ou saldo bancário. Ao reverter, bloquear pagamento, crédito, aplicações e faturas; desfazer as aplicações posteriores da mais recente para a mais antiga (applied_at DESC, id DESC). Restaurar o saldo em aberto das faturas destino sem mexer nos pagamentos efetivos que nelas ocorreram; só o remanescente repõe a obrigação original.

A ordem de locks é estável por tipo de agregado e por ID crescente. Deadlock/lock timeout pode ter retry limitado; conflito não resolvido devolve CONCURRENT_MODIFICATION. A operação multi-registo é confirmada integralmente ou revertida integralmente.

### Limites do MySQL e prova posterior

MySQL 8.4 suporta CHECK, FKs compostas e índices UNIQUE InnoDB. CHECK só pode avaliar colunas da própria linha e não pode executar subqueries; expressões com NULL podem resultar em UNKNOWN, pelo que as combinações nullable devem declarar explicitamente IS NULL/IS NOT NULL. A documentação oficial esclarece também que índices UNIQUE permitem múltiplos NULL.

Após a fundação, provar as migrations em MySQL 8.4 real: testar casos positivos/negativos para cada FK composta, CHECK e UNIQUE; inspecionar SHOW CREATE TABLE e INFORMATION_SCHEMA para confirmar constraints instaladas/ENFORCED; testar rollback, idempotência e concorrência em conexões separadas. Isto é prova de execução da implementação futura, não uma decisão arquitetural pendente da Fase 6.

Referências normativas: [Foreign Key Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html), [CHECK Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html), [CREATE INDEX](https://dev.mysql.com/doc/refman/8.4/en/create-index.html), [Locking Reads](https://dev.mysql.com/doc/refman/8.4/en/innodb-locking-reads.html) e [Transaction Isolation Levels](https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html).

- O compromisso futuro não identificado pertence diretamente ao CreditCard, não a CardInvoice. O capital comprometido do cartão agrega a dívida faturada ainda em aberto, as prestações futuras identificadas ainda em dívida e o CardUnidentifiedFutureCommitment, sem dupla contagem.
