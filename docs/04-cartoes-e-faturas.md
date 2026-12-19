# 04 — Cartões e faturas

## Área e tipos
Cartões tem acesso direto na navegação inferior. Não distinguir cartão físico e virtual na primeira versão.

## Cadastro
Campos definidos: nome, instituição financeira, bandeira, limite de crédito, dia de fechamento e dia de vencimento.

Limite total é informado. Limite utilizado/dívida e disponível são calculados considerando compras, prestações, pagamentos e créditos/estornos.

## Dívida existente
Direção aprovada:
- informar limite total;
- registar dívida já existente;
- distribuir o valor por faturas;
- opcionalmente reconstruir compras/prestações para consulta;
- manter saldo por identificar se nem toda a dívida for detalhada;
- preservar pagamentos anteriores.

Não obrigar reconstrução detalhada. Não criar compras, movimentos ou obrigações artificiais para representar saldo histórico.

## Referências recuperadas do Orbe anterior
A PR #31 do Orbe anterior tratou cadastro, saldo inicial e reconstrução de dívida. Regras descritas nessa implementação incluem:
- não reescrever ciclos históricos ao alterar fechamento depois de atividade financeira;
- alteração do vencimento afeta faturas futuras não totalmente pagas;
- permitir reduzir limite abaixo da utilização, mostrando excesso; crédito disponível não negativo;
- permitir registar saldo inicial depois de criar cartão;
- reconstrução opcional, sem criar compras, movimentos ou obrigações artificiais.

São referências a auditar no código/documentação anterior antes de as adotar definitivamente no V2.

## Lista e detalhes de cartões
Referência Mobills:
- cartões visuais com bandeira e nome;
- estado da fatura;
- indicador de utilização do limite;
- limite disponível e valor total;
- alternância Faturas abertas/fechadas;
- indicação de melhor cartão para comprar, se os dados permitirem;
- acesso a gestão e organização.

Ações finais da lista ainda não fechadas.

## Página de fatura
Elementos observados/aprovados:
- nome do cartão;
- seletor de fatura com mês/ano e setas;
- navegar faturas anteriores e futuras;
- pesquisa por descrição e categoria;
- identificação do cartão;
- fechamento e vencimento;
- estado e total da fatura;
- compras agrupadas cronologicamente por dia;
- descrição, categoria e identificação da prestação, como 1/10;
- selecionar compra abre detalhes e ações.

## Formulário de compra
Valor em destaque com calculadora; data; descrição; categoria; cartão; fatura de destino; anexo e observação em detalhes adicionais; opção de parcelamento.

Despesas fixas/recorrentes no cartão estão fora da primeira versão. Não apresentar essa opção no formulário nem gerar compras recorrentes futuras.

## Fatura de destino
- Seleção inicial automática conforme data da compra e ciclo do cartão.
- Utilizador pode escolher manualmente outra fatura disponível.
- Seletor cronológico com mês e ano.
- Uma fatura selecionada como destino inicial.
- Nas compras parceladas, a primeira prestação determina o ponto de partida; as seguintes seguem para faturas subsequentes.

## Compras parceladas
Incluídas na primeira versão.

Na criação:
- informar valor total e número de prestações;
- distribuição automática inicial;
- ajustar diferenças de cêntimos para que a soma inicial corresponda ao total;
- associar a primeira prestação à fatura de partida e seguintes às faturas subsequentes;
- mostrar identificação da prestação, por exemplo 1/10.

Depois da criação, a unidade operacional é a prestação:
- utilizador gere prestações, não o total original;
- alterar uma prestação não altera automaticamente as restantes;
- não redistribuir automaticamente diferenças;
- manter registo original para referência, sem destacar o total da compra na experiência normal de gestão;
- faturas apresentam os valores efetivos das prestações.

Exemplo: compra inicialmente dividida em 10 prestações de 100 €. Se a quarta passar a 150 €, as restantes permanecem em 100 €. Não redistribuir.

## Edição de prestações
Captura Mobills apresenta:
- editar somente esta;
- editar esta e as futuras;
- editar todas as parcelas.

Documentação pública Mobills consultada confirmou edição individual e desta + futuras; não confirmou inequivocamente a terceira opção. A captura enviada pelo utilizador mostra a terceira.

Orientação de produto aprovada:
- flexibilidade para corrigir prestações;
- não bloquear automaticamente por fatura fechada;
- evitar desbloqueio formal complexo;
- não redistribuir valores;
- preservar pagamentos e coerência de saldos;
- experiência sem auditoria contabilística exposta.

O tratamento exato de prestações pagas e faturas totalmente pagas permanece pendente. A flexibilidade não pode fazer desaparecer pagamentos efetivos.

## Pagamento de faturas
Pagamento integral, parcial ou antecipado. Campos: valor, conta de origem e data efetiva. Permitir múltiplos pagamentos parciais. Cada pagamento guarda valor, conta e data. Atualizar saldo da conta e saldo em aberto da fatura.

O pagamento da fatura é saída efetiva da conta e reduz a obrigação. Não voltar a lançar compras como despesas individuais na conta.

## Pendências: estornos e gestão do cartão
Pesquisar e decidir:
- estorno integral/parcial de compra parcelada;
- prestações já pagas e futuras;
- escolha da fatura de destino do crédito — preferência do utilizador é escolher, não impor próxima fatura;
- diferença entre cancelar compra e estorno efetivo;
- arquivar vs. encerrar cartão;
- antecipar prestações e eventual desconto.

Não presumir política de desconto.