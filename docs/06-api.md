# 06 — API

## Fronteiras documentais

Este documento especifica contratos de transporte, comandos e consultas, não a implementação interna dos módulos. Os catálogos de comandos e payloads de leitura foram separados em [09 — Contratos de comando](09-contratos-de-comando.md) e [10 — Contratos de leitura](10-contratos-de-leitura.md). As responsabilidades dos módulos e ficheiros estão em [07 — Módulos e responsabilidades](07-modulos-e-responsabilidades.md); a fonte de verdade, efeitos de conta e semântica dos read models estão em [08 — Efeitos financeiros e read models](08-efeitos-e-read-models.md). Evitar repetir aqui regras internas de domínio ou detalhes físicos de persistência.

## Princípio
Os registos explicitamente introduzidos pelo utilizador são a fonte de verdade operacional. Os contratos da API recebem esses dados, validam a sua consistência e aplicam os efeitos financeiros. A API não depende de consulta automática a bancos, comerciantes ou emissores para confirmar pagamentos, devoluções, créditos ou cancelamentos. Integrações externas futuras exigem decisão explícita.
Usar os contratos do Orbe anterior como inventário e evidência histórica para comparação, não como contratos-padrão a copiar. Reutilizar apenas os conceitos e padrões cuja compatibilidade com as regras V2 esteja demonstrada; adaptar ou substituir os restantes conforme a matriz de compatibilidade deste documento. Não redesenhar contratos por preferência ou antecipação: qualquer mudança deve responder a uma incompatibilidade concreta com um requisito aprovado da V2.

A documentação atual não contém ainda uma especificação completa dos endpoints do V2. Os contratos devem ser recuperados e avaliados antes da implementação.

## Responsabilidades
- Laravel valida e aplica regras financeiras.
- React/Inertia consome dados e apresenta a interface.
- Read models fornecem saldos, agregações, estado de faturas e Rota Financeira.
- O cliente não recalcula regras financeiras nem mantém uma segunda fonte de verdade.
- A API não trata dados externos não confirmados como fonte de verdade; os factos financeiros considerados pelo sistema são os que o utilizador registou.

