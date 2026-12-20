# 08 — Efeitos financeiros e read models

## Estado e autoridade

Este documento complementa `04 — Arquitetura`, `06 — API` e `07 — Módulos e responsabilidades`.

- **Estado:** proposta técnica para revisão na Fase 6.
- As regras funcionais aprovadas em `02 — Regras financeiras` prevalecem.
- Não é autorização para criar tabelas, migrations, serviços, endpoints ou testes de implementação.
- Os nomes de tabelas e campos são conceptuais até à auditoria final.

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
- `settlement_id` para liquidações de despesas/receitas;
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

MySQL 8.4 suporta `CHECK` constraints e FKs; a forma final das constraints e chaves compostas deve ser validada no desenho físico. Uma constraint não substitui validações de domínio que dependem de várias linhas, somas ou concorrência.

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

### Recomendação técnica

**Recomendo a Alternativa B para a V1**, com `account_effects` como projeção derivada, não como ledger autoritativo.

A razão é pragmática: saldo por conta, saldo consolidado e Rota dependem repetidamente da mesma base temporal de efeitos. Uma representação uniforme simplifica essas consultas e a reconciliação, desde que a integridade seja forte e a escrita seja exclusivamente transacional.

Condições obrigatórias:
1. Os factos de origem continuam a ser a única fonte de verdade.
2. A aplicação não expõe comandos CRUD para `account_effects`.
3. O efeito é criado/alterado/removido na mesma transação do facto de origem.
4. A FK tipada e a constraint de exatamente uma origem são obrigatórias; polimorfismo sem FK não é aceite.
5. Existe processo de reconstrução/reconciliação que compara efeitos derivados com factos de origem.
6. A escolha será validada com protótipo de consultas e plano de execução antes de congelar o schema. Se a complexidade das constraints ou o desempenho invalidarem a proposta, regressar à Alternativa A antes da implementação.

Esta é uma recomendação técnica, não uma decisão funcional já aprovada.

## 3. Semântica dos efeitos

- **Liquidação de despesa:** efeito de saída na conta escolhida, pelo valor e data efetivamente pagos.
- **Liquidação de receita:** efeito de entrada na conta escolhida, pelo valor e data efetivamente recebidos.
- **Transferência:** dois efeitos opostos, saída da origem e entrada no destino, mesma data, mesma transação. No saldo consolidado, o efeito líquido é zero.
- **Saldo de abertura:** efeito de entrada histórico na conta, sem categoria e sem classificar como receita.
- **Pagamento de fatura:** efeito de saída na conta usada para pagar; não é uma segunda despesa de consumo.
- **Reversão de pagamento de fatura:** efeito de entrada na conta que recebeu efetivamente o dinheiro de volta, na data da devolução. Uma correção de registo sem saída real remove/corrige o pagamento original e não cria efeito de entrada.
- **Compra de cartão, crédito comercial, estorno aplicado à fatura, antecipação ou cancelamento de prestação:** não criam diretamente efeitos bancários. O efeito na conta ocorre apenas quando há pagamento/reembolso efetivo que afete uma conta, conforme a regra de domínio correspondente.

Os efeitos são sempre expressos em montante positivo + direção, não em valores assinados com semântica implícita. O sinal consolidado é derivado da direção.

## 4. Consistência transacional e concorrência

Para V1, a consistência dos efeitos é síncrona:

- Um comando financeiro só é confirmado depois de factos de origem e efeitos derivados estarem persistidos na mesma transação InnoDB.
- Uma falha em qualquer passo faz rollback integral.
- A resposta de sucesso só ocorre depois do commit.
- Pagamentos, liquidações, reversões e alocações bloqueiam os agregados necessários com ordem de locks consistente.
- A mesma chave de idempotência e o mesmo payload devolvem o resultado original; a mesma chave com payload diferente é conflito.
- Não usar filas assíncronas como mecanismo primário para atualizar saldos ou efeitos confirmados.
- Tarefas assíncronas podem recalcular caches/read models não autoritativos, desde que a resposta financeira confirmada permaneça coerente e a leitura não devolva estado obsoleto.

