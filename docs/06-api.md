# 06 — API e contratos

## Fronteiras documentais

Este documento especifica os contratos externos da aplicação: comandos, consultas, payloads, erros e idempotência. A organização dos módulos está em `04 — Arquitetura`; o modelo relacional, efeitos e read models estão em `07 — Dados e efeitos financeiros`. Evitar repetir aqui regras internas de domínio ou detalhes físicos de persistência.

## Princípio

Os registos explicitamente introduzidos pelo utilizador são a fonte de verdade operacional. Os contratos da API recebem esses dados, validam a sua consistência e aplicam os efeitos financeiros. A API não depende de consulta automática a bancos, comerciantes ou emissores para confirmar pagamentos, devoluções, créditos ou cancelamentos. Integrações externas futuras exigem decisão explícita.
Usar os contratos do Orbe anterior como inventário e evidência histórica para comparação, não como contratos-padrão a copiar. Reutilizar apenas os conceitos e padrões cuja compatibilidade com as regras V2 esteja demonstrada; adaptar ou substituir os restantes conforme a matriz de compatibilidade deste documento. Não redesenhar contratos por preferência ou antecipação: qualquer mudança deve responder a uma incompatibilidade concreta com um requisito aprovado da V2.

A semântica dos comandos, os formatos dos payloads e os read models V1 estão definidos neste documento. A fundação e as rotas existentes foram auditadas na Sprint 0; o mapeamento final entre cada contrato conceptual e os nomes/paths concretos das rotas será confirmado durante a implementação de cada módulo. A API REST mobile futura só será especificada quando esse cliente entrar no âmbito. A Web V1 usa Inertia e não terá uma API REST paralela.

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
- Disponibilizar leitura e atualização dos dados mínimos do perfil: nome de apresentação e e-mail de acesso. A alteração do e-mail exige confirmação da palavra-passe atual para iniciar; o novo endereço fica pendente e não substitui o atual até à confirmação. O link é enviado ao novo endereço, tem validade de 24 horas e utilização única; reenviar invalida o link anterior. A disponibilidade é revalidada na confirmação. O utilizador pode cancelar o pedido; pedidos expirados ou cancelados não alteram o endereço principal. A confirmação atualiza atomicamente o endereço principal e o estado verificado. O contrato de leitura do perfil deve expor o endereço pendente e a respetiva expiração quando existir, sem expor o token; não assumir novos endpoints HTTP sem auditar as rotas reais implementadas.
- A moeda global aceita apenas códigos alfabéticos de três letras presentes no catálogo interno versionado das moedas correntes ISO 4217. Excluir códigos de fundos, metais preciosos, unidades de conta e códigos de teste. A API devolve e recebe o código, não o símbolo localizado; nomes e símbolos são responsabilidade da camada de apresentação. A mudança não converte nem recalcula montantes armazenados.
- Persistir no perfil o timezone IANA do utilizador. No primeiro acesso, aceitar o valor detetado pelo cliente e validá-lo no backend; disponibilizar leitura e atualização da preferência em Configurações → Preferências. A atualização manual deve ser validada contra a base IANA suportada. A ação «Detetar novamente» envia o timezone atualmente detetado no dispositivo como uma atualização explícita. A Web autenticada e a futura API mobile devem ler a mesma preferência persistida.
- Reutilizar os mecanismos Fortify fornecidos pelo Laravel React Starter Kit para 2FA voluntário por utilizador: ativação, consulta do QR Code, confirmação TOTP, desafio no login, códigos de recuperação e desativação com confirmação da palavra-passe. Não inventar rotas nem duplicar payloads próprios; mapear os contratos para os fluxos Fortify efetivamente disponíveis e configurados, conforme a auditoria técnica da Sprint 0.
- Persistir por utilizador a preferência de aparência (`light`, `dark` ou `system`), disponibilizando-a à aplicação autenticada para manter a escolha entre sessões e dispositivos. `system` representa o modo Automático e não implica guardar a preferência efetiva temporária do sistema (claro/escuro). Os campos de preferência estão definidos neste documento; reutilizar as rotas/mecanismos da fundação quando compatíveis e só criar uma camada própria se a auditoria provar que é necessária.
- Persistir por utilizador a preferência global de visibilidade dos valores e disponibilizá-la à aplicação autenticada, mantendo-a entre sessões e dispositivos. Para novos utilizadores, a preferência deve iniciar no estado de valores visíveis. A interface altera esta preferência através do ícone de olho no Dashboard; não existe controlo equivalente em Preferências. A preferência controla somente a apresentação em toda a aplicação; não altera montantes nem cálculos. Os campos de preferência estão definidos neste documento; as rotas/mecanismos da fundação serão escolhidos após a auditoria pós-scaffold.
- Fornecer a estrutura inicial de categorias de despesas e receitas uma única vez por utilizador, sem a recriar quando categorias forem editadas ou arquivadas.
- Representar categorias independentes e planas, sem categoria-pai/subcategorias, com tipo obrigatório DESPESA/RECEITA, natureza obrigatória FIXA/VARIÁVEL, nome, ícone e estado ativo/arquivado.
- Exigir uma categoria ativa em todos os novos movimentos de despesa/receita. A API deve rejeitar categoria ausente, nula, arquivada ou incompatível com o tipo do movimento. Não existe categoria de sistema «Sem categoria» nem associação automática de fallback. Transferências não recebem categoria.
- A estrutura predefinida de categorias deve ser criada uma única vez por utilizador e não ser reposta automaticamente após personalização.
- A natureza fixa/variável do movimento deriva da categoria selecionada. Atualizar a natureza de uma categoria altera a classificação analítica dos movimentos associados, incluindo históricos, sem alterar valores, datas, contas, estados, liquidações ou efeitos financeiros.

- Garantir que existe pelo menos uma categoria ativa de cada tipo (DESPESA e RECEITA); rejeitar operações de arquivamento ou exclusão que deixem um dos tipos sem categorias ativas.
- A exclusão de uma categoria exige ausência de movimentos associados; a exclusão nunca pode eliminar movimentos. Suportar reclassificação sem alteração dos valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Fornecer relatórios agrupados por tipo de movimento, natureza fixa/variável e categoria independente, sem dupla contagem.
- Suportar os três relatórios V1: Despesas, Receitas e Receitas versus Despesas. Aceitar intervalo de datas e filtros por categoria e natureza, quando aplicáveis; devolver totais, séries temporais, agrupamentos e referências aos movimentos de origem para drill-down, preservando o mesmo período/filtros.
- Distinguir valores efetivamente realizados de compromissos ainda por liquidar e valores ainda por receber. Contabilizar compras de cartão uma única vez como despesa, sem duplicar o pagamento da fatura. A comparação de receitas e despesas deve devolver a diferença analítica do período, sem a apresentar como saldo de conta ou Rota Financeira.
- Fornecer aos relatórios todos os movimentos de despesa/receita, obrigatoriamente associados a uma categoria, incluindo movimentos ligados a categorias arquivadas. Cada movimento contribui uma única vez para a categoria independente associada; não existe conjunto de movimentos sem categoria.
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

A semântica e a propriedade arquitetural de cada read model estão em `07 — Dados e efeitos financeiros`. Este documento define a forma do contrato externo: campos, filtros aprovados, paginação, ordenação, contexto temporal, drill-down e erros.

- Dashboard, Transações, Cartões/Faturas, Rota e Relatórios são contratos de leitura orientados às páginas, não espelhos das tabelas.
- O read model da listagem geral de Transações inclui operações de despesa/receita e faturas de cartão apenas depois do fechamento, incluindo estados FECHADA, EM ATRASO e PAGA. Faturas PAGA permanecem consultáveis como histórico. Não inclui compras individuais de cartão nem faturas no estado ABERTA.
- No filtro `status` do read model de Transações, faturas FECHADA e EM ATRASO são classificadas como `PENDING`; faturas PAGA são classificadas como `REALIZED`. `ALL` inclui os três estados. Esta classificação é uma projeção para o filtro da listagem e não substitui nem altera o estado de domínio da fatura.
- O read model de Cartões/Faturas fornece as compras individuais no contexto da fatura correspondente, incluindo os dados e ações operacionais aplicáveis. Não expor compras de cartão como linhas autónomas no read model da listagem geral de Transações.
- O read model da Rota fornece efeitos agregados das faturas abertas, fechadas e futuras na respetiva data de vencimento. O valor das faturas abertas/futuras reflete as compras e prestações associadas até ao momento da consulta. Não fornecer efeitos individuais de compra na data da compra. Pagamentos efetivos são efeitos da conta nas respetivas datas e reduzem o saldo da obrigação projetada.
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

