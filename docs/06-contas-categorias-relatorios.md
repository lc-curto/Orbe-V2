# 06 — Contas, categorias e relatórios

## Contas

Acesso por Mais → Contas e pelo bloco Contas do Dashboard.

Tipos iniciais:
- conta bancária;
- carteira/dinheiro em espécie;
- poupança.

Sem investimentos na primeira versão. Cartões são domínio separado.

Instituições: selecionar de lista predefinida ou cadastrar manualmente; várias contas podem usar a mesma instituição. Agência, número de conta e identificação bancária adicional são opcionais.

Dados: saldo inicial e atual. Ícones predefinidos, cores personalizáveis, logótipo da instituição se disponível. Sem upload definido. Moeda global, sem moeda por conta.

### Ajustes de saldo
Duas modalidades aprovadas:
1. Criar transação de ajuste, com movimento financeiro próprio.
2. Modificar saldo inicial, alterando ponto de partida sem criar receita/despesa artificial.

O segundo modo não pode alterar silenciosamente movimentos históricos nem gerar saldos incoerentes.

### Arquivar e excluir
- Arquivar/desarquivar conta.
- Conta arquivada sai das listagens ativas, histórico preservado.
- Deve existir acesso às contas arquivadas.
- Exclusão definitiva apenas sem movimentos financeiros associados.

Saldo mínimo de referência/alertas adiado.

## Categorias
- Separadas para despesas e receitas.
- Categorias e subcategorias personalizáveis.
- Apenas um nível de subcategorias.
- Valores predefinidos no onboarding.
- Com movimentos: arquivar, preservando histórico.
- Sem movimentos: permitir exclusão definitiva.
- Ícones predefinidos e paleta limitada de cores, usando MUI; sem upload e sem editor complexo.
- Tags excluídas.

Lista concreta de categorias/subcategorias ainda será definida antes de criar seeders.

## Relatórios
Acesso por Mais → Relatórios.

Dashboard representa situação atual; Relatórios apresentam histórico, comparações e indicadores.

Períodos aprovados:
- este mês;
- mês anterior;
- últimos 3 meses;
- últimos 12 meses;
- personalizado, com data inicial e final.

Análises iniciais aprovadas:
1. Receitas x Despesas.
2. Despesas por categoria.
3. Evolução do saldo.
4. Evolução das receitas.

Filtros aprovados: conta e categoria.

Direção técnica: agregações no backend com Laravel Query Builder/Eloquent; gráficos com MUI X Charts Community; exportação Excel/CSV com Laravel Excel numa fase futura.

Regras: não duplicar compras e pagamento de fatura; separar realizado/previsto; saldo histórico respeita transferências, ajustes, estornos e reversões. Fórmulas e experiência detalhada pendentes.