A materialização não substitui a transação de domínio.

## 5. Reconciliação

Deve existir um processo técnico de reconciliação, fora do fluxo normal do utilizador, que:
- percorra factos de origem elegíveis;
- calcule os efeitos esperados;
- compare com `account_effects`;
- identifique efeitos ausentes, duplicados, órfãos ou divergentes;
- produza relatório auditável;
- permita reconstrução controlada da projeção, sem alterar os factos de origem.

A reconstrução deve ser idempotente. Não corrigir divergências silenciosamente nem modificar pagamentos/transferências/saldos de abertura originais. A execução operacional e a política de reparação serão definidas na especificação de implementação.

## 6. Read models: fronteiras e propriedade

Cada read model pertence a um contexto de leitura e tem contrato próprio. Não criar um `DashboardService` que calcula também Movimentos, Cartões, Rota e Relatórios.

| Read model | Responsabilidade | Fontes principais |
|---|---|---|
| Account Balance | Saldo por conta e consolidado ativo | Saldos de abertura + account effects |
| Transactions | Listagem e detalhe de operações/obrigações e transferências | Operations, Settlements, Transfers, Installments, Recurrences |
| Cards | Resumo do cartão, limite, dívida, disponível e saldo credor | Cards & Invoices, pagamentos, créditos e prestações |
| Invoices | Detalhe da fatura, compras/prestações, pagamentos, alocações, reversões, créditos e saldo | Cards & Invoices |
| Financial Route | Evolução diária do saldo consolidado e compromissos pendentes | Account Balance, account effects, operações em aberto e faturas |
| Dashboard | Indicadores e totais exibidos na página principal | Consultas de leitura de Transactions, Cards, Account Balance e agregações do período |
| Reports | Agregações realizadas por período, categoria/subcategoria e natureza | Factos realizados e classificações, sem pagamentos de fatura duplicarem consumo |

Os read models podem partilhar consultas de baixo nível bem delimitadas, mas não devem partilhar um serviço monolítico com ramificações para todas as páginas.

## 7. Semântica mínima de cada read model

### Account Balance

- Devolve saldo por conta ativa e saldo consolidado das contas ativas BANK/CASH/WALLET.
- Cartões de crédito e contas arquivadas ficam fora do consolidado, respeitando as regras aprovadas.
- O saldo é a soma dos efeitos até à data de referência.
- A resposta identifica a data de referência e a moeda global do utilizador.
- A correção do saldo de abertura recompõe o saldo sem criar receita/despesa compensatória.

### Transactions

- Uma obrigação/operação é apresentada como uma linha lógica; as suas liquidações são detalhadas dentro do detalhe, não como despesas/receitas independentes na listagem.
- Transferência é apresentada como uma operação lógica única, não duas linhas independentes.
- A listagem não expõe `account_effects` como movimentos técnicos.
- O detalhe pode combinar compromisso, liquidações, estado derivado e ações permitidas para aquele tipo/estado.
- Data prevista e data efetiva permanecem distintas.
- Filtros e estados devem corresponder estritamente aos aprovados em `03 — Interface` e `02 — Regras financeiras`.

### Cards e Invoices

- Compra de cartão é contabilizada como consumo uma única vez; pagamento da fatura é movimento de tesouraria, não nova despesa.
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
- Horizonte, granularidade e comportamento de datas seguem as decisões aprovadas em `02` e `03`.
- Não guardar snapshots imutáveis de previsões como fonte de verdade.

### Dashboard

- Compõe apenas os indicadores definidos em `01` e `03`.
- Cada indicador identifica o contexto temporal (valor atual, período realizado ou projeção).
- Deve reutilizar semânticas de origem e evitar recalcular regras próprias.
- Drill-down leva aos movimentos que compõem o indicador e preserva o período/filtros.