## Investigação histórica de compatibilidade

A matriz detalhada de compatibilidade entre o Orbe anterior, o Orbe V2 e o Mobills foi preservada como material de referência separado: [Referência de compatibilidade](referencias/compatibilidade-orbe-mobills.md). Não é necessário consultar esse material para tarefas normais de implementação, salvo quando a tarefa exigir compreender uma decisão de reaproveitamento.

## Catálogo de comandos V1

Os comandos representam intenções de domínio independentes do transporte. Controllers e páginas não implementam regras financeiras.

### 1. Transporte, envelope comum e erros

#### Separação entre Web V1 e API REST futura

- **Web V1:** usar rotas Laravel de sessão e controllers Inertia. GET devolve páginas Inertia com props provenientes dos read models; mutações usam formulários, redirect/flash e validação do protocolo Inertia. Não criar endpoints JSON REST em paralelo para a própria Web. A interface nunca calcula nem persiste saldos.
- **API REST futura:** destinada à aplicação React Native/Expo, fora da V1. Reutiliza os mesmos casos de uso, políticas, validações e read models; apenas a camada de transporte/serialização é distinta. Autenticação API segue Sanctum.
- Os envelopes JSON abaixo são normativos para a futura API REST e para requests explicitamente negociados como JSON. Não substituem o protocolo Inertia.

#### Convenções de request

- Montantes: strings decimais com exatamente duas casas, ex. `"125.40"`; nunca números JSON.
- IDs: strings.
- Datas civis: `YYYY-MM-DD`. Instantes com offset ISO 8601 na entrada e UTC na persistência.
- A moeda é global do utilizador; não enviar moeda por operação nem por conta.
- Campos calculados (saldo, total liquidado, saldo em aberto, estado derivado, limite disponível e projeção) são apenas leitura e devem ser rejeitados em comandos.
- IDs recebidos não provam autorização: cada agregado e relação é validado no âmbito do utilizador autenticado.
- Paginação: cursor opaco emitido pelo servidor; ordenação estável com desempate por ID. O cursor é válido apenas com o mesmo contexto/filtros e proprietário. O servidor aplica limite máximo fixo por endpoint e devolve o limite efetivo.

#### Chaves de idempotência

- Comandos financeiros suscetíveis de repetição recebem obrigatoriamente `Idempotency-Key`; comandos estritamente de leitura não usam esta chave.
- Escopo: utilizador + tipo de comando + chave. A chave é guardada com hash canónico do payload e referência do resultado confirmado na mesma transação InnoDB dos factos e efeitos.
- A mesma chave e payload devolvem a resposta original sem repetir efeitos; a mesma chave e payload diferente devolvem HTTP 409 / `IDEMPOTENCY_KEY_REUSED`.
- Não há TTL arbitrário: a chave mantém-se enquanto os factos de origem estiverem retidos. Chaves concorrentes para o mesmo comando são serializadas pela restrição UNIQUE e pela transação.
- Uma chave ausente num comando que a exige devolve HTTP 400 / `IDEMPOTENCY_KEY_REQUIRED`.

#### Envelope JSON de sucesso

Para a API REST futura, a resposta de sucesso usa:

```json
{
    "data": {},
    "meta": {
        "request_id": "opaque-request-id",
        "generated_at": "2026-12-20T16:00:00Z"
    }
}
```

- `data` contém o recurso ou resultado específico do comando/read model. Não devolver modelos Eloquent completos.
- `meta.request_id` permite correlacionar suporte e logs sem expor dados financeiros. `meta.generated_at` é timestamp UTC da resposta; read models podem incluir adicionalmente o respetivo contexto temporal.
- Criação: HTTP 201 quando um novo recurso é criado. Consulta e atualização: HTTP 200. Remoção sem representação: HTTP 204; quando o comando devolver resultado/read models atualizados, usar HTTP 200.
- Uma repetição idempotente devolve a mesma representação e resultado lógico do comando original. O servidor não confirma sucesso antes do commit.

#### Envelope JSON de erro

Requests JSON usam **Problem Details** do RFC 9457 (`Content-Type: application/problem+json`), com extensões estáveis do Orbe:

```json
{
    "type": "urn:orbe:problem:validation-error",
    "title": "Request validation failed",
    "status": 422,
    "detail": "One or more fields failed validation.",
    "instance": "/api/resource",
    "code": "VALIDATION_ERROR",
    "request_id": "opaque-request-id",
    "errors": {
        "amount": ["The amount must have exactly two decimal places."]
    }
}
```

- `type` identifica a classe de problema; `title` é estável e curto; `status` replica o HTTP status; `detail` é seguro; `instance` identifica o pedido; `code` é o código estável do Orbe; `request_id` é o identificador de correlação.
- `errors` é opcional e associa campos a mensagens/códigos sem devolver valores sensíveis enviados.
- Para recursos inexistentes ou pertencentes a outro utilizador, usar a mesma resposta 404 / `RESOURCE_NOT_FOUND`; não confirmar a existência de dados alheios.
- Não devolver stack traces, SQL, mensagens do driver, tokens, códigos 2FA, recovery codes ou detalhes internos.

#### Mapeamento HTTP e códigos de domínio estáveis

| HTTP | Código(s)                                                                      | Utilização                                                                                                                                                      |
| ---- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400  | `BAD_REQUEST`, `IDEMPOTENCY_KEY_REQUIRED`                                      | Corpo malformado, formato de transporte impossível ou chave obrigatória ausente.                                                                                |
| 401  | `AUTHENTICATION_REQUIRED`                                                      | Sessão/token ausente ou inválido na API negociada como JSON.                                                                                                    |
| 403  | `ACTION_FORBIDDEN`                                                             | Utilizador autenticado sem permissão para a ação; sem revelar recursos de terceiros.                                                                            |
| 404  | `RESOURCE_NOT_FOUND`                                                           | Recurso inexistente ou não pertencente ao utilizador.                                                                                                           |
| 409  | `RESOURCE_STATE_CONFLICT`, `IDEMPOTENCY_KEY_REUSED`, `CONCURRENT_MODIFICATION` | Estado incompatível, reutilização da chave com conteúdo diferente ou conflito concorrente não resolvido após retry limitado.                                    |
| 422  | `VALIDATION_ERROR`, `FINANCIAL_RULE_VIOLATION`                                 | Campo inválido ou regra de domínio que rejeita comando sem conflito de versão/estado.                                                                           |
| 429  | `RATE_LIMITED`                                                                 | Limite de pedidos excedido, com cabeçalho `Retry-After` quando aplicável.                                                                                       |
| 500  | `INTERNAL_ERROR`                                                               | Falha inesperada; detalhe genérico e `request_id`.                                                                                                              |
| 503  | `FINANCIAL_READ_UNAVAILABLE`, `SERVICE_UNAVAILABLE`                            | Não foi possível produzir leitura financeira consistente ou o serviço está temporariamente indisponível. Nunca substituir saldo/projeção indisponível por zero. |

Os códigos específicos de regra (conta inativa, categoria incompatível, montante acima do saldo em aberto ou ciclo de fatura inelegível) pertencem a `VALIDATION_ERROR` ou `FINANCIAL_RULE_VIOLATION` e são identificados por `code`/erro de campo estável, sem proliferar status HTTP.

### 2. Operações e liquidações

#### Criar despesa/receita

Intenção: criar um compromisso de despesa ou receita.

Dados:

- tipo: DESPESA ou RECEITA;
- valor total;
- data prevista/vencimento;
- categoria ativa e compatível;
- descrição opcional;
- `initial_settlement` opcional: montante já pago/recebido, conta ativa e data efetiva;
- dados de recorrência apenas quando o fluxo de série for usado.

