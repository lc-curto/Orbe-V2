# 02 — Regras financeiras

Este documento contém regras de domínio acordadas. Os acontecimentos financeiros são registados pelo utilizador; esses registos são a fonte de verdade operacional do Orbe. O backend valida a consistência e calcula os efeitos financeiros, mas não consulta bancos, comerciantes ou emissores para confirmar acontecimentos. Uma integração externa só poderá ser acrescentada mediante decisão explícita.

## Conceitos gerais
- Uma única realidade financeira alimenta todas as áreas.
- Movimentos realizados produzem efeitos efetivos; operações pendentes representam compromissos ainda não liquidados.
- Pagamentos/recebimentos parciais reduzem o saldo em aberto; podem existir várias liquidações.
- Cada liquidação guarda valor, conta e data efetiva.
- Transferências alteram duas contas, mas não são receitas nem despesas.
- Não duplicar compras de cartão e pagamento da respetiva fatura como duas despesas de consumo.

## Precisão e arredondamento monetário — decisão aprovada

- Todo o montante financeiro registado (operação, prestação, pagamento, recebimento, transferência, fatura, crédito ou estorno) é expresso em duas casas decimais.
- Cálculos intermediários podem usar até quatro casas decimais quando necessário. Essa precisão é exclusivamente interna: não é apresentada na interface, não é enviada pela API e não é persistida como montante financeiro final.
- O método canónico é **HALF UP / HALF AWAY FROM ZERO**: arredondar para o valor mais próximo; quando a parte descartada for exatamente metade de um cêntimo, arredondar para longe de zero. Exemplos: `1,234` → `1,23`; `1,235` → `1,24`; `-1,235` → `-1,24`.
- Aplicar o arredondamento apenas uma vez, no limite em que o resultado calculado passa a ser um montante financeiro definitivo. Não arredondar cada etapa de uma fórmula de forma independente nem acumular diferenças por arredondamentos sucessivos.
- Operações percentuais devem calcular o resultado com aritmética decimal exata e arredondar o montante resultante para duas casas antes de o registar.
- Em divisões periódicas ou distribuição de um saldo por prestações, preservar o total original. Calcular as partes em cêntimos inteiros ou por quociente e resto; a diferença residual é atribuída à última prestação, conforme a regra já aprovada para reconfiguração de planos. Exemplo: `100,00` em três prestações resulta em `33,33`, `33,33` e `33,34`.
- Pagamentos/recebimentos parciais, créditos, estornos e saldos residuais devem continuar a somar exatamente os montantes de duas casas já registados. Um arredondamento nunca pode criar nem eliminar valor financeiro.
- O backend é responsável por aplicar explicitamente esta regra antes da persistência. Não depender apenas do arredondamento implícito da base de dados.
- É proibido utilizar `float`/`double` ou aritmética binária aproximada para cálculos financeiros.


## Contas e saldos
O saldo consolidado considera apenas contas ativas dos tipos BANK, CASH e WALLET (contas bancárias, dinheiro e carteiras). Contas arquivadas e cartões de crédito são excluídos.

### Criação de conta — campos e saldo inicial

- Criar uma conta manual exige **nome/descrição** e **tipo**: BANK, CASH ou WALLET.
- O saldo inicial é opcional. Se informado, o utilizador indica o valor e a data de referência; o Orbe cria o registo original `ACCOUNT_OPENING_BALANCE` na mesma operação de criação da conta. Não guarda um saldo editável na linha da conta.
- Sem saldo inicial informado, a conta começa com saldo calculado zero.
- Não existe um seletor para excluir individualmente uma conta ativa do consolidado: todas as contas ativas BANK/CASH/WALLET integram o saldo consolidado. Arquivar é o mecanismo já aprovado para retirar uma conta dos totais atuais.
- Não existe integração bancária, pesquisa de instituições, importação ou sincronização na V1. A conta é criada manualmente.

O estado operacional da conta controla a sua disponibilidade na interface e a sua inclusão nos saldos atuais, sem apagar nem reescrever o histórico financeiro:
- **Ativa:** disponível para utilização corrente. O seu saldo calculado integra o saldo consolidado e a Rota Financeira.
- **Arquivada:** pode ser arquivada independentemente do saldo ou da existência de operações pendentes. Deixa de aparecer na lista principal e deixa de integrar o saldo consolidado e a Rota Financeira. O histórico, o saldo próprio e todos os lançamentos permanecem preservados; a conta pode ser consultada e desarquivada. Ao desarquivar, o seu saldo calculado volta a integrar os totais atuais. Não pode ser escolhida para novas operações nem para novas liquidações enquanto estiver arquivada.
- **Encerrada:** representa o fim efetivo da utilização da conta. Só pode ser encerrada quando o saldo calculado for zero e não existirem operações pendentes explicitamente dependentes dessa conta. Os valores remanescentes devem ser movimentados através de operações financeiras reais (por exemplo, uma transferência para outra conta); o encerramento nunca cria um ajuste automático ou um movimento fictício. O histórico permanece consultável e a conta deixa de estar disponível para novas operações.
- **Exclusão definitiva:** só é permitida quando a conta não tem qualquer histórico financeiro associado. Se existir saldo inicial, movimento, pagamento, recebimento, transferência ou outro registo financeiro, a conta não pode ser eliminada; deve ser arquivada ou encerrada conforme o caso.

Uma operação por pagar ou por receber continua a ser considerada na Rota Financeira mesmo que uma conta tenha sido arquivada. O compromisso em aberto não é eliminado nem deixa de ser projetado pelo arquivamento. A conta utilizada para o efeito financeiro é registada em cada liquidação: quando o utilizador regista um pagamento ou recebimento, escolhe uma conta ativa e a data efetiva correspondente. A liquidação produz efeito apenas nessa conta e nessa data. Contas arquivadas não podem ser selecionadas para novas liquidações.

O saldo de abertura não é uma receita nem um campo de saldo isolado na conta. É registado no histórico financeiro como uma entrada do tipo `ACCOUNT_OPENING_BALANCE`, com estado `REALIZED`, efeito `INCREASE`, valor e data efetiva. O lançamento permanece no histórico mesmo quando a conta é arquivada; o seu efeito integra o saldo consolidado apenas enquanto a conta estiver ativa.

### Correção do saldo de abertura — decisão aprovada
- O utilizador pode corrigir ou remover o próprio registo `ACCOUNT_OPENING_BALANCE` da conta. Não existe edição direta do saldo calculado nem criação de receita, despesa ou transferência compensatória.
- A correção substitui os dados incorretos do registo original (valor e, quando necessário, data efetiva) ou remove esse registo quando o saldo de abertura não deveria existir.
- Após a alteração, os saldos da conta, o saldo consolidado e a Rota Financeira são recalculados, incluindo os períodos históricos afetados. Os restantes movimentos e efeitos efetivos permanecem intactos.
- Se depois da data de abertura ocorreu uma entrada ou saída real, essa ocorrência continua registada como movimento próprio; não deve ser incorporada na correção do saldo inicial.
- O backend mantém o histórico técnico da alteração para rastreabilidade, sem exigir uma interface de auditoria contabilística.

O saldo de cada conta resulta dos efeitos financeiros realizados, considerados pela respetiva data efetiva. O saldo consolidado é a soma dos saldos calculados das contas ativas elegíveis.

## Categorias e subcategorias

As categorias organizam movimentos de despesa e receita, sem alterar os seus efeitos financeiros. A V1 mantém duas áreas independentes: **Despesas** e **Receitas**. Cada área tem categorias principais e subcategorias opcionais, limitadas a um único nível. Um movimento pode ser classificado diretamente na categoria principal ou numa das suas subcategorias. A subcategoria pertence sempre a uma categoria principal do mesmo tipo.

Todo o movimento de despesa ou receita tem de estar associado a uma categoria ativa compatível com o seu tipo. Não é permitido guardar uma despesa ou receita sem categoria; não existe categoria de sistema «Sem categoria». Transferências entre contas não recebem categoria de despesa ou receita.

