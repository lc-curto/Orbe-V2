# 03 — Transações e formulários

## Papel
Transações é a área operacional para consultar e gerir operações. Compras individuais de cartão são geridas em Cartões/Faturas, não na listagem normal de Transações. O pagamento da fatura aparece em Transações como saída efetiva da conta, sem duplicar o consumo representado pelas compras.

Operações abrangidas: despesas realizadas e pendentes; receitas realizadas e previstas; despesas futuras; transferências; pagamentos de faturas; reembolsos, estornos e reversões, conforme regras a definir.

## Listagem
- Seletor de mês.
- Movimentos cronológicos agrupados por dia, seguindo a referência Mobills.
- Informação concisa.
- Sem menus de três pontos por linha.
- Sem filtros, abas, agrupamentos ou ações rápidas inventados.
- Selecionar uma linha abre detalhes.
- Ações ficam nos detalhes, conforme tipo e estado.
- Distinguir inequivocamente entrada/receita de saída/despesa.

## Detalhes
- Mobile: Bottom Sheet.
- Desktop: Drawer lateral.
- Listagem permanece como contexto.
- Apresentar dados relevantes e ações contextuais.
- Editar abre formulário completo.
- Pagamentos, recebimentos e exclusões disponíveis conforme tipo/estado.
- Não criar abas ou separadores sem decisão explícita.

## Formulários
Referência visual Mobills. No mobile são páginas completas, não modais. Cabeçalho com retorno e título; valor em destaque; campos em linhas com ícones/divisores; detalhes secundários separados; ação principal destacada; calculadora integrada. Layout responsivo em tablet/desktop.

Edição reutiliza o formulário de criação preenchido. Após guardar, regressar ao contexto de origem, atualizar a página e apresentar confirmação discreta. Em erro, manter formulário e dados introduzidos.

## Calculadora
Componente reutilizável: dígitos, vírgula, apagar, soma, subtração, multiplicação, divisão, igual, cancelar e concluir. Duas casas decimais.

## Recorrências comuns
Recorrências de despesas e receitas estão incluídas; transferências não são recorrentes. Frequências: semanal, mensal e anual. Definir início e término e gerar operações futuras.

Edição:
- somente esta ocorrência;
- esta e futuras;
- todas.

Exclusão:
- somente esta ocorrência;
- esta e todas as pendentes;
- todas, incluindo as efetivadas, preservando pagamentos/recebimentos e efeitos financeiros já realizados.

Não expor estado CANCELADA na listagem normal. Tags excluídas.

## Transferências
Formulário: valor, data, conta de origem, conta de destino e observação opcional.
- contas obrigatórias e diferentes;
- atualizar saldos das duas contas;
- não contabilizar como receita ou despesa;
- sem categoria, estado de pagamento ou recorrência;
- não permitir transferir para a mesma conta.

## Pagamentos e recebimentos
Ação abre painel contextual: Bottom Sheet no mobile e Drawer no desktop.
Campos: valor a liquidar, conta financeira e data efetiva.
- integral ou parcial;
- várias liquidações;
- cada uma regista valor, conta e data;
- atualizar saldo da conta pelo valor efetivo;
- atualizar saldo em aberto;
- preservar informação suficiente para consulta e coerência, sem auditoria complexa.

## Exclusão
Confirmação explícita e tratamento conforme tipo/estado. Operações com pagamentos parciais ou efeitos realizados não podem apagar silenciosamente pagamentos nem gerar incoerência. Não aplicar uma única regra indiscriminadamente a despesas, receitas, transferências e pagamentos de faturas.

## Parcelamentos fora do cartão
Cada prestação é uma linha independente em Transações, com valor, vencimento e estado próprios. A obrigação original é consultável nos detalhes, sem linha duplicada. Permitir pagamento individual, múltiplas prestações numa operação, parcial e antecipado; escolha livre das prestações; atraso automático; histórico de pagamentos.

Estados:
- PENDENTE: não venceu e tem saldo em aberto.
- PARCIALMENTE PAGA: recebeu pagamento parcial e não está vencida.
- EM ATRASO: vencida com saldo em aberto; prevalece sobre parcialmente paga.
- PAGA: totalmente liquidada.

Pagamento antecipado permitido; vencimento original preservado e data efetiva separada.

Edição: somente esta, esta e futuras, todas. Exclusão: somente esta, esta e próximas, todas. Pagas preservam pagamentos e efeitos financeiros. Não expor CANCELADA.

## Pendências
Filtros/pesquisa; lembretes; anexos; regras completas de edição/exclusão com liquidações parciais; reembolsos/estornos/reversões; experiência desktop.