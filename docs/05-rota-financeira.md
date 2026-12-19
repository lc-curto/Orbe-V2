# 05 — Rota Financeira

## Papel
A Rota Financeira é uma segunda experiência dentro da área Transações, não um aplicativo, módulo independente ou motor separado.

- Movimentos: experiência operacional para consultar e gerir operações.
- Rota: experiência cronológica para compreender a evolução do saldo no passado, presente e futuro.

Partilham dados, regras e ações. A composição visual da Rota pode ser diferente da listagem.

## Referência
A Rota já está definida e implementada no Orbe anterior. Não redesenhar do zero nem inventar nova experiência. Recuperar implementação como referência funcional/visual, auditar regras e reconstruir a interface com MUI. Não transportar código indiscriminadamente.

## Acesso
Em Mais → Configurações → Preferências, interruptor Visualização padrão de Transações:
- desligado: abrir Movimentos;
- ligado: abrir Rota Financeira.

Persistir preferência por utilizador. Não criar novo item na navegação inferior nem alternância dentro da página.

## Gestão
A Rota não é apenas consulta. Selecionar operação permite abrir detalhes e ações aplicáveis pelo tipo/estado. Reutilizar formulários e ações de Movimentos. Bottom Sheet mobile e Drawer desktop. Não duplicar motor ou efeitos financeiros.

## Período e cálculo
Abrange passado, presente e futuro. Cálculo no backend/read model; frontend apenas apresenta dados.

Documentação anterior refere horizonte até 24 meses por defeito, carregamento sob demanda, três meses no desktop e um mês no mobile. Confirmar estes parâmetros na auditoria do código anterior antes de os tratar como requisitos finais.

## Cartões e faturas — regra aprovada
A Rota considera as faturas, não cada compra/prestação individual.

1. A fatura é considerada pelo valor integral na data prevista de vencimento.
2. Cada pagamento é refletido na sua data efetiva.
3. O pagamento reduz a obrigação projetada.
4. No vencimento, considera-se apenas o saldo ainda em aberto.
5. Pagamentos parciais e múltiplos são tratados individualmente.
6. Compras e prestações não são contabilizadas novamente.

Exemplo: fatura de 500 €, vencimento em 25 de dezembro, pagamento parcial de 200 € em 18 de dezembro:
- obrigação inicial de 500 € na data relevante;
- pagamento de 200 € refletido em 18 de dezembro;
- saldo de 300 € permanece considerado em 25 de dezembro.

Assim, a Rota considera a obrigação integral e abate pagamentos nas datas em que efetivamente ocorreram. Não antecipa o efeito de pagamento.

A Rota não precisa conhecer a estrutura interna das compras/prestações para apresentar a obrigação consolidada da fatura.

## Regras anteriores a auditar
A documentação do Orbe anterior descreve saldo de referência consolidado das contas ativas BANK/CASH/WALLET, cartões excluídos; compras reconhecidas uma vez como obrigação; pagamentos reduzem obrigação e saldo da conta sem duplicar despesa; operações canceladas não permanecem projetadas; créditos/estornos refletem o ciclo aplicado pelo emissor.

A preferência do utilizador para estornos é escolher a fatura de destino. Confirmar o tratamento de operações realizadas, pendentes, vencidas, canceladas, estornos e dados históricos diretamente na documentação/código anterior antes da implementação.