Sem `initial_settlement`, o compromisso começa PENDENTE, sem conta associada e sem efeito de conta. Quando o utilizador indica que já houve pagamento/recebimento, o comando cria a liquidação inicial na mesma transação. O montante inicial pode ser inferior ao total; o remanescente fica em aberto. Não enviar um estado independente para contradizer a liquidação.

#### Editar despesa/receita

Intenção: alterar o compromisso sem reescrever liquidações existentes.

Dados alteráveis conforme regras aprovadas: descrição, valor total, vencimento e classificação compatível.

Pré-condições:

- novo valor total não pode ser inferior à soma já liquidada;
- vencimento alterado aplica-se apenas ao saldo em aberto;
- liquidações existentes permanecem intactas.

Resultado: compromisso atualizado, total liquidado preservado, saldo em aberto derivado e projeções afetadas recompostas.

#### Excluir despesa/receita

Intenção: remover o compromisso ainda não liquidado.

Pré-condição: identificar a operação e confirmar o saldo que será removido. Liquidações já realizadas são preservadas como factos efetivos, sem movimento compensatório.

Não criar estado CANCELADA na listagem normal.

#### Registar liquidação

Intenção: registar pagamento/recebimento total ou parcial de uma operação.

Dados:

- operação;
- montante;
- conta ativa;
- data efetiva.

Validações:

- conta pertence ao utilizador e está ativa;
- montante positivo;
- montante não excede o saldo em aberto;
- tipo de conta/efeito corresponde ao tipo de operação.

Resultado: novo registo de liquidação, efeito de conta derivado e saldo em aberto atualizado. Pagamentos/recebimentos múltiplos são registos individuais.

#### Corrigir liquidação

Intenção: corrigir ou remover o próprio registo quando foi introduzido incorretamente.

A correção preserva a distinção entre erro de registo e devolução real. Se o dinheiro efetivamente voltou, registar o acontecimento real segundo o fluxo de domínio apropriado; não apagar o facto original.

O comando deve bloquear a operação e as contas afetadas, recalcular limites e atualizar o efeito derivado atomicamente.

### 3. Transferências

#### Criar transferência efetiva

Dados:

- conta de origem;
- conta de destino;
- montante;
- data efetiva.

Validações:

- contas distintas, ativas e pertencentes ao utilizador;
- montante positivo;
- ambas as contas elegíveis;
- não aceitar agendamento, vencimento, recorrência ou estado pendente.

Resultado: uma transferência lógica e dois efeitos derivados (OUT na origem e IN no destino), mesma data e mesma transação. Ou ambos persistem, ou nenhum.

#### Corrigir/remover transferência

A intenção atua sobre a transferência inteira. Não existe comando para alterar uma perna isoladamente. Bloquear transferência e ambas as contas; recalcular os dois efeitos em conjunto.

Uma transferência inversa posterior é uma nova transferência efetiva, não correção retroativa da primeira.

### 4. Saldo de abertura de conta

#### Criar/corrigir saldo de abertura

O saldo de abertura é um facto de abertura da conta, não uma receita, despesa ou transferência.

Dados:

- conta;
- valor;
- data efetiva.

A correção altera o registo original. A remoção elimina o registo de abertura quando aplicável. Não criar lançamentos compensatórios. Recalcular saldo da conta, consolidado e Rota nos períodos afetados.

### 5. Recorrências

#### Criar série

Dados:

- tipo DESPESA/RECEITA;
- atributos da ocorrência-base: valor, descrição opcional, categoria ativa compatível e data prevista inicial;
- frequência: semanal, mensal ou anual;
- término: indefinido ou quantidade total de ocorrências;
- liquidação inicial opcional da primeira ocorrência: montante, conta ativa e data efetiva.

Uma série indefinida continua a gerar ocorrências até ser interrompida pelo utilizador; uma série finita termina após a quantidade escolhida. A primeira ocorrência e a série são criadas atomicamente. A geração posterior é idempotente por série/data. A geração não liquida ocorrências nem cria efeitos de conta sem liquidação explícita. Não existe frequência diária nem recorrência de transferências.

#### Editar série/ocorrências

O comando deve declarar o âmbito escolhido pelo utilizador: apenas esta ocorrência, esta e futuras, ou todas, conforme regra aprovada. Alterações não podem reduzir uma ocorrência abaixo do montante já liquidado. Liquidações existentes permanecem intactas.

#### Excluir série/ocorrências

O comando declara o âmbito aprovado: apenas esta, esta e futuras pendentes, ou todas incluindo efetivadas. Em qualquer âmbito, remover apenas compromissos não liquidados; preservar factos efetivos. Não criar estado CANCELADA na listagem normal.

A estratégia técnica de geração idempotente e concorrência permanece detalhada em `04 — Arquitetura` e deve ser testada antes de implementação.

### 6. Parcelamentos fora do cartão

#### Criar plano

Dados:

- tipo DESPESA/RECEITA;
- descrição opcional;
- valor total a parcelar;
- categoria ativa compatível, herdada por todas as prestações;
- quantidade de prestações;
- primeira data de vencimento;
- periodicidade semanal, mensal ou anual;
- liquidação inicial opcional da primeira prestação: montante, conta ativa e data efetiva.

Cada prestação é uma linha de obrigação autónoma. O valor total é dividido em cêntimos, preservando exatamente a soma e aplicando eventual residual à última prestação. A primeira prestação começa PENDENTE, salvo liquidação inicial; pagamentos posteriores são liquidações separadas. Não criar uma operação comum adicional que duplique o total do plano.

#### Reconfigurar plano

Dados:

- plano;
- saldo ainda por liquidar;
- quantidade de prestações restantes;
- próxima data e periodicidade/datas futuras.

Pré-condições e invariantes:

- prestações totalmente pagas e respetivos pagamentos permanecem intactos;
- numa prestação parcialmente paga, a parte liquidada permanece; apenas o saldo em aberto pode ser reprogramado;
- o novo saldo é distribuído pelas prestações restantes;
- a soma das novas prestações corresponde exatamente ao saldo redistribuído, com residual na última;
- não criar plano paralelo.

#### Excluir prestações/plano

O comando declara o âmbito: apenas esta prestação, esta e seguintes, ou todas as prestações ainda em aberto. Preservar prestações totalmente pagas e partes já liquidadas. Não criar reembolso ou movimento compensatório.

### 7. Cartões e faturas

Os comandos deste módulo pertencem a Cards & Invoices. Não os implementar como variantes genéricas de Operations/Settlements.

#### Registar compra com cartão

Intenção: registar uma compra efetivamente realizada num cartão, através da ação de criação **Despesa cartão** aprovada em `03 — Interface`.

Dados obrigatórios:

- `card_id`;
- `description`;
- `purchase_date`;
- `amount` (valor total);
- `category_id` de categoria ativa DESPESA;
- `invoice_id` do ciclo elegível do mesmo cartão;
- `installments_count` (1 para compra à vista; maior que 1 para parcelada).

O cartão padrão, quando definido, é apenas o valor inicial do seletor. O Orbe pré-seleciona a fatura elegível segundo a data da compra e o ciclo/fechamento; o formulário permite escolher outra fatura elegível do mesmo cartão e atualiza as opções quando a data muda. O servidor valida que a fatura pertence ao cartão e ainda aceita novas compras. O valor total é dividido em prestações mensais consecutivas, com residual na última.

Resultado:

- criar uma `CardPurchase` e as prestações correspondentes;
- associar cada prestação à fatura/ciclo validado;
- não criar saída nem efeito numa conta BANK/CASH/WALLET;
- comprometer o limite pelo capital total ainda em dívida, incluindo prestações futuras não faturadas;
- contabilizar o consumo uma única vez, sem o duplicar no pagamento da fatura.

Não há campos Tags, anexos, observações livres, transação ignorada ou despesa fixa/recorrente de cartão na V1.

#### Distribuir dívida faturada inicial

Intenção: registar a dívida já existente nas faturas emitidas, sem reconstruir compras nem pagamentos históricos.

O comando recebe o cartão, o total de dívida faturada declarado e a distribuição desse total pelos ciclos elegíveis. O servidor valida que:

- cada fatura pertence ao cartão e é fechada com saldo por liquidar ou corresponde ao ciclo atual ainda aberto;
- faturas totalmente liquidadas e ciclos sem obrigação não são aceites;
- a soma dos valores distribuídos coincide exatamente com o total declarado;
- não são criados pagamentos, movimentos bancários ou efeitos realizados.

Resultado: obrigações iniciais pendentes associadas às faturas indicadas, preservando a origem como saldo agregado ainda não identificado.

#### Rascunho da reconstrução inicial de cartão

A reconstrução inicial é preparada num rascunho persistente, separado dos factos financeiros efetivos. O contrato deve permitir guardar/atualizar o progresso não confirmado, consultar e retomar o rascunho e confirmar a reconstrução completa numa única operação atómica. Os nomes finais de rotas, payloads e campos serão formalizados na especificação técnica da implementação; esta decisão não os fixa antecipadamente.

Regras do contrato:

- Dados de rascunho não são lidos pelos read models financeiros como obrigações, compras, prestações, créditos ou compromissos efetivos.
- Guardar/atualizar o rascunho não altera saldos, limite utilizado/disponível, faturas nem `account_effects`.
- A leitura do contexto de gestão do cartão deve permitir identificar se existe rascunho retomável e recuperar os dados necessários para continuar.
- A confirmação valida integralmente a distribuição e reconciliação e promove todos os factos financeiros numa única transação. Falha implica rollback integral, mantendo o rascunho disponível.
- A confirmação deve ser idempotente e impedir duas reconstruções iniciais confirmadas para o mesmo cartão.
- O rascunho guarda apenas os dados e o progresso da reconstrução; a edição da configuração do cartão usa o comando normal de edição do cartão.
- A reconstrução atua sobre uma fatura/ciclo de cada vez. Na Etapa 3, as setas percorrem os ciclos até ao último que contenha valores da compra em reconstrução, mesmo que esses ciclos não tenham recebido dívida faturada na Etapa 2. O rascunho preserva as alterações; não há confirmação individual por fatura.
- Depois de confirmada, a reconstrução inicial não pode ser repetida; operações normais posteriores sobre compras, prestações e compromissos continuam a usar os respetivos comandos próprios.

#### Reconstruir compras identificadas por fatura

Intenção: identificar opcionalmente a origem de parte da obrigação agregada de uma fatura, sem aumentar o seu total.

O comando atua sobre uma fatura de cada vez e pode ser repetido independentemente para outras faturas. Permite identificar exclusivamente compras passadas anteriores à data de registo do cartão, à vista ou parceladas, com os dados conhecidos. Não permite registar compras novas nem alterar diretamente o saldo anterior não identificado. O servidor valida que:

- a soma das compras identificadas não excede a obrigação faturada atribuída;
- cada compra identificada substitui igual montante do saldo agregado não identificado, em vez de criar dívida adicional;
- a compra identificada tem de ser anterior à data de registo do cartão e já estar representada na dívida inicial distribuída; não pode aumentar o total comprometido reconstruído;
- numa compra parcelada, prestações anteriores à prestação de referência são apenas informativas e não criam obrigações nem movimentos; as prestações seguintes são associadas aos ciclos/faturas correspondentes, incluindo ciclos atuais e futuros;
- a prestação de referência entra pelo valor ainda em dívida e as prestações futuras são associadas aos ciclos correspondentes;
- os valores futuros revistos preservam o total do plano e não duplicam compromissos já registados.

O remanescente permanece como saldo anterior não identificado na fatura. Todos os valores continuam pendentes; não aceitar pagamentos históricos. A identificação de uma compra parcelada pode criar/associar prestações nos ciclos atuais e futuros, substituindo apenas a parcela correspondente do saldo agregado e preservando o total da obrigação. O comando de identificação pode ser utilizado depois da confirmação da reconstrução inicial, no contexto normal da fatura, sem reabrir a reconstrução. Cada compra identificada substitui igual montante do saldo não identificado, com validação sob lock e atualização atómica; o remanescente continua agregado à mesma fatura.

#### Registar compromisso futuro não identificado

Intenção: declarar, ao nível do cartão, o montante agregado de prestações futuras que já comprometem o limite, mas cuja origem detalhada não é conhecida.

O montante:

- não é associado a uma fatura/ciclo futuro;
- não cria compra fictícia, despesa categorizada, pagamento ou efeito bancário;
- é apresentado separadamente da dívida faturada;
- integra o capital comprometido e o cálculo do limite utilizado/disponível.

Quando a origem de parte do montante for identificada, o comando de reconciliação substitui essa parcela por compras/prestações identificadas, sem duplicar nem aumentar o compromisso total. Pode ser utilizado depois da confirmação inicial, no contexto normal de gestão do cartão, sem reabrir a reconstrução. A operação bloqueia o cartão e o agregado afetado, valida que a parcela identificada não excede o saldo agregado ainda não identificado e reduz esse agregado na mesma transação em que cria as compras/prestações. Os contratos de transporte completos e os campos finais permanecem sujeitos à especificação detalhada da implementação, sem antecipar nomes de rotas ou payloads.

A alteração livre do valor declarado que permaneça não identificado (sem identificação de origem) não tem comando nem comportamento funcional aprovado nesta versão; não deve ser confundida com a reconciliação por identificação.

#### Registar pagamento de fatura

Dados:

- fatura;
- montante;
- conta ativa de origem;
- data efetiva.

Permite pagamentos parciais, múltiplos ou antecipados. O valor informado é o montante efetivamente debitado na conta e origina um efeito de saída pelo valor integral. O montante é alocado à obrigação da fatura até ao respetivo saldo em aberto; qualquer excedente não pode tornar a fatura negativa e passa a saldo credor do cartão, sem criar entrada bancária nem receita. Não transferir saldo por pagar para outro ciclo.

#### Corrigir pagamento de fatura

Uma única intenção de interface: Corrigir pagamento. O domínio distingue:

- **Erro de registo sem saída real:** corrigir/remover o pagamento original; não criar entrada bancária.
- **Dinheiro saiu e voltou:** criar reversão parcial/total ligada ao pagamento original, com montante, data da devolução e conta ativa que recebeu o dinheiro.

Reversões acumuladas não podem exceder o montante ainda não revertido do pagamento original. A parte do pagamento alocada à obrigação repõe essa obrigação na mesma fatura, preservando a ligação às alocações originais. A parcela de sobrepagamento é removida primeiro do crédito ainda disponível; se já tiver sido aplicada a faturas posteriores, desfaz essas aplicações pela ordem inversa em que ocorreram (mais recente primeiro), restaurando o saldo em aberto dessas faturas sem modificar os pagamentos nelas registados. Só o remanescente da reversão repõe a obrigação da fatura original. A conta que recebe a devolução pode ser diferente da conta de saída original se isso corresponder ao acontecimento real.

#### Estornar compra

Dados:

- compra;
- valor;
- data efetiva;
- fatura/ciclo de destino do mesmo cartão.

Permitir estornos parciais/múltiplos; soma não excede o valor original. O crédito é aplicado uma única vez à fatura escolhida. Não alterar automaticamente o plano de prestações.

#### Editar estorno

Editar o próprio registo. Permitir alterar destino para qualquer fatura/ciclo do mesmo cartão, independentemente do estado, mantendo a ligação à compra. Remover a aplicação anterior e aplicar a nova na mesma transação; preservar pagamentos existentes.

#### Cancelar prestações futuras de compra

Apenas prestações ainda não incluídas em qualquer fatura. Comando explícito e separado do estorno. Não gerar crédito adicional pelas mesmas prestações.

#### Corrigir compra lançada por engano

Corrigir/remover a compra original mesmo após fecho/pagamento da fatura. Preservar pagamentos efetivos. Não classificar como estorno comercial nem criar movimento bancário. Excesso de pagamento após recálculo torna-se saldo credor do cartão.

#### Editar prestação já faturada

Editar apenas o valor da prestação selecionada, mesmo em fatura fechada/paga. Não reabrir fatura, alterar outras prestações ou modificar pagamentos. Excesso pago torna-se saldo credor.

