# 10 — Contratos de leitura

## Estado e autoridade

Este documento complementa `06 — API` e `08 — Efeitos financeiros e read models`.

- **Estado:** proposta técnica dos contratos de leitura da V1.
- `02 — Regras financeiras` define os cálculos e comportamentos; `03 — Interface` define o que cada página apresenta.
- Este documento especifica dados de leitura e contexto temporal, não componentes React, queries SQL ou tabelas físicas.
- Os nomes de campos são conceptuais; não representam contratos finais congelados.

## 1. Regras transversais

Todas as respostas:
- serializam IDs como strings;
- serializam montantes como strings decimais com duas casas;
- usam datas civis `YYYY-MM-DD` e timestamps ISO 8601 quando necessário;
- identificam moeda global e contexto temporal;
- não devolvem valores calculados para o cliente persistir;
- não expõem entidades Eloquent nem relações ilimitadas;
- aplicam isolamento por utilizador no servidor;
- devolvem apenas campos necessários à página/detalhe;
- paginam no servidor quando a lista pode crescer, com ordenação estável e desempate por ID;
- não expõem `account_effects` como movimentos de utilizador.

Não enviar números JavaScript para montantes financeiros. A interface formata strings monetárias sem recalcular regras.

## 2. Account Balance — resumo de contas

Responsabilidade: saldo atual por conta e saldo consolidado das contas ativas BANK/CASH/WALLET.

Resposta conceptual:
- `as_of`: data de referência;
- `currency`: moeda global;
- `consolidated_balance`: saldo das contas ativas elegíveis;
- `accounts[]`: id, nome, tipo, estado de ciclo de vida, saldo calculado, incluída_no_consolidado.

Contas arquivadas podem aparecer na gestão/histórico com saldo próprio, mas não entram no consolidado nem na Rota. Cartões de crédito não aparecem como contas elegíveis.

## 3. Transactions — Movimentos

Responsabilidade: listar operações/obrigações e transferências como movimentos lógicos, sem duplicar liquidações ou efeitos.

Resposta conceptual da listagem:
- `items[]`: id, tipo, descrição, valor_total, total_liquidado, saldo_em_aberto, data_prevista, estado_derivado, categoria/subcategoria quando aplicável, natureza, referência de recorrência/plano quando aplicável;
- para transferências: origem/destino, valor, data efetiva, sem categoria;
- metadados de paginação, ordenação e filtros efetivamente aplicados.

Regras:
- uma despesa/receita é uma linha lógica; prestações fora do cartão seguem a granularidade aprovada na interface, sem duplicar o compromisso original;
- liquidações individuais são apresentadas no detalhe, não como novas despesas/receitas na lista principal;
- transferência é uma única linha lógica;
- não mostrar efeitos de conta como movimentos técnicos;
- distinguir data prevista e data efetiva;
- filtros limitam-se aos aprovados em `03`.

Detalhe de despesa/receita:
- dados do compromisso;
- total, total liquidado e saldo em aberto;
- histórico de liquidações: id, valor, conta, data efetiva;
- categoria/natureza;
- ações permitidas para o tipo e estado atual.

Detalhe de plano parcelado:
- plano e prestações;
- por prestação: valor, vencimento, total liquidado, saldo em aberto, estado;
- histórico de pagamentos individuais;
- resumo do saldo restante e configuração futura.

Detalhe de transferência:
- origem, destino, valor e data efetiva;
- operação indivisível e ações contextuais aplicáveis.

## 4. Cards — cartões

Responsabilidade: resumo do cartão, não saldo bancário.

Resposta conceptual:
- id, nome/identificação visual, estado do cartão, limite total;
- dívida atual;
- saldo credor;
- limite disponível derivado;
- faturas relevantes com ciclo, fechamento, vencimento, estado, total bruto, créditos aplicados, total pago e saldo em aberto;
- prestações futuras ainda não faturadas, quando necessárias ao detalhe/gestão.

Dívida, crédito e disponível são valores distintos. Saldo credor nunca é apresentado como dinheiro numa conta.

## 5. Invoices — detalhe de fatura

Responsabilidade: composição da obrigação de um ciclo e respetiva regularização.

