# 07 — Módulos e responsabilidades

## Estado e autoridade

Este documento complementa `04 — Arquitetura`. Define fronteiras de módulos e critérios de organização do código da V1. Não altera regras funcionais aprovadas nem autoriza implementação.

- **Estado:** proposta arquitetural para revisão na Fase 6.
- **Autoridade:** as regras de produto e financeiras de `01` e `02` prevalecem; `03` define a interface; `04` define a direção tecnológica; `06` define os contratos.
- Este documento define onde cada responsabilidade deve residir, não nomes finais de classes, métodos ou ficheiros.

## Princípio central: módulos coesos, não ficheiros centrais

Cada módulo deve representar uma área de domínio com regras e dados relacionados. Dentro dele, separar comandos, consultas, políticas, persistência e apresentação conforme a necessidade real.

Não criar:
- um `FinancialService`, `TransactionService`, `OrbeService` ou controller que concentre operações de vários domínios;
- um repositório genérico que esconda consultas e regras diferentes;
- um ficheiro de rotas, DTOs, enums, helpers ou hooks que se torne depósito de conceitos sem relação;
- uma camada de abstração apenas para antecipar uma aplicação mobile futura;
- dependências circulares entre módulos.

A granularidade deve ser suficiente para localizar uma regra e testar a sua responsabilidade, sem transformar cada método ou entidade num módulo isolado.

## Módulos de domínio propostos

| Módulo | Responsabilidade exclusiva | Não deve assumir |
|---|---|---|
| Identity & Preferences | Identidade, autenticação, perfil e preferências do utilizador | Regras de movimentos ou cálculos financeiros |
| Accounts | Contas financeiras, ciclo de vida e saldo de abertura | Criar receitas/despesas para ajustar saldo |
| Categories | Categorias, subcategorias, natureza e ciclo de vida | Alterar montantes ou efeitos financeiros |
| Operations | Compromissos de despesas/receitas e respetivo saldo por liquidar | Registar efeitos de conta sem uma liquidação |
| Settlements | Liquidações parciais/múltiplas de operações e respetivas correções | Gerir pagamentos de faturas de cartão |
| Transfers | Transferências efetivas, atómicas, entre contas | Ser tratadas como receita/despesa ou planeamento futuro |
| Recurrences | Séries e geração idempotente de ocorrências | Executar pagamentos ou gerir saldos de conta |
| Installments | Planos parcelados fora do cartão e reprogramação de prestações | Gerir prestações de compras de cartão |
| Cards & Invoices | Cartões, compras, prestações de cartão, faturas, pagamentos, reversões, estornos e créditos | Registar compras de cartão como saída bancária direta |
| Account Effects | Representação derivada dos efeitos efetivos nas contas | Ser fonte de verdade editável ou receber escrita do frontend |
| Read Models | Consultas e projeções de leitura por área/página | Introduzir regras de negócio ou aceitar mutações |
| Notifications | Elegibilidade e entrega de lembretes, depois de aprovados os parâmetros | Alterar obrigações ou efeitos financeiros |

### Limites entre módulos

1. **Operações e liquidações:** Operations é responsável pelo compromisso; Settlements é responsável pelos acontecimentos de liquidação. A alteração do valor/vencimento de uma operação não reescreve liquidações já realizadas.
2. **Transferências:** Transfers é dono do comando e da integridade das duas pernas. Account Effects recebe a representação derivada das duas pernas na mesma transação.
3. **Saldo de abertura:** Accounts é dono do registo de abertura e da sua correção. Account Effects reflete a alteração; não cria uma operação de receita/despesa.
4. **Cartões:** Cards & Invoices é dono da dívida do cartão, pagamentos, alocações, reversões e créditos. Account Effects representa apenas a saída/entrada efetiva na conta bancária quando aplicável.
5. **Recorrências e prestações:** Recurrences gera ocorrências; Operations ou Installments gerem os compromissos resultantes conforme a natureza. Recurrences não liquida nem movimenta contas.
6. **Read Models:** consultam dados de origem e Account Effects; não são donos dos dados operacionais. Uma página pode compor dados de mais de um módulo através de uma consulta explícita, sem transferir a propriedade das regras.

## Organização interna de cada módulo

Adotar uma estrutura por responsabilidade, ajustada ao tamanho real do módulo:

- **Domain:** conceitos, invariantes e políticas puras do domínio, sem dependência de HTTP, Inertia ou MUI.
- **Application/Commands:** casos de uso que coordenam uma intenção explícita, transações e chamadas aos módulos necessários.
- **Queries:** consultas de leitura específicas do módulo.
- **Infrastructure/Persistence:** Eloquent, mapeamentos e detalhes MySQL.
- **Http:** controllers, requests e recursos/serialização do contrato, sem lógica financeira.
- **Tests:** testes da responsabilidade do módulo, próximos da implementação quando a estrutura permitir.

Não é obrigatório criar todas estas pastas em todos os módulos. Criar uma pasta ou classe apenas quando existir uma responsabilidade concreta. Evitar classes de uma única linha sem valor de isolamento.

## Controllers, serviços e ficheiros

- Controllers Inertia/API devem ser finos: autorização de entrada, validação de transporte, invocação do caso de uso/consulta e resposta.
- Um caso de uso representa uma intenção de negócio identificável, não um agrupamento arbitrário de métodos CRUD.
- Uma classe de domínio deve ter uma razão clara para mudar.
- Uma classe não deve coordenar simultaneamente vários agregados não relacionados, formatar respostas HTTP e calcular projeções.
- Requests validam formato e regras de entrada; invariantes financeiras e de propriedade são novamente garantidos no backend no contexto adequado.
- Resources/DTOs definem a fronteira de transporte; não devem tornar-se modelos de domínio.
- Evitar ficheiros com múltiplas classes não relacionadas, enums globais para todos os módulos e helpers globais com regras de domínio.

## Dependências permitidas

- Os módulos podem depender de contratos públicos de outros módulos, nunca de detalhes internos de persistência.
- A direção de dependência deve ser explícita e acíclica.
- Account Effects pode consumir factos confirmados de Settlements, Transfers, Accounts e Cards & Invoices; esses módulos não podem depender de uma tabela de efeitos como fonte de verdade.
- Read Models podem consultar projeções e fontes de origem através de queries/contratos de leitura; não podem chamar comandos para construir uma página.
- O módulo de domínio não depende de Laravel HTTP, Inertia, React, MUI ou APIs do browser.
- A camada React organiza páginas e componentes de interface; não replica invariantes nem aritmética financeira.

## Frontend: responsabilidades sem monólitos de interface

- Uma página corresponde à composição da experiência descrita em `03 — Interface`; não deve conter toda a lógica de dados, formulários, validações e componentes de todas as suas ações.
- Separar componentes reutilizáveis de interface dos componentes específicos de domínio. Não criar um design system paralelo ao MUI.
- Formulários devem separar estado/experiência de edição da serialização do comando enviado ao backend.
- Hooks de consulta e mutação devem ser específicos do caso de uso ou do contexto; evitar um hook global que conheça todas as páginas.
- Tipos de transporte não substituem regras de domínio no backend.
- Não introduzir Redux, Zustand, React Router ou outra camada global sem necessidade demonstrada.

## Critérios de revisão de qualquer novo ficheiro

Antes de adicionar responsabilidade a um ficheiro existente, verificar:

1. O novo comportamento pertence ao mesmo módulo e à mesma razão de mudança?
2. O ficheiro já coordena mais de um caso de uso ou agregado?
3. Está a misturar domínio, persistência, HTTP, apresentação ou consultas?
4. A alteração cria dependência circular ou acesso a detalhes internos de outro módulo?
5. A responsabilidade pode ser expressa num contrato menor e testável?
6. A extração proposta reduz acoplamento real ou apenas cria fragmentação?

Se um ficheiro começar a concentrar responsabilidades distintas, dividir antes de adicionar mais comportamento. Não usar apenas número de linhas como critério automático; coesão, dependências e razões de mudança são os critérios principais.

## Critérios de aceitação arquitetural

- Cada regra financeira tem um módulo proprietário identificável.
- Cada comando tem um caso de uso explícito e uma fronteira transacional definida.
- Consultas de página não são implementadas em controllers nem espalhadas por componentes React.
- Não existem serviços globais responsáveis por vários domínios.
- Não existem dependências circulares entre módulos.
- A camada de efeitos não é editável nem fonte de verdade.
- Os testes podem verificar regras de domínio sem iniciar a interface.
- A futura aplicação nativa poderá consumir os contratos do backend sem obrigar a partilhar componentes React DOM/MUI.

## Pendências

A proposta de módulos deve ser validada em conjunto com os contratos de comando e os read models na Fase 6. A estrutura física de diretórios, namespaces e nomes de classes será definida apenas depois dessa validação e antes da implementação.