#### Antecipar prestações

Dados:

- compra/plano;
- prestação inicial ainda não faturada;
- quantidade de prestações consecutivas;
- fatura/ciclo de destino elegível;
- desconto opcional.

Validar que as prestações são consecutivas e não faturadas, destino é do mesmo cartão e anterior aos ciclos originais, desconto entre zero e valor bruto. Transferir as prestações sem duplicar origem/destino. Desconto é crédito separado de estorno comercial.

#### Editar/cancelar antecipação

Editar prestações selecionadas, destino e desconto, ou cancelar a antecipação e devolver prestações aos ciclos de origem. Preservar pagamentos realizados; não criar movimentos bancários compensatórios.

### 8. Ciclo de vida de contas, cartões e categorias

Os contratos conceptuais abaixo identificam os campos funcionais aprovados. Os nomes finais de DTOs/Resources e o mapeamento de cada operação para rotas concretas serão fechados na implementação dos respetivos módulos, reutilizando as rotas e mecanismos já auditados quando compatíveis.

- **Contas:** criar com `name`, `type` (BANK/CASH/WALLET), `show_on_dashboard` opcional (predefinição `true`) e, opcionalmente, `opening_balance.amount` + `opening_balance.effective_date`; se o saldo inicial for omitido, saldo calculado zero. Criar conta e abertura na mesma transação. Editar `name`, tipo e `show_on_dashboard` conforme regras de ciclo de vida; arquivar/desarquivar; encerrar sob as condições aprovadas; excluir definitivamente apenas sem histórico. Alterar `show_on_dashboard` não produz efeitos financeiros.
- **Cartões:** criar/editar `name`, `credit_limit`, `closing_day`, `due_day`, `preferred_payment_account_id` opcional/anulável e `brand` opcional; `is_default` é opcional. Se `preferred_payment_account_id` for informado, a conta tem de pertencer ao utilizador e estar ativa. Sem conta preferencial, o cartão pode ser criado; no pagamento, o formulário exige a escolha de uma conta ativa. Se existir conta preferencial ativa, é pré-selecionada; cada pagamento pode usar outra conta ativa. Se a conta preferencial for arquivada depois, a referência é preservada, deixa de ser pré-selecionada e não impede editar outros campos do cartão. No máximo um cartão pode ser padrão por utilizador. Os dias são inteiros de 1 a 31; se o mês não tiver o dia, usar o último dia válido. Alterar fechamento/vencimento preserva o ciclo atual já iniciado e faturas fechadas; a nova configuração aplica-se apenas a ciclos ainda não iniciados. Encerrar; arquivar/desarquivar; excluir definitivamente apenas sem operações financeiras.
- **Categorias:** criar/editar `name`, `icon_key` opcional, `type` (DESPESA/RECEITA) e `nature` (FIXA/VARIÁVEL). Não existe `parent_category_id`. Arquivar/reativar; excluir apenas sem movimentos associados; reclassificar movimentos individualmente ou em lote sem alterar efeitos.
- **Perfil e preferências:** atualizar `display_name`, e-mail (com confirmação do novo endereço), moeda global, timezone IANA, aparência, visibilidade global dos valores e modo inicial de Transações. As preferências são por utilizador e sincronizadas; não criar preferências por conta. Valores monetários não são convertidos quando a moeda global muda.
- **Segurança:** reutilizar os fluxos Fortify efetivamente disponíveis para palavra-passe, verificação de e-mail e 2FA; não inventar rotas próprias antes de auditar a versão do Starter Kit.

Não expor exclusão física onde exista histórico financeiro protegido. Não considerar esta lista uma autorização para adicionar campos ou funcionalidades além de `02` e `03`.

### 9. Transação e efeitos derivados

Todo comando que afeta factos financeiros e `account_effects` deve:

1. validar utilizador, propriedade, estado e relações;
2. bloquear os agregados afetados em ordem consistente;
3. validar limites/somas sob lock;
4. persistir factos de domínio;
5. criar/corrigir/remover os efeitos derivados correspondentes;
6. atualizar/inutilizar projeções de leitura necessárias à consistência imediata;
7. confirmar a transação;
8. só então devolver sucesso.

Uma falha em qualquer etapa faz rollback integral. Não permitir escrita direta em efeitos nem em read models.

### 10. Erros de domínio mínimos

Os contratos devem distinguir pelo menos:

- recurso inexistente ou não pertencente ao utilizador;
- estado atual incompatível;
- montante inválido ou acima do saldo/limite permitido;
- conta inativa ou incompatível;
- referência entre agregados/cartões/faturas incompatível;
- conflito de idempotência (mesma chave, payload diferente);
- conflito de concorrência quando o estado mudou entre leitura e comando;
- regra de calendário/recorrência inválida;
- tentativa de alterar/remover facto protegido por uma regra funcional.

A resposta não deve revelar existência de recursos pertencentes a outro utilizador.

## Contratos de leitura V1

Os payloads definem a estrutura externa V1 por página, alinhada às regras aprovadas em 02 e às páginas de 03. Os nomes de campos aqui especificados são a base normativa para a implementação; não implicam criação de endpoints REST paralelos para a Web V1.

### 1. Regras transversais

Todas as respostas de leitura são colocadas em `data` e `meta` na API REST futura; nas páginas Web são props Inertia equivalentes.

- serializam IDs como strings;
- serializam montantes como strings decimais com duas casas;
- usam datas civis `YYYY-MM-DD` e timestamps ISO 8601 quando necessário;
- identificam moeda global e contexto temporal;
- não devolvem valores calculados para o cliente persistir;
- não expõem entidades Eloquent nem relações ilimitadas;
- aplicam isolamento por utilizador no servidor;
- devolvem apenas campos necessários à página/detalhe;
- paginam no servidor por cursor opaco e ordenação estável com desempate por ID; `meta.pagination` contém `next_cursor`, `previous_cursor`, `per_page` e `has_more`;
- não expõem `account_effects` como movimentos de utilizador;
- `meta` identifica moeda/contexto temporal, filtros efetivamente aplicados, paginação e `request_id`, sem repetir dados de `data`.

Não enviar números JavaScript para montantes financeiros. A interface formata strings monetárias sem recalcular regras.

### 2. Account Balance — resumo de contas

Responsabilidade: saldo atual por conta e saldo consolidado das contas ativas BANK/CASH/WALLET.

Campos da resposta:

- `data.as_of`: data de referência;
- `data.currency`: moeda global;
- `data.consolidated_balance`: saldo das contas ativas elegíveis;
- `data.accounts[]`: `id`, `name`, `type`, `status`, `balance`, `included_in_consolidated` e `show_on_dashboard`.

Contas arquivadas podem aparecer na gestão/histórico com saldo próprio, mas não entram no consolidado nem na Rota. Cartões de crédito não aparecem como contas elegíveis. `show_on_dashboard` controla exclusivamente a apresentação no bloco Contas da Principal; não altera `included_in_consolidated`, o saldo, a Rota ou a disponibilidade para operações. O valor inicial é `true` para novas contas; contas arquivadas são sempre omitidas do bloco, mesmo que o atributo esteja ativo.

Detalhe de conta (`data.account`):

- `id`, `name`, `type`, `status`, `balance`, `included_in_consolidated` e `show_on_dashboard`;
- `data.account.opening_balance`, quando existir: `amount` e `effective_date`, referentes ao lançamento original ACCOUNT_OPENING_BALANCE; não representa uma coluna de saldo editável na conta;
- `data.account.activity_counts`: contagens de receitas, despesas e transferências efetivamente realizadas e associadas à conta. ACCOUNT_OPENING_BALANCE não conta como receita. Cada transferência conta uma vez para cada conta participante;
- `data.available_actions[]` contém apenas ações permitidas pelo estado e histórico da conta (`EDIT`, `ADJUST_OPENING_BALANCE`, `ARCHIVE`, `UNARCHIVE`, `CLOSE`, `DELETE` quando elegíveis). O backend determina a elegibilidade; a interface não reproduz as regras;
- os indicadores de atividade permitem drill-down para Transações com contexto da conta e tipo correspondente. O contexto não cria filtros visuais novos;
- atualizar `show_on_dashboard` é uma preferência de apresentação da conta, sem qualquer efeito financeiro.