## Requisitos para contratos
- Receber e devolver montantes financeiros como strings decimais com exatamente duas casas. Rejeitar montantes externos com escala superior a duas casas; a precisão intermediária de até quatro casas é exclusiva do backend e nunca é exposta na API.
- Distinguir data prevista/vencimento original de cada data efetiva de pagamento ou recebimento.
- Suportar liquidações parciais, múltiplas e antecipadas, mantendo a associação de cada liquidação à operação/obrigação correspondente, com valor, conta e data efetiva individual.
- Disponibilizar leitura e atualização dos dados mínimos do perfil: nome de apresentação e e-mail de acesso. A alteração do e-mail deve permanecer pendente de confirmação e só passar a endereço principal de acesso depois de verificado; não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Persistir no perfil o timezone IANA do utilizador. No primeiro acesso, aceitar o valor detetado pelo cliente e validá-lo no backend; disponibilizar leitura e atualização da preferência em Configurações → Preferências. A atualização manual deve ser validada contra a base IANA suportada. A ação «Detetar novamente» envia o timezone atualmente detetado no dispositivo como uma atualização explícita. A Web autenticada e a futura API mobile devem ler a mesma preferência persistida.
- Reutilizar os mecanismos Fortify fornecidos pelo Laravel React Starter Kit para 2FA voluntário por utilizador: ativação, consulta do QR Code, confirmação TOTP, desafio no login, códigos de recuperação e desativação com confirmação da palavra-passe. Não inventar endpoints ou payloads próprios; mapear os contratos e rotas Fortify efetivamente disponíveis durante a auditoria técnica.
- Persistir por utilizador a preferência de aparência (`light`, `dark` ou `system`), disponibilizando-a à aplicação autenticada para manter a escolha entre sessões e dispositivos. `system` representa o modo Automático e não implica guardar a preferência efetiva temporária do sistema (claro/escuro). Não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Persistir por utilizador a preferência global de visibilidade dos valores e disponibilizá-la à aplicação autenticada, mantendo-a entre sessões e dispositivos. Para novos utilizadores, a preferência deve iniciar no estado de valores visíveis. A interface altera esta preferência através do ícone de olho no Dashboard; não existe controlo equivalente em Preferências. A preferência controla somente a apresentação em toda a aplicação; não altera montantes nem cálculos. Não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Disponibilizar informação suficiente para determinar os lembretes elegíveis da V1 a partir do tipo de obrigação, data prevista/vencimento e saldo ainda por liquidar, abrangendo despesas, receitas, faturas de cartão, recorrências e prestações. Pagamentos parciais devem refletir o saldo residual; liquidação integral, cancelamento ou remoção deve retirar lembretes futuros da obrigação.
- Não gerar lembretes para movimentos realizados, transferências entre contas ou compras de cartão separadamente da respetiva fatura. Os contratos de canais de entrega, antecedência, frequência e preferências de ativação ficam pendentes; não definir endpoints ou payloads antes da auditoria dos contratos existentes e da decisão desses parâmetros.
- Fornecer a estrutura inicial de categorias de despesas e receitas uma única vez por utilizador, sem a recriar quando categorias forem editadas ou arquivadas.
- Representar categorias com tipo obrigatório DESPESA/RECEITA, natureza obrigatória FIXA/VARIÁVEL, referência opcional à categoria principal para subcategorias e estado ativo/arquivado; limitar a hierarquia a um nível. A natureza é definida independentemente em cada categoria principal e subcategoria.
- Exigir uma categoria ativa em todos os novos movimentos de despesa/receita. A API deve rejeitar categoria ausente, nula, arquivada ou incompatível com o tipo do movimento. Não existe categoria de sistema «Sem categoria» nem associação automática de fallback. Transferências não recebem categoria.
- A estrutura predefinida de categorias deve ser criada uma única vez por utilizador e não ser reposta automaticamente após personalização.
- A natureza fixa/variável do movimento deriva da categoria/subcategoria selecionada. Atualizar a natureza de uma categoria altera a classificação analítica dos movimentos associados, incluindo históricos, sem alterar valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Ao arquivar uma categoria principal, arquivar as subcategorias ativas e preservar quais estavam previamente arquivadas, para que a reativação da principal restaure apenas as subcategorias anteriormente ativas.
- Garantir que existe pelo menos uma categoria ativa de cada tipo (DESPESA e RECEITA); rejeitar operações de arquivamento ou exclusão que deixem um dos tipos sem categorias ativas.
- A exclusão de uma categoria/subcategoria exige ausência de movimentos associados; a exclusão nunca pode eliminar movimentos. Suportar reclassificação sem alteração dos valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Fornecer relatórios agrupados por tipo de movimento, natureza fixa/variável e categoria; agregar categorias principais e subcategorias sem dupla contagem, mantendo cada movimento classificado segundo a natureza do nó efetivamente selecionado.
- Suportar os três relatórios V1: Despesas, Receitas e Receitas versus Despesas. Aceitar intervalo de datas e filtros por categoria/subcategoria e natureza, quando aplicáveis; devolver totais, séries temporais, agrupamentos e referências aos movimentos de origem para drill-down, preservando o mesmo período/filtros.
- Distinguir valores efetivamente realizados de compromissos ainda por liquidar e valores ainda por receber. Contabilizar compras de cartão uma única vez como despesa, sem duplicar o pagamento da fatura. A comparação de receitas e despesas deve devolver a diferença analítica do período, sem a apresentar como saldo de conta ou Rota Financeira.
- Fornecer aos relatórios todos os movimentos de despesa/receita, obrigatoriamente associados a uma categoria, incluindo movimentos ligados a categorias arquivadas. Agregar movimentos diretamente associados à categoria principal e movimentos das subcategorias sem dupla contagem; não existe conjunto de movimentos sem categoria.
- Validar que a conta selecionada para uma nova liquidação está ativa. Contas arquivadas não podem ser selecionadas para novas liquidações. A API deve preservar os lançamentos históricos das contas arquivadas, excluindo os seus saldos dos totais atuais, sem eliminar nem ocultar obrigações ainda pendentes da Rota Financeira.
- Permitir determinar o valor original/atual da operação, o total liquidado e o saldo ainda em aberto, sem o cliente reconstruir esses valores.
- Permitir editar o valor/vencimento de uma operação preservando as liquidações existentes e calcular o novo saldo em aberto; impedir que o valor total seja inferior ao total já liquidado.
- Permitir excluir o compromisso ainda não liquidado sem apagar os movimentos efetivos de pagamento/recebimento associados.
- Para planos parcelados fora do cartão, fornecer dados suficientes para reconfigurar apenas o saldo e o calendário ainda não liquidados, preservando as prestações e liquidações já realizadas.
- Evitar duplicar compras de cartão e pagamentos de fatura.
- Fornecer à Rota os efeitos financeiros consolidados necessários, sem exigir ao cliente reconstruir cálculos.
- A informação disponibilizada à Rota deve permitir recompor a sequência diária com os movimentos efetivos nas datas reais e apenas o saldo não liquidado nas datas originais previstas.
- O registo, edição ou remoção de liquidações, bem como alterações de valor ou vencimento, deve refletir-se no read model da Rota em todos os dias/meses afetados, incluindo datas anteriores à liquidação posteriormente registada.
- Preservar compatibilidade entre operações, detalhes, Dashboard, Cartões e Rota.

## Semântica comum dos contratos V1

Esta secção define regras transversais para futuros contratos. Não fixa ainda caminhos HTTP, nomes finais de rotas nem payloads completos; esses elementos dependem da inspeção final das rotas/controllers Fortify e da matriz de compatibilidade.

### Representação e validação
- Montantes entram e saem como strings decimais com exatamente duas casas (por exemplo, "1234.56"). Não aceitar números JSON para dinheiro, separadores localizados, notação científica ou escala superior a duas casas.
- IDs são serializados como strings, mesmo quando a chave interna é numérica.
- Datas civis financeiras usam YYYY-MM-DD; timestamps de acontecimentos que exigem instante usam ISO 8601 com offset na entrada e UTC na persistência. A resposta deve indicar claramente se um campo é data civil ou instante.
- A API nunca recebe do cliente saldos calculados, saldo em aberto, estado derivado de fatura, limite disponível ou projeção diária como valores para persistir. Esses campos são apenas leitura.
- Campos de data prevista/vencimento e data efetiva são distintos. Não inferir um a partir do outro.
- O backend valida proprietário, estado elegível, compatibilidade entre entidades e invariantes financeiros em cada comando. IDs recebidos não provam autorização.