Compras com cartão são classificadas como despesas; o pagamento da fatura não cria uma segunda despesa de consumo. Estornos e créditos de compras com cartão seguem as regras próprias de cartões e não são classificados como receitas. A categoria predefinida «Reembolsos» destina-se a recebimentos reais que o utilizador classifique como receita, não a créditos de estorno de cartão.

### Natureza fixa ou variável — decisão aprovada

Cada categoria principal e cada subcategoria tem obrigatoriamente uma natureza: **FIXA** ou **VARIÁVEL**. Esta natureza é independente do tipo de movimento (**DESPESA** ou **RECEITA**).

- **Fixa:** receita de valor certo ou muito estável por período; ou despesa previsível, contratual ou difícil de alterar no curto prazo.
- **Variável:** receita dependente de desempenho, procura ou atividade; ou despesa cujo valor oscila com utilização, consumo ou escolhas.
- A natureza pertence a cada categoria individualmente. Não é herdada da categoria principal: uma categoria principal e as suas subcategorias podem ter naturezas diferentes.
- Quando um movimento é classificado diretamente numa categoria principal, recebe a natureza dessa categoria. Quando é classificado numa subcategoria, recebe a natureza da subcategoria.
- Alterar a natureza de uma categoria atualiza a classificação analítica dos movimentos associados, incluindo os históricos. Não altera os seus valores, datas, contas, estados, liquidações ou efeitos financeiros.
- A natureza fixa/variável não determina recorrência, vencimento, frequência de pagamento, valor previsto ou comportamento da Rota Financeira. Esses dados continuam a ser definidos na própria operação.

Exemplos orientadores para novas categorias:
- Receitas fixas: salário base, pensão, renda contratada.
- Receitas variáveis: comissões, bónus, trabalho freelance, vendas sazonais.
- Despesas fixas: renda ou crédito à habitação, seguros, telecomunicações com compromisso estável.
- Despesas variáveis: supermercado, combustível, eletricidade, água, lazer e compras.

### Categorias predefinidas — decisão aprovada

Na primeira utilização, o Orbe disponibiliza uma estrutura inicial de categorias. A estrutura é criada uma única vez por utilizador e pode ser personalizada livremente:

**Despesas**
- **Alimentação — Variável:** Supermercado (Variável), Restaurantes (Variável), Cafés (Variável).
- **Habitação — Fixa:** Renda (Fixa), Eletricidade (Variável), Água (Variável).

**Receitas**
- **Rendimentos — Fixa:** Salário (Fixa), Comissões (Variável).
- **Outras receitas — Variável:** Presentes (Variável), Reembolsos (Variável).

O utilizador pode acrescentar categorias e subcategorias, editar nomes, ícones e natureza fixa/variável, arquivar e desarquivar. As categorias predefinidas não são repostas automaticamente se o utilizador as editar, arquivar ou remover. Não existe categorização automática baseada em descrições, comerciantes, histórico ou regras inferidas: a classificação é escolhida pelo utilizador.

### Arquivamento, reativação e exclusão — decisão aprovada

Arquivar uma categoria impede a sua utilização em novos movimentos, mas preserva todos os movimentos existentes e a sua classificação histórica. Movimentos associados a categorias arquivadas continuam incluídos nos relatórios dos períodos correspondentes. A categoria arquivada permanece consultável e pode ser reativada.

- Uma subcategoria pode ser arquivada individualmente, desde que a categoria principal esteja ativa.
- Arquivar uma categoria principal arquiva automaticamente todas as suas subcategorias que estejam ativas. As subcategorias que já estavam arquivadas mantêm esse estado.
- Ao reativar a categoria principal, são reativadas apenas as subcategorias que estavam ativas antes do arquivamento da principal; as subcategorias previamente arquivadas continuam arquivadas.
- Uma subcategoria arquivada não pode ser reativada enquanto a sua categoria principal estiver arquivada.
- Deve existir pelo menos uma categoria ativa de Despesas e uma categoria ativa de Receitas. Não permitir arquivar ou excluir a última categoria ativa de cada tipo.
- A reclassificação de movimentos entre categorias ou subcategorias pode ser feita individualmente ou em conjunto. A operação altera apenas a classificação; não altera valor, data, conta, estado, pagamentos/recebimentos nem qualquer efeito financeiro.
- Uma categoria ou subcategoria só pode ser excluída definitivamente quando não existirem movimentos associados. Uma categoria principal também não pode ser excluída enquanto alguma subcategoria sua tiver movimentos associados. O utilizador pode primeiro reclassificar os movimentos para outra categoria ativa ou, em alternativa, arquivar a categoria.
- A exclusão de uma categoria nunca elimina movimentos financeiros. A existência de movimentos associados impede a exclusão, mesmo que esses movimentos já estejam realizados ou sejam históricos.

### Relatórios e agregação

Os relatórios preservam a classificação histórica, incluindo movimentos associados a categorias arquivadas. Os valores podem ser analisados por tipo de movimento (Despesa/Receita), por natureza (Fixa/Variável) e por categoria.

O total apresentado para uma categoria principal corresponde à soma dos movimentos classificados diretamente nela com os movimentos das respetivas subcategorias. Cada movimento é contado uma única vez. Na análise por natureza, cada movimento é classificado segundo a natureza da categoria ou subcategoria que lhe foi efetivamente atribuída; o total agregado da categoria principal pode, por isso, incluir movimentos fixos e variáveis. Arquivar ou renomear uma categoria não altera o valor nem o período dos movimentos já registados.

### Relatórios da primeira versão — decisão aprovada

A V1 disponibiliza três relatórios predefinidos: **Despesas**, **Receitas** e **Receitas versus Despesas**. Os relatórios são leituras analíticas da mesma realidade financeira do Orbe; não criam movimentos nem alteram saldos ou operações.

- **Despesas:** apresenta a evolução das despesas realizadas no período e a sua distribuição por categoria, subcategoria e natureza Fixa/Variável. Inclui apenas despesas efetivamente ocorridas/registadas segundo as regras do respetivo tipo de operação; compromissos ainda não liquidados não são apresentados como despesas realizadas. Pagamentos parciais são considerados pelas parcelas efetivamente liquidadas e respetivas datas efetivas. Compras no cartão são consideradas uma única vez como despesa, segundo os registos da compra/prestações; o pagamento da fatura não volta a ser contado como despesa.
- **Receitas:** apresenta a evolução dos valores efetivamente recebidos no período e a sua distribuição por categoria, subcategoria e natureza Fixa/Variável. Valores ainda por receber não são apresentados como receitas realizadas. Recebimentos parciais são considerados pelas parcelas efetivamente recebidas e respetivas datas efetivas.
- **Receitas versus Despesas:** compara, por mês, os totais realizados de receitas e despesas e apresenta a diferença entre ambos (receitas realizadas menos despesas realizadas). Não inclui transferências, saldos de abertura, compromissos por pagar, valores por receber nem pagamentos de faturas como uma segunda despesa. A diferença é um indicador analítico do período; não equivale ao saldo bancário nem substitui a Rota Financeira.

Os relatórios permitem selecionar um período e filtrar/agrupar os resultados por categoria, subcategoria e natureza Fixa/Variável, conforme aplicável. A partir de qualquer total, categoria ou período, o utilizador pode abrir os movimentos que compõem o valor apresentado. A lista de detalhe deve manter os filtros e o contexto do relatório.

A classificação usada é a atual da categoria/subcategoria associada ao movimento. Alterar a natureza de uma categoria atualiza a análise dos movimentos históricos associados, sem alterar os valores ou efeitos financeiros. Categorias arquivadas continuam representadas nos períodos históricos em que têm movimentos associados.

## Despesas e receitas
### Criação de despesa/receita comum