A consulta da página Contas combina:

- saldo atual consolidado e saldos atuais individuais provenientes de Account Balance;
- saldo previsto consolidado proveniente da Rota Financeira, calculado até ao final do mês selecionado;
- lista de contas ativas ordenada alfabeticamente por nome, sem ordenação manual na V1;
- coleção separada de contas arquivadas e consulta histórica das encerradas.

O mês selecionado altera apenas o horizonte da projeção consolidada. Não altera o saldo atual, não cria snapshots históricos e não produz projeção individual por conta. Não associar compromissos pendentes a uma conta antes da liquidação; a conta utilizada é conhecida no Settlement efetivo.

### 3. Transações

Responsabilidade: listar operações/obrigações e transferências como movimentos lógicos, sem duplicar liquidações ou efeitos.

Campos da resposta da listagem:

- `data.items[]`: `id`, `kind`, `description`, `amount`, `settled_amount`, `outstanding_amount`, `planned_date`, `group_date`, `status`, `category`, `nature`, `recurrence` e `installment_plan` quando aplicáveis;
- para transferências, `transfer`: `source_account`, `destination_account`, `amount` e `effective_date`; não inclui categoria;
- `meta.pagination`: cursor, limite efetivo e indicador de mais resultados; `meta.applied_filters` e `meta.sort` identificam filtros e ordenação aplicados.

Regras:

- uma despesa/receita comum é uma linha lógica; prestações fora do cartão são linhas individuais e herdam a categoria/natureza do plano, sem duplicar o plano como outro movimento;
- liquidações individuais são apresentadas no detalhe, não como novas despesas/receitas na lista principal;
- transferência é uma única linha lógica;
- não mostrar efeitos de conta como movimentos técnicos;
- distinguir data prevista e data efetiva;
- pesquisa opcional `search`, texto livre aplicado exclusivamente à descrição; após normalização de espaços, uma pesquisa vazia equivale à ausência do parâmetro. A pesquisa é combinada com os restantes filtros sem os substituir; não pesquisa notas, etiquetas ou campos financeiros;
- filtros: `status` com valor único `ALL`, `REALIZED` ou `PENDING`; para faturas, FECHADA/EM ATRASO mapeiam para `PENDING` e PAGA para `REALIZED`; `category_ids[]` e `account_ids[]` como coleções opcionais de IDs, cada uma com seleção múltipla; ausência/vazio significa sem restrição e não se combina com uma opção especial «Todas» no payload; `date_from` e `date_to` são opcionais e devem ser enviados em conjunto quando o filtro de período estiver ativo, como datas civis `YYYY-MM-DD`, com `date_from <= date_to`. O backend valida propriedade, compatibilidade e elegibilidade dos IDs, aplica todos os critérios em conjunto (AND entre dimensões e OR dentro de cada coleção) e devolve os filtros efetivamente aplicados em `meta.applied_filters`.

Detalhe de operação (`data.operation`):

- `id`, `kind`, `description`, `amount`, `planned_date`, `status`, `category` e `nature`;
- `settled_amount` e `outstanding_amount` calculados pelo servidor;
- `settlement_progress_percentage`, percentagem inteira entre 0 e 100 calculada pelo servidor a partir do montante total e do montante liquidado; serve exclusivamente para apresentação da barra informativa;
- o toggle «Já foi pago/recebido» é uma representação da liquidação integral: a interface apresenta-o ligado apenas quando `outstanding_amount` é zero; não existe campo de estado independente nem comando para alterar o estado diretamente;
- quando `outstanding_amount` é superior a zero e `settled_amount` é superior a zero, a operação está parcialmente liquidada: o toggle permanece desligado e a interface pode apresentar a barra informativa com os valores liquidado/em aberto;
- a barra não é apresentada na listagem principal. A interface não calcula saldos, percentagens financeiras ou estado; utiliza os valores derivados devolvidos pelo servidor;
- `data.settlements[]`: `id`, `amount`, `account` e `effective_date`;
- `data.available_actions[]`: apenas ações permitidas para o tipo e estado atuais.

Detalhe de plano parcelado (`data.plan` e `data.installments[]`):

- plano: `id`, `kind`, `description`, `total_amount`, `category`, `frequency`, `installment_count` e `status`;
- prestação: `id`, `sequence_number`, `amount`, `due_date`, `settled_amount`, `outstanding_amount` e `status`;
- cada prestação inclui as respetivas liquidações individuais e as ações contextuais disponíveis.

Detalhe de transferência:

- origem, destino, valor e data efetiva;
- operação indivisível e ações contextuais aplicáveis.

### 4. Cards — cartões

Responsabilidade: resumo do cartão, não saldo bancário.

Campos da resposta (`data.cards[]`):

- `id`, `name`, `brand` (opcional), `status`, `credit_limit`, `closing_day`, `due_day`, `is_default` e `preferred_payment_account` (nullable; null quando não existe conta preferencial ou quando não há conta preferencial ativa para pré-seleção);
- `billed_outstanding_debt`: dívida faturada ainda em aberto;
- `future_identified_commitments`: capital de prestações futuras identificadas ainda em dívida;
- `future_unidentified_commitment`: montante agregado de compromissos futuros cuja origem ainda não foi identificada;
- `outstanding_debt`: total comprometido ainda em dívida, incluindo dívida faturada e compromissos futuros identificados e não identificados;
- `credit_balance` e `available_limit` derivados. O compromisso futuro não identificado integra o limite utilizado, mas permanece apresentado separadamente da dívida faturada;
- `invoices[]` com ciclo, fecho, vencimento, estado, valor bruto, créditos aplicados, total pago e saldo em aberto. Incluir as faturas necessárias aos blocos de cartões e vencidas, sem omitir faturas EM ATRASO com saldo em aberto;
- prestações futuras ainda não faturadas, quando necessárias ao detalhe/gestão.

Dívida, crédito e disponível são valores distintos. Saldo credor nunca é apresentado como dinheiro numa conta.

### 5. Invoices — detalhe de fatura

Responsabilidade: composição da obrigação de um ciclo e respetiva regularização.

Campos da resposta (`data.invoice`):

- `id`, `card`, `cycle`, `closing_date`, `due_date`, `status`, `gross_amount`, `credits_applied`, `paid_amount` e `outstanding_amount`;
- `data.items[]`: compras, prestações e saldos anteriores que compõem a fatura; o detalhe deve distinguir compras identificadas e `unidentified_opening_balance` remanescente, permitindo reconciliar o total da obrigação sem dupla contagem;
- `data.payments[]`: `id`, `amount`, `source_account`, `effective_date` e `reversed_amount`;
- `data.reversals[]`: ligação ao pagamento original, valor, data e conta de destino;
- `data.credits[]`: origem (estorno, desconto de antecipação ou saldo credor transportado), valor, aplicação e fatura de destino;
- `credit_balance` remanescente do cartão, quando aplicável.

A resposta deve permitir rastrear a origem de cada crédito sem duplicar a sua aplicação. Não somar pagamento de fatura como nova despesa de consumo.

### Normalização dos payloads não temporais

Os campos seguintes fecham a forma externa dos read models restantes. São campos de leitura, não autorização para criar novos filtros ou métricas.

- **Resumo de contas:** `data` contém `as_of`, `currency`, `consolidated_balance` e `accounts[]`; cada conta expõe `id`, `name`, `type`, `status`, `balance`, `included_in_consolidated` e `show_on_dashboard`.
- **Transações:** `items[]` usa `id`, `kind`, `description`, `amount`, `settled_amount`, `outstanding_amount`, `planned_date`, `status`, `category`, `nature`, `recurrence`/`installment_plan` quando aplicável e dados de transferência quando for transferência. Cursor opaco e ordenação estável. A resposta mantém itens ordenados cronologicamente e inclui `group_date`, calculada pelo servidor segundo a regra: data prevista enquanto a obrigação estiver pendente ou parcialmente liquidada; data efetiva da última liquidação quando estiver integralmente liquidada. A apresentação visual agrupa os itens por `group_date`; as liquidações não são itens autónomos da listagem. Filtros: `status` (ALL/REALIZED/PENDING; faturas FECHADA/EM ATRASO = PENDING e PAGA = REALIZED), `category_ids[]` e `account_ids[]` (coleções opcionais, seleção múltipla) e intervalo opcional `date_from`/`date_to` (ambos presentes ou ambos ausentes). Sem efeitos técnicos e sem liquidações como movimentos autónomos.
- **Detalhe de operação:** `data.operation` contém o compromisso, categoria/natureza, datas e valores derivados; `data.settlements[]` contém `id`, `amount`, `account` e `effective_date`; `data.available_actions[]` contém apenas ações permitidas para aquele tipo/estado.
- **Detalhe de plano parcelado:** `data.plan` contém configuração e saldo agregado; `data.installments[]` contém `id`, `sequence_number`, `amount`, `due_date`, `settled_amount`, `outstanding_amount`, `status` e liquidações individuais; as ações são contextuais.
- **Cartões:** `data.cards[]` expõe identificação, estado, limite, fecho/vencimento, conta predefinida, `is_default`, dívida, saldo credor, limite disponível e faturas relevantes. Para a Principal, disponibiliza a fatura escolhida pela regra de seleção de `03`; a ordenação de desempate é por vencimento descendente e, persistindo empate, ciclo descendente. Cada fatura inclui estado, vencimento, saldo em aberto e referência de navegação para detalhe/pagamento. Incluir todas as faturas EM ATRASO com saldo em aberto no bloco de pendências. Dívida, crédito e limite disponível são campos separados.
- **Fatura:** `data.invoice` inclui cartão, ciclo, fecho, vencimento, estado, bruto, créditos aplicados, total pago e saldo em aberto; `data.items[]` identifica compras/prestações/saldos anteriores; `data.payments[]` identifica pagamento/alocação; `data.reversals[]` liga cada reversão ao pagamento; `data.credits[]` identifica origem e aplicação. Não expor crédito como compra nem pagamento como despesa.
- **Dashboard:** `data` contém apenas blocos/indicadores já definidos em 01 e 03, com contexto temporal por bloco e referências de drill-down.
- **Relatórios:** `data.period`, `data.report_type`, `data.totals`, `data.time_series[]`, `data.category_breakdown[]` e referências/contagens de origem. Cada movimento contribui uma vez; Despesas/Receitas usam valores realizados; o comparativo é analítico.
- **Categorias:** `data.expenses[]` e `data.incomes[]`, cada categoria com `id`, `name`, `icon_key`, `nature` e `status`, sem `children`. Categorias arquivadas não aparecem nos seletores de novos movimentos.
- **Perfil e preferências:** `data.profile` contém `display_name`, `email` e `email_verified`; `data.preferences` contém moeda global, timezone IANA, aparência, visibilidade e modo inicial de Transações. Estado e operações de 2FA são obtidos do Fortify, não duplicados neste recurso.

Todos os payloads de lista declaram contexto temporal, ordenação, filtros aplicados e cursor. Os campos financeiros continuam strings decimais. Os identificadores de detalhe são sempre autorizados no servidor.

### 6. Financial Route — Rota Financeira

Responsabilidade: fornecer à área Transações, no modo Rota Financeira, a sequência diária consolidada calculada pelo backend. Este contrato é um read model da Web V1 com Inertia; não cria uma API REST paralela.

#### Resposta de leitura — `data`

A resposta disponível contém os seguintes campos:

| Campo             | Tipo                    | Semântica                                                                      |
| ----------------- | ----------------------- | ------------------------------------------------------------------------------ |
| `status`          | `AVAILABLE`             | Indica que a sequência foi calculada com segurança.                            |
| `currency`        | string                  | Código da moeda global do utilizador.                                          |
| `as_of`           | data civil `YYYY-MM-DD` | Data de referência da situação financeira conhecida no cálculo.                |
| `horizon_start`   | data civil `YYYY-MM-DD` | Primeiro dia incluído na sequência devolvida.                                  |
| `horizon_end`     | data civil `YYYY-MM-DD` | Último dia incluído na sequência devolvida.                                    |
| `opening_balance` | string decimal          | Saldo consolidado efetivamente disponível na referência que inicia a projeção. |
| `months[]`        | array                   | Meses abrangidos pelo horizonte, por ordem cronológica.                        |

Cada elemento de `months[]` contém:

| Campo             | Tipo           | Semântica                                                                                        |
| ----------------- | -------------- | ------------------------------------------------------------------------------------------------ |
| `year`            | integer        | Ano civil do mês.                                                                                |
| `month`           | integer        | Mês civil, de 1 a 12.                                                                            |
| `opening_balance` | string decimal | Saldo consolidado no início do segmento mensal devolvido.                                        |
| `closing_balance` | string decimal | Saldo consolidado no final do segmento mensal devolvido.                                         |
| `days[]`          | array          | Todos os dias civis incluídos nesse mês e dentro do horizonte solicitado, por ordem cronológica. |

Cada elemento de `days[]` contém:

| Campo             | Tipo                    | Semântica                                                                              |
| ----------------- | ----------------------- | -------------------------------------------------------------------------------------- |
| `date`            | data civil `YYYY-MM-DD` | Dia a que os efeitos e o saldo final pertencem.                                        |
| `opening_balance` | string decimal          | Saldo consolidado transportado do dia anterior ou saldo de referência no primeiro dia. |
| `increases`       | string decimal          | Soma dos efeitos que aumentam o consolidado nesse dia.                                 |
| `decreases`       | string decimal          | Soma dos efeitos que reduzem o consolidado nesse dia, apresentada como valor positivo. |
| `closing_balance` | string decimal          | Saldo consolidado acumulado no final do dia.                                           |
| `effects[]`       | array                   | Efeitos financeiros atribuídos ao dia e necessários ao detalhe dos movimentos.         |

Cada elemento de `effects[]` contém:

| Campo               | Tipo                              | Semântica                                                                                                           |
| ------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `source_type`       | string                            | Tipo da origem financeira, por exemplo operação, prestação, ocorrência de recorrência, fatura ou saldo de abertura. |
| `source_id`         | string                            | Identificador da origem, autorizado no servidor para o utilizador autenticado.                                      |
| `effect_type`       | string                            | Tipo do efeito de origem, incluindo `ACCOUNT_OPENING_BALANCE` quando aplicável.                                     |
| `description`       | string                            | Descrição apresentada na linha do movimento.                                                                        |
| `amount`            | string decimal                    | Valor do efeito atribuído exclusivamente a este dia.                                                                |
| `direction`         | `INCREASE` ou `DECREASE`          | Direção do efeito no saldo consolidado.                                                                             |
| `recognition`       | `REALIZED` ou `PROJECTED`         | Distingue efeito efetivo de efeito ainda projetado.                                                                 |
| `settlement_status` | `SETTLED`, `PENDING` ou `PARTIAL` | Estado de liquidação da unidade operacional representada.                                                           |
| `planned_date`      | data civil ou null                | Data original prevista/vencimento, quando aplicável.                                                                |
| `effective_date`    | data civil ou null                | Data efetiva do efeito, quando realizado.                                                                           |
| `overdue_days`      | integer ou null                   | Dias de atraso quando a obrigação mantém saldo em aberto e está vencida; caso contrário null.                       |

Os campos financeiros são sempre strings decimais com duas casas. IDs são strings. Datas financeiras são datas civis, não timestamps UTC. Campos não aplicáveis são devolvidos como `null`, não como datas ou valores fictícios.

#### Indisponibilidade

Quando não for possível calcular a sequência completa com segurança, a leitura devolve estado explícito `UNAVAILABLE`, uma mensagem curta adequada à interface e não apresenta `opening_balance`, meses, dias ou saldos parciais como se fossem atuais. A indisponibilidade não é representada por saldo zero nem por uma sequência incompleta. O formato de erro/transporte segue as convenções gerais deste documento; não se cria um envelope financeiro alternativo.

#### Regras de composição e consistência