### Comandos e idempotência
- Cada mutação representa uma intenção de domínio explícita (criar/editar operação, registar/editar/remover liquidação, criar transferência, corrigir saldo de abertura, pagar fatura, corrigir pagamento, registar estorno, antecipar prestações, etc.); evitar endpoints genéricos que aceitem qualquer alteração de saldo.
- Comandos financeiros suscetíveis de repetição recebem uma chave de idempotência. A chave é única no âmbito do utilizador e do tipo de comando. Repetir a mesma chave e o mesmo conteúdo não duplica efeitos; repetir a chave com conteúdo diferente devolve conflito.
- A resposta de sucesso devolve o recurso atualizado e os read models diretamente afetados ou uma indicação consistente para os consultar novamente. Não devolver sucesso antes do commit.
- Erros de validação identificam o campo/regra que falhou sem expor dados de outro utilizador. Conflitos concorrentes devem ser distinguíveis de erros de validação.
- Uma falha numa operação multi-registo não pode deixar alterações parciais. O cliente só atualiza a interface após confirmação do servidor.

### Contratos de leitura e read models

A semântica e a propriedade arquitetural de cada read model estão em [08 — Efeitos financeiros e read models](08-efeitos-e-read-models.md). Este documento fecha apenas a forma do contrato externo: campos, filtros aprovados, paginação, ordenação, contexto temporal, drill-down e erros.
- Dashboard, Movimentos, Cartões/Faturas, Rota e Relatórios são contratos de leitura orientados às páginas, não espelhos das tabelas.
- Cada read model deve declarar o contexto temporal usado: situação atual, período selecionado, data efetiva, data prevista ou horizonte de projeção.
- Listagens devem suportar paginação no servidor, ordenação estável e filtros apenas aprovados para a respetiva página. O cursor/página não pode provocar duplicação ou omissão quando vários registos partilham a mesma data; usar desempate estável por ID.
- Detalhes devem devolver a operação de origem, obrigações, liquidações, efeitos e ações permitidas de forma contextualizada, sem expor efeitos técnicos como movimentos independentes.
- Drill-down de Dashboard/Relatórios preserva o período e filtros do total selecionado.
- Rota devolve a sequência diária já calculada pelo servidor; o cliente não recompõe saldos.
- A API futura da aplicação nativa consumirá os mesmos contratos de domínio e read models; a Web V1 usa Inertia e não deve criar uma API REST paralela apenas para uso interno.

### Separação de escrita e leitura
- Mutação e cálculo financeiro pertencem ao backend. React/Inertia apenas envia comandos e apresenta a resposta.
- Read models podem ser calculados por consulta ou materializados, mas devem ser reconstruíveis a partir das tabelas de origem e reconciliáveis por processo técnico.
- Se houver materialização assíncrona no futuro, a interface não pode apresentar um estado antigo como confirmado. A V1 deve manter consistência imediata para as operações financeiras confirmadas; a estratégia concreta de invalidação/reconstrução será fechada na arquitetura.
- Respostas autenticadas/financeiras não devem ser armazenadas em cache genérico da PWA.

## Reaproveitamento aprovado e limites dos contratos anteriores

O utilizador aprovou o reaproveitamento dos padrões técnicos identificados na auditoria do repositório lc-curto/Orbe. Estes elementos orientam a arquitetura V2, sem implicar copiar entidades, endpoints ou comportamentos funcionais antigos:

- MySQL 8.4 LTS com InnoDB como base transacional.
- Montantes financeiros finais em DECIMAL(19,2), aritmética decimal exata e arredondamento HALF UP / HALF AWAY FROM ZERO aplicado uma única vez antes da persistência. Até quatro casas decimais são permitidas exclusivamente em cálculos intermediários. Float/double são proibidos.
- Transações atómicas para operações financeiras multi-registo.
- Idempotência para comandos financeiros suscetíveis de repetição.
- Isolamento por utilizador validado no backend.
- Separação entre operação/obrigação e efeitos financeiros efetivos.
- Saldos e projeções derivados dos registos; read models reconstruíveis e reconciliáveis.

A aplicação Web V2 usa sessão Laravel/Inertia. A futura aplicação React Native deverá consumir a API REST com autenticação API apropriada, na direção atual Sanctum. Não manter uma API REST paralela apenas para comunicação interna da Web.

## Investigação comparativa — Orbe anterior, Orbe V2 e Mobills

**Data de referência da investigação:** 20/12/2026.

### Premissas e fontes

1. **Orbe V2:** prevalecem os documentos funcionais atuais: docs/01-produto.md, docs/02-regras-financeiras.md e docs/03-interface.md. São a autoridade para comportamento e âmbito. As propostas técnicas de docs/04 e os contratos deste documento não podem contrariá-los.
2. **Orbe anterior:** foram consultados README.md, AGENTS.md, docs/06-contratos-api.md, schema SQL, migrations, rotas, models e serviços do repositório lc-curto/Orbe. O README desse repositório identifica 519319cca7b4e278da6048bb3145491204bf18dc como baseline de código escolhida após a PR #37; a branch main recebeu depois consolidações documentais. Os padrões do código anterior são evidência de implementação histórica, não prova de compatibilidade funcional com a V2.
3. **Mobills:** foram consultados artigos públicos da Central de Ajuda oficial. As fontes descrevem o comportamento documentado do produto em datas específicas; não revelam a arquitetura interna nem demonstram que a aplicação use determinada tecnologia. Quando uma capacidade não está documentada, não se presume que exista.
4. **Classificações da matriz:**
   - **Reaproveitar:** padrão técnico ou conceito compatível, sujeito a nova implementação e testes.
   - **Adaptar:** aproveitar apenas a parte compatível; regras, modelo ou contrato precisam de alterações.
   - **Substituir / não reaproveitar:** o comportamento antigo contradiz a V2 ou está fora do escopo.
   - **Investigar:** a documentação V2 ainda não define suficientemente a questão para fechar o contrato.