- A criação de uma despesa/receita comum exige valor, data prevista/vencimento e categoria ativa compatível. A descrição é opcional; quando estiver vazia, a interface identifica o movimento pela categoria selecionada.
- O estado predefinido é **PENDENTE**. Uma operação pendente não exige conta e não cria efeito de conta.
- O utilizador pode indicar que a operação já foi parcialmente ou totalmente paga/recebida no momento da criação. Nesse caso, o mesmo comando inclui uma liquidação inicial com montante, conta ativa e data efetiva. O compromisso, a liquidação e o efeito de conta são gravados atomicamente.
- A liquidação inicial pode ser inferior ao valor total; o remanescente fica em aberto. Não existe um campo de estado independente que possa contradizer as liquidações.
- Conta e data efetiva pertencem à liquidação, não ao compromisso. Cada liquidação posterior continua a ser um registo individual.
- Anexos, etiquetas/Tags, observações livres, lembretes individuais e automatismos de categorização não integram a V1.

Estados operacionais definidos para obrigações parceladas fora do cartão:
- PENDENTE: não venceu e tem saldo em aberto.
- PARCIALMENTE PAGA: recebeu pagamento parcial e não está vencida.
- EM ATRASO: vencida com saldo em aberto; prevalece sobre parcialmente paga.
- PAGA: totalmente liquidada.

Pagamento antecipado é permitido. A data original de vencimento permanece distinta da data efetiva de pagamento.

### Edição e exclusão com liquidações parciais — decisão aprovada
A edição e a exclusão de uma despesa ou receita continuam disponíveis mesmo quando já existem pagamentos/recebimentos parciais ou múltiplos. Não bloquear a operação apenas porque já houve liquidações.

- Cada pagamento/recebimento já registado é preservado individualmente, incluindo valor, conta e data efetiva. A edição da operação não altera nem redistribui esses registos.
- Ao editar o valor total da operação, o novo valor não pode ser inferior à soma já liquidada. O saldo em aberto é recalculado pela diferença entre o novo valor total e o total efetivamente pago/recebido.
- Aumentar o valor total acrescenta apenas a diferença ao saldo em aberto. Reduzir o valor total reduz apenas o saldo em aberto, sem alterar os valores já liquidados.
- Se o utilizador precisar de corrigir uma liquidação registada incorretamente, deve editar ou remover o próprio registo de pagamento/recebimento. Se houve uma devolução ou restituição real, esta é registada separadamente como novo movimento efetivo, não por apagamento do pagamento original.
- Alterar o vencimento aplica a nova data apenas ao saldo que continua em aberto. As datas efetivas das liquidações anteriores permanecem inalteradas.
- Excluir uma operação remove o compromisso ainda não liquidado. Todos os pagamentos/recebimentos já realizados permanecem como movimentos efetivos nas respetivas datas, contas e categorias, sem criar movimento compensatório nem eliminar dinheiro que efetivamente saiu ou entrou.
- A exclusão não cria um estado CANCELADA na listagem normal. Os registos efetivos preservados continuam consultáveis no histórico de movimentos, mantendo a ligação interna à operação de origem.
- Estas regras aplicam-se simetricamente a despesas e receitas.

Recorrências comuns aplicam-se a despesas e receitas, não a transferências. Frequências V1: semanal, mensal e anual; não existe frequência diária. Uma série pode ser **indefinida** (sem limite de ocorrências) ou **finita** (quantidade de ocorrências definida pelo utilizador). A primeira ocorrência é criada no início escolhido e cada repetição gera uma obrigação independente; a geração nunca liquida automaticamente a ocorrência. A série não altera o significado da natureza Fixa/Variável das categorias. Edição: somente esta ocorrência, esta e futuras, todas. Exclusão: somente esta, esta e todas as pendentes, ou todas incluindo efetivadas. Em qualquer âmbito, as liquidações efetivas são preservadas; alterações financeiras só podem afetar o saldo ainda não liquidado, respeitando a regra de que o novo valor da ocorrência não pode ficar abaixo do que já foi liquidado. Excluir ocorrências remove apenas os respetivos compromissos ainda em aberto e mantém os movimentos efetivos.

Não expor estado CANCELADA na listagem normal. Operações anuladas não devem continuar a produzir efeitos financeiros; os efeitos efetivos já registados permanecem preservados conforme as regras acima.

## Parcelamentos fora do cartão
Cada prestação é uma linha independente em Transações, com valor, vencimento e estado próprios. A obrigação original pode ser consultada nos detalhes sem criar uma linha duplicada. O plano guarda tipo DESPESA/RECEITA, descrição, valor a parcelar, categoria/subcategoria, quantidade de prestações, primeira data de vencimento e periodicidade semanal, mensal ou anual. Todas as prestações herdam a classificação do plano; não existe escolha de categoria distinta por prestação na V1. A quantidade e distribuição são calculadas preservando o total exato, com eventual residual na última prestação. Permitir pagamento individual, múltiplas prestações numa operação, pagamento parcial e antecipado, escolha livre das prestações e histórico de pagamentos. A primeira prestação pode ser registada como parcialmente ou totalmente paga no ato de criação, com conta ativa e data efetiva; as restantes começam pendentes.

### Alteração do plano com prestações liquidadas — decisão aprovada
O utilizador pode reconfigurar um plano mesmo depois de uma ou mais prestações terem sido pagas. Não exigir cancelar o plano inteiro e criar outro apenas para modificar o saldo restante.

- As prestações totalmente pagas permanecem intactas: valor, vencimento, pagamentos e efeitos nas contas não são alterados, eliminados, redistribuídos ou recriados.
- Numa prestação parcialmente paga, os pagamentos já realizados permanecem intactos. Apenas o saldo ainda não liquidado pode integrar a reconfiguração do plano.
- A edição do plano permite alterar o saldo total ainda por liquidar e a quantidade de prestações restantes. A data da próxima prestação e a periodicidade/datas futuras podem ser ajustadas no mesmo formulário.
- A reconfiguração incide exclusivamente sobre as partes não liquidadas: saldo em aberto da prestação parcialmente paga e prestações futuras pendentes. Não altera as prestações totalmente pagas nem os respetivos registos.
- O novo saldo em aberto é distribuído pelo número de prestações restantes escolhido pelo utilizador. Os valores são calculados com a precisão monetária definida; eventual diferença de arredondamento é aplicada à última prestação.
- O detalhe apresenta o total já liquidado, o saldo que permanece em aberto e a nova distribuição, antes de guardar. Não criar um segundo plano paralelo nem uma camada de auditoria contabilística.
- A edição individual mantém-se disponível: somente esta prestação, esta e as futuras, ou o plano restante. Em qualquer âmbito, pagamentos/recebimentos já efetivos são preservados e apenas o saldo não liquidado pode ser alterado.
- Se uma prestação parcialmente paga for reprogramada, a parte já paga mantém a sua data efetiva; apenas o saldo restante segue a nova data definida.
- A Rota Financeira recalcula todos os dias afetados pelo novo saldo, quantidade e datas, incluindo dias anteriores quando a alteração modifica uma obrigação vencida.

### Exclusão do plano com prestações liquidadas — decisão aprovada
A exclusão de prestações ou do plano remove apenas compromissos ainda não liquidados.

- Mantêm-se os âmbitos de exclusão: somente esta prestação, esta e as seguintes, ou todas as prestações ainda em aberto do plano.
- Se a prestação selecionada estiver parcialmente paga, apenas o seu saldo restante é removido; os pagamentos já realizados permanecem como movimentos efetivos.
- Prestações totalmente pagas nunca são eliminadas pela exclusão do plano. Os seus valores, contas, datas e efeitos permanecem no histórico.
- Excluir o saldo futuro não gera reembolso, receita, despesa ou movimento compensatório. Uma devolução efetivamente recebida/paga deve ser registada separadamente.
- Após a exclusão, o plano deixa de apresentar as prestações pendentes removidas; não criar um estado CANCELADA visível na listagem normal.

