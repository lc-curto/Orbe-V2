# 05 — Estado e plano

## Estado atual
- Produto e direção visual em especificação.
- Stack técnica definida como direção, ainda por validar.
- Nenhuma implementação funcional iniciada neste repositório.
- Capturas Mobills analisadas e decisões incorporadas nos documentos de domínio.
- Orbe anterior consultado seletivamente; não é base para migração direta.

## Decisões estruturais aprovadas
- Orbe V2 é uma aplicação de finanças pessoais.
- Mobile-first, com Mobills como referência observável e MUI como biblioteca.
- Navegação inferior: Principal, Transações, botão central +, Cartões, Mais.
- Transações é uma área única com dois modos exclusivos: Movimentos e Rota Financeira.
- Preferência persistente define o modo inicial.
- Dashboard e ordem dos blocos estão definidos em 03-interface.md.
- Planejamento mensal e Tags excluídos.
- Compras no cartão são geridas em Cartões/Faturas; a Rota considera faturas consolidadas.
- Compras parceladas no cartão: após criação, a unidade operacional é a prestação; editar uma prestação não redistribui automaticamente as restantes. Uma prestação já faturada não pode ser cancelada ou removida por ação autónoma; usar edição individual do valor, correção/remoção da compra original lançada por engano ou estorno quando houve devolução.
- Estorno comercial, cancelamento de prestações futuras, edição de prestação faturada e correção de compra lançada por engano são operações distintas, todas registadas por ação explícita do utilizador. O utilizador é a fonte de verdade operacional; o Orbe não consulta bancos/emissores nem verifica externamente devoluções ou cancelamentos. Estornos parciais/múltiplos criam crédito na fatura/ciclo escolhido, ligados à compra, e a soma não pode exceder o valor original; não alteram automaticamente o plano. Quando há prestações pagas, o crédito corresponde ao valor que o utilizador regista como efetivamente devolvido. Apenas prestações ainda não incluídas em qualquer fatura podem ser canceladas diretamente no plano, mediante registo explícito do utilizador; prestações já faturadas podem ter o valor editado individualmente, mesmo em faturas fechadas ou pagas, sem reabertura e sem alterar as restantes; prestações já faturadas, mesmo em faturas abertas ou não pagas, não podem ser canceladas diretamente. Os pagamentos de fatura já realizados permanecem intactos após edição; se excederem a obrigação recalculada, o excesso passa a saldo credor do cartão. Pagamentos de prestações já pagas são preservados e não geram crédito automático. A compra lançada por engano pode ser corrigida ou removida mesmo após fecho ou pagamento da fatura, sem reabertura e sem apagar pagamentos reais. Se estes pagamentos excederem a obrigação corrigida, o excedente fica como saldo credor do cartão.
- Quando um estorno excede o saldo em aberto da fatura escolhida, a obrigação dessa fatura fica em zero e o excedente permanece como saldo credor do cartão. Esse crédito é transportado para faturas seguintes até ser consumido, sem gerar receita nem entrada numa conta. A Rota considera as faturas líquidas dos créditos que lhes sejam aplicados.
- Ciclo de vida do cartão: encerrar impede novas compras, mantendo obrigações e histórico; arquivar retira da lista principal apenas quando não existem obrigações em aberto nem prestações futuras por regularizar, com possibilidade de desarquivar; excluir definitivamente só é permitido para cartões sem operações financeiras associadas.
- Despesas fixas/recorrentes no cartão excluídas da primeira versão.
- Flexibilidade de edição deve coexistir com preservação dos pagamentos e saldos efetivos.
- Arquitetura proposta: monólito modular Laravel + React/TypeScript/Inertia + MUI.

## Mapa de documentos
| Documento | Responsabilidade |
|---|---|
| 01 — Produto | Objetivo, princípios, escopo e exclusões |
| 02 — Regras financeiras | Comportamentos e efeitos financeiros |
| 03 — Interface | Navegação, páginas, interação e experiência |
| 04 — Arquitetura | Stack, responsabilidades e qualidade técnica |
| 05 — Estado e plano | Decisões, estado, pendências e sequência |
| 06 — API | Contratos e integração, a manter compatíveis salvo necessidade |

## Pendências prioritárias

2. Cartões: definir o fluxo para o utilizador ajustar o ciclo de destino quando registar que um crédito foi aplicado num ciclo diferente do inicialmente indicado.
4. Cartões: antecipação de prestações e eventual desconto.
5. Faturas: estados e transições, fechamento, vencimento e alterações após fechamento.
6. Rota: auditar regras detalhadas no Orbe anterior e reconciliar com a regra aprovada de fatura.
7. Despesas/receitas: edição e exclusão com pagamentos parciais.
8. Mais: estrutura final.
9. Desktop: experiência das áreas e formulários.
10. Dados: categorias/subcategorias, instituições, bandeiras e moedas.
11. Notificações: canais, antecedência e preferências.
12. Engenharia: precisão decimal, contratos, CI, branches, anexos e implantação.

## Processo de decisão
Para cada pendência:
1. Consultar Mobills quando relevante.
2. Comparar com regras/código do Orbe anterior.
3. Separar o que está documentado, observado e inferido.
4. Apresentar recomendação e consequências.
5. Obter decisão explícita do utilizador.
6. Atualizar os documentos afetados.

## Regra de continuidade para agentes
Antes de iniciar uma tarefa, ler README e documentos relevantes. Declarar o escopo e as decisões que o fundamentam. Não preencher lacunas com invenções. Se houver conflito, parar nesse ponto e pedir decisão. Ao concluir, atualizar documentação e executar/verificar os testes aplicáveis.

## Próximo passo
Prosseguir pelo tratamento das pendências restantes de cartões/faturas: antecipação de prestações e ajuste do destino de créditos já registados. Depois avançar para Rota Financeira e restantes áreas, com revisão transversal antes da implementação.