- O consolidado inclui apenas contas ativas BANK/CASH/WALLET; contas arquivadas e cartões de crédito não contribuem para o saldo consolidado.
- Obrigações e valores a receber ainda não liquidados continuam projetados mesmo que a conta anteriormente utilizada tenha sido arquivada.
- Efeitos efetivos são atribuídos à respetiva data efetiva. Apenas o saldo ainda não liquidado permanece projetado na data original prevista/vencimento.
- Liquidações parciais e múltiplas são representadas pelo efeito efetivo de cada liquidação e pelo saldo residual projetado na data original. O mesmo valor não pode aparecer simultaneamente como realizado e projetado.
- Uma liquidação tardia exige recomposição retroativa dos dias afetados: retirar da data prevista a parcela liquidada e atribuí-la apenas à data efetiva.
- Alterações ou remoções de liquidações, valores, vencimentos, prestações, recorrências, faturas, créditos ou saldo de abertura recompõem todos os dias dependentes.
- Transferências não produzem efeitos no consolidado e não aparecem em `effects[]` como entrada ou saída.
- Compras com cartão afetam a Rota através das obrigações das faturas, não diretamente na data da compra. Pagamentos de fatura produzem o efeito efetivo na conta e data registadas.
- O saldo de abertura é um efeito `INCREASE` do tipo `ACCOUNT_OPENING_BALANCE`; não é receita e não pode ser contado duas vezes quando já incorporado no saldo efetivo de referência.
- `increases` e `decreases` correspondem à soma dos efeitos do dia por direção. `closing_balance` é o saldo consolidado acumulado ao final desse dia, incluindo o saldo transportado. Dias sem efeitos têm ambas as somas a zero e mantêm o saldo do dia anterior; a interface pode ocultá-los sem alterar os cálculos.
- A soma dos efeitos e os saldos devolvidos devem reconciliar entre dia, mês e horizonte. O cliente apresenta os valores recebidos e não recompõe nem acumula saldos.
- A sequência devolvida inclui todos os dias civis do horizonte, mesmo quando não existem efeitos num dia. O controlo «Só dias com lançamentos» é exclusivamente de apresentação.
- A seleção de mês, o horizonte configurável (1 a 24 meses, padrão 24) e a navegação respeitam as decisões de `02` e `03`. O servidor limita a sequência ao horizonte solicitado; cada mês contém apenas os dias abrangidos.
- Os identificadores de origem permitem abrir os detalhes consultivos definidos em `03`; o detalhe deve ser autorizado no servidor e devolver apenas os campos aplicáveis à origem. O read model não concede ações de mutação na Rota.

Este contrato formaliza a resposta de leitura sem criar estados financeiros, efeitos ou regras de cálculo novos.

### 7. Dashboard — Principal

Responsabilidade: compor os indicadores aprovados para a página principal.

Campos da resposta:

- data de referência e moeda;
- saldo consolidado atual;
- indicadores de entradas/saídas realizados e demais totais definidos em `01` e `03`;
- contexto temporal explícito por indicador (atual, período selecionado ou realizado);
- listas/resumos necessários aos blocos efetivamente aprovados;
- referências para drill-down com período/filtros preservados.

Não inventar métricas nem duplicar compras de cartão com pagamentos de fatura. O Dashboard consome semânticas de origem e não cria uma regra financeira paralela.

### 8. Reports — relatórios

Responsabilidade: agregações analíticas dos três relatórios V1: Despesas, Receitas e Receitas versus Despesas.

Campos da resposta:

- período selecionado;
- granularidade mensal das séries de Despesas/Receitas; período selecionado por predefinição correspondente ao mês civil atual;
- totais por período;
- agregações por categoria e natureza fixa/variável;
- valores realizados, sem confundir compromisso pendente com movimento realizado;
- identificadores/contagens dos movimentos de origem para drill-down.

Regras:

- transferências excluídas;
- pagamento de fatura não contabilizado como segunda despesa de consumo;
- categorias arquivadas permanecem disponíveis no histórico;
- drill-down preserva período e agrupamento;
- Receitas versus Despesas é indicador analítico, não saldo bancário nem substituto da Rota.

### 9. Categories — gestão de categorias

Responsabilidade: carregar categorias independentes para gestão e seleção nos formulários.

Campos da resposta:

- áreas separadas DESPESA e RECEITA;
- categorias independentes: id, nome, icon_key, tipo, natureza e estado;
- referência/contagem de movimentos associados apenas quando necessária para habilitar/desabilitar exclusão e reclassificação.

Regras:

- cada categoria pertence ao utilizador e a uma única área/tipo;
- não existe parent_category_id, categoria principal, subcategoria ou hierarquia;
- categorias arquivadas não entram em seletores de novos movimentos, mas permanecem na gestão e nos relatórios históricos;
- deve existir pelo menos uma categoria ativa em cada área;
- reclassificação individual ou em lote muda apenas a categoria, nunca efeitos financeiros;
- exclusão definitiva apenas sem movimentos associados;
- não criar filtros ou estatísticas adicionais sem aprovação.

### 10. Profile and Preferences — perfil e preferências

Campos da resposta:

- perfil: display_name e e-mail de acesso verificado;
- preferências: moeda global, timezone IANA, aparência (Claro/Escuro/Automático), visibilidade global dos valores e modo inicial de Transações;
- estado da verificação de e-mail e disponibilidade do 2FA são obtidos dos fluxos Fortify, não mantidos num perfil de autenticação paralelo.

A alteração de e-mail só substitui o endereço principal após confirmação do novo endereço. O valor da moeda global altera símbolo/formatação, não converte montantes persistidos. A preferência de visibilidade é global e só é alterada pelo controlo de olho no Dashboard.

### 11. Drill-down e navegação

Cada total agregado que permite abrir movimentos deve fornecer contexto suficiente para reproduzir a seleção:

- período inicial/final;
- tipo de movimento;
- categoria/natureza, quando aplicável;
- demais filtros explicitamente aprovados para a página.

A página de destino aplica os filtros no servidor. Não depender de estado local transitório para preservar o contexto.

### 12. Consistência e atualização

- Após comando financeiro confirmado, os read models necessários à resposta imediata devem refletir o novo estado.
- Não apresentar sucesso com saldo, fatura ou Rota desatualizados.
- Se uma materialização não puder ser atualizada na transação, recalcular antes de responder ou fazer a leitura seguinte diretamente da fonte consistente.
- A resposta pode incluir versão/data de atualização técnica para diagnóstico, mas não expor mecanismo interno desnecessário ao utilizador.
- Cache genérico da PWA não armazena estas respostas autenticadas/financeiras.

## Fecho dos contratos e verificações dependentes da fundação

A semântica dos comandos V1, os formatos, a idempotência, o envelope REST futuro, a classificação de erros e os campos dos read models estão fechados documentalmente. Não há autorização para criar uma API REST paralela na Web V1.

Restam verificações de execução que dependem de a fundação existir. Só podem ser iniciadas depois da Fase 7 e de autorização expressa do utilizador:

1. Gerar o Laravel React Starter Kit na versão fixada e guardar `composer.lock` e `package-lock.json`; executar `php artisan route:list` e comparar rotas/controllers/middleware reais com o inventário de autenticação aprovado em 04. Não presumir nomes de rotas Fortify antes desse inventário.
2. Inspecionar `config/fortify.php`, providers e middleware gerados; confirmar registo, recuperação, verificação de email e 2FA opcional com `confirm=true` e `confirmPassword=true`. Confirmar também os componentes React do Starter Kit necessários para QR, confirmação TOTP, desafio e recovery codes.
3. Provar os contratos Inertia com testes HTTP de página, redirect, flash e validação. Problem Details aplica-se a JSON/API futura, não substitui o protocolo Inertia.
4. Na futura API REST, provar envelopes, status e códigos definidos nesta secção através de testes de contrato. A REST mobile só será exposta quando o cliente nativo for aprovado.

Notificações e lembretes estão descontinuados e excluídos dos contratos da V1. Não definir endpoints, comandos, payloads, preferências ou infraestrutura de entrega.

A Web V1 usa rotas/controladores Laravel com Inertia; os mesmos casos de uso podem ser expostos no futuro pela API REST mobile, sem duplicar regras de domínio.
