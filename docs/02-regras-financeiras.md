# 02 — Regras financeiras

Este documento contém regras de domínio acordadas e princípios recuperados do Orbe anterior. Onde indicado, a regra ainda requer auditoria ou confirmação antes da implementação.

## Conceitos gerais
- Uma única realidade financeira alimenta todas as áreas.
- Movimentos realizados produzem efeitos efetivos; operações pendentes representam compromissos ainda não liquidados.
- Pagamentos/recebimentos parciais reduzem o saldo em aberto; podem existir várias liquidações.
- Cada liquidação guarda valor, conta e data efetiva.
- Transferências alteram duas contas, mas não são receitas nem despesas.
- Não duplicar compras de cartão e pagamento da respetiva fatura como duas despesas de consumo.

## Contas e saldos
Saldo consolidado considera contas financeiras, excluindo cartões de crédito. Tipos iniciais: conta bancária, carteira/dinheiro e poupança.

Ajuste de saldo pode ocorrer por:
1. Transação de ajuste, com movimento financeiro próprio.
2. Alteração do saldo inicial, modificando o ponto de partida sem criar receita/despesa artificial.

Ambos devem preservar coerência e não alterar silenciosamente movimentos históricos.

## Despesas e receitas
Estados operacionais definidos para obrigações parceladas fora do cartão:
- PENDENTE: não venceu e tem saldo em aberto.
- PARCIALMENTE PAGA: recebeu pagamento parcial e não está vencida.
- EM ATRASO: vencida com saldo em aberto; prevalece sobre parcialmente paga.
- PAGA: totalmente liquidada.

Pagamento antecipado é permitido. A data original de vencimento permanece distinta da data efetiva de pagamento.

Recorrências comuns aplicam-se a despesas e receitas, não a transferências. Frequências: semanal, mensal e anual. Edição: somente esta ocorrência, esta e futuras, todas. Exclusão: somente esta, esta e todas as pendentes, ou todas incluindo efetivadas; pagamentos/recebimentos realizados e seus efeitos devem ser preservados.

Não expor estado CANCELADA na listagem normal. Operações anuladas não devem continuar a produzir efeitos financeiros, mas o tratamento de cada tipo deve ser especificado.

## Parcelamentos fora do cartão
Cada prestação é uma linha independente em Transações, com valor, vencimento e estado próprios. A obrigação original pode ser consultada nos detalhes sem criar uma linha duplicada. Permitir pagamento individual, múltiplas prestações numa operação, pagamento parcial e antecipado, escolha livre das prestações e histórico de pagamentos.

Edição: somente esta, esta e futuras, todas. Exclusão: somente esta, esta e próximas, todas. Prestações pagas preservam pagamentos e efeitos financeiros.

## Cartões e faturas
A compra no cartão cria obrigação na fatura, não uma saída imediata de uma conta bancária. A Rota Financeira considera o valor da fatura, não cada compra individual. O pagamento da fatura reduz a obrigação e produz saída efetiva na conta escolhida.

O limite utilizado representa a dívida atual do cartão; o disponível deriva do limite total menos a dívida atual, respeitando créditos/estornos e pagamentos.

## Rota Financeira
A Rota apresenta a evolução acumulada do saldo no passado, presente e futuro. Considera movimentos e compromissos financeiros conforme as datas relevantes, sem ser apenas uma previsão futura.

### Faturas — regra aprovada
A Rota considera a fatura pelo valor integral na data prevista de vencimento e reflete cada pagamento na data efetiva. O pagamento reduz a obrigação; na data de vencimento permanece considerado apenas o saldo em aberto.

Exemplo: fatura de 500 €, vencimento em 25 de dezembro, pagamento parcial de 200 € em 18 de dezembro:
- obrigação de 500 € considerada na data de vencimento;
- pagamento de 200 € refletido em 18 de dezembro;
- saldo de 300 € permanece considerado em 25 de dezembro.

A Rota não precisa conhecer a estrutura interna das compras/prestações para apresentar a obrigação consolidada da fatura.

## Regras a confirmar antes da implementação
- Efeitos detalhados de operações realizadas, pendentes, vencidas e anuladas na Rota.
- Estornos/créditos de cartão e respetivo ciclo/fatura.
- Exclusão e edição de operações com liquidações parciais.
- Tratamento de prestações pagas quando se altera o plano de compras parceladas.
- Fórmulas históricas de saldo e ajustes do Orbe anterior.

Não acrescentar camadas de auditoria visíveis ao utilizador sem necessidade concreta.