A alteração e a exclusão do plano não se aplicam a compras parceladas no cartão de crédito. Essas operações seguem exclusivamente as regras próprias da secção Cartões e faturas.

## Cartões e faturas
A compra no cartão cria obrigação na fatura, não uma saída imediata de uma conta bancária. A Rota Financeira considera o valor da fatura, não cada compra individual. O pagamento da fatura reduz a obrigação e produz saída efetiva na conta escolhida.

O limite utilizado considera a totalidade do capital ainda em dívida nas compras do cartão, incluindo prestações já faturadas e prestações futuras ainda não faturadas. Uma compra parcelada compromete o limite pelo seu valor total, não apenas pelo valor da prestação do ciclo atual; pagamentos e créditos aplicados reduzem a utilização. O limite disponível é o limite total menos a utilização, nunca inferior a zero. O saldo credor do cartão permanece apresentado separadamente e não é dinheiro numa conta bancária.

### Configuração do cartão manual — decisão aprovada

- A criação de um cartão manual exige nome/descrição, limite total, dia de fechamento e dia de vencimento/pagamento.
- A bandeira/rede do cartão é opcional e apenas identificativa; não altera cálculos.
- O dia de fechamento e o dia de vencimento são números de 1 a 31. Quando o mês não contém o dia escolhido, utiliza-se o último dia desse mês. O vencimento é sempre a primeira ocorrência do dia de vencimento posterior ao fechamento do ciclo correspondente.
- Alterar os dias de fechamento ou vencimento preserva as datas do ciclo atual já iniciado e de todas as faturas fechadas. A nova configuração aplica-se apenas aos ciclos ainda não iniciados; não recalcula a fatura aberta do ciclo atual nem reescreve datas históricas. A fronteira entre ciclo iniciado e ciclo ainda não iniciado é determinada pelo calendário anterior do cartão no momento em que a alteração é confirmada.
- A conta preferencial para pagamento é opcional. O cartão pode ser criado sem conta associada. Quando existir, é a predefinição do formulário de pagamento; o utilizador pode escolher outra conta ativa. Se a conta associada for arquivada, deixa de ser pré-selecionada, mas permanece preservada como referência histórica do cartão. A ausência de conta preferencial não impede a criação do cartão nem a reconstrução inicial. No formulário de pagamento, se existir conta preferencial ativa, esta é pré-selecionada; caso contrário, o utilizador tem de escolher uma conta ativa.
- O utilizador pode definir um cartão padrão para pré-seleção ao criar uma nova compra. É uma preferência de preenchimento, não limita a escolha de outro cartão.
- A V1 utiliza cartões manuais. Não existe integração com bancos/emissores nem importação automática.

### Registar compra com cartão — decisão aprovada

- Campos obrigatórios: cartão, descrição, data da compra, valor total, categoria ativa de DESPESA e fatura/ciclo de destino.
- A fatura de destino é pré-selecionada pelo Orbe com base na data da compra e no ciclo do cartão; o formulário mostra-a antes de guardar e permite escolher entre as faturas elegíveis do mesmo cartão. Alterar a data da compra atualiza as opções de fatura. Só são elegíveis ciclos que ainda aceitem novas compras, respeitando o fechamento. Após o fechamento, uma nova compra é encaminhada para o próximo ciclo aberto; não se adiciona uma compra nova a uma fatura fechada.
- A compra pode ser **à vista** (uma prestação) ou **parcelada**, com quantidade de prestações informada pelo utilizador. As prestações futuras são distribuídas por ciclos mensais consecutivos.
- O valor total é dividido em cêntimos, preservando exatamente a soma; eventual diferença residual fica na última prestação.
- A compra e as prestações não criam saída nem efeito numa conta BANK/CASH/WALLET. O pagamento da fatura é um acontecimento separado.
- A compra parcelada consome limite pelo valor total ainda não reembolsado, incluindo prestações futuras não faturadas. O limite é recuperado à medida que a dívida é paga/reduzida.
- Não existe despesa fixa/recorrente de cartão na V1. Não existem Tags, anexos, observações livres nem a opção «ignorar transação» no formulário de compra.

### Dívida inicial, reconstrução por fatura e compromissos futuros — decisão aprovada

A V1 permite iniciar a utilização de um cartão já existente sem exigir a reconstrução integral do histórico. O registo inicial distingue a dívida já faturada, a identificação opcional da origem das compras e os compromissos futuros ainda não faturados.

**Distribuição inicial da dívida faturada**
- O utilizador declara o montante total que permanece em dívida nas faturas já emitidas e distribui esse valor pelos ciclos correspondentes.
- São elegíveis faturas fechadas com saldo por liquidar e a fatura do ciclo atual ainda aberta. Faturas totalmente liquidadas são excluídas.
- A soma dos valores distribuídos tem de coincidir exatamente com o total de dívida faturada declarado. Não criar dívida em ciclos sem obrigação real.
- Os montantes distribuídos são obrigações iniciais pendentes associadas às respetivas faturas; não representam compras fictícias nem despesas categorizadas.

**Reconstrução opcional da origem por fatura**
- Depois da distribuição, o utilizador pode reconstruir a origem das compras em cada fatura de forma independente. Pode detalhar uma, várias ou nenhuma fatura; não existe obrigação de reconstruir todo o histórico.
- Durante a reconstrução, a navegação pelas setas percorre os ciclos até ao último que contenha valores de compras em reconstrução, mesmo que esses ciclos não tenham recebido dívida faturada na Etapa 2. A página mantém o foco no ciclo selecionado. Também pode voltar à etapa de distribuição para escolher outra fatura. O rascunho preserva todas as alterações; não existe confirmação individual por fatura. A confirmação financeira ocorre apenas na revisão final.
- As compras anteriores identificadas, à vista ou parceladas, substituem parte da obrigação agregada já atribuída à fatura. Não aumentam o total em dívida dessa fatura.
- A diferença que não for identificada permanece como saldo anterior não identificado na própria fatura. A soma das compras identificadas e do saldo não identificado tem de reconciliar com a obrigação faturada atribuída, sem duplicação.
- Numa compra parcelada, as prestações anteriores à prestação de referência são apenas informação histórica: não criam obrigações nem movimentos. A prestação correspondente à fatura selecionada entra pelo valor ainda em dívida; as prestações futuras são associadas aos ciclos futuros correspondentes. Os valores das prestações futuras podem ser editados durante a reconstrução, preservando a soma total do plano. A edição de uma prestação futura é feita no contexto do ciclo correspondente. Na Etapa 3, a navegação percorre os ciclos até ao último ciclo que contenha valores da compra em reconstrução, mesmo que esses ciclos não tenham recebido dívida faturada na Etapa 2. A página mantém o foco exclusivo no ciclo selecionado; não apresenta outras faturas nem uma distribuição global das prestações futuras.
- Se já tiverem sido pagas parcelas de uma compra antiga, não recriar as parcelas pagas nem aceitar pagamentos históricos. Incluir apenas a obrigação ainda em dívida.

**Compromissos futuros sem origem identificada**
- O utilizador pode declarar um único montante agregado, ao nível do cartão, correspondente a prestações futuras que já comprometem o limite, mas cuja origem detalhada ainda não consegue identificar.
- Este montante não é associado artificialmente a faturas/ciclos futuros, não cria compra fictícia nem despesa categorizada e permanece separado da dívida faturada.
- O compromisso futuro não identificado integra o capital ainda comprometido e o cálculo do limite utilizado/disponível. Deve ser apresentado separadamente da dívida faturada.
- Quando a origem de parte desse montante for identificada, a parcela correspondente é substituída pelas compras/prestações identificadas, sem aumentar o compromisso total nem contar o mesmo valor duas vezes. Esta reconciliação pode ocorrer depois da confirmação da reconstrução inicial, através das operações normais de identificação/reconciliação; não reabre nem repete a reconstrução inicial.

Depois da confirmação, a identificação de compras que substitui saldo anterior não identificado numa fatura e a identificação de parcelas do compromisso futuro agregado são operações de reconciliação distintas, cada uma limitada ao respetivo montante ainda não identificado e sem duplicação. A especificação aprovada não define uma operação autónoma para alterar livremente o valor declarado de um saldo agregado que permaneça não identificado; esse comportamento não deve ser inferido da identificação de origem e exige decisão funcional própria.

**Integridade da reconstrução**
- Todos os valores introduzidos na reconstrução representam obrigações pendentes. Não aceitar pagamentos anteriores, liquidações históricas nem valores indicados como já pagos.
- A reconstrução não cria saídas bancárias, pagamentos, receitas ou movimentos realizados e não altera saldos históricos de contas.
- Pagamentos efetivos só passam a existir no Orbe quando registados separadamente pelo fluxo normal **Registar pagamento**, com valor, conta de origem e data efetiva.
- A dívida faturada, os compromissos futuros identificados e o compromisso futuro não identificado são dimensões distintas. O total comprometido do cartão e o limite disponível são calculados sem duplicação a partir dessas obrigações e dos pagamentos/créditos posteriores.

### Estorno de compra e cancelamento de prestações futuras — decisão aprovada
Estornar uma compra e cancelar o saldo futuro do respetivo plano são operações distintas:

- **Estorno da compra:** regista um crédito no cartão e exige que o utilizador escolha a fatura/ciclo de destino em cada registo. O estorno mantém a ligação à compra original. Não altera, elimina, reduz nem redistribui automaticamente as prestações do plano original.
- Quando a compra já tem prestações pagas, o utilizador pode registar o valor que informa ter sido efetivamente devolvido relativamente a essas prestações, lançando-o como crédito na fatura/ciclo escolhido. O Orbe não consulta o emissor nem verifica a devolução; valida o valor introduzido e as regras financeiras. O crédito não é gerado automaticamente apenas pela existência de prestações pagas.
- As prestações futuras ainda não faturadas podem ser canceladas através de uma ação explícita do utilizador, que regista no Orbe que essas prestações foram canceladas. O sistema não consulta o emissor nem exige confirmação externa. O cancelamento reduz o saldo futuro do plano e não cria um crédito adicional pelas mesmas prestações.
- Exemplo de devolução integral: numa compra de 1.000 € em 10 prestações de 100 €, com três prestações já pagas, se o utilizador registar uma devolução de 300 € relativa às prestações pagas e o cancelamento das sete prestações futuras, o Orbe lança o crédito de 300 € na fatura escolhida e cancela separadamente as sete prestações futuras no total de 700 €. O total de 1.000 € é tratado sem duplicar o valor das prestações futuras como crédito.
- São permitidos estornos parciais e múltiplos para a mesma compra. Cada estorno é um registo próprio, com valor, data efetiva e fatura/ciclo de destino próprios.
- A soma acumulada de todos os estornos associados à compra não pode exceder o valor original da compra. A validação considera todos os estornos já registados, não apenas os visíveis no ciclo ou ecrã atual.
- Cada crédito é aplicado uma única vez à fatura indicada no respetivo estorno. O sistema não escolhe automaticamente a fatura mais antiga ou seguinte.
- Se o crédito exceder o saldo em aberto da fatura escolhida, essa fatura é reduzida até zero e o excedente permanece como saldo credor do cartão.
- O saldo credor não é receita, não é dinheiro disponível numa conta bancária e não cria uma entrada de caixa. Mantém-se associado ao cartão e é transportado para as faturas seguintes, abatendo às obrigações até ser totalmente utilizado.
- Se uma fatura seguinte for inferior ao crédito transportado, a obrigação dessa fatura é reduzida a zero e o remanescente continua como saldo credor para os ciclos posteriores.
- **Cancelamento de prestações futuras:** é uma ação separada, destinada exclusivamente a prestações que ainda não foram incluídas em nenhuma fatura. O utilizador regista explicitamente o cancelamento dessas prestações no Orbe; o sistema não depende de confirmação externa nem consulta o emissor.
- Uma prestação já incluída numa fatura não pode ser cancelada diretamente no plano nem removida por uma ação autónoma, mesmo que a fatura ainda esteja aberta ou não tenha sido paga. Mantém-se na fatura até que o utilizador registe a operação adequada ao acontecimento real: editar individualmente o valor da prestação quando o valor está incorreto; corrigir ou remover a compra original quando a compra foi lançada por engano ou nunca aconteceu; ou registar um estorno quando a compra aconteceu e o utilizador recebeu uma devolução. Estas operações não são intercambiáveis.
- Prestações já pagas e respetivos efeitos permanecem preservados. Se o utilizador registar que esses valores lhe foram devolvidos, a devolução é registada como estorno, nos termos aprovados; não se apaga o pagamento original.
- O cancelamento registado pelo utilizador para as prestações elegíveis reduz o saldo futuro do plano e não cria um crédito adicional pelas mesmas prestações.
- O crédito de estorno registado pelo utilizador deve ser aplicado uma única vez à fatura escolhida. Não selecionar automaticamente a fatura mais antiga ou a seguinte.

A separação é funcional: registar uma devolução informada pelo utilizador não implica, por si só, que o plano de prestações tenha sido cancelado. Da mesma forma, registar o cancelamento de prestações futuras não cria um crédito adicional pelas mesmas prestações.

### Alterar o destino de um estorno já registado — decisão aprovada
O utilizador pode editar o registo de um estorno já criado e escolher outra fatura/ciclo do mesmo cartão como destino, sem criar um segundo estorno.

- O destino pode ser qualquer fatura/ciclo disponível do mesmo cartão, não apenas a fatura anterior ou seguinte. A escolha não fica limitada ao estado da fatura; pode incluir faturas abertas, fechadas ou pagas.
- Alterar apenas o destino mantém o valor do estorno, a data efetiva e a ligação à compra original. O utilizador pode alterar também os outros campos se pretender editar esses dados no mesmo registo.
- A alteração remove a aplicação do crédito na fatura de origem e aplica-o uma única vez na fatura de destino. Não pode existir duplicação temporária ou permanente do mesmo crédito.
- O Orbe recalcula ambas as faturas: a de origem recupera a obrigação correspondente ao crédito retirado; a de destino recebe o crédito.
- Todos os pagamentos efetivamente registados nas duas faturas e os respetivos movimentos bancários permanecem intactos.
- Depois do recálculo, qualquer saldo que permaneça por pagar continua como obrigação da respetiva fatura. Se os pagamentos preservados excederem a obrigação recalculada, o excesso segue a regra aprovada de saldo credor do cartão.
- Se o crédito exceder o saldo em aberto da nova fatura de destino, aplica-se a regra já aprovada: a obrigação fica em zero e o excedente permanece como saldo credor do cartão.
- A edição altera o destino de um único registo de estorno. Não cria receita, entrada bancária, novo estorno nem pagamento.

### Correção de compra lançada por engano — decisão aprovada
Uma compra introduzida no Orbe por engano, que na realidade não aconteceu, pode ser corrigida ou removida mesmo que a fatura de origem já esteja fechada ou paga.

- Esta operação é uma correção do registo no Orbe, não um estorno comercial nem uma devolução confirmada pelo emissor. Não exige comprovativo de crédito do emissor nem deve ser registada como um estorno de compra.
- A correção não exige reabrir a fatura apenas para permitir a alteração.
- Pagamentos de fatura efetivamente realizados permanecem preservados; a correção não apaga, altera ou recria esses pagamentos nem os respetivos movimentos na conta bancária.
- A correção reduz ou remove a obrigação da compra que foi registada indevidamente.
- Se, depois da correção, os pagamentos reais já efetuados excederem a obrigação remanescente da fatura/cartão, a diferença passa a saldo credor do cartão e segue a regra aprovada de transporte para faturas seguintes.
- O excedente não é receita, não é uma entrada numa conta bancária e não representa um novo estorno do emissor.
- A correção e o respetivo efeito no saldo credor devem manter ligação interna ao registo original, sem expor ao utilizador uma camada de auditoria contabilística.