### Matriz de compatibilidade do Orbe anterior

| Área | Evidência do Orbe anterior | Regra atual da V2 | Decisão |
|---|---|---|---|
| Base de dados | MySQL/InnoDB, FKs, constraints, índices e transações. | MySQL 8.4 LTS/InnoDB aprovado. | **Reaproveitar padrões**, rever cada constraint e índice no novo modelo. |
| Precisão monetária | Schema e models antigos persistem DECIMAL(19,4); os serviços usam BCMath com escala 4. | Valores financeiros finais DECIMAL(19,2); até quatro casas apenas em cálculos internos; Brick Math; HALF UP. | **Substituir.** Não transportar colunas, casts, payloads ou exemplos de quatro casas como contratos finais. |
| Operação e efeito financeiro | Modelos Operation e FinancialEntry; uma operação pode ter vários lançamentos e destinos explícitos. | V2 separa operação/obrigação, cada liquidação e efeitos financeiros, preservando pagamentos e recebimentos individuais. | **Adaptar.** É um precedente conceptual útil, mas não copiar a relação física 1:N antiga como se já satisfizesse Settlements. |
| Despesas/receitas comuns | BasicOperationService cria operação PENDING sem conta ou REALIZED com uma conta e um único lançamento efetivo. A confirmação transforma a operação pendente em realizada. | Uma operação pode receber liquidações parciais, múltiplas e antecipadas, cada uma com valor, conta e data efetiva próprios. A edição/exclusão preserva as liquidações já realizadas. | **Substituir o fluxo de liquidação.** O serviço antigo não suporta várias liquidações de uma despesa/receita comum; o novo modelo precisa de registos de liquidação independentes. |
| Edição/exclusão de compromissos | O serviço antigo substitui operações realizadas e invalida os lançamentos antigos. | A V2 preserva factos efetivos e altera/remove apenas o compromisso e o saldo ainda não liquidado; correções de liquidações atuam sobre a própria liquidação. | **Adaptar profundamente.** Não usar SUPERSEDED/CANCELLED como substituto automático do comportamento funcional V2 nem apagar efeitos confirmados. |
| Alocação de pagamentos | PaymentAllocationService distribui um pagamento por obrigações de fatura e exige que a soma das alocações corresponda ao lançamento de liquidação. | V2 precisa de preservar a associação e o valor de cada liquidação à obrigação correspondente, também fora dos cartões. | **Reaproveitar o conceito**, generalizando-o para todas as obrigações e mantendo a precisão de duas casas. |
| Saldos de contas | AccountBalanceService deriva saldos de lançamentos realizados; não mantém o saldo como fonte independente. | Saldo calculado a partir dos efeitos efetivos; contas arquivadas saem do consolidado, sem apagar histórico. | **Reaproveitar o princípio**, reescrever consultas e regras de inclusão de contas segundo V2. |
| Arquivamento de contas | O modelo antigo tem estado da conta e preserva lançamentos associados. | Arquivar exclui saldo próprio do consolidado/Rota, mas não elimina operações pendentes nem valores a receber; novas liquidações exigem conta ativa. | **Adaptar e testar.** A projeção de compromissos não pode depender da conta arquivada continuar ativa. |
| Saldo de abertura de conta | A referência antiga contém operações/lançamentos e serviços de saldo, mas o modelo de correção de abertura não corresponde integralmente à regra V2 documentada. | O registo original `ACCOUNT_OPENING_BALANCE` pode ser corrigido ou removido; saldos e Rota são recalculados nos períodos afetados, sem movimento compensatório e preservando outros acontecimentos reais. | **Adaptar.** Modelar correção/remoção do registo original e reconstrução dos read models; manter rastreabilidade técnica sem expor auditoria contabilística na interface. |
| Categorias | A tabela antiga separa tipo da operação (nature) e classificação, mas não apresenta relação parent_id/modelo de subcategorias nos models e migrations consultados. A classificação foi adicionada posteriormente e podia ser nula. | Tipo DESPESA/RECEITA, natureza FIXA/VARIÁVEL obrigatória, categoria principal e subcategoria opcional num único nível; classificação independente em cada nó. | **Adaptar o domínio e substituir o schema.** Não reutilizar o campo antigo nature com a semântica de tipo, nem assumir que a categoria antiga já suporta hierarquia. |
| Gestão de categorias | O sistema antigo tinha categorias arquiváveis, classificação e chaves de sistema. | Arquivamento preserva histórico; exclusão definitiva exige ausência de movimentos; reclassificação individual ou em conjunto não altera efeitos financeiros. | **Reaproveitar arquivamento como conceito; adaptar o resto.** A V2 proíbe que a exclusão de categoria elimine movimentos. |
| Recorrências | RecurrenceSchedule e RecurrenceOccurrence, geração idempotente, unicidade por programação/data e ações para ocorrência isolada ou ocorrência e seguintes. Código antigo suporta DAILY, WEEKLY e MONTHLY; alterações em massa incidem em pendentes, não em todas as realizadas. | Recorrências apenas para despesas/receitas; frequências semanal, mensal e anual. A V2 define âmbitos somente esta, esta e futuras, ou todas; liquidações efetivas permanecem e apenas o saldo não liquidado pode mudar. | **Adaptar profundamente.** Reaproveitar programação/ocorrência e geração idempotente; substituir frequências e semântica de edição/exclusão. Recorrências de transferências não fazem parte da V2. |
| Transferências | TransferService modela duas pernas, entrada e saída, com estados independentes; admite uma perna realizada e outra pendente e oferece confirmação por perna. | V1 só permite transferências efetivas entre duas contas distintas e ativas. Duas pernas de igual valor/data são uma operação atómica; sem futuro, recorrência ou estados independentes. Correção/remoção atua sobre a operação inteira. | **Adaptar.** Reaproveitar o padrão de duas pernas e atomicidade; eliminar confirmação por perna e semântica de transferências futuras. |
| Parcelamentos fora do cartão | InstallmentPlan e Installment geram uma operação por prestação. O pagamento antigo é integral; o reajuste preserva a quantidade futura e altera valor restante e próxima data. | V2 permite pagamento parcial/múltiplo por prestação, preserva a parte paga, altera saldo e quantidade de prestações restantes, calendário e periodicidade. | **Adaptar profundamente.** O modelo de prestação individual é útil, mas a lógica de pagamento e reconfiguração antiga é insuficiente. |
| Compras parceladas no cartão | PurchaseService distribui prestações por faturas e cria alocações/obrigações; o backend calcula o calendário e a distribuição. | V2 mantém a compra ligada às prestações e faturas; cada prestação é tratada segundo regras próprias e pode ser editada individualmente mesmo após faturação. | **Reaproveitar o conceito de distribuição**, reconstruindo entidades, transições e contratos para as regras da V2. |
| Pagamentos de fatura | CardInvoicePaymentService suporta pagamentos parciais e alocações individuais, com idempotência e reversões. PaymentReversalAllocation relaciona a reversão com as alocações originais. | V2 aceita vários pagamentos parciais/antecipados e permite uma única ação de interface «Corrigir pagamento»: corrigir/remover se não houve saída efetiva; registar reversão ligada se o dinheiro saiu e voltou. Reversões parciais/múltiplas são limitadas ao valor ainda não revertido. | **Reaproveitar o padrão de alocação/reversão e adaptar.** Preservar pagamento e alocações originais numa reversão real; associar entrada à conta e data em que o dinheiro voltou. Manter correção de erro sem movimento compensatório. |
| Estado e ciclo de fatura | Modelo antigo usa estados de ciclo como PLANNED, OPEN e CLOSED e deriva valores de obrigações/alocações; o tratamento de crédito pode manter saldo negativo na fatura. | V2 tem estados calculados ABERTA, FECHADA, EM ATRASO e PAGA. Não existe reabertura manual nem estado PARCIALMENTE PAGA. Saldo credor fica no cartão, não torna a obrigação da fatura negativa. | **Substituir o cálculo de estado e saldo.** Não copiar enums nem a semântica de saldo negativo por fatura. |
| Estornos de cartão | PurchaseRefundService aceita destino INVOICE ou ACCOUNT e associa a devolução a ações KEEP/REDUCED/CANCELLED que podem ajustar prestações futuras. O crédito excedente podia ficar na fatura selecionada, sem transporte automático. | V2 regista estorno como crédito na fatura/ciclo escolhido; cancelamento de prestações futuras é ação separada. Créditos excedentes ficam no cartão e são transportados para faturas seguintes. Não há entrada bancária nem receita por estorno de cartão. | **Substituir o contrato de devolução.** Não transportar ACCOUNT como destino de estorno de cartão nem acoplar o estorno à redução/cancelamento automático do plano. |
| Correção de compra e prestação faturada | PurchaseCancellationService bloqueia cancelamento simples quando a fatura está fechada; os contratos antigos condicionam edição/exclusão à situação da fatura. | V2 permite corrigir/remover compra lançada por engano e editar individualmente prestação faturada, mesmo em fatura fechada ou paga, preservando pagamentos já efetuados. | **Substituir as restrições antigas.** Ações de correção, edição de prestação e estorno têm semânticas distintas. |
| Antecipação de prestações no cartão | O código antigo consultado não apresenta um agregado/serviço independente de antecipação com edição e cancelamento. No Mobills, a documentação diz que a antecipação confirmada não pode ser desfeita. | V2 exige antecipação contígua, destino anterior aos ciclos originais, desconto opcional e possibilidade de editar ou cancelar, preservando pagamentos. | **Novo fluxo/domínio V2.** Não copiar a irreversibilidade documentada do Mobills nem inventar reutilização de serviços antigos de estorno. |
| Saldo inicial e reconstrução de dívida de cartão | O Orbe anterior tem CardOpeningBalance, distribuições por fatura e metadados para reconstrução de compras/prestações. | V2 permite combinar compras anteriores identificadas e saldo anterior não identificado; todos os valores reconstruídos são obrigações pendentes. Pagamentos anteriores não são aceites no fluxo. | **Adaptar e reaproveitar os conceitos.** Reutilizar como referência CardOpeningBalance, distribuição por fatura, reconstrução de compras/prestações e atomicidade; adaptar o modelo para aceitar saldo não identificado e garantir estado PENDING. Não transportar pagamentos/alocações históricas para a reconstrução. |
| Rota Financeira | FinancialRouteReadService calcula uma sequência de até 24 meses a partir de saldos, operações pendentes, ocorrências e saldo em aberto de faturas. | V2 define recomposição diária retroativa após cada liquidação, com cada parcela na data efetiva e apenas o saldo ainda aberto na data original. Horizonte configurável até 24 meses. | **Reaproveitar o princípio de read model derivado; adaptar o cálculo e os dados de entrada.** Não copiar o serviço sem testes específicos para liquidações parciais, múltiplas, antecipadas e tardias. |
| Dashboard | Existe DashboardReadService e um contrato agregado antigo. | V2 já define blocos, períodos e distinção entre situação atual e análise mensal. | **Reaproveitar a separação de leitura**, definir novo payload segundo docs/03; não copiar o contrato agregado antigo. |
| Relatórios | Não foi encontrado um serviço dedicado de relatórios no inventário de serviços do backend antigo; a V2 define três relatórios e regras próprias de agregação. | Despesas, Receitas e Receitas versus Despesas, com drill-down, categorias arquivadas e natureza Fixa/Variável. | **Novo read model e contratos.** Não assumir que os endpoints antigos de operações são suficientes para relatórios. |
| Perfil, preferências e timezone | User antigo expõe essencialmente nome, e-mail e password; não contém as preferências V2 de moeda, aparência, visibilidade e timezone IANA. | V2 exige preferências persistidas por utilizador, timezone IANA estável entre dispositivos e perfil mínimo. | **Novos contratos e persistência.** Mapear Fortify para 2FA; não copiar o fluxo antigo de autenticação Web. |
| Autenticação e superfície REST | API antiga usa Sanctum para a aplicação anterior. | Web V2 usa sessão Laravel/Inertia; Sanctum é direção para o futuro cliente mobile. | **Substituir na Web.** A API REST futura deve ser definida para clientes independentes, não mantida só para o frontend Inertia. |
| Testes | Existem testes de atomicidade, concorrência, integridade, pagamentos, estornos, cartões, recorrências e transferências. | V2 mantém essas exigências, mas os cenários e resultados esperados mudaram. | **Reaproveitar classes de risco e casos de teste como checklist**, reescrever fixtures, cálculos e expectativas conforme as regras V2. |

