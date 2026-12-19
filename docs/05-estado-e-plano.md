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
- Antecipação de prestações no cartão: decisão aprovada. O utilizador pode transferir prestações futuras ainda não incluídas numa fatura para uma fatura de destino escolhida. O desconto é opcional, informado pelo utilizador e registado como crédito nessa fatura. As prestações saem dos ciclos de origem e entram no destino sem duplicação; a antecipação não é pagamento nem estorno comercial. A antecipação confirmada pode ser editada (prestações selecionadas, fatura de destino e desconto) ou cancelada; ao cancelar, as prestações regressam aos ciclos de origem e o crédito do desconto é retirado. As faturas são recalculadas e todos os pagamentos já realizados são preservados; eventual excesso de pagamento segue a regra de saldo credor do cartão. Para a primeira versão, o destino pode ser qualquer fatura do mesmo cartão (aberta, fechada ou paga), desde que seja anterior às prestações; a seleção é de uma prestação inicial ainda não faturada e uma quantidade consecutiva; o desconto é opcional e limitado entre zero e o valor bruto antecipado. Seleções dispersas e desconto superior ao valor bruto não são permitidos.
- Destino de estorno: decisão aprovada. O próprio registo de estorno pode ser editado para escolher qualquer fatura/ciclo do mesmo cartão, sem restrição a ciclos anteriores/seguintes ou ao estado aberto/fechado/pago. Alterar apenas o destino preserva o valor, a data efetiva e a compra original; o Orbe retira o crédito da fatura de origem, aplica-o uma única vez na fatura de destino, recalcula ambas e preserva todos os pagamentos. Eventual excesso pago ou crédito acima do saldo em aberto segue as regras existentes de saldo credor do cartão.
- Estorno comercial, cancelamento de prestações futuras, edição de prestação faturada e correção de compra lançada por engano são operações distintas, todas registadas por ação explícita do utilizador. O utilizador é a fonte de verdade operacional; o Orbe não consulta bancos/emissores nem verifica externamente devoluções ou cancelamentos. Estornos parciais/múltiplos criam crédito na fatura/ciclo escolhido, ligados à compra, e a soma não pode exceder o valor original; não alteram automaticamente o plano. Quando há prestações pagas, o crédito corresponde ao valor que o utilizador regista como efetivamente devolvido. Apenas prestações ainda não incluídas em qualquer fatura podem ser canceladas diretamente no plano, mediante registo explícito do utilizador; prestações já faturadas podem ter o valor editado individualmente, mesmo em faturas fechadas ou pagas, sem reabertura e sem alterar as restantes; prestações já faturadas, mesmo em faturas abertas ou não pagas, não podem ser canceladas diretamente. Os pagamentos de fatura já realizados permanecem intactos após edição; se excederem a obrigação recalculada, o excesso passa a saldo credor do cartão. Pagamentos de prestações já pagas são preservados e não geram crédito automático. A compra lançada por engano pode ser corrigida ou removida mesmo após fecho ou pagamento da fatura, sem reabertura e sem apagar pagamentos reais. Se estes pagamentos excederem a obrigação corrigida, o excedente fica como saldo credor do cartão.
- Quando um estorno excede o saldo em aberto da fatura escolhida, a obrigação dessa fatura fica em zero e o excedente permanece como saldo credor do cartão. Esse crédito é transportado para faturas seguintes até ser consumido, sem gerar receita nem entrada numa conta. A Rota considera as faturas líquidas dos créditos que lhes sejam aplicados.
- Despesas e receitas com liquidações parciais: decisão aprovada. Podem ser editadas ou excluídas mesmo após pagamentos/recebimentos parciais ou múltiplos. Editar preserva cada liquidação e recalcula apenas o saldo em aberto; o novo valor total não pode ser inferior ao montante já liquidado. Alterar o vencimento afeta somente o saldo em aberto. Excluir remove o compromisso não liquidado e mantém os pagamentos/recebimentos realizados como movimentos efetivos, sem criar movimento compensatório. Corrigir uma liquidação introduzida incorretamente exige corrigir o próprio registo; devoluções/restituições reais são registadas separadamente.
- Planos parcelados fora do cartão: decisão aprovada. O plano pode ser reconfigurado depois de existirem prestações pagas. As prestações totalmente pagas e os respetivos pagamentos permanecem intactos; numa prestação parcialmente paga, a parte liquidada é preservada e apenas o saldo restante pode ser reprogramado. O utilizador pode ajustar o saldo em aberto, a quantidade de prestações restantes e as respetivas datas/periodicidade no mesmo formulário; o saldo é redistribuído pelas prestações restantes, com eventual arredondamento na última. Excluir uma prestação ou o plano remove apenas saldos não liquidados e preserva todos os movimentos efetivos. Estas regras não alteram as decisões próprias das compras parceladas no cartão.
- Rota Financeira: definição funcional aprovada. Evolução diária do saldo consolidado apenas das contas ativas BANK, CASH e WALLET; exclui contas arquivadas e cartões de crédito. As obrigações e os valores a receber ainda pendentes continuam projetados, independentemente do arquivamento de contas; cada liquidação efetiva utiliza uma conta ativa. Parte do saldo efetivamente disponível e projeta despesas, receitas a receber, prestações, parcelamentos, recorrências e faturas pelas respetivas datas previstas. A regra de liquidação é transversal a todas estas operações: cada pagamento/recebimento efetivo afeta o saldo apenas na sua data real; só o saldo atualmente por liquidar permanece projetado a partir do vencimento original. Quando uma liquidação é registada depois do vencimento, a Rota recalcula retroativamente os dias afetados, retirando da data original o valor liquidado e apresentando-o apenas na data efetiva. A Rota representa a situação financeira atualmente conhecida, não preserva fotografias de previsões passadas. Liquidações parciais, múltiplas, antecipadas ou em atraso seguem esta regra, sem duplicação. Operações vencidas permanecem associadas à data original enquanto existir saldo por liquidar; não são deslocadas automaticamente. Transferências são neutras no consolidado; compras com cartão afetam a Rota apenas através das faturas. Horizonte diário configurável até 24 meses, padrão 24, com saldo inicial, evolução e saldo final por mês. Saldos de abertura mantêm o lançamento histórico `ACCOUNT_OPENING_BALANCE`, realizado, efeito `INCREASE`, sem classificação como receita.
- Ciclo de vida das faturas: decisão aprovada para a primeira versão. Estados automáticos: ABERTA, FECHADA, EM ATRASO e PAGA. Fechamento e vencimento são datas distintas. A fatura pode receber vários pagamentos parciais ou antecipados através de uma única ação «Registar pagamento»; não existe estado «Parcialmente paga». Saldo por pagar permanece na fatura original, sem ser transferido para o ciclo seguinte. O fechamento não bloqueia as correções já aprovadas nem exige reabertura; o Orbe recalcula estado e saldo preservando pagamentos e movimentos bancários efetivos.
- Ciclo de vida do cartão: encerrar impede novas compras, mantendo obrigações e histórico; arquivar retira da lista principal apenas quando não existem obrigações em aberto nem prestações futuras por regularizar, com possibilidade de desarquivar; excluir definitivamente só é permitido para cartões sem operações financeiras associadas.
- Despesas fixas/recorrentes no cartão excluídas da primeira versão.
- Contas: ciclo de vida aprovado. Arquivar é permitido independentemente do saldo ou de operações pendentes; preserva histórico e saldo próprio, mas exclui a conta do saldo consolidado e da Rota enquanto permanecer arquivada. Obrigações e valores a receber ainda pendentes continuam projetados; liquidações efetivas devem utilizar uma conta ativa. Desarquivar volta a incluir o saldo da conta. Encerrar exige saldo calculado zero e ausência de operações pendentes explicitamente dependentes da conta, sem ajustes automáticos. Excluir definitivamente só é permitido sem histórico financeiro associado.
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

