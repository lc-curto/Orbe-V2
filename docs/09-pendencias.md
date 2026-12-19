# 09 — Pendências e próximos passos

Este documento separa direções já aprovadas dos assuntos que ainda exigem pesquisa ou decisão.

## Prioridade alta — Cartões e faturas

### Estornos de compras parceladas
Preferência aprovada: permitir escolher a fatura de destino do crédito/estorno, em vez de impor automaticamente a próxima fatura.

Pesquisar e decidir:
- estorno integral e parcial;
- compra à vista e parcelada;
- prestações pagas e futuras;
- crédito na fatura versus devolução à conta;
- efeito no limite utilizado/disponível e nas faturas.

### Cancelamento vs. estorno
Distinguir cancelamento/exclusão de compra lançada por engano de estorno efetivo reconhecido pelo emissor. Pesquisar comportamento Mobills.

### Arquivamento vs. encerramento
Definir diferença entre retirar cartão da utilização diária, preservar histórico e encerrar cartão com dívida/faturas abertas.

### Edição de prestações
Direção aprovada:
- editar individualmente ou em conjunto;
- flexibilidade mesmo após fechamento de fatura;
- evitar desbloqueios formais;
- não redistribuir automaticamente alterações;
- preservar pagamentos e coerência dos saldos;
- sem auditoria contabilística exposta.

Pendente: tratamento exato de prestação paga, parcialmente paga, fatura paga e modalidade editar todas. Captura Mobills apresenta três opções; documentação pública consultada confirmou edição individual e desta + futuras, mas não confirmou claramente todas as parcelas.

### Antecipação e descontos
Documentação consultada indica antecipar parcelas para uma fatura selecionada. Política de descontos e condições ainda não confirmadas. Não presumir desconto.

### Faturas
Fechar estados/transições, fechamento, vencimento, fatura aberta/parcial/fechada/paga/vencida, pagamento antecipado, pagamentos parciais e alterações após fechamento.

## Regras financeiras
- Auditar no Orbe anterior os efeitos de realizados, pendentes, vencidos e cancelados na Rota.
- Verificar data prevista vs. data efetiva.
- Definir efeitos de estornos/créditos e dados históricos.
- Detalhar edição/exclusão para despesas, receitas e operações parcialmente liquidadas.
- Confirmar coexistência dos dois modos de ajuste de saldo em relatórios/Rota.

## Produto e experiência
- Estrutura completa de Mais.
- Experiência desktop para Dashboard, Transações, Cartões e formulários.
- Pesquisa e filtros de Transações.
- Conjunto final de campos dos formulários de receita/despesa.
- Tipos/limites de anexos.
- Lembretes e notificações.
- Ações de gestão dos cartões.

## Dados
- Lista de categorias/subcategorias.
- Instituições predefinidas.
- Bandeiras de cartões.
- Moedas suportadas.
- Conteúdo inicial de onboarding.

## Engenharia
- Validar versões oficiais/compatibilidade da stack.
- Definir contratos Inertia/API e read models.
- Definir precisão decimal e arredondamento.
- Definir esquema de autenticação/autorização.
- Definir testes, CI, branches e revisão.
- Definir armazenamento de anexos, implantação e ambientes.

## Processo
Para cada pendência:
1. consultar Mobills quando relevante;
2. comparar com regras e código do Orbe anterior;
3. separar o documentado, observado e inferido;
4. apresentar recomendação e consequências;
5. obter decisão explícita;
6. atualizar este documento e o documento de domínio.

## Próximo passo
Prosseguir com pesquisa de estornos de compras parceladas. Depois tratar cancelamento vs. estorno, arquivamento vs. encerramento e antecipação. Em seguida, revisão transversal de contradições/lacunas antes de fechar a especificação e iniciar a implementação.