### Leitura da documentação oficial do Mobills

A documentação consultada é útil como referência de utilização e de comportamento observável, mas não substitui as decisões do Orbe V2.

| Área | Comportamento documentado do Mobills | Confronto com a V2 |
|---|---|---|
| Saldos e previsão | O saldo atual é calculado a partir dos saldos iniciais das contas ativas, entradas e saídas efetivas e transferências. O saldo previsto parte do saldo atual e considera receitas e despesas pendentes; a documentação também chama atenção para lançamentos pendentes em datas passadas e efetivados em datas futuras. | **Referência útil, não fórmula a copiar.** A Rota V2 trabalha dia a dia e recompõe retroativamente a sequência quando uma liquidação é registada depois da data prevista. |
| Saldo diário | A documentação descreve cálculo diferente para passado e futuro: passado considera efeitos efetivados; futuro considera os lançamentos previstos. | **Compatível no princípio de distinguir efetivo e previsto.** V2 exige adicionalmente preservar o vencimento original e transferir cada parcela liquidada para a data efetiva, inclusive na recomposição histórica. |
| Contas arquivadas | Arquivar mantém as transações visíveis no histórico; para voltar a analisar a projeção de saldo da conta, o artigo orienta desarquivá-la. | **Diferença funcional.** V2 retira o saldo de uma conta arquivada do consolidado/Rota, mas mantém obrigações e valores a receber pendentes projetados nas respetivas datas. |
| Ajuste de saldo | O Mobills documenta duas alternativas: criar um lançamento de reajuste (receita ou despesa) ou alterar o saldo inicial, o que modifica o saldo dos meses passados até hoje. | **Não copiar a edição retroativa do saldo inicial.** A V2 trata o saldo de abertura como registo financeiro histórico; qualquer correção deve respeitar as regras de integridade e rastreabilidade, sem reescrever silenciosamente o passado. |
| Despesas e receitas comuns | O formulário documentado contém valor, categoria, conta e indicação pago/recebido ou pendente; campos adicionais incluem descrição, observação, anexos, tipo fixo/repetido, tags e lembrete individual. | **Aproveitar a clareza do formulário como referência.** O modelo V2 exige categoria ativa e trata cada liquidação separadamente. Tags estão excluídas; lembretes V2 seguem elegibilidade por obrigação, não um lembrete arbitrário por lançamento. |
| Fixo/repetido versus Fixa/Variável | No Mobills, fixo significa repetir mensalmente sem quantidade definida; repetido permite quantidade e período. | **Não confundir semânticas.** Na V2, FIXA/VARIÁVEL é natureza analítica obrigatória da categoria; recorrência é uma configuração independente da operação. |
| Categorias | O Mobills documenta categorias de despesas/receitas e subcategorias, com movimentos que podem ser movidos entre categorias e subcategorias. A categorização é manual. | **Referência compatível** para hierarquia simples, seleção manual e reclassificação. A V2 acrescenta natureza fixa/variável independente em cada nó e proíbe excluir categorias que tenham movimentos associados. |
| Exclusão de categoria | A documentação do Mobills alerta que excluir uma subcategoria/categoria pode excluir as transações associadas. | **Contrário à V2.** A V2 bloqueia a exclusão definitiva enquanto houver movimentos associados; arquivar ou reclassificar é a alternativa. |
| Tags | O Mobills disponibiliza tags adicionais às categorias. | **Fora do âmbito.** Tags estão expressamente excluídas da V1 do Orbe. |
| Compras no cartão | A documentação de cartão manual permite registar valor total, data de compra, descrição, cartão, fatura e número de prestações; cada prestação aparece na fatura correspondente. | **Referência útil** para o fluxo de compra e distribuição por fatura. V2 mantém a compra e as prestações ligadas, com correção/estorno/edição de prestação definidos separadamente. |
| Data de despesa no cartão | Um artigo do Mobills informa que as despesas de cartão aparecem na lista geral na data do pagamento da fatura e que a compra pode ser consultada pela sua data na fatura. O artigo identifica esse comportamento como regime de caixa. | **Não copiar automaticamente a apresentação por caixa.** V2 distingue compra, obrigação da fatura e pagamento bancário; relatórios e Rota seguem as regras expressas em docs/02. |
| Pagamento parcial de fatura | O artigo atualizado em 27/10/2026 descreve o exemplo de uma fatura de R$700 paga em R$500: a fatura fecha e os R$200 restantes são lançados como nova despesa na fatura seguinte. Também informa que as despesas são agrupadas num único lançamento “Pagamento Parcial”, que só é permitido um pagamento parcial por fatura e que o sistema não distingue quais compras foram pagas ou ficaram pendentes. | **Diferença crítica.** V2 preserva o saldo na fatura original, admite pagamentos individuais múltiplos e não agrupa as compras num lançamento que destrua a distinção por obrigação. |
| Pagamento antecipado de fatura | O Mobills permite pagamentos antes do fechamento; podem existir vários, e crédito excedente pode ser transferido para a próxima fatura. | **Compatível apenas no resultado geral de crédito transportado.** V2 distingue o pagamento da fatura da antecipação de prestações, com contratos e efeitos próprios. |
| Antecipação de prestações | O Mobills permite escolher a partir da primeira prestação, a quantidade a antecipar, a fatura destino e um desconto; a documentação informa que a antecipação confirmada não pode ser desfeita. | **Referência de fluxo**, mas V2 define destino anterior a todas as prestações selecionadas, seleção contígua e ações de editar/cancelar. A irreversibilidade do Mobills não se aplica. |
| Edição de compras em cartão | A documentação do Mobills indica que, em cartão manual, editar uma despesa depende de a fatura estar aberta; numa fatura paga, recomenda reabrir. A exclusão também é condicionada pelo estado da fatura. | **Contrário à flexibilidade aprovada na V2.** O Orbe permite corrigir compra lançada por engano e editar o valor de prestação faturada mesmo depois de fatura fechada ou paga, sem reabertura e preservando pagamentos. |
| Estorno de cartão | O Mobills permite lançar um crédito diretamente na fatura escolhida. | **Referência para a ação explícita de crédito.** V2 mantém a ligação à compra, suporta estornos parciais/múltiplos, edição do destino e transporte do saldo credor; estorno não cancela automaticamente prestações futuras. |
| Recorrências | O Mobills diferencia transação fixa (repetição mensal) e repetida (número e período definidos). Ao editar, documenta “somente esta”, “todas as pendentes” e “todas, incluindo efetivadas”. | **Referência de seleção de âmbito**, mas V2 usa frequências semanal, mensal e anual e preserva liquidações efetivas, alterando apenas o saldo ainda não liquidado. |
| Lembretes | A documentação consultada descreve lembretes individuais para despesas/receitas comuns, com dia e hora, disponíveis em Android/iOS; o próprio artigo exclui lançamentos fixos e parcelados. As notificações do Mobills Web documentadas são sobretudo atualizações da conta, cartão automático ou assinatura. | **Não transportar a regra.** V2 define lembretes de obrigações pendentes, incluindo faturas, recorrências e prestações; canais, antecedência e frequência continuam pendentes. |
| Transferências | A transferência comum documentada não aceita data futura e pode deixar saldo negativo na conta de origem. O Mobills também documenta transferências fixas geradas mensalmente. | **Referência conceptual de duas contas, não de ciclo de vida.** V2 só permite transferências efetivas, atómicas e não recorrentes; as duas pernas são inseparáveis. |
| Planejamento mensal | O Mobills tem uma área Planejamento com despesas pagas, previstas e excedentes. | **Fora do âmbito.** O planejamento mensal foi excluído do Orbe V2. |
| Sincronização | A documentação descreve a Web como base principal dos dados na nuvem e os dispositivos móveis como clientes que sincronizam. Alerta para não terminar sessão antes de confirmar que dados locais foram sincronizados. | **Referência para centralidade do servidor, não para replicar a sincronização local.** A PWA V2 não executa operações financeiras offline e não pode apresentar dados financeiros em cache como atuais. |
| PWA/offline | A documentação consultada confirma notificações do navegador e sincronização Web/mobile, mas não confirma que o Mobills Web seja uma PWA instalável nem documenta offline completo. | **Sem conclusão tecnológica sobre Mobills.** A PWA do Orbe deriva dos requisitos próprios já aprovados, não de uma alegada implementação PWA do concorrente. |

### Conclusões da investigação

1. O maior valor técnico reaproveitável do Orbe anterior está nos padrões de transações atómicas, isolamento por utilizador, idempotência, locks, FKs/constraints, alocações e read models derivados. O modelo físico e os serviços antigos não são um ponto de partida direto.
2. O maior conflito funcional do Orbe anterior está na liquidação: operações comuns antigas têm um único lançamento realizado; V2 exige liquidações parciais/múltiplas por operação, mantendo cada uma com valor, conta e data.
3. O modelo antigo de cartões tem conceitos úteis — compra, prestação, fatura, pagamento e alocação — mas não implementa a semântica V2 de saldo credor transportável, edição de prestação faturada e separação entre estorno e cancelamento futuro.
4. A regra de pagamento parcial do Mobills é explicitamente diferente da V2 e não deve ser copiada: a V2 não transfere o saldo não pago para a próxima fatura nem agrupa as compras num pagamento parcial genérico.
5. A interface do Mobills pode continuar a orientar a experiência mobile-first e a clareza dos formulários, mas as regras financeiras, a arquitetura de estado e as ações devem seguir docs/01–03 do Orbe.
6. Tags, planejamento mensal, transferências recorrentes, lembretes individuais de hora e a integração automática de cartões por Open Finance não devem ser adicionados por comparação com o Mobills: não pertencem ao âmbito V1 atualmente aprovado.
7. A existência de código antigo ou de documentação do Mobills nunca é suficiente para declarar uma funcionalidade V2 concluída. A decisão final continua nos documentos funcionais V2.

### Lacunas que permanecem antes de fechar os contratos

- **Contratos de comandos financeiros:** primeira especificação organizada em `09 — Contratos de comando`. Faltam fechar os campos obrigatórios/opcionais com os formulários de `03`, envelope externo, códigos estáveis de erro e revisão final.
- **Read models:** fechar payloads concretos de Dashboard, Movimentos, Cartões/Faturas, Rota e Relatórios, incluindo filtros aprovados, paginação, ordenação estável, drill-down e consistência após mutações.
- **API da futura aplicação nativa:** confirmar estratégia Sanctum, versionamento e envelope de erros/respostas quando os contratos de domínio estiverem definidos. A Web V1 continua em Inertia; não criar API REST paralela para a própria Web.
- **Notificações:** permanecem pendentes os canais, antecedência, frequência de repetição e preferências. O âmbito de eventos elegíveis está aprovado.

### Referências oficiais do Mobills consultadas

- Saldos atual, previsto e diário — atualização indicada pela Central: 31/10/2026. https://ajuda.mobills.com.br/artigo/360050436554-como-sao-calculados-os-saldos-no-mobills-saldo-atual-previst.html
- Pagamento parcial, adiantado e total — atualização indicada: 27/10/2026. https://ajuda.mobills.com.br/artigo/360051948374-qual-a-diferenca-entre-pagamento-parcial-adiantado-e-total.html
- Pagar fatura — atualização indicada: 19/10/2026. https://ajuda.mobills.com.br/artigo/360052894033-como-pagar-uma-fatura-do-cartao-de-credito.html
- Antecipar prestações no cartão — atualização indicada: 22/10/2026. https://ajuda.mobills.com.br/artigo/4405267061787-como-antecipar-parcelas-no-cartao-de-credito.html
- Criar compra parcelada no cartão manual — atualização indicada: 22/10/2026. https://ajuda.mobills.com.br/artigo/44243003508123-como-criar-uma-transacao-parcelada-no-cartao-de-credito-manu.html
- Editar despesa do cartão — atualização indicada: 28/08/2026. https://ajuda.mobills.com.br/artigo/360052041174-como-editar-uma-despesa-de-cartao-de-credito.html
- Lançar estorno na fatura — atualização indicada: 24/10/2026. https://ajuda.mobills.com.br/artigo/360051795334-como-lancar-um-estorno-na-fatura-do-cartao.html
- Categorias — atualização indicada: 20/08/2026. https://ajuda.mobills.com.br/artigo/360051317613-como-criar-categorias-para-despesas-e-receitas.html
- Arquivar/excluir subcategoria — atualização indicada: 25/05/2026. https://ajuda.mobills.com.br/artigo/19450459978651-como-arquivar-desarquivar-ou-excluir-uma-subcategoria.html
- Mover lançamentos entre categorias — atualização indicada: 23/09/2026. https://ajuda.mobills.com.br/artigo/360051410573-como-mover-lancamentos-entre-categorias-e-subcategorias.html
- Editar recorrência — atualização indicada: 26/09/2026. https://ajuda.mobills.com.br/artigo/360049600313-como-editar-uma-receita-despesa-fixa-ou-repetida.html
- Lembretes de despesas/receitas — atualização indicada: 29/08/2024. https://ajuda.mobills.com.br/artigo/360051910393-como-ativar-um-lembrete-de-despesa-receita.html
- Transferências entre contas — atualização indicada: 23/07/2026. https://ajuda.mobills.com.br/artigo/360050819754-como-registrar-transferencia-entre-contas.html
- Arquivar contas — atualização indicada: 29/08/2024. https://ajuda.mobills.com.br/artigo/360050781854-como-arquivar-uma-conta.html
- Ajustar saldo — atualização indicada: 22/10/2026. https://ajuda.mobills.com.br/artigo/360051071313-como-ajustar-meu-saldo.html
- Sincronização — atualização indicada: 05/11/2026. https://ajuda.mobills.com.br/artigo/360052096654-minhas-transacoes-nao-estao-sincronizando-o-que-devo-fazer.html
- Notificações do navegador — atualização indicada: 07/08/2024. https://ajuda.mobills.com.br/artigo/8317667219995-como-habilitar-notificacoes-do-navegador.html
- Data de despesa no cartão/regime de caixa — atualização indicada: 21/09/2026. https://ajuda.mobills.com.br/artigo/360051942134-despesas-do-cartao-de-credito-aparecem-no-dia-do-vencimento.html
- Planejamento mensal — atualização indicada: 2026. https://ajuda.mobills.com.br/artigo/17042787020443-entendendo-melhor-o-planejamento-mensal.html

Esta investigação é uma referência de desenho e compatibilidade. Não autoriza migrations, endpoints ou implementação funcional e não altera as decisões V2 aprovadas.

## Antes de definir ou alterar endpoints
1. Consultar contratos e documentação do Orbe anterior.
2. Identificar incompatibilidade real com os requisitos aprovados do V2.
3. Propor a alteração e explicar impacto.
4. Obter decisão quando a alteração mudar comportamento de produto.
5. Atualizar este documento e testes de contrato.

Não inventar endpoints, payloads, estados ou campos antes de conhecer os contratos relevantes.