## Referência observada
- Referência observada (Mobills, artigo atualizado em 22/10/2026): permite escolher a fatura de destino, a quantidade de prestações a antecipar e informar um desconto, que gera crédito na fatura; o artigo informa que a operação confirmada não pode ser desfeita. Não especifica claramente os estados de fatura elegíveis nem seleção de parcelas dispersas. O Orbe permite editar/cancelar antecipações e adota os critérios próprios descritos em 02-regras-financeiras.md. Fonte: [Como antecipar parcelas no cartão de crédito?](https://ajuda.mobills.com.br/artigo/4405267061787-como-antecipar-parcelas-no-cartao-de-credito.html).

## Pendências prioritárias

1. Mais: estrutura final.
2. Desktop: experiência das áreas e formulários.
3. Dados: categorias/subcategorias, instituições, bandeiras e moedas.
4. Notificações: canais, antecedência e preferências.
5. Engenharia: precisão decimal, contratos, CI, branches, anexos e implantação.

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
Blocos de cartões/faturas, Rota Financeira e regras financeiras de Transações com liquidações parciais e planos parcelados fora do cartão: especificados para a primeira versão. Próxima fase: concluir as restantes áreas do produto, a experiência das áreas/formulários e os contratos/documentos técnicos. Depois de toda a documentação dos seis documentos oficiais estar concluída, realizar uma revisão transversal, congelar o escopo funcional da primeira versão e só então iniciar a implementação. Até esse momento, não iniciar código funcional, migrations, endpoints ou testes de implementação. Não abrir novas pendências por detalhes já cobertos nem reabrir decisões aprovadas sem contradição concreta.
