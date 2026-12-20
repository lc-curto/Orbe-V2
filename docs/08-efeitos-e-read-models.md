# 08 — Efeitos financeiros e read models

## Estado e autoridade

Este documento complementa `04 — Arquitetura`, `06 — API` e `07 — Módulos e responsabilidades`.

- **Estado:** direção técnica de efeitos de conta aprovada pelo utilizador; detalhes físicos e read models continuam em consolidação na Fase 6.
- As regras funcionais aprovadas em `02 — Regras financeiras` prevalecem.
- Esta aprovação não é autorização para criar tabelas, migrations, serviços, endpoints ou testes de implementação.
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

### Decisão técnica — aprovada

**Aprovada a Alternativa B para a V1:** utilizar `account_effects` como projeção derivada dos factos de domínio, com referências tipadas por FKs, não como ledger autoritativo.

A tabela uniforme foi aceite para servir as consultas temporais de saldo por conta, saldo consolidado e Rota Financeira. A aprovação depende das seguintes condições obrigatórias:

1. Os factos de origem continuam a ser a única fonte de verdade.
2. Não existem comandos CRUD nem edição independente de `account_effects`.
3. O efeito é criado, corrigido ou removido na mesma transação do facto de origem.
4. Cada efeito tem exatamente uma origem tipada e válida; polimorfismo livre `source_type/source_id` sem FK não é aceite.
5. Transferências produzem exatamente dois efeitos opostos, na mesma transação, um por cada perna.
6. Existe processo idempotente de reconstrução e reconciliação que compara efeitos derivados com os factos de origem.
7. O desenho físico das FKs, constraints e chaves compostas será validado em MySQL 8.4 antes de migrations. Essa validação pode ajustar a forma física, mas não reabre a decisão de usar uma projeção derivada com integridade referencial.

A aprovação é arquitetural. Não autoriza implementação; esta permanece bloqueada até à conclusão da Fase 7 e autorização expressa do utilizador.
## 2.1. Desenho físico recomendado para account_effects

### Colunas e origens tipadas

A proposta física mantém uma linha por efeito de conta, com:
- `id`;
- `user_id` não nulo;
- `account_id` não nulo;
- `effective_date` (data efetiva civil);
- `direction` (`IN` ou `OUT`);
- `amount` DECIMAL(19,2), estritamente positivo;
- referências de origem tipadas, anuláveis: `settlement_id`, `transfer_id`, `account_opening_balance_id`, `invoice_payment_id`, `invoice_payment_reversal_id`;
- `transfer_leg` anulável, obrigatório apenas quando a origem é transferência.

A constraint CHECK deve exigir exatamente uma das cinco referências de origem preenchida. Outra CHECK exige `transfer_leg` não nulo se e só se `transfer_id` estiver preenchido. Direção, conta, data e montante são projeção derivada e só podem ser escritos pelo caso de uso transacional que escreve o facto original.

### Integridade referencial e propriedade

- Cada tabela de origem deve expor uma chave única composta `(user_id, id)`.
- `account_effects` deve ter FK composta `(user_id, account_id)` para `accounts(user_id, id)`.
- Cada referência de origem deve ter FK composta `(user_id, <origin_id>)` para a respetiva tabela de origem.
- Isto impede que um efeito de um utilizador aponte para conta ou origem de outro utilizador, mesmo que o ID isolado seja conhecido.
- As colunas de FK devem ter tipos, sinal e tamanho compatíveis; os índices necessários devem ser explícitos e nomeados.
- Usar RESTRICT/NO ACTION para impedir apagar factos com efeitos dependentes. A correção/remover do facto deve primeiro corrigir/remover os efeitos na mesma transação.

### Unicidade

- Cada liquidação, saldo de abertura, pagamento de fatura e reversão efetiva pode originar no máximo um efeito correspondente; criar UNIQUE sobre a referência tipada de cada uma dessas origens.
- Transferência origina duas linhas; criar UNIQUE em `(user_id, transfer_id, transfer_leg)`, com `transfer_leg` limitado a `OUT` ou `IN`.
- Índices UNIQUE com referências nulas devem ser verificados no schema real, considerando a semântica MySQL de valores NULL. A CHECK de exatamente uma origem impede linha sem origem ou com origens múltiplas.
- Não criar coluna polimórfica `source_type/source_id` como substituto das FKs.

### Limite da garantia relacional

As constraints conseguem garantir origem tipada existente, uma única origem, propriedade por utilizador, unicidade e conta existente/proprietária. Não conseguem, com uma CHECK simples, validar que a conta de uma perna `OUT` é exatamente a conta de origem da transferência e que a perna `IN` é exatamente a conta de destino, pois essa comparação depende de outra tabela.

Essa correspondência deve ser validada no comando de transferência, sob lock, e novamente pelo processo de reconciliação. Não introduzir triggers nesta fase para contornar essa fronteira. Se o desenho físico demonstrar uma forma relacional simples de impor também essa correspondência sem duplicar fonte de verdade, avaliá-la antes do congelamento do schema.

### Compatibilidade MySQL 8.4

A documentação oficial confirma suporte de InnoDB a FKs simples/compostas e suporte a CHECK constraints. As FKs exigem colunas compatíveis e índices; CHECK é avaliada em INSERT/UPDATE e não pode usar subqueries. O InnoDB verifica FKs imediatamente, não de forma diferida; por isso, comandos devem ordenar as escritas para satisfazer cada constraint a cada instrução, sem depender de validação apenas no commit. Não usar `MATCH FULL` como mecanismo de integridade: MySQL não lhe dá a semântica standard esperada.

Referências oficiais:
- [MySQL 8.4 — FOREIGN KEY Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html)
- [MySQL 8.4 — CHECK Constraints](https://dev.mysql.com/doc/refman/8.4/en/create-table-check-constraints.html)
- [MySQL 8.4 — FOREIGN KEY Constraint Differences](https://dev.mysql.com/doc/refman/8.4/en/ansi-diff-foreign-keys.html)

O desenho é uma especificação técnica recomendada, não DDL aprovado. Antes de migrations, rever a viabilidade exata das constraints e testar a criação/atualização em MySQL 8.4 real.

## 3. Semântica dos read models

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

## 8. Decisões ainda pendentes

1. Validar o desenho físico das FKs tipadas, constraints e chaves compostas em MySQL 8.4, preservando a decisão aprovada de `account_effects`.
2. Definir se algum read model, em particular Financial Route, exige materialização na V1 após desenho e medição das consultas.
3. Fechar os payloads de cada página e os contratos de comando em `06 — API`.
4. Definir a estratégia operacional de reconstrução, reconciliação e observabilidade sem criar uma interface de auditoria para o utilizador.

A escolha arquitetural da projeção derivada `account_effects` está aprovada. As pendências remanescentes são de desenho físico e operacional, não uma reabertura dessa escolha.