Resposta conceptual:
- fatura: id, cartão, ciclo, data de fechamento, vencimento, estado calculado;
- resumo: valor bruto, créditos aplicados, total pago, saldo em aberto;
- compras/prestações que compõem a fatura;
- pagamentos individuais: id, valor, conta de origem, data efetiva, total revertido;
- reversões: pagamento original, valor, data e conta de destino;
- créditos aplicados: origem (estorno, desconto de antecipação ou saldo credor transportado), valor e ligação ao registo de origem;
- saldo credor remanescente do cartão, quando aplicável.

A resposta deve permitir rastrear a origem de cada crédito sem duplicar a sua aplicação. Não somar pagamento de fatura como nova despesa de consumo.

## 6. Financial Route — Rota Financeira

Responsabilidade: sequência diária consolidada calculada no backend.

Resposta conceptual:
- moeda;
- data de início e fim do horizonte;
- saldo inicial na data de referência;
- meses[]: ano/mês, saldo inicial, saldo final e dias[];
- cada dia: data, saldo projetado, entradas previstas, saídas previstas, efeitos efetivos e identificadores de origem necessários ao detalhe.

Semântica:
- saldo consolidado inclui apenas contas ativas BANK/CASH/WALLET;
- efeitos efetivos aparecem na data efetiva;
- saldo por liquidar permanece projetado na data original;
- liquidação tardia recompõe retroativamente dias afetados;
- transferências são neutras no consolidado;
- compras de cartão afetam a Rota pelas faturas;
- o cliente não recompõe nem acumula saldos;
- indisponibilidade de cálculo é explícita; nunca substituir por zero.

O horizonte e a navegação mensal respeitam `02` e `03`. A API devolve a sequência diária já calculada.

## 7. Dashboard — Principal

Responsabilidade: compor os indicadores aprovados para a página principal.

Resposta conceptual:
- data de referência e moeda;
- saldo consolidado atual;
- indicadores de entradas/saídas realizados e demais totais definidos em `01` e `03`;
- contexto temporal explícito por indicador (atual, período selecionado ou realizado);
- listas/resumos necessários aos blocos efetivamente aprovados;
- referências para drill-down com período/filtros preservados.

Não inventar métricas nem duplicar compras de cartão com pagamentos de fatura. O Dashboard consome semânticas de origem e não cria uma regra financeira paralela.

## 8. Reports — relatórios

Responsabilidade: agregações analíticas dos três relatórios V1: Despesas, Receitas e Receitas versus Despesas.

Resposta conceptual:
- período selecionado;
- granularidade temporal aprovada;
- totais por período;
- agregações por categoria/subcategoria e natureza fixa/variável;
- valores realizados, sem confundir compromisso pendente com movimento realizado;
- identificadores/contagens dos movimentos de origem para drill-down.

Regras:
- transferências excluídas;
- pagamento de fatura não contabilizado como segunda despesa de consumo;
- categorias arquivadas permanecem disponíveis no histórico;
- drill-down preserva período e agrupamento;
- Receitas versus Despesas é indicador analítico, não saldo bancário nem substituto da Rota.

## 9. Drill-down e navegação

Cada total agregado que permite abrir movimentos deve fornecer contexto suficiente para reproduzir a seleção:
- período inicial/final;
- tipo de movimento;
- categoria/subcategoria/natureza, quando aplicável;
- demais filtros explicitamente aprovados para a página.

A página de destino aplica os filtros no servidor. Não depender de estado local transitório para preservar o contexto.

## 10. Consistência e atualização

- Após comando financeiro confirmado, os read models necessários à resposta imediata devem refletir o novo estado.
- Não apresentar sucesso com saldo, fatura ou Rota desatualizados.
- Se uma materialização não puder ser atualizada na transação, recalcular antes de responder ou fazer a leitura seguinte diretamente da fonte consistente.
- A resposta pode incluir versão/data de atualização técnica para diagnóstico, mas não expor mecanismo interno desnecessário ao utilizador.
- Cache genérico da PWA não armazena estas respostas autenticadas/financeiras.

## Pendências

1. Confirmar campos exatos de cada página com os critérios e formulários de `03`.
2. Fechar granularidade temporal, paginação e filtros por página, sem criar filtros novos.
3. Fechar os envelopes externos, códigos de erro e estratégia de versionamento em `06`.
4. Validar consultas e índices com o desenho físico aprovado antes da implementação.
