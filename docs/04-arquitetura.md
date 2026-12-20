# 04 — Arquitetura

## Direção
Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

A fundação do projeto será criada a partir do **Laravel React Starter Kit oficial**, e não de uma instalação Laravel vazia com React/Inertia adicionados manualmente.

Responsabilidades:
- Laravel: regras financeiras, validações, autorização, persistência e cálculos.
- React/TypeScript: estado de interface e apresentação.
- Inertia: integração entre rotas/controllers Laravel e páginas React.
- MUI: componentes e tema da interface.
- Read models: fornecer dados derivados e projeções de forma consistente.
- MySQL: persistência transacional.

Uma única fonte de verdade para efeitos financeiros.

## Fundação do projeto — decisão aprovada
Usar o **Laravel React Starter Kit oficial com Inertia** como ponto de partida.

Documentação oficial:
- [Laravel 13 — Starter Kits](https://laravel.com/php/docs/starter-kits)
- [Laravel — React Starter Kit](https://laravel.com/starter-kits)
- [Laravel — Inertia](https://laravel.com/inertia)

O Starter Kit fornece a estrutura inicial Laravel + React + Inertia, TypeScript, Vite e o fluxo de autenticação (registo, login, recuperação de palavra-passe e verificação de email), além de páginas/layouts iniciais e workflows de qualidade. A estrutura gerada deve ser inspecionada e adaptada, não mantida cegamente.

### Adaptação obrigatória para MUI
O Starter Kit React oficial inclui Tailwind CSS e shadcn/ui. O Orbe V2 **não adotará shadcn/ui como biblioteca de componentes**: a biblioteca visual principal será Material UI 9 com Emotion.

Na adaptação:
- preservar a fundação Laravel, React, Inertia, TypeScript, Vite e os fluxos de autenticação úteis;
- substituir componentes e padrões visuais shadcn/ui por componentes MUI;
- não misturar duas bibliotecas de componentes;
- remover Tailwind e configurações/dependências associadas se não forem necessárias após a adaptação; não manter uma segunda estratégia de estilização sem motivo concreto;
- substituir as páginas e layouts genéricos do Starter Kit pela experiência Orbe definida em 03 — Interface;
- rever o CI fornecido pelo Starter Kit e ajustá-lo às ferramentas e comandos efetivamente adotados no projeto.

A autenticação e os recursos de conta fornecidos pelo Starter Kit devem ser aproveitados quando compatíveis com os requisitos do Orbe, evitando reimplementar boilerplate. Não adotar automaticamente funcionalidades visuais ou de produto que não façam parte do escopo aprovado.

## Stack proposta
Direção técnica:
- Laravel 13;
- React 19;
- TypeScript;
- Inertia.js 3;
- Material UI 9;
- Emotion;
- MySQL 8.4 LTS;
- MUI X Charts Community;
- Laravel Excel para futuras exportações;
- V1: aplicação web React/TypeScript/Inertia entregue também como PWA instalável.
- Evolução futura: aplicação mobile nativa com React Native + Expo + TypeScript, sem substituir a PWA nem duplicar as regras financeiras.
- A futura aplicação nativa consumirá a mesma API/backend Laravel e respeitará os mesmos contratos, regras de domínio, autorização e fonte única de verdade. A partilha de tipos, validações não sensíveis ao ambiente e lógica de apresentação independente de plataforma poderá ser avaliada; não pressupor partilha de componentes MUI/React DOM com React Native.
- React Native/Expo não faz parte do escopo de implementação da V1; manter a arquitetura e os contratos preparados para essa evolução, sem antecipar infraestrutura ou abstrações que não tenham necessidade atual.

A documentação oficial consultada para o Laravel React Starter Kit confirma a combinação React 19, TypeScript e Inertia 3. As versões exatas de Laravel, MUI, Emotion, MySQL e bibliotecas auxiliares devem ser validadas por compatibilidade no momento de criar a fundação. Não presumir que todas as versões propostas são automaticamente compatíveis.

## Autenticação
- Web: sessões Laravel.
- Futura API mobile: tokens Sanctum.
- Reutilizar Laravel Fortify, já integrado no Laravel React Starter Kit, para autenticação, recuperação de palavra-passe, verificação de e-mail e autenticação de dois fatores.
- 2FA faz parte da V1 como opção voluntária por utilizador; não é obrigatório para utilizar a aplicação.
- Configurar o mecanismo Fortify com confirmação do código TOTP antes de considerar a ativação concluída e confirmação da palavra-passe para ativar ou desativar a proteção.
- Reutilizar a geração e gestão de códigos de recuperação do Fortify.
- O Fortify fornece backend, rotas e lógica, não a interface visual. Implementar apenas a experiência React/MUI necessária para configuração, confirmação, desativação e gestão dos códigos de recuperação.
- Não desenvolver mecanismos próprios de 2FA nem adicionar outra biblioteca de autenticação para esse efeito.

### Perfil de utilizador
- O perfil de acesso da V1 contém apenas nome de apresentação e e-mail.
- Reutilizar os mecanismos de conta do Starter Kit sempre que compatíveis; não criar um subsistema de perfil independente.
- Uma alteração do e-mail só substitui o endereço de acesso atual depois da confirmação do novo endereço, aproveitando o fluxo de verificação de e-mail existente.
- Não introduzir campos pessoais adicionais sem decisão de produto.

## Frontend
- React + TypeScript + Inertia.
- MUI como biblioteca principal.
- Emotion para estilos.
- Implementar os modos Claro/Escuro com `colorSchemes` do MUI e CSS theme variables; manter uma única identidade visual e tokens semânticos partilhados entre os dois esquemas.
- Usar o modo `system` do MUI para o modo Automático, acompanhado por `prefers-color-scheme`; expor ao utilizador os rótulos Claro, Escuro e Automático.
- Guardar a escolha (`light`, `dark` ou `system`) como preferência do utilizador no backend, para persistir e sincronizar entre sessões/dispositivos. Não depender apenas do `localStorage` como fonte de verdade da preferência autenticada.
- Persistir no backend a preferência global de visibilidade dos valores por utilizador, disponibilizando-a à interface autenticada e sincronizando-a entre sessões/dispositivos. Para novos utilizadores, o estado inicial é de valores visíveis. O ícone de olho no Dashboard é o controlo de interface para alternar a preferência; não deve existir um controlo equivalente em Preferências. O estado local pode refletir a preferência para interação imediata, mas não será a sua única fonte de verdade.
- Ocultar valores é exclusivamente uma regra de apresentação; não alterar cálculos, dados financeiros, saldos nem respostas financeiras do backend.
- Integrar a preferência persistida com o mecanismo de armazenamento/estado de cor do MUI. Garantir que o modo inicial e a hidratação não produzam flash de tema incorreto; quando aplicável, alinhar `InitColorSchemeScript` e `ThemeProvider` com a mesma predefinição Automático.
- A paleta escura deve ser desenhada como esquema próprio, preservando hierarquia, cor da marca e semântica de estados; verificar contraste e legibilidade, sem inverter cores mecanicamente.
- Não introduzir React Router, Redux ou Zustand sem necessidade arquitetural demonstrável.
- Não criar design system independente; definir tema MUI e componentes de domínio estritamente necessários.

## Reaproveitamento aprovado da auditoria do Orbe anterior

O utilizador aprovou o reaproveitamento dos padrões técnicos identificados na auditoria do repositório `lc-curto/Orbe`. Estes elementos passam a ser decisões de arquitetura da V2, sem implicar copiar entidades, endpoints ou comportamentos funcionais antigos:

- **MySQL 8.4 LTS com InnoDB** como base de dados transacional.
- **Montantes financeiros registados em DECIMAL(19,2)** e aritmética decimal exata. Cálculos intermediários podem usar até quatro casas decimais quando necessário; essa precisão é exclusivamente interna e nunca pode ser apresentada na interface/API nem persistida como montante financeiro final. O método canónico é **HALF UP / HALF AWAY FROM ZERO**. Arredondar uma única vez no limite de criação do montante financeiro definitivo, preservar exatamente o total em divisões/parcelamentos e aplicar a regra explicitamente no backend antes da persistência. É proibido utilizar float/double nos cálculos financeiros.
- **Transações atómicas** para operações financeiras que envolvam múltiplos registos; validações e verificações de integridade devem ocorrer no contexto transacional adequado.
- **Idempotência** nos comandos financeiros suscetíveis de repetição, para impedir duplicação de efeitos.
- **Isolamento por utilizador** aplicado e validado no backend em todas as consultas e mutações; nunca confiar apenas nos IDs enviados pelo cliente.
- **Separação entre operação/obrigação e efeitos financeiros efetivos**, preservando a distinção entre o compromisso e cada pagamento/recebimento/liquidação.
- **Saldos e projeções derivados dos registos financeiros**; qualquer read model ou materialização deve ser reconstruível, reconciliável e não pode tornar-se fonte de verdade independente.

Os contratos antigos permanecem referência para análise individual, não migração direta. Não copiar automaticamente endpoints, payloads, estados ou entidades que possam divergir das regras funcionais aprovadas para a V2.

**Política de timezone:** a auditoria anterior identificou a ausência de preferência por utilizador e o uso de UTC como fallback. A V2 adota a política própria especificada nesta documentação: timezone IANA detetado no primeiro acesso, persistido por utilizador e configurável manualmente em Preferências.

A documentação e o schema do repositório `lc-curto/Orbe` foram consultados como referência para a Fase 6. Os seguintes padrões técnicos são candidatos a reaproveitamento, sujeitos à compatibilidade com as regras da V2:
- MySQL 8.4 LTS/InnoDB como base transacional; coerente com a direção atual da V2.
- Modelo de operação separado dos lançamentos/efeitos financeiros, com destino explícito e integridade referencial; útil como referência para preservar a distinção entre obrigação e liquidação.
- Operações financeiras multi-registo executadas atomicamente, com validações dentro da transação, locks em ordem consistente e idempotência para comandos que podem ser repetidos.
- Saldos e projeções derivados dos registos financeiros; qualquer materialização/cache deve ser reconstruível e reconciliável.
- Isolamento por utilizador validado no servidor, sem confiar nos IDs enviados pelo cliente.
- A referência ARC-003 do Orbe anterior utilizava DECIMAL(19,4). Na V2, os montantes financeiros finais usam DECIMAL(19,2); até quatro casas podem ser usadas apenas em cálculos intermediários, nunca na interface/API nem como valor financeiro final persistido. O arredondamento aprovado é HALF UP / HALF AWAY FROM ZERO, com preservação exata dos totais em distribuições e parcelamentos.

Não copiar diretamente endpoints, payloads, estados ou entidades do Orbe anterior. O contrato antigo foi desenvolvido por fases e contém comportamentos que não correspondem necessariamente às regras V2 já aprovadas. A reutilização exige matriz explícita de compatibilidade.

**Finding de datas/timezone:** a documentação anterior regista que o timezone por utilizador não estava implementado e que UTC era usado como fallback técnico. A V2 não deve herdar silenciosamente essa limitação: antes de fechar contratos que dependam de 'hoje', vencimento, fecho de fatura ou recomposição diária da Rota, definir uma política canónica de timezone e de datas civis.

## Timezone e datas civis
- No primeiro acesso, detetar o timezone IANA do dispositivo/navegador e persistir o resultado no perfil do utilizador. Se a deteção não estiver disponível ou devolver um identificador inválido, usar um fallback técnico explícito e solicitar/permitir a escolha em Preferências; não inferir a localização geográfica.
- Expor em Mais → Configurações → Preferências o timezone atual e uma seleção manual pesquisável baseada na lista IANA suportada pelo runtime. Disponibilizar a ação explícita para detetar novamente o timezone do dispositivo.
- O timezone é uma preferência por utilizador, sincronizada entre sessões e dispositivos. Uma mudança de dispositivo, rede ou localização não altera a preferência persistida automaticamente.
- A seleção manual substitui o valor anterior e passa a ser a referência para datas civis, limites de 'hoje', vencimentos e agrupamentos diários da Rota Financeira.
- Guardar timestamps técnicos em UTC. Datas financeiras que representam dias civis (`YYYY-MM-DD`) permanecem datas sem conversão de instante; ao apresentar timestamps, converter usando o timezone persistido do utilizador.
- Alterar o timezone não reescreve timestamps, datas civis, pagamentos, vencimentos ou histórico já persistidos. Afeta apenas a interpretação/apresentação futura dos instantes e os cálculos de calendário que dependem do timezone, com regras explícitas para evitar deslocar obrigações históricas.
- Validar o timezone no backend contra identificadores IANA suportados; não aceitar offsets arbitrários nem valores enviados pelo cliente sem validação.


## Dados financeiros

- Todos os montantes financeiros definitivos são persistidos como `DECIMAL(19,2)`. O backend usa aritmética decimal exata; `float`/`double` e conversões para números binários JavaScript são proibidos no cálculo financeiro.
- Cálculos intermediários podem usar até quatro casas decimais quando necessário. Essas casas adicionais nunca são persistidas como montante definitivo nem expostas na interface ou na API.
- Política canónica de conversão para cêntimos: **HALF UP / HALF AWAY FROM ZERO**. Em caso de empate exato na metade do cêntimo, arredondar afastando o valor de zero, tanto para montantes positivos como negativos.
- O arredondamento ocorre uma única vez, na fronteira em que o cálculo se transforma num montante financeiro definitivo. Não arredondar em cada etapa de uma fórmula. Para evitar duplo arredondamento, não reduzir prematuramente uma expressão intermédia a quatro casas quando isso puder alterar o cêntimo final.
- Para divisões periódicas e distribuição de valores por prestações, usar cálculo em cêntimos inteiros ou quociente e resto, em vez de arredondar cada quociente isoladamente. A soma das prestações deve ser exatamente igual ao saldo distribuído; a diferença residual fica na última prestação, conforme a regra funcional aprovada.
- O backend deve normalizar explicitamente o valor para duas casas antes de persistir. O arredondamento automático do MySQL é uma salvaguarda do tipo de coluna, não substitui a regra de domínio.
- **Biblioteca decimal escolhida: Brick Math (`brick/math`)**, usando `BigDecimal` e `RoundingMode::HalfUp` para os cálculos financeiros. A biblioteca requer PHP 8.2 ou superior, portanto é compatível com Laravel 13 (PHP 8.3 ou superior). Opera com aritmética de precisão arbitrária e tem fallback em PHP puro; GMP ou BCMath podem acelerar os cálculos quando instalados, mas não são requisitos obrigatórios. Isto evita depender de `bcround()`, disponível apenas a partir do PHP 8.4, e mantém o mesmo comportamento em todos os ambientes suportados. Fixar a versão resolvida no `composer.lock` e atualizar dentro das versões estáveis suportadas. Não usar `round()` sobre `float` para valores financeiros. <https://github.com/brick/math> <https://laravel.com/php/docs/13.x/releases> <https://www.php.net/bcround>
- Critérios mínimos de teste: fronteira imediatamente abaixo, exatamente no empate e imediatamente acima do meio cêntimo, para valores positivos e negativos; percentagens e descontos; distribuição de `100,00` por três prestações (`33,33`, `33,33`, `33,34`); soma exata de parcelas; pagamentos parciais, créditos e estornos; e confirmação de que nenhum valor com quatro casas chega à API ou à interface.

## Modelo de domínio e dados — proposta técnica em consolidação

Esta secção traduz as regras aprovadas em conceitos de domínio e relações persistentes. É uma proposta de modelação para revisão técnica, não uma autorização para criar migrations ou código antes da Fase 7. Os nomes abaixo são nomes conceptuais; os nomes físicos de tabelas, colunas, chaves e enums serão fechados na especificação de implementação.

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
- Nome de apresentação e e-mail de acesso pertencem ao perfil do utilizador, respeitando a confirmação do novo e-mail.

Não criar um perfil financeiro paralelo nem armazenar preferências globais em cada conta.

#### Contas, categorias e operações comuns

- **Account:** conta BANK, CASH ou WALLET, com ciclo de vida ativa/arquivada/encerrada. O saldo é derivado dos efeitos financeiros realizados associados à conta. Cartões de crédito não são contas elegíveis para o saldo consolidado.
- **Category:** categoria de DESPESA ou RECEITA, com natureza FIXA/VARIÁVEL e estado ativo/arquivado. **Subcategory** é o mesmo conceito de categoria com referência a uma categoria principal compatível; a hierarquia máxima é de um nível. Uma categoria principal e as suas subcategorias mantêm naturezas independentes.
- **FinancialOperation:** compromisso/operação de despesa ou receita, com valor total, data prevista/vencimento, categoria obrigatória compatível e estado operacional derivado do saldo em aberto e das datas. Não representa por si só uma saída/entrada efetiva na conta.
- **Settlement:** registo individual de pagamento ou recebimento associado a uma operação. Cada registo guarda o valor liquidado, a conta ativa utilizada e a data efetiva. Uma operação pode ter zero, uma ou várias liquidações. O total liquidado não pode exceder o valor total vigente da operação.
- **FinancialEffect:** representação persistida do efeito efetivo produzido numa conta por uma ação financeira confirmada. Deve manter referência ao acontecimento de origem (por exemplo, liquidação, transferência ou saldo de abertura), conta, data efetiva, direção e montante. É a base para reconstruir saldos; não é uma segunda operação editável de forma independente.
- **Transfer:** agregado próprio que liga duas contas distintas e ativas do mesmo utilizador, com valor e data efetiva únicos. Na V1 só representa uma transferência já realizada; não há agendamento, recorrência ou pernas independentes. Produz atomicamente duas pernas/efeitos correspondentes (saída na origem e entrada no destino), ambas confirmadas ou nenhuma. É neutra no saldo consolidado e não recebe categoria. Correção/remoção atua sobre o agregado inteiro.
- **AccountOpeningBalance:** lançamento efetivo de abertura, representado no histórico como `ACCOUNT_OPENING_BALANCE`, efeito `INCREASE`, associado a uma conta e data efetiva. Não é receita nem campo isolado de saldo inicial. O registo original pode ser corrigido ou removido; saldos e projeções são reconstruídos a partir dos efeitos válidos. A alteração mantém histórico técnico, sem exigir entidade de auditoria exposta na interface.

A associação da categoria ao movimento é obrigatória para despesas/receitas. A natureza analítica é lida da categoria/subcategoria atualmente associada, conforme a regra aprovada para atualização de classificações históricas; não duplicar a natureza em cada operação sem necessidade demonstrada.

#### Recorrências e parcelamentos fora do cartão

- **RecurrenceSeries:** definição da recorrência comum de despesa ou receita (frequência semanal, mensal ou anual) e regras de edição/exclusão por âmbito.
- **RecurrenceOccurrence:** ocorrência individual associada à série, com o compromisso correspondente e as suas próprias liquidações. Ocorrências efetivadas/liquidadas preservam os efeitos; alterações futuras afetam apenas o saldo não liquidado conforme as regras aprovadas.
- **InstallmentPlan:** agrupador do plano parcelado fora do cartão, usado para consultar e reconfigurar o conjunto.
- **Installment:** prestação individual do plano, com valor, vencimento, estado/saldo próprios e associação a liquidações. Cada prestação é uma unidade operacional em Transações; a obrigação original/plano é contexto, não uma segunda linha financeira.
- Uma prestação parcialmente paga conserva as liquidações existentes; só o saldo restante pode ser reprogramado. Prestações totalmente pagas não podem ser redistribuídas nem recriadas pela edição do plano.

A forma de materializar ocorrências futuras de recorrência (criação antecipada ou geração sob procura) e o detalhe físico da reconfiguração de prestações ainda exigem decisão de implementação; ambas as opções devem preservar a semântica acima e impedir duplicação.

#### Cartões, compras e faturas

- **CreditCard:** cartão, limite, datas/regras de ciclo e estado operacional (ativo/encerrado/arquivado). A dívida atual, o limite disponível e o saldo credor são derivados; não são saldos bancários.
- **CardInvoice:** fatura/ciclo de um cartão, com datas de fechamento e vencimento. O estado ABERTA/FECHADA/EM ATRASO/PAGA é calculado pelas datas e saldo em aberto, não alterado manualmente.
- **CardPurchase:** compra original introduzida pelo utilizador, associada a um cartão e à sua classificação de despesa. Uma compra à vista ou parcelada é a origem da obrigação no cartão.
- **CardOpeningBalance:** obrigação inicial de cartão que representa dívida anterior não identificada, associada a uma fatura/ciclo e a uma data de referência. Não é compra fictícia, despesa categorizada, pagamento nem saldo bancário.
- **CardHistoryReconstruction:** conceito de agrupamento/comando para registar atomicamente uma reconstrução que pode combinar compras anteriores identificadas e obrigações de saldo anterior não identificado. É uma fronteira de consistência; não implica necessariamente uma tabela própria.
- **CardPurchaseInstallment:** prestação individual da compra parcelada, associada ao ciclo/fatura em que foi incluída. Depois de faturada, a prestação não pode ser cancelada/removida autonomamente; a edição do seu valor afeta apenas essa prestação.
- **InvoicePayment:** pagamento individual de uma fatura, com valor, conta de origem ativa e data efetiva. Cada pagamento produz o efeito de saída correspondente na conta. Pagamentos múltiplos e parciais são preservados individualmente.
- **InvoicePaymentReversal:** reversão efetiva, parcial ou total, ligada a um pagamento original, com valor, data em que o dinheiro voltou e conta ativa que recebeu a entrada. Repõe as obrigações segundo as alocações do pagamento original; não elimina o facto do pagamento inicial. Uma correção de pagamento que nunca saiu da conta atua sobre o próprio pagamento, não cria InvoicePaymentReversal.
- **CardRefund:** estorno comercial individual ligado à compra original, com valor, data efetiva e fatura/ciclo de destino. Estornos parciais/múltiplos são permitidos; o acumulado não excede a compra original. O crédito é aplicado uma única vez à fatura indicada; excedentes integram o saldo credor do cartão, nunca uma receita ou entrada bancária.
- **FutureInstallmentCancellation:** registo explícito de cancelamento de prestações ainda não incluídas em qualquer fatura. Não cria crédito adicional. Não se aplica a prestações já faturadas.
- **InstallmentAdvance:** operação de antecipação que transfere prestações consecutivas ainda não faturadas dos ciclos originais para uma fatura de destino elegível do mesmo cartão. O desconto opcional é um crédito na fatura de destino. Editar/cancelar a antecipação recompõe a distribuição sem duplicar obrigações nem alterar pagamentos já feitos.
- **CardCreditApplication / CardCreditBalance:** conceitos para representar a aplicação única de créditos (estornos, descontos de antecipação e excedentes de pagamentos/correções) e o saldo credor transportável entre faturas. O crédito permanece associado ao cartão; não é receita, dinheiro em conta ou pagamento. O modelo físico deve impedir que o mesmo crédito seja aplicado mais de uma vez.

A compra, as prestações, os estornos, os cancelamentos elegíveis, as antecipações, os pagamentos de fatura e os créditos têm relações explícitas entre si. Não os colapsar num único registo genérico de movimento nem duplicar a obrigação entre ciclos.

### Relações essenciais e invariantes

- User 1:N Accounts, Categories, FinancialOperations, RecurrenceSeries, InstallmentPlans e CreditCards.
- Category principal 1:N subcategorias; a subcategoria pertence ao mesmo utilizador e ao mesmo tipo da categoria principal.
- FinancialOperation 1:N Settlements; cada Settlement utiliza uma Account ativa e origina o efeito efetivo correspondente.
- Transfer liga duas Accounts ativas do mesmo utilizador e origina exatamente duas pernas/efeitos de sinal oposto, mesmo valor e mesma data efetiva. A operação é atómica e as pernas não têm ciclo de vida independente. Correção e remoção preservam a integridade do par.
- AccountOpeningBalance é corrigível/removível como registo original. A alteração não pode ser representada por movimento compensatório; deve reconstruir saldos e read models históricos afetados, preservando todos os outros acontecimentos efetivos.
- InstallmentPlan 1:N Installments; cada Installment pode ter várias liquidações, preservando cada parcela efetiva.
- RecurrenceSeries 1:N RecurrenceOccurrences; cada ocorrência mantém a sua própria obrigação e liquidações.
- CreditCard 1:N CardInvoices e CardPurchases; CardPurchase 1:N CardPurchaseInstallments e 1:N CardRefunds.
- CardInvoice agrega prestações/obrigações e créditos atribuídos ao ciclo; InvoicePayment 1:N por fatura e cada pagamento referencia a conta e a data efetiva.
- InstallmentAdvance referencia a compra/prestações selecionadas, ciclos de origem e fatura de destino; a seleção da V1 é contígua e não pode sobrepor antecipações ativas.
- Cada referência entre entidades deve validar o mesmo proprietário/utilizador e, quando aplicável, o mesmo cartão. Integridade referencial não substitui autorização por utilizador.
- A soma das liquidações de uma operação não excede o valor total vigente. A edição do total nunca pode reduzi-lo abaixo do já liquidado.
- O saldo em aberto de uma obrigação é derivado: valor vigente menos liquidações efetivas e demais créditos que, pelas regras próprias, reduzem essa obrigação.
- Créditos de cartão são aplicados uma única vez. Saldo credor não pode tornar uma fatura negativa; o excedente permanece associado ao cartão para ciclos seguintes.
- A alteração de destino de estorno retira a aplicação do ciclo de origem e cria a aplicação no destino na mesma operação atómica, preservando o registo do estorno e todos os pagamentos.
- A edição/cancelamento de antecipação recompõe os ciclos envolvidos numa transação atómica; não pode duplicar prestações nem apagar pagamentos.
- A exclusão de compromissos remove apenas a parte não liquidada. Efeitos financeiros efetivos e respetivas ligações de origem permanecem preservados.
- Nenhuma operação financeira multi-registo pode ficar parcialmente aplicada. Usar transação de base de dados, bloqueios coerentes e idempotência nos comandos suscetíveis de repetição.

### Efeitos e read models

A camada de efeitos financeiros regista apenas consequências efetivas sobre contas. Obrigações futuras e créditos de cartão não são entradas/saídas bancárias. As projeções são calculadas a partir de:
- efeitos efetivos por conta e data (saldos de contas e saldo consolidado);
- compromissos e saldos ainda em aberto por data prevista (Rota Financeira);
- compras/prestações, pagamentos, créditos e ciclos de fatura (Cartões/Faturas e dívida/disponível);
- operações efetivamente realizadas por data efetiva e categoria/natureza (Dashboard e Relatórios).

Read models iniciais necessários:
- **AccountBalanceReadModel:** saldo por conta e saldo consolidado das contas ativas BANK/CASH/WALLET.
- **DashboardReadModel:** totais e indicadores do Dashboard, com períodos e distinção entre valores atuais e realizados.
- **TransactionReadModel:** listagem e detalhe das operações, prestações, liquidações e transferências sem duplicar linhas de obrigação e efeitos.
- **CardReadModel:** limite, dívida, disponível, saldo credor e estado do cartão.
- **InvoiceReadModel:** valor bruto, créditos aplicados, pagamentos, saldo em aberto e estado calculado de cada fatura.
- **FinancialRouteReadModel:** sequência diária da Rota, reconstruível retroativamente a partir de efeitos efetivos e saldos em aberto nas datas originais.
- **ReportReadModel:** totais realizados por período, tipo, categoria/subcategoria e natureza, com drill-down para movimentos de origem.

Estes modelos são projeções de leitura, não tabelas de saldo independentes. Podem ser consultas calculadas ou materializações/cache, desde que sejam reconstruíveis, reconciliáveis e invalidadas/recompostas quando qualquer registo de origem for alterado. O frontend não recalcula regras financeiras nem mantém cópias autoritativas.

### Proposta de modelo físico relacional — consolidação técnica

Esta proposta fecha uma primeira fronteira física para revisão. Não é ainda um schema de migrations. Os nomes são nomes lógicos de tabelas e devem ser confirmados contra as convenções do Laravel Starter Kit e os contratos antigos antes da Fase 7.

#### Identidade, propriedade e chaves
- Manter as tabelas de identidade/autenticação fornecidas pelo Laravel Starter Kit. Preferências do Orbe ficam numa relação 1:1 com o utilizador (user_preferences), sem duplicar credenciais.
- Para entidades financeiras, usar uma chave interna numérica BIGINT UNSIGNED e FKs InnoDB. IDs numéricos nunca substituem autorização: todas as consultas e mutações filtram pelo utilizador proprietário e verificam a propriedade de cada relação recebida.
- A API deve serializar IDs como strings para evitar perda de precisão em clientes JavaScript. Não usar IDs sequenciais como mecanismo de segurança.
- Entidades de negócio com dono direto devem guardar user_id. Entidades filhas devem validar também que o pai pertence ao mesmo utilizador; cartão, fatura, compra, prestação e crédito devem validar a mesma cadeia de propriedade/cartão.

#### Tabelas de domínio propostas
- user_preferences: moeda global, timezone IANA, aparência, visibilidade global dos valores e modo inicial de Transações.
- accounts: dados da conta, tipo e estado operacional. Não persistir saldo corrente como fonte de verdade.
- categories: tipo DESPESA/RECEITA, natureza FIXA/VARIÁVEL, estado e parent_category_id nullable para a hierarquia de um nível.
- financial_operations: compromisso comum de despesa/receita, valor vigente, vencimento/data prevista, categoria e estado derivado. Não guardar o saldo em aberto como valor autoritativo.
- settlements: cada pagamento/recebimento individual de uma operação, com valor, conta e data efetiva. Não incorporar várias liquidações num único campo agregado.
- account_opening_balances: registo original de abertura por conta, corrigível/removível conforme regra aprovada. Deve existir no máximo um registo vigente por conta; correções preservam histórico técnico.
- transfers: operação única com conta de origem, conta de destino, valor e data efetiva. Não criar entidade de pernas com estados independentes; os efeitos são derivados atomicamente da transferência.
- recurrence_series e recurrence_occurrences: série e ocorrências materializadas individualmente, ligadas às respetivas operações. A chave de idempotência da ocorrência deve impedir duplicação por série/data.
- installment_plans e installments: plano e prestações individuais; cada prestação pode ter várias liquidações preservadas.
- credit_cards, card_invoices, card_purchases, card_purchase_installments: cartão, ciclos, compra original e prestações distribuídas por fatura.
- card_opening_balances: obrigações de saldo anterior não identificado, sempre pendentes e associadas a um ciclo.
- invoice_payments e invoice_payment_allocations: pagamentos individuais e alocações explícitas às obrigações que liquidam.
- invoice_payment_reversals e invoice_payment_reversal_allocations: reversões efetivas ligadas ao pagamento original e às alocações repostas.
- card_refunds: estornos comerciais ligados à compra e ao ciclo de destino; aplicações/créditos devem ser identificáveis sem duplicação.
- card_credit_applications: aplicação individual de cada crédito a uma obrigação/fatura, com unicidade que impeça aplicar o mesmo crédito mais de uma vez.
- installment_advances: antecipação e seleção contígua das prestações; a relação com prestações/ciclos deve permitir reconstruir a distribuição e cancelar/editar atomicamente.
- future_installment_cancellations: registo de cancelamento explícito de prestações ainda não faturadas, quando necessário para preservar a origem e impedir regeneração.

Esta decomposição separa agregados com ciclos de vida distintos. Não exige que cada conceito tenha obrigatoriamente uma tabela se a auditoria de constraints demonstrar uma representação relacional mais simples sem perder integridade.

#### Efeitos de conta e integridade referencial
- Não permitir que financial_effects se torne uma segunda fonte de verdade editável. É uma representação derivada dos acontecimentos de origem: liquidação, transferência, saldo de abertura, pagamento de fatura e reversão efetiva.
- A opção física preferencial é um registo de efeito com referência tipada ao evento de origem, conta, data efetiva, direção e montante. A relação deve impedir referência a mais de uma origem e evitar órfãos. Uma coluna polimórfica livre (source_type/source_id) sem integridade referencial não é suficiente como solução final.
- Antes de fixar a tabela, comparar duas alternativas: (a) FKs tipadas opcionais com constraint que exige exatamente uma origem; (b) saldos calculados por consultas/UNION sobre tabelas de eventos tipadas, sem tabela genérica de efeitos. Escolher a alternativa que preserve integridade e desempenho sem duplicar dados autoritativos.
- Se efeitos forem materializados, a sua criação, correção ou remoção ocorre na mesma transação do evento de origem. Nunca aceitar escrita direta do frontend nem edição independente do efeito.
- Restrições de domínio devem ser protegidas em camadas: FKs/índices/check constraints para invariantes relacionais; serviços de domínio e transações para invariantes que dependem de somas, concorrência ou múltiplos registos. Locks devem ser adquiridos numa ordem consistente.
- Índices devem começar pelas colunas de propriedade e filtros de leitura efetivamente usados (por exemplo, utilizador + estado/data, cartão + ciclo, operação + data efetiva). A definição final depende das consultas dos read models e do plano de execução, não de uma lista genérica de índices.

#### Transações e concorrência
- Cada comando financeiro multi-registo é uma única transação InnoDB: validar propriedade/estado, bloquear os agregados afetados, recalcular limites/somas, persistir alterações e atualizar/inutilizar projeções antes do commit.
- Para evitar corrida entre dois pagamentos simultâneos, bloquear a obrigação/fatura relevante antes de validar saldo em aberto e inserir liquidação/alocações. A validação não pode depender de uma leitura sem lock seguida de escrita.
- Idempotência deve ser limitada ao âmbito do utilizador e do tipo de comando. A mesma chave com o mesmo conteúdo devolve o resultado original; a mesma chave com conteúdo diferente é conflito e não repete efeitos.
- Correção/remoção de transferência bloqueia a transferência e ambas as contas; correção do saldo de abertura bloqueia a conta e o registo de abertura; correções de cartão bloqueiam cartão, faturas, pagamentos/alocações e créditos envolvidos numa ordem consistente.
- Falha em qualquer passo implica rollback integral: nunca deixar uma perna de transferência, liquidação, alocação ou crédito aplicada isoladamente.

#### Política de eliminação e histórico
- Exclusão definitiva é exceção, permitida apenas onde as regras funcionais dizem que não há histórico associado.
- Operações com liquidações efetivas não podem ser apagadas em cascata. A exclusão do compromisso preserva liquidações e efeitos reais.
- Transferências podem ser corrigidas/removidas como operação inteira segundo a regra aprovada; os dois efeitos correspondentes são atualizados/removidos na mesma transação.
- Saldo de abertura pode ser corrigido/removido no registo original, mantendo histórico técnico no backend. Esse histórico não constitui um movimento financeiro compensatório.
- Preferir restrições FK explícitas (RESTRICT/NO ACTION) em relações financeiras; evitar CASCADE indiscriminado em entidades com efeitos, pagamentos, alocações ou histórico.

### Decisões técnicas ainda abertas nesta modelação

A documentação funcional não determina, por si só, a estrutura física completa. Antes de migrations, especificar e validar:
- validação da decomposição de tabelas proposta e decisão sobre a representação física dos efeitos de conta (FKs tipadas ou consultas sobre eventos de origem);
- confirmação da estratégia de IDs e chaves estrangeiras, incluindo compatibilidade com o Starter Kit e serialização segura na API;
- política de exclusão física, arquivamento e retenção dos registos de origem, sem perda de efeitos efetivos;
- estratégia de materialização, invalidação, consistência imediata e reconstrução dos read models;
- estratégia concreta para geração idempotente de ocorrências de recorrência e reconfiguração de planos;
- representação física dos créditos de cartão e prevenção de aplicação duplicada, incluindo constraints de unicidade e alocações;
- índices e ordem de locks validados a partir das consultas e dos comandos financeiros reais.

Estas decisões devem ser fechadas com base nos invariantes acima, sem acrescentar estados ou funcionalidades não aprovados.

### Implicações da auditoria de compatibilidade

A matriz de compatibilidade e a investigação do Mobills estão documentadas em [06 — API](06-api.md), secção «Investigação comparativa — Orbe anterior, Orbe V2 e Mobills». Os findings seguintes afetam diretamente a consolidação do modelo; não constituem autorização para migrations nem decisões funcionais novas.

#### Operações, liquidações e efeitos

- O modelo antigo `Operation` + `FinancialEntry` é uma referência para separar o evento de negócio do efeito financeiro, mas não cobre a semântica V2 por si só. O antigo `BasicOperationService` só cria um lançamento para uma despesa/receita realizada; a V2 exige várias liquidações independentes para a mesma obrigação, cada uma com valor, conta e data efetiva.
- O modelo físico V2 deve representar explicitamente cada liquidação e ligá-la à obrigação e aos efeitos que dela resultam. Não assumir que um único `FinancialEntry` por operação é suficiente, nem duplicar a regra de liquidação em despesas, receitas, prestações e faturas.
- O antigo `PaymentAllocationService` oferece um padrão aproveitável: alocação explícita, soma controlada e associação da liquidação às obrigações. A generalização para a V2 tem de suportar liquidações comuns e prestações, mantendo a regra de duas casas decimais.
- Os estados antigos `SUPERSEDED` e `CANCELLED`, usados para substituir operações realizadas ou invalidar lançamentos, não devem ser transportados automaticamente. A V2 exige preservar os pagamentos/recebimentos efetivos e remover ou reconfigurar apenas o compromisso ainda não liquidado, sem produzir efeitos artificiais.

#### Persistência e categorias

- O schema antigo persiste montantes em `DECIMAL(19,4)` e os models fazem casts para quatro casas. É incompatível com a escala canónica V2 de `DECIMAL(19,2)`; não o usar como schema de partida.
- O saldo de abertura é um registo efetivo corrigível/removível, não um campo de saldo manual. O modelo físico deve permitir alterar/remover o registo original e reconstruir saldos/read models afetados, mantendo rastreabilidade técnica; não criar lançamentos compensatórios.
- O modelo antigo de categorias usava `nature` para distinguir EXPENSE/INCOME e acrescentou posteriormente `classification`, inicialmente anulável, para a classificação analítica. Não foi identificada uma relação física de categoria principal/subcategoria nos models e migrations consultados. Na V2, tipo e natureza são campos semanticamente distintos e obrigatórios, e a hierarquia tem apenas um nível. Os campos e constraints terão de ser redesenhados.
- A regra de destino explícito e único de cada lançamento, com FK própria e constraints, é um padrão técnico útil. As entidades de destino e relações físicas definitivas devem, porém, corresponder aos agregados V2 e à ligação liquidação→efeito; não copiar automaticamente os destinos antigos account/invoice/debt.

#### Recorrências e parcelamentos

- A implementação antiga de recorrências modela programação e ocorrência separadamente, gera ocorrências idempotentemente e protege a unicidade por programação/data. Esse desenho conceptual é reutilizável.
- A implementação antiga só contempla DAILY, WEEKLY e MONTHLY, enquanto a V2 aprovou frequências semanal, mensal e anual. Os contratos e o gerador terão de mudar; não transportar DAILY nem omitir YEARLY.
- A gestão antiga de ocorrências em massa incide essencialmente sobre pendentes. A V2 tem âmbitos funcionais mais amplos, mas preserva todos os efeitos liquidados e só altera saldo não liquidado. O novo modelo deve distinguir a ocorrência/compromisso do histórico de liquidações.
- Os planos antigos criam uma operação por prestação, padrão útil para apresentar cada prestação como unidade operacional. Contudo, o serviço antigo paga cada prestação integralmente e a reconfiguração mantém a quantidade futura. A V2 suporta liquidações parciais/múltiplas por prestação e alteração do saldo e da quantidade futura. A relação física antiga não prova que estes casos estejam cobertos.

#### Cartões, faturas e créditos

- A antiga distribuição de compras por prestação/fatura e as alocações explícitas são padrões aproveitáveis. O novo modelo deve preservar a ligação compra→prestações→ciclos sem duplicar obrigações.
- O serviço antigo de pagamento de fatura aceita pagamentos parciais, mas rejeita pagamento superior ao saldo em aberto. A V2 permite que o valor registado como pago exceda a obrigação; a saída da conta corresponde ao valor informado e o excesso passa a saldo credor do cartão. A entidade de saldo credor e a sua aplicação futura têm de ser modeladas sem tornar negativa a obrigação da fatura.
- O resumo antigo calcula saldo em aberto por obrigação menos pagamentos líquidos e pode representar excedente como valor negativo na fatura. Na V2, separar obrigação em aberto (mínimo zero) de crédito disponível associado ao cartão, com aplicação única aos ciclos elegíveis.
- O serviço antigo de devoluções ligava o estorno a ações KEEP/REDUCED/CANCELLED que podiam ajustar prestações futuras. Isto conflita com a V2: estorno comercial, cancelamento explícito de prestações futuras, edição de prestação faturada e correção de compra lançada por engano são operações distintas. O modelo V2 não pode executar redução/cancelamento automático do plano como consequência implícita de um estorno.
- A antiga restrição que bloqueava cancelamento simples de compras quando a fatura estava fechada não é compatível com a correção V2 de compras lançadas por engano, disponível mesmo após fecho/pagamento e sem apagar pagamentos efetivos.
- O código antigo inclui saldo inicial de cartão e reconstrução de compras/prestações. Como o âmbito funcional V2 consultado não especifica integralmente esse fluxo, manter o núcleo fora do modelo aprovado até confirmar se pertence à V1.

#### Transferências e Rota

- O antigo `TransferService` implementa duas pernas IN/OUT e permite estados independentes, incluindo uma transferência com apenas uma perna realizada. A V2 decidiu que transferências são apenas efetivas, atómicas e sem estados independentes: as duas pernas têm o mesmo valor/data e são registadas ou corrigidas/removidas em conjunto. Reaproveitar o padrão de duas pernas e atomicidade, rejeitando a semântica antiga de confirmação por perna e transferências futuras.
- O antigo `FinancialRouteReadService` é um precedente útil para construir um read model diário a partir de efeitos realizados, compromissos pendentes, ocorrências e saldo em aberto de faturas. Não é reutilizável diretamente: a V2 exige recomposição retroativa de cada dia afetado quando uma liquidação parcial/múltipla/tardia é registada, com apenas o saldo remanescente na data original e cada parcela liquidada na respetiva data efetiva.
- Os read models antigos de Dashboard e Rota podem servir de referência para organização de consultas, mas payloads, agregações e totais devem ser redesenhados segundo os documentos funcionais V2. A auditoria não identificou um serviço de relatórios independente no inventário antigo consultado.

#### Consequência para o desenho físico

A consolidação física deve partir dos conceitos V2 — operação/obrigação, liquidação, efeito financeiro, alocação, prestação, recorrência, compra, fatura, pagamento e crédito — e só então decidir tabelas, constraints e relações. Não converter mecanicamente os models antigos em entidades V2 nem manter tabelas antigas apenas porque já existiram. Os cenários de teste reutilizáveis são categorias de risco (atomicidade, concorrência, idempotência, isolamento, alocações, preservação histórica), não os payloads nem os resultados esperados antigos.

## PWA (Progressive Web App)

A V1 deve ser concebida como uma PWA instalável, mantendo a aplicação web como produto principal e uma única base de código React/TypeScript/Inertia. A instalação é uma forma de acesso à mesma aplicação, não uma aplicação ou cliente financeiro separado. Esta é a primeira etapa da estratégia multiplataforma aprovada: no futuro, o produto poderá evoluir também para uma aplicação nativa com React Native + Expo, consumindo o mesmo backend e os mesmos contratos da API.

### Objetivos
- Permitir instalação no Android, iOS/iPadOS e desktop nos navegadores/plataformas compatíveis.
- Abrir em modo standalone, com nome, ícones e cores do Orbe, respeitando os modos Claro/Escuro/Automático já aprovados.
- Garantir carregamento rápido e uma experiência offline explícita, sem apresentar dados desatualizados como se fossem atuais.
- Integrar notificações push apenas após fechar os parâmetros de notificações da V1 e verificar suporte por plataforma.
- Manter todas as regras financeiras, autorização e validação no backend Laravel. A PWA não constitui fonte de verdade nem altera os contratos financeiros.

### Fundação técnica
- Implementar Web App Manifest com id, name, short_name, start_url, scope, display: standalone, cores de tema/fundo e ícones adequados, incluindo tamanhos 192×192 e 512×512 e variantes maskable quando aplicável.
- Servir a aplicação exclusivamente por HTTPS em produção.
- Implementar Service Worker com estratégia de atualização previsível e controlo de versões; avaliar Workbox ou integração equivalente com Vite, sem introduzir dependências redundantes.
- Pré-cachear apenas o app shell e recursos estáticos versionados essenciais. Usar cache-first para assets imutáveis e network-first para navegação/documentos quando apropriado, com fallback offline próprio.
- Não colocar respostas autenticadas, dados financeiros, saldos, transações, faturas, perfil ou respostas da API em cache HTTP/Cache Storage genérico do Service Worker. Definir explicitamente qualquer armazenamento local privado, por finalidade, utilizador, expiração e política de limpeza.
- Ao terminar sessão, limpar dados locais privados e invalidar o contexto local do utilizador; nunca permitir que dados de uma sessão sejam apresentados a outro utilizador no mesmo dispositivo.
- Não considerar IndexedDB ou Cache Storage como armazenamento seguro por si só. Qualquer cache local de dados financeiros exige avaliação de risco, proteção contra exposição por XSS, política de retenção e decisão explícita.

### Comportamento offline e integridade financeira
- Na primeira entrega, garantir abertura da aplicação, apresentação da interface offline e acesso aos recursos estáticos essenciais sem rede. Indicar claramente o estado de ligação e a última sincronização conhecida quando houver dados disponíveis.
- Não permitir criar, editar, pagar, receber, transferir, liquidar faturas ou executar qualquer operação financeira offline na primeira entrega. Não simular sucesso nem alterar saldos localmente.
- Não apresentar informação financeira em cache como atual; se futuramente for aprovado acesso offline de leitura, mostrar data/hora da última sincronização e distinguir dados locais desatualizados.
- Qualquer futura escrita offline exige desenho próprio de outbox durável, chaves de idempotência, confirmação do servidor, deteção/resolução de conflitos, ordenação de operações dependentes, tratamento de falhas e reconciliação com a Rota Financeira. Não implementar sincronização otimista de operações financeiras sem essa especificação.
- A recuperação da ligação deve atualizar os dados a partir do backend; não assumir que o evento online significa que o servidor está acessível.

### Instalação, notificações e compatibilidade
- Disponibilizar orientação de instalação contextual: usar o prompt nativo quando suportado e instruções específicas para iOS/Safari e navegadores sem prompt programático. Não insistir nem bloquear o uso web para quem não instalar.
- Pedir permissão de notificações apenas após ação explícita e contexto compreensível do utilizador. Não pedir permissão no primeiro carregamento.
- Web Push requer Service Worker, subscrição explícita e suporte do navegador/plataforma. Em iOS/iPadOS, considerar que notificações web push dependem de a aplicação estar adicionada ao ecrã inicial e de versões compatíveis do sistema.
- O conteúdo de notificações financeiras deve minimizar dados sensíveis no ecrã bloqueado; preferir mensagens genéricas sem montantes, nomes de credores ou detalhes de transações.
- Testar separadamente Android/Chrome, iOS/Safari (PWA instalada), Windows/Chrome ou Edge e macOS/Safari ou Chrome. Detetar capacidades em runtime e oferecer fallback; não presumir paridade entre plataformas.

### Critérios de aceitação PWA
- Manifest válido, identidade visual/ícones corretos e instalação verificável nos ambientes suportados.
- Abertura standalone e navegação funcional após instalação.
- App shell e página offline funcionam sem rede; a interface nunca apresenta operações financeiras offline como concluídas.
- Service Worker atualiza sem deixar utilizadores presos a versões incompatíveis nem interromper formulários/operações em curso.
- Nenhuma resposta financeira autenticada é armazenada em cache genérico; logout remove dados privados locais.
- Testes de compatibilidade, atualização, perda/recuperação de rede, sessão expirada e isolamento entre utilizadores.
- Notificações push ficam condicionadas à decisão final dos canais e parâmetros de lembretes; a ausência de suporte não compromete a funcionalidade web.
### Referências técnicas e benchmark Mobills
- MDN — [Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps), [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Best practices](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Best_practices) e [Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).
- web.dev — [Progressive Web Apps](https://web.dev/learn/pwa/progressive-web-apps) e [Getting started](https://web.dev/learn/pwa/getting-started).
- Mobills — [Como habilitar notificações do navegador?](https://ajuda.mobills.com.br/artigo/8317667219995-como-habilitar-notificacoes-do-navegador.html): a documentação confirma notificações do Mobills Web através das permissões do navegador.
- Mobills — [Minhas transações não estão sincronizando](https://ajuda.mobills.com.br/artigo/360052096654-minhas-transacoes-nao-estao-sincronizando-o-que-devo-fazer.html): a documentação descreve a Web como base principal dos dados na nuvem e a necessidade de conectividade para sincronização; também alerta para risco de perda de registos locais ainda não sincronizados ao terminar sessão.
- Limite da evidência: a documentação pública consultada do Mobills confirma notificações no navegador e uma arquitetura Web/mobile sincronizada, mas não confirma explicitamente que o Mobills Web seja uma PWA instalável nem documenta suporte offline completo. Não assumir essas capacidades sem evidência adicional.
- Valores armazenados numericamente, nunca como texto formatado.
- Aplicar HALF UP / HALF AWAY FROM ZERO explicitamente no backend antes da persistência. Manter a precisão adicional apenas durante o cálculo, com testes de fronteira, sinais negativos e conservação de totais.
- Backend calcula saldos, faturas e projeções.
- Frontend apresenta resultados; não duplicar regras financeiras no cliente.

### Categorias e classificação
- Categorias têm tipo explícito DESPESA ou RECEITA e natureza obrigatória FIXA ou VARIÁVEL. Subcategorias pertencem a uma categoria principal do mesmo tipo e a profundidade máxima é um nível.
- A natureza é independente em cada categoria e subcategoria. Não é herdada da categoria principal; uma categoria principal e as suas subcategorias podem ter naturezas diferentes.
- Cada movimento de despesa/receita tem obrigatoriamente uma referência a uma categoria ativa compatível com o seu tipo. Não existe categoria sem classificação nem fallback «Sem categoria». Transferências não recebem categoria.
- A natureza fixa/variável do movimento deriva da categoria/subcategoria efetivamente selecionada. Alterar a natureza de uma categoria atualiza a classificação analítica dos movimentos associados, incluindo os históricos, sem alterar efeitos financeiros.
- A estrutura predefinida de categorias é criada uma única vez por utilizador. Não recriar automaticamente categorias que o utilizador tenha editado ou arquivado.
- Categorias e subcategorias arquivadas não podem ser usadas em novas classificações. Os movimentos históricos mantêm as referências originais e continuam incluídos nos relatórios.
- Arquivar uma categoria principal arquiva as subcategorias que estavam ativas; a reativação restaura apenas as subcategorias que estavam ativas antes. Subcategorias previamente arquivadas mantêm-se arquivadas.
- Deve existir pelo menos uma categoria ativa de cada tipo (DESPESA e RECEITA); não permitir arquivar ou excluir a última categoria ativa de cada tipo.
- A exclusão definitiva exige ausência de movimentos associados. Nunca apagar movimentos por efeito de exclusão de categorias.
- Reclassificar altera apenas a referência de categoria; não pode modificar valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Os read models devem agregar cada movimento uma única vez: movimentos diretamente associados à categoria principal mais movimentos associados às suas subcategorias. Devem permitir análise por tipo (DESPESA/RECEITA), natureza (FIXA/VARIÁVEL) e categoria, sem dupla contagem. Uma categoria principal pode agregar subcategorias de naturezas diferentes; a natureza do movimento é sempre a da categoria/subcategoria selecionada.

## Relatórios e read models
Os três relatórios da V1 (Despesas, Receitas e Receitas versus Despesas) devem ser alimentados por read models derivados da mesma fonte de verdade financeira usada por Movimentos, Dashboard, Cartões e Rota. Não criar cálculos financeiros paralelos no frontend nem uma segunda fonte de verdade.

Os read models devem suportar seleção de período, agregação temporal e agrupamento por categoria, subcategoria e natureza Fixa/Variável, distinguindo valores realizados de compromissos ainda por liquidar. Devem devolver os movimentos de origem de cada total/agrupamento para permitir navegação até ao detalhe, preservando período e filtros. Devem excluir transferências e impedir que pagamentos de faturas sejam contabilizados como segunda despesa de consumo. Categorias arquivadas continuam disponíveis para leitura histórica.

A diferença de Receitas versus Despesas é um indicador analítico do período, não um saldo de conta nem um substituto da Rota Financeira.

## Rota e read models
Rota calculada no backend/read model. Movimentos e Rota consultam a mesma realidade: um apresenta operações, o outro a evolução do saldo e obrigações consolidadas.

A Rota deve reconstruir a sequência diária a partir dos saldos de abertura, dos efeitos financeiros realizados nas respetivas datas efetivas e dos saldos ainda por liquidar nas datas originais previstas. Não deve depender de fotografias imutáveis de previsões anteriores nem usar apenas o saldo atual como ponto de partida para todos os dias.

O read model deve suportar recomposição retroativa: o registo, edição ou remoção de um pagamento/recebimento, ou a alteração do valor ou vencimento de uma operação, deve atualizar todos os dias e meses cujo saldo dependa dessa operação. Se forem utilizados resultados materializados ou cache, devem existir mecanismos de invalidação/reconstrução coerentes com esta regra. A escolha concreta da estratégia de cálculo e cache fica para a fase de desenho técnico, depois de concluída a documentação do produto.

A regra é transversal a despesas, receitas, prestações, parcelamentos, faturas e quaisquer operações com saldo em aberto. Cada parcela liquidada deve aparecer apenas na sua data efetiva; apenas o saldo ainda não liquidado permanece projetado a partir da data original prevista. A recomposição não apaga nem altera os registos efetivos.

## Notificações e lembretes
- A elegibilidade dos lembretes financeiros é determinada no backend a partir das operações registadas, das datas previstas/vencimentos e do saldo atualmente por liquidar. O frontend não deve reconstruir estes critérios.
- O processamento deve considerar despesas e receitas pendentes, faturas de cartão com saldo em aberto, recorrências e prestações, conforme o âmbito funcional definido em 02 — Regras financeiras.
- Pagamentos/recebimentos parciais atualizam o montante elegível; liquidação integral, cancelamento ou remoção da obrigação devem impedir o envio de lembretes futuros relativos à obrigação já resolvida/removida.
- Movimentos realizados e transferências entre contas não são fontes de lembretes. Compras com cartão são tratadas através do saldo da fatura, sem duplicação.
- A arquitetura deve permitir configurar canais, janela de antecedência, frequência e preferências por utilizador, mas não escolher nem implementar um canal ou calendário antes da respetiva decisão de produto.
- A estratégia de agendamento, entrega, tentativas e idempotência será definida na consolidação técnica, após fechar canais e regras de envio.

## Qualidade
Testes devem cobrir saldos, pagamentos parciais/múltiplos, recebimentos parciais/múltiplos, edição de valores e vencimentos após liquidações, exclusão de compromissos com preservação dos movimentos efetivos, reconfiguração e exclusão de planos parcelados com prestações pagas/parcialmente pagas, liquidações antecipadas e em atraso, recomposição retroativa de dias e meses anteriores, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. Aproveitar os workflows de CI do Starter Kit como ponto de partida, validando-os após a adaptação para MUI.

## Sequência técnica
1. Concluir levantamento e pendências críticas.
2. Auditar regras/contratos relevantes do Orbe anterior.
3. Validar versões e compatibilidades oficiais.
4. Definir modelo de domínio, contratos, migrations e read models.
5. Criar o projeto usando o Laravel React Starter Kit oficial.
6. Adaptar a camada visual para MUI 9/Emotion, removendo shadcn/ui e Tailwind se não forem necessários.
7. Validar autenticação, build, testes e CI da fundação.
8. Implementar por áreas, mantendo testes e CI desde o início.

Não iniciar por protótipos paralelos.