### Prestação já faturada: ações permitidas e limites — decisão aprovada
Uma prestação já incluída numa fatura não dispõe de uma ação autónoma de cancelamento ou remoção integral. O utilizador deve usar o fluxo correspondente ao que aconteceu: edição individual do valor, correção ou remoção da compra original lançada por engano, ou estorno se houve devolução. Não apresentar nem implementar um quarto fluxo genérico de cancelamento da prestação.

### Edição de prestação já faturada — decisão aprovada
O utilizador pode editar individualmente o valor de uma prestação de compra parcelada mesmo depois de essa prestação ter sido incluída numa fatura fechada ou paga.

- Não é necessário reabrir a fatura para editar a prestação.
- A edição altera apenas a prestação selecionada. Não redistribui automaticamente os valores das restantes prestações e não altera o plano futuro fora da prestação editada.
- A obrigação da fatura de origem é recalculada com o novo valor da prestação.
- Todos os pagamentos de fatura já realizados permanecem preservados, com as respetivas datas, valores e movimentos na conta. Não são apagados, reduzidos ou recriados para fazer coincidir com o novo valor.
- Se o total já pago à fatura exceder a obrigação recalculada depois da edição, o excesso passa a saldo credor do cartão e segue a regra aprovada de transporte para faturas seguintes.
- Se o total já pago for inferior à obrigação recalculada, a diferença permanece em aberto na fatura, conforme o estado e o ciclo desta.
- A edição não constitui estorno comercial nem cria crédito por devolução. É uma alteração do valor da obrigação registada no Orbe.
- Exemplo: uma prestação de 100 € já incluída numa fatura paga é corrigida para 80 €. O pagamento de 100 € continua intacto; a obrigação é reduzida em 20 € e esses 20 € passam a crédito do cartão. As outras prestações mantêm os valores originais.

### Antecipação de prestações no cartão — decisão aprovada
O utilizador pode antecipar prestações de uma compra parcelada que ainda não tenham sido incluídas em nenhuma fatura, transferindo-as dos respetivos ciclos de origem para uma fatura de destino escolhida pelo próprio.

- A operação é iniciada explicitamente pelo utilizador.
- A fatura de destino, a seleção de prestações e o desconto seguem os critérios operacionais aprovados para a primeira versão, definidos na secção «Critérios operacionais da antecipação».
- O utilizador escolhe as prestações elegíveis que pretende antecipar e a fatura/ciclo de destino.
- As prestações antecipadas deixam de integrar as obrigações dos ciclos de origem e passam a integrar a obrigação da fatura de destino. Não podem permanecer contabilizadas nos dois ciclos.
- O desconto é opcional. O utilizador informa o valor do desconto que declara ter obtido ao antecipar as prestações.
- O desconto é registado como crédito na fatura de destino, reduzindo o respetivo valor a pagar. Não é um estorno comercial, uma receita, uma entrada bancária nem um pagamento feito a partir de uma conta.
- O valor transferido e o desconto ficam associados à operação de antecipação e à compra original, permitindo identificar que prestações foram movidas, de que ciclos vieram e a que ciclos foram atribuídas.
- A antecipação não liquida a fatura nem regista uma saída de dinheiro de uma conta. Apenas reorganiza a obrigação entre faturas; o pagamento continua a ser uma operação separada.
- **Editar antecipação:** o utilizador pode alterar as prestações selecionadas, a fatura de destino e o desconto. O Orbe recalcula a distribuição das prestações e os valores das faturas afetadas a partir do plano original, sem duplicar obrigações.
- **Cancelar antecipação:** o utilizador pode cancelar uma antecipação confirmada. As prestações regressam aos respetivos ciclos de origem e o crédito do desconto associado é retirado da fatura de destino.
- Editar ou cancelar uma antecipação não apaga, reduz, recria ou desfaz pagamentos que já tenham sido efetivamente registados nas faturas ou nas contas bancárias.
- Depois da edição ou do cancelamento, as faturas afetadas são recalculadas. Se os pagamentos preservados excederem a obrigação recalculada, aplica-se a regra aprovada de saldo credor do cartão. Se forem inferiores, a diferença permanece por regularizar, de acordo com as regras e o estado da fatura.
- A Rota Financeira deve refletir a distribuição atualizada das obrigações e o desconto aplicado ou retirado, sem duplicar o valor antecipado.
- A antecipação não é uma ação de cancelamento de prestações, nem altera o valor original da compra ou o número total de prestações do plano.


### Critérios operacionais da antecipação — decisão aprovada para a primeira versão
- **Fatura de destino:** pode ser qualquer fatura/ciclo do mesmo cartão, independentemente de estar aberta, fechada ou paga, desde que seja cronologicamente anterior a todas as prestações selecionadas. O destino não pode ser igual ou posterior ao ciclo original de qualquer prestação transferida.
- **Seleção:** o utilizador escolhe uma prestação inicial ainda não faturada e a quantidade de prestações consecutivas que pretende antecipar a partir dela. Não há seleção de prestações dispersas/não contíguas. Todas as prestações incluídas têm de continuar sem faturação no momento da operação.
- **Desconto:** opcional, registado como um único valor para a operação. Deve ser igual ou superior a zero e não pode exceder o valor bruto total das prestações selecionadas. Desconto igual ao total é permitido; o valor líquido da antecipação nunca pode ser negativo.
- **Faturas fechadas ou pagas:** podem ser destino. Os respetivos pagamentos permanecem intactos; após a transferência, qualquer excesso pago sobre a nova obrigação é tratado pela regra existente de saldo credor do cartão.
- Estes critérios aplicam-se também quando o utilizador edita uma antecipação. Cancelar uma antecipação continua sempre disponível e devolve as prestações aos ciclos de origem, preservando pagamentos e recalculando os efeitos.
- A confirmação apresenta num resumo único as prestações selecionadas, ciclos de origem, fatura de destino, valor bruto, desconto e impacto líquido. Não exigir configuração ou confirmação externa.



### Ciclo de vida do cartão — decisões aprovadas

- **Encerrar cartão:** impede novas compras, mas mantém o cartão, faturas, prestações, pagamentos, créditos e histórico. O utilizador continua a poder registar e gerir a regularização das obrigações existentes.
- **Arquivar cartão:** retira-o da lista principal de cartões ativos, preservando todos os dados e histórico. O utilizador pode desarquivá-lo. Só é permitido quando não existirem obrigações em aberto nem prestações futuras por regularizar.
- **Excluir definitivamente:** só é permitido quando o cartão nunca tiver tido operações financeiras associadas. Se existir qualquer histórico financeiro, o cartão não pode ser eliminado definitivamente.
- Encerrar e arquivar são ações diferentes: encerrar impede nova utilização; arquivar altera a organização/visibilidade do cartão. Um cartão encerrado pode continuar visível e exigir gestão até estar regularizado.

### Ciclo de vida das faturas — decisão aprovada
O ciclo da fatura é determinado pelas datas de fechamento e vencimento e pelo saldo em aberto. O estado é calculado automaticamente; não existe ação manual para reabrir ou alterar o estado da fatura.

Estados:
- **ABERTA:** desde o início do ciclo até à data de fechamento. Continua aberta mesmo que o saldo chegue a zero antes do fechamento, pois ainda pode receber compras do ciclo.
- **FECHADA:** a data de fechamento passou, ainda existe saldo em aberto e a data de vencimento ainda não passou.
- **EM ATRASO:** a data de vencimento passou e ainda existe saldo em aberto.
- **PAGA:** a fatura já fechou e o saldo em aberto é zero, por pagamentos registados e/ou créditos aplicados.

Fechamento e vencimento são eventos distintos:
- O fechamento encerra a entrada de novas compras nesse ciclo. Compras registadas depois do fechamento integram a fatura seguinte.
- O vencimento define a data-limite para regularizar o saldo em aberto. Não fecha a fatura nem cria, por si só, um novo lançamento.
- Uma fatura com saldo zero antes do fechamento mantém o estado ABERTA até à data de fechamento; nessa data passa a PAGA se continuar com saldo zero.
- Depois do fechamento, o estado passa automaticamente a FECHADA enquanto existir saldo e ainda não tiver passado o vencimento; passa a EM ATRASO quando o vencimento passa e permanece saldo em aberto.
- Quando o saldo chega a zero depois do fechamento, a fatura passa a PAGA, independentemente de o pagamento ter sido total ou de o saldo ter sido totalmente coberto por créditos aplicados.

Pagamentos:
- Existe uma única ação **Registar pagamento**, utilizável em faturas abertas, fechadas e em atraso.
- Cada registo informa valor, conta de origem e data efetiva. O utilizador pode registar vários pagamentos para a mesma fatura, incluindo pagamentos parciais e antecipados.
- Cada pagamento é preservado como registo individual e produz a saída efetiva correspondente na conta escolhida. O saldo em aberto é reduzido pelo valor pago.
- Se o valor pago exceder o saldo em aberto, a saída efetiva da conta corresponde ao valor informado como pago e o excesso fica como saldo credor do cartão, sem se transformar em receita ou saldo bancário.
- Um pagamento parcial não cria uma nova despesa nem transfere automaticamente o saldo por pagar para a fatura seguinte. O saldo continua associado à fatura original até ser liquidado ou coberto por créditos.
- Não existe um estado separado «PARCIALMENTE PAGA». A interface mostra o total da fatura, o total pago e o saldo em aberto.

Alterações depois do fechamento:
- O fechamento não bloqueia a edição/correção de compras, prestações, estornos ou antecipações já contemplados nas regras aprovadas. Não é necessário reabrir a fatura.
- O Orbe recalcula as obrigações e o estado da fatura a partir dos registos atualizados, sem apagar, reduzir ou recriar pagamentos efetivamente realizados nem os movimentos correspondentes nas contas.
- Se uma alteração aumentar o saldo em aberto de uma fatura anteriormente PAGA, o estado é recalculado para FECHADA ou EM ATRASO conforme a data de vencimento. Não é criada uma ação manual de reabertura.
- Se uma alteração reduzir a obrigação abaixo do total efetivamente pago, o excesso segue a regra aprovada de saldo credor do cartão.
- A fatura original mantém o seu saldo por pagar; esse valor não é copiado como uma nova despesa para a fatura seguinte.


### Corrigir pagamento de fatura — decisão aprovada

A interface disponibiliza uma única ação: **Corrigir pagamento**. Não expõe fluxos separados de exclusão e reversão; o comportamento do sistema depende do que efetivamente aconteceu com o dinheiro.

- **Pagamento registado por engano, sem saída efetiva de dinheiro:** corrigir ou remover o próprio pagamento original. Recalcular a fatura, as alocações, a conta e a Rota Financeira. Não criar movimento compensatório.
- **Pagamento efetivamente realizado e posteriormente devolvido/revertido:** preservar o pagamento original e registar uma reversão ligada a esse pagamento, pelo valor e na data em que o dinheiro efetivamente voltou. A reversão repõe a obrigação correspondente na fatura e regista uma entrada efetiva na conta ativa que recebeu o dinheiro.
- O formulário de correção permite informar o valor e a data efetiva da devolução e selecionar a conta ativa de destino quando houve retorno efetivo de dinheiro. A conta de destino pode ser a mesma do pagamento original ou outra, conforme o acontecimento real.
- São permitidas reversões parciais e múltiplas. A soma das reversões não pode exceder o valor ainda não revertido do pagamento original.
- Cada reversão mantém ligação ao pagamento original e às alocações/obrigações que esse pagamento liquidou. A reposição da dívida deve respeitar essas alocações, sem transferir o saldo para outra fatura.
- O Orbe recalcula o saldo em aberto e o estado da fatura, o saldo da conta envolvida, o saldo credor do cartão quando aplicável e todos os dias afetados da Rota Financeira.
- Se o pagamento original gerou sobrepagamento, a reversão recompõe primeiro a parte desse excedente que ainda esteja como crédito disponível. Se o crédito excedente já tiver sido aplicado a faturas posteriores, as aplicações originadas por esse crédito são desfeitas pela ordem inversa em que foram aplicadas (mais recente primeiro), restaurando o saldo em aberto das faturas de destino sem alterar os respetivos pagamentos. Só a parte restante da reversão repõe a obrigação liquidada na fatura original, segundo as alocações originais.
- Esta regra evita manter simultaneamente o crédito do pagamento revertido e as faturas futuras abatidas por esse mesmo crédito. Cada remoção de aplicação fica ligada à reversão e à aplicação de crédito original.
- Não apagar um pagamento que realmente aconteceu. Não criar entrada bancária quando o dinheiro nunca saiu. O utilizador regista o acontecimento real através da mesma ação de correção.


## Rota Financeira
A Rota Financeira apresenta a evolução diária do saldo consolidado das contas bancárias, carteiras e dinheiro ativas, excluindo contas arquivadas e cartões de crédito. Parte do saldo efetivamente disponível nas contas ativas e projeta os efeitos das receitas e despesas pendentes, recorrências e faturas de cartão de crédito em aberto, conforme as respetivas datas previstas.

### Base de saldo
- O saldo consolidado de referência é a soma dos saldos efetivamente disponíveis nas contas ativas elegíveis: BANK, CASH e WALLET. Contas arquivadas e cartões de crédito não entram no consolidado. A seleção de contas visíveis no Dashboard não altera este cálculo.
- Os saldos de abertura são lançamentos realizados do tipo `ACCOUNT_OPENING_BALANCE`, com efeito `INCREASE` e data efetiva. Não são receitas nem despesas.
- Operações realizadas afetam o saldo pela data efetiva. Depois de realizadas, deixam de integrar o conjunto de operações pendentes projetadas.
- Operações pendentes não alteram o saldo efetivo atual; os seus efeitos são acrescentados à projeção nas datas previstas.
- As operações pendentes e os valores ainda por receber continuam projetados nas respetivas datas, independentemente do estado de arquivamento das contas. O arquivamento exclui o saldo da própria conta, não cancela compromissos nem elimina a sua projeção. Cada liquidação efetiva deve selecionar uma conta ativa.

### Projeção diária
- A Rota projeta os efeitos das receitas e despesas pendentes, das ocorrências de recorrências e das faturas de cartão em aberto, sempre nas respetivas datas previstas.
- Cada compromisso é considerado apenas pelo valor ainda em aberto. Pagamentos e recebimentos parciais reduzem a obrigação ou o valor a receber, evitando que o montante já liquidado volte a ser projetado.
- Pagamentos ou recebimentos antecipados produzem o efeito realizado na respetiva data efetiva e eliminam da projeção a parte correspondente da operação.
- Operações vencidas permanecem associadas à data prevista original e identificadas como vencidas até serem liquidadas ou alteradas. Não são automaticamente transferidas para hoje, amanhã ou outra data.
- Recorrências entram na projeção nas datas das respetivas ocorrências, sem duplicar ocorrências que já tenham sido realizadas ou liquidadas.
- As projeções devem ser acumuladas diariamente sobre o saldo de referência, respeitando a ordem cronológica dos efeitos.

### Transferências entre contas — decisão aprovada
- Na V1, só se registam transferências efetivamente realizadas. Não existem transferências futuras/pendentes nem recorrentes.
- Uma transferência liga duas contas distintas e ativas do mesmo utilizador. O utilizador informa conta de origem, conta de destino, valor e data efetiva.
- A transferência é uma única operação atómica: cria simultaneamente a saída na origem e a entrada no destino, pelo mesmo valor e na mesma data. Ambas as pernas são confirmadas ou nenhuma é registada; não existem estados independentes por perna.
- A transferência não é receita nem despesa, não recebe categoria e é neutra no saldo consolidado. Os saldos individuais das duas contas são atualizados pela mesma operação.
- Se a transferência ainda não aconteceu, não deve ser registada como transferência. Quando acontecer, é registada na data efetiva real.
- Uma transferência registada incorretamente pode ser corrigida ou removida como uma única operação, mantendo as duas pernas coerentes e recalculando saldos e Rota. Nunca corrigir apenas uma perna.
- Se o dinheiro for posteriormente devolvido à conta de origem, registar uma nova transferência real em sentido inverso; não apagar nem reverter a transferência original.

### Cartões de crédito e transferências
- As transferências entre contas seguem as regras atómicas acima e não alteram o saldo consolidado.
- Compras com cartão de crédito não reduzem o saldo consolidado na data da compra. O seu efeito na Rota ocorre através da fatura.
- Faturas de cartão em aberto são consideradas pelo saldo em aberto, na data prevista de vencimento. Os pagamentos são refletidos nas respetivas datas efetivas; na data de vencimento permanece apenas a obrigação ainda não liquidada.
- Pagamentos parciais de fatura reduzem o valor que permanece projetado para o vencimento. Pagamentos antecipados eliminam da projeção a parcela correspondente, sem voltar a descontar o mesmo valor na data de vencimento.
- Créditos aplicados às faturas reduzem a obrigação uma única vez. Saldo credor de cartão não é receita, não é saldo bancário e não constitui entrada numa conta.

### Horizonte e leitura mensal
- A Rota calcula saldos diários para um horizonte configurável de 1 a 24 meses, com 24 meses como horizonte padrão.
- Cada mês apresenta o saldo inicial, a evolução diária e o saldo final.
- Os valores mensais devem derivar da mesma sequência diária de saldos; não manter cálculos independentes que possam divergir do detalhe diário.

### Integridade do cálculo
- A Rota não deve inventar valores quando não for possível determinar o saldo com segurança. Se houver dados inconsistentes ou insuficientes para calcular a projeção, o saldo correspondente deve ser apresentado como indisponível (`null`), não como zero.
- A Rota é uma leitura da mesma realidade financeira usada pelas restantes áreas. Não cria lançamentos, não altera operações e não mantém uma segunda fonte de saldos.

### Recomposição diária após liquidações efetivas — decisão aprovada
Esta regra aplica-se transversalmente a todas as operações com valor a pagar ou a receber e data prevista/vencimento, incluindo despesas e receitas comuns, prestações e parcelamentos fora do cartão, faturas de cartão e outras obrigações ou recebimentos com liquidação parcial, múltipla, antecipada ou em atraso.

A Rota representa a situação financeira atualizada com base nos registos atualmente existentes. Não preserva fotografias das previsões que teriam sido apresentadas em cada data antes de o utilizador registar uma liquidação. Quando um pagamento ou recebimento é registado, todos os dias afetados devem ser recalculados, mesmo que pertençam a meses anteriores.

Regras:
- Enquanto existir valor por pagar ou por receber, apenas o saldo atualmente em aberto é projetado, a partir da data original de vencimento/data prevista, permanecendo refletido nos dias seguintes enquanto continuar em aberto.
- Cada parcela efetivamente paga ou recebida deixa de integrar a projeção na data original de vencimento. O respetivo efeito passa a ocorrer exclusivamente na data efetiva do pagamento ou recebimento.
- Quando a liquidação é registada depois do vencimento, a Rota recalcula retroativamente os dias entre a data original e a data efetiva: remove desses dias o valor que foi liquidado e apresenta esse valor apenas na data efetiva.
- O saldo que continuar por liquidar permanece projetado a partir da data original. Não é deslocado automaticamente para a data atual nem para o dia seguinte.
- Em pagamentos ou recebimentos parciais e múltiplos, cada parcela produz o seu efeito na respetiva data efetiva. Apenas o saldo que continuar por liquidar permanece projetado na data original.
- Em liquidações antecipadas, o valor liquidado afeta a Rota na data efetiva e deixa de ser projetado na data originalmente prevista.
- A regra é simétrica: pagamentos de despesas e faturas reduzem o saldo na data efetiva; recebimentos de receitas e valores a receber aumentam o saldo na data efetiva. Os valores ainda não liquidados mantêm o efeito projetado correspondente na data prevista.
- O mesmo valor nunca pode aparecer simultaneamente como efeito projetado na data de vencimento e como efeito realizado na data efetiva.
- Alterações de valor, vencimento, estado de liquidação ou data efetiva devem provocar a recomposição de todos os dias e meses cujo saldo dependa da operação.
- Esta recomposição não altera os registos financeiros originais nem apaga pagamentos/recebimentos. Apenas recalcula a representação diária da situação financeira atual.

Exemplo — despesa de 200 €, vencimento em 10/12, saldo inicial de 1.000 € e pagamento parcial de 120 € em 08/12:

| Data | 80 € continuam por pagar | Os 80 € são pagos em 12/12 |
|---|---:|---:|
| 07/12 | 1.000 € | 1.000 € |
| 08/12 | 880 € | 880 € |
| 09/12 | 880 € | 880 € |
| 10/12 | 800 € | 880 € |
| 11/12 | 800 € | 880 € |
| 12/12 | 800 € | 800 € |

No primeiro cenário, os 80 € continuam projetados desde o vencimento. No segundo, depois do registo do pagamento em 12/12, os dias 10 e 11 são recalculados sem a projeção desses 80 €; o pagamento afeta o saldo apenas em 12/12.

A mesma regra deve ser testada com recebimentos, operações em atraso, liquidações integrais, vários pagamentos/recebimentos parciais e operações que atravessem limites de mês.

## Lembretes financeiros — âmbito aprovado para a V1
Os lembretes são determinados pelos compromissos financeiros registados no Orbe e pelo respetivo saldo ainda por liquidar. O sistema não deve presumir confirmação externa de pagamentos ou recebimentos; a elegibilidade resulta dos dados que o utilizador registou.

Eventos elegíveis para lembrete:
- Despesa pendente cuja data prevista/vencimento esteja dentro da janela de antecedência configurada, ou cuja data já tenha passado e continue por liquidar.
- Receita pendente cuja data prevista esteja dentro da janela de antecedência configurada, ou cuja data já tenha passado e continue por receber.
- Fatura de cartão com saldo por pagar cuja data de vencimento esteja dentro da janela de antecedência configurada, ou cuja data já tenha passado e continue em aberto.

Regras de elegibilidade e cessação:
- Só existe lembrete elegível enquanto a obrigação mantiver saldo em aberto superior a zero.
- Um pagamento ou recebimento parcial reduz o valor pendente considerado nos lembretes; não elimina a obrigação enquanto existir saldo por liquidar.
- A liquidação integral retira a operação da elegibilidade e impede novos lembretes relativos a essa obrigação.
- Recorrências e prestações seguem a mesma regra, considerando cada ocorrência/prestação e o respetivo saldo ainda por liquidar.
- Movimentos já realizados não geram lembretes.
- Transferências entre contas não geram lembretes.
- A compra com cartão não gera lembrete de pagamento à parte; o lembrete relacionado com cartão incide sobre a fatura e o seu saldo por pagar.

A V1 não inclui lembretes promocionais, alertas genéricos de atividade ou notificações para cada alteração de movimento. A janela de antecedência, a frequência de repetição para obrigações vencidas, os canais de entrega e as preferências de ativação por utilizador continuam pendentes de decisão. Não assumir notificações push, e-mail, SMS ou notificações locais antes dessa decisão.

## Verificação histórica não bloqueante
As fórmulas históricas de saldo e ajustes do Orbe anterior foram inventariadas na auditoria de compatibilidade. Só voltar a consultá-las se surgir uma divergência concreta entre os resultados esperados do Orbe V2 e um comportamento antigo; não as tratar como regras normativas nem reabrir as regras aprovadas neste documento.

Não acrescentar camadas de auditoria visíveis ao utilizador sem necessidade concreta.
