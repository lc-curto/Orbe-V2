# 02 — Navegação e Dashboard

## Navegação mobile/tablet
Estrutura aprovada:
1. Principal — Dashboard.
2. Transações — área operacional; conceito interno/domínio Movimentos.
3. Botão central + — criação de operações.
4. Cartões — acesso direto.
5. Mais — áreas secundárias e configurações.

A área Planejamento do Mobills não será incluída.

## Botão central de criação
Seguir a referência de menu de ações flutuantes do Mobills, não um Bottom Sheet tradicional:
- página atual visível sob camada escura;
- quatro ações circulares com ícone e texto;
- botão central transforma-se em X;
- selecionar ação fecha o menu e abre formulário.

Ações aprovadas: Receita, Despesa cartão, Transferência e Despesa. Não adicionar outras sem decisão explícita.

## Dashboard — ordem aprovada
1. Saldo consolidado de todas as contas: principal indicador; exclui cartões; permite ocultar/revelar; abre Contas.
2. Receitas do mês e Despesas do mês: lado a lado; valores realizados.
3. Pendências e alertas: Despesas pendentes e Faturas vencidas, lado a lado, com quantidade e valor e acesso às operações.
4. Contas: ícone/nome, saldo atual, atalho de operações, total consolidado e acesso à gestão. Utilizador escolhe quais contas aparecem no Dashboard.
5. Cartões de crédito: título, acesso à gestão/organização, alternância Faturas abertas/fechadas, cartões com bandeira/nome, valor da fatura, vencimento, atalho de ação e totalizador. Seguir a referência Mobills sem inventar resumo alternativo.
6. Despesas por categoria: gráfico de rosca, cores, nomes, valores e distribuição proporcional. Direção técnica: MUI X Charts.

O bloco Planejamento mensal foi excluído. Não acrescentar atalhos ao cabeçalho.

## Cabeçalho
- Seletor de mês; atualiza os blocos dependentes.
- Controlo global ocultar/revelar valores.
- Acesso ao perfil.

## Estados vazios
Decisão aprovada: cada bloco tem estado vazio próprio, sem valores fictícios.
- Sem contas: orientar criação da primeira conta.
- Sem receitas/despesas: apresentar zero.
- Sem cartões: permitir adicionar o primeiro cartão.
- Sem dados por categoria: indicar ausência de dados, sem gráfico artificial.

## Mais
Deve ser organizado em grupos, não numa lista única. Estrutura preliminar:
- Gestão financeira: Contas, Categorias.
- Análises: Relatórios.
- Configurações: preferências, perfil e segurança.

Contas também é acessível pelo bloco Contas do Dashboard. Estrutura completa de Mais ainda pendente.

## Preferência padrão de Transações
Em Mais → Configurações → Preferências haverá interruptor visual no estilo da captura fornecida:
- desligado: ao abrir Transações, apresentar Movimentos;
- ligado: ao abrir Transações, apresentar Rota Financeira.

A preferência persiste na conta do utilizador. Não altera operações e não cria uma segunda opção na navegação. Movimentos e Rota são duas experiências da mesma área.