### Reports

- Agregam valores realizados por período, tipo, categoria/subcategoria e natureza.
- Transferências são excluídas.
- Pagamentos de fatura não são contabilizados como despesa de consumo.
- Categorias arquivadas continuam disponíveis na leitura histórica.
- Totais permitem drill-down para os factos de origem.
- Receitas versus Despesas é um indicador analítico do período, não saldo de conta nem substituto da Rota.

## 8. Estratégia de materialização e consistência

Recomendação V1:
- Manter consultas de leitura específicas por contexto como primeira opção.
- Materializar apenas quando a medição demonstrar custo relevante ou quando a recomposição diária da Rota justificar uma projeção persistida.
- Qualquer materialização deve ter chave/escopo explícito, versão ou marca de atualização e origem reconstruível.
- Mutação financeira invalida ou atualiza as projeções afetadas de forma síncrona no mesmo fluxo transacional quando estas forem necessárias para resposta imediata.
- Se a projeção de leitura não puder ser atualizada na mesma transação, a aplicação deve recalculá-la antes de devolver resposta confirmada ou ler de forma que garanta consistência com os factos acabados de gravar.
- Não introduzir filas, eventos distribuídos, CQRS framework ou cache distribuído por antecipação.

A escolha entre consulta direta e materialização será baseada em consultas reais, índices e planos de execução, não em pressupostos abstratos de escala.

## 9. Recomposição retroativa e dependências

A alteração de um facto pode afetar vários dias, períodos e páginas. A recomposição deve ser explícita e limitada ao âmbito afetado:

- Liquidação adicionada/corrigida/removida: saldo da conta, consolidado, Movimentos, Dashboard/Relatórios aplicáveis e todos os dias da Rota dependentes da data efetiva e da obrigação.
- Vencimento/valor da obrigação alterado: saldo em aberto, Movimentos, indicadores e sequência diária da Rota desde a data mais antiga afetada.
- Transferência corrigida/removida: efeitos de ambas as contas e saldo consolidado; nunca recompor apenas uma perna.
- Saldo de abertura corrigido/removido: saldo da conta e todos os períodos da Rota dependentes desse saldo inicial.
- Pagamento/reversão de fatura: conta de origem/destino, fatura, cartão, créditos, Dashboard e Rota quando a obrigação da fatura mudar.

O mecanismo de invalidação/recomposição não deve residir num único serviço que conheça todos os módulos. Cada comando publica, dentro da fronteira da aplicação, o conjunto explícito de contextos de leitura afetados; os respetivos handlers atualizam ou invalidam apenas as suas projeções. Na V1, essa coordenação permanece síncrona e local ao monólito.

## 10. Paginação, filtros e drill-down

- Paginação e ordenação são responsabilidade da query do read model, não do componente React.
- Ordenação deve ser estável, com desempate por identificador.
- O contrato declara contexto temporal, filtros aplicados e metadados de paginação.
- Filtros só podem existir se aprovados para a página.
- Drill-down preserva período e filtros do indicador/agrupamento.
- Não devolver entidades Eloquent completas nem relações ilimitadas; devolver o payload específico da página/detalhe.

## 11. Critérios de aceitação técnica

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

## 12. Decisões ainda pendentes

1. Aprovar ou rejeitar a recomendação da tabela derivada `account_effects` com FKs tipadas.
2. Validar o desenho físico das constraints e chaves compostas em MySQL 8.4.
3. Definir se algum read model, em particular Financial Route, exige materialização na V1 após desenho e medição das consultas.
4. Fechar os payloads de cada página e os contratos de comando em `06 — API`.
5. Definir a estratégia de reconstrução operacional e observabilidade sem criar uma interface de auditoria para o utilizador.

Estas decisões técnicas devem ser revistas sem reabrir regras funcionais aprovadas.