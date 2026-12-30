# 03 — Interface

## Direção visual

- O escopo prioritário de definição e referência visual é **mobile/tablet**; Mobills é a referência observável principal nestes formatos.
- **Regra de navegação responsiva:** mobile e tablet utilizam a bottom bar global aprovada. A sidebar é exclusiva de desktop e segue o breakpoint padrão `lg` do Tailwind CSS (a partir de 1024 px). Não substituir a bottom bar por sidebar em mobile/tablet.
- Desktop não é o alvo principal desta etapa e será adaptado de forma própria; não reproduzir a interface desktop do Mobills nem ampliar mecanicamente os ecrãs mobile. A referência de sidebar aprovada em 29/12/2026 orienta apenas a sua apresentação visual no breakpoint `lg` e acima.
- Tailwind CSS 4, shadcn/ui e Radix UI, conforme o frontend do Laravel React Starter Kit.
- Identidade visual própria; não copiar marca, código ou elementos proprietários.
- Não criar protótipos paralelos que se afastem da aplicação real.

## Navegação mobile/tablet

Ordem aprovada:

1. Principal — Dashboard.
2. Transações — área operacional.
3. Botão central elevado (+) — criação de operações.
4. Cartões — acesso direto.
5. Mais — áreas secundárias e configurações.

A área Planejamento não existe na primeira versão.

### Comportamento da bottom bar durante a rolagem

- Ao rolar o conteúdo para baixo, a bottom bar recolhe-se suavemente para fora do viewport.
- Ao iniciar a rolagem para cima, a bottom bar reaparece suavemente.
- No topo da página, a bottom bar permanece visível.
- A transição utiliza movimento curto e suave, respeitando `prefers-reduced-motion`.
- A barra não deve desaparecer enquanto o foco de teclado estiver num dos seus controlos.
- O comportamento aplica-se apenas a mobile/tablet; a sidebar desktop não é afetada.

### Botão central de criação

Seguir a referência de menu flutuante do Mobills, não um Bottom Sheet tradicional:

- página atual visível sob camada escura;
- quatro ações circulares com ícone e texto;
- botão central transforma-se em X;
- escolher uma ação fecha o menu e abre o formulário.

Ações aprovadas: Receita, Despesa cartão, Transferência e Despesa. Não acrescentar outras sem aprovação.

Ao selecionar **Receita** ou **Despesa**, abrir o respetivo formulário comum. Nesse próprio formulário, disponibilizar a escolha entre lançamento único, recorrência ou parcelamento fora do cartão. Recorrência e parcelamento não são ações independentes do menu radial nem exigem um ponto de entrada separado na navegação.

- **Receita:** formulário comum com configuração opcional de lançamento único, recorrência ou parcelamento.
- **Despesa:** formulário comum com configuração opcional de lançamento único, recorrência ou parcelamento.
- **Despesa cartão:** mantém o fluxo próprio de compra com cartão, incluindo compra à vista ou parcelada; não usar o parcelamento comum fora do cartão.
- **Transferência:** mantém o formulário próprio, sem recorrência ou parcelamento.

Esta integração é exclusivamente de experiência de utilização. Os módulos e regras de domínio de `Recurrences`, `Installments`, `Cards & Invoices` e `Transfers` permanecem separados.

## Área Transações: dois modos exclusivos

Transações é uma única área com duas visualizações mutuamente exclusivas:

- **Transações:** experiência operacional para consultar e gerir operações.
- **Rota Financeira:** experiência cronológica da evolução financeira.

Não apresentar as duas simultaneamente nem criar dois acessos independentes na navegação.

### Alternância visual entre os modos

A mudança entre Transações e Rota Financeira é feita através de um **switch deslizante animado**, inspirado no conceito de alternância global Binance Lite/Pro, mas adaptado à identidade visual própria do Orbe.

- O switch apresenta os dois estados identificados: **Transações** e **Rota Financeira**.
- O indicador deslizante assinala o modo ativo e desloca-se com uma transição animada quando o utilizador alterna.
- A mudança substitui a experiência central completa: cabeçalho, controlos e conteúdo passam a corresponder ao modo selecionado. Não é apenas uma troca de lista ou de um bloco de conteúdo.
- O cabeçalho identifica claramente o modo ativo.
- A navegação inferior global permanece inalterada.
- A alternância nunca apresenta as duas experiências simultaneamente.

#### Independência dos modos e transição

- Transações e Rota Financeira são dois modos da mesma área e partilham o mesmo ponto de entrada e a mesma navegação inferior. O switch é o único controlo de alternância entre eles; não criar um item próprio para Rota na navegação inferior, um segundo separador global ou uma rota de navegação independente.
- Ao alternar, substituir integralmente o cabeçalho, os controlos e o conteúdo central pelo modo escolhido, mantendo a navegação inferior global. O switch permanece no cabeçalho dos dois modos, com o indicador animado no estado ativo.
- A transição é de apresentação e navegação: não cria, edita, liquida, exclui nem reclassifica operações; não altera saldos, projeções ou regras de domínio.
- Cada modo mantém filtros, pesquisa, seleção temporal e estado de consulta próprios. Ao alternar, preservar o contexto anterior de cada modo para que, ao regressar, o utilizador encontre a vista onde estava. Não transferir filtros ou seleções entre modos.
- A preferência «Visualização padrão de Transações» determina apenas qual modo abre ao entrar na área. A alternância manual não altera essa preferência.
- A Rota é uma experiência de consulta cronológica, mas não restringe o acesso às operações financeiras. O botão central «+» mantém o mesmo comportamento e disponibiliza o mesmo menu/formulários aprovados em ambos os modos. Os efeitos da Rota abrem o detalhe operacional partilhado da origem, permitindo as ações elegíveis de liquidação, edição, exclusão e gestão de recorrências/prestações/faturas. A Rota não cria fluxos nem lógica financeira paralelos.

#### Referência visual aprovada

A imagem seguinte regista a direção visual aprovada para a relação entre os dois modos. É uma referência de composição e alternância; não substitui as especificações próprias de cada experiência nem autoriza alterações às regras financeiras ou à interface aprovada da Rota Financeira.

![Referência visual — Transações e Rota Financeira no Orbe](referencias/interface/rota-financeira/04-orbe-alternancia-transacoes-rota.png)

Em Mais → Geral → Preferências estarão disponíveis:

- **Idioma:** seletor com todos os locales efetivamente disponíveis no registo central de internacionalização. `pt-PT` e `en-GB` são o mínimo inicial da V1, não uma lista fechada. A arquitetura deve permitir acrescentar idiomas e variantes regionais; um locale só aparece quando a interface, mensagens, validações e acessibilidade estiverem integralmente traduzidas e testadas. A escolha persiste por utilizador e é aplicada à interface após confirmação do servidor.
- **Aparência:** Claro, Escuro ou Automático. Automático acompanha a preferência do sistema operativo/navegador em tempo real; Claro e Escuro são escolhas manuais e prevalecem sobre o sistema. A predefinição para novos utilizadores é Automático. A escolha persiste por utilizador entre sessões e dispositivos.
- **Moeda principal:** permite alterar a moeda global escolhida no onboarding através de um seletor pesquisável. A pesquisa localiza por código ISO, nome e símbolo. A alteração muda a apresentação dos montantes, sem conversão cambial nem recálculo dos valores armazenados. Não existe seleção de moeda por conta.
- **Fuso horário:** apresenta o fuso detetado automaticamente no primeiro acesso (por exemplo, `Europe/Lisbon`) e permite selecioná-lo manualmente através de uma lista pesquisável por região, cidade ou identificador IANA. Inclui a ação explícita «Detetar novamente» para substituir a escolha pelo fuso atualmente detetado no dispositivo. A escolha persiste por utilizador e sincroniza entre sessões/dispositivos.
- **Visualização padrão de Transações:**
    - Transações: abrir a listagem de transações ao entrar na área Transações.
    - Rota Financeira: abrir a experiência da Rota Financeira ao entrar em Transações.

As preferências desta área persistem por utilizador. Não alteram operações nem criam uma segunda opção na navegação.

## Dashboard / Principal

Ordem aprovada:

1. Saldo consolidado atual das contas ativas, excluindo cartões e contas arquivadas; acesso a Contas. O Dashboard disponibiliza um ícone de olho para alternar globalmente entre mostrar e ocultar os valores monetários apresentados na aplicação. Os valores começam visíveis; a escolha persiste por utilizador entre sessões e dispositivos.
2. Receitas do mês selecionado e Despesas do mês selecionado lado a lado, apenas valores realizados pela respetiva data efetiva.
3. Despesas pendentes e Faturas vencidas na situação atual, sem depender do mês selecionado; apresentar quantidade e valor, com acesso às operações.
4. Contas: ícone/nome, saldo atual, atalho de operações, total consolidado e acesso à gestão. O utilizador escolhe quais contas aparecem neste bloco; a escolha afeta apenas a apresentação, nunca o saldo consolidado nem a Rota Financeira. Os saldos apresentados são sempre atuais.
5. Cartões de crédito: gestão/organização, alternância Faturas abertas/fechadas, cartões com bandeira/nome, valor da fatura, vencimento, atalho de ação e totalizador. Apresentar a situação atual dos cartões/faturas; a consulta do ciclo é feita neste bloco, sem ser alterada pelo seletor global de mês. Seguir a referência Mobills sem inventar resumo alternativo.
6. Despesas por categoria: gráfico de rosca, cores, nomes, valores e distribuição das despesas realizadas no mês selecionado.

### Comportamento do seletor de mês

O seletor de mês altera apenas os blocos analíticos relativos ao período selecionado:

- **Receitas do mês e Despesas do mês:** apresentar valores realizados no mês selecionado, usando a data efetiva de cada movimento.
- **Despesas por categoria:** apresentar a distribuição das despesas realizadas no mês selecionado, com a classificação vigente de cada movimento e a agregação definida em 02-regras-financeiras.md.

Os restantes blocos representam sempre a situação atual, independentemente do mês selecionado:

- **Saldo consolidado:** saldo atual das contas ativas.
- **Despesas pendentes e Faturas vencidas:** situação atual das obrigações ainda em aberto e das faturas vencidas; não filtrar pelo mês selecionado.
- **Contas:** saldos atuais das contas escolhidas para aparecer no bloco.
- **Cartões e Faturas:** situação atual dos cartões e faturas, incluindo a alternância entre faturas abertas/fechadas e a consulta dos respetivos ciclos; o seletor global de mês não altera o ciclo apresentado neste bloco.

O seletor não transforma valores previstos em valores realizados, não altera operações, saldos ou vencimentos e não cria uma fotografia histórica da situação atual. Ao selecionar um mês sem movimentos realizados, os indicadores de receitas/despesas apresentam zero e o gráfico por categoria apresenta o estado vazio próprio, sem dados fictícios.

Cabeçalho:

- seletor de mês para os blocos analíticos dependentes, conforme as regras acima;
- controlo global ocultar/revelar valores;
- acesso ao perfil.
  Não acrescentar atalhos no cabeçalho.

Estados vazios são próprios de cada bloco, sem valores fictícios. Sem contas: orientar criação. Sem receitas/despesas: apresentar zero. Sem cartões: permitir adicionar. Sem dados por categoria: informar ausência de dados, sem gráfico artificial.

### Orientações técnicas — Principal

Estas orientações traduzem a experiência aprovada para React + TypeScript e o frontend do Laravel React Starter Kit. Não alteram a ordem, os dados ou as regras definidos acima.

- **Composição da página:** tratar a Principal como composição de secções independentes: saldo consolidado, resumo mensal, pendências/faturas vencidas, contas, cartões/faturas e despesas por categoria. A página coordena a composição; cada secção mantém a responsabilidade pela sua apresentação e interação. Não concentrar todos os cartões, estados, formatação e lógica de cada secção num único componente.
- **Fonte dos dados:** receber do backend os valores e agregações apresentados, através do read model da Principal. O React não recalcula saldos, totais financeiros, vencimentos, elegibilidade de pendências ou distribuição por categoria. A seleção do mês e a preferência de ocultação apenas controlam a apresentação e solicitam/selecionam os dados correspondentes; não recriam regras financeiras no cliente.
- **Estado partilhado:** manter o mês selecionado e a preferência de visibilidade num único ponto de controlo adequado à página/estado autenticado. Os componentes recebem os valores e callbacks de que precisam; não manter cópias independentes do mesmo estado em várias secções.
- **Responsividade:** começar pela disposição mobile aprovada e adaptar para tablet com breakpoints e classes responsivas do Tailwind CSS. Usar lógica React para diferenças de estrutura apenas quando CSS não for suficiente. Não expandir esta etapa para desenhar o desktop, que terá uma solução própria numa fase posterior.
- **Superfícies e cartões:** usar Card/CardContent quando a secção representar uma unidade de informação. Não transformar cada linha ou pequeno valor num cartão. Se uma superfície tiver vários controlos (por exemplo, alternar faturas e abrir gestão), manter as ações explícitas e evitar tornar toda a superfície clicável de forma ambígua.
- **Gráfico por categoria:** representar a distribuição em gráfico de rosca, com nomes e valores também disponíveis em texto para leitura e acessibilidade. A biblioteca de gráficos será selecionada durante a implementação dos relatórios, após avaliar compatibilidade, responsividade e acessibilidade. O gráfico consome a agregação do backend e apresenta estado vazio real quando não existirem despesas no período; não criar categorias ou fatias artificiais.
- **Estados de interface:** cada secção deve representar de forma explícita carregamento, erro e estado vazio, sem valores fictícios. Não substituir falhas de carregamento por zeros, nem apresentar dados antigos como atuais. Respeitar a regra PWA de não tratar respostas financeiras autenticadas em cache como dados atuais.
- **Tema e estilos:** utilizar variáveis CSS, tokens do Starter Kit, Tailwind CSS e variantes dos componentes shadcn/ui para manter cores, tipografia, espaçamento, superfícies e estados coerentes. Adaptar o modo escuro à identidade Orbe, verificando contraste e legibilidade. Evitar valores visuais arbitrários repetidos e estilos concorrentes.
- **Privacidade dos valores:** o controlo de olho no cabeçalho deve refletir a preferência persistida do utilizador e propagar a apresentação ocultada a todas as secções. Ocultar valores não pode alterar os dados recebidos nem os cálculos; evitar que tooltips, legendas ou acessibilidade revelem inadvertidamente os montantes quando a preferência estiver ativa.

A divisão final em componentes e ficheiros deve seguir a responsabilidade real e o tamanho efetivo da implementação. Esta secção não fixa nomes de ficheiros, uma árvore de diretórios ou uma abstração própria sobre o frontend do Starter Kit.

### Acessos da Principal — inferências de interação

#### Cartões

- Tocar no cartão abre o respetivo detalhe/listagem de faturas.
- Para cada cartão, a fatura apresentada por predefinição é escolhida nesta ordem: (1) fatura do ciclo atual no estado ABERTA; (2) fatura FECHADA ou EM ATRASO com saldo em aberto, escolhendo a de vencimento mais recente; (3) na ausência destas, a fatura mais recente, incluindo PAGA. Esta seleção serve apenas a apresentação da Principal e não altera os ciclos nem o estado das faturas.
- Quando a fatura apresentada tiver saldo em aberto superior a zero, o atalho principal é «Registar pagamento», abrindo o formulário normal de pagamento dessa fatura.
- Quando a fatura apresentada não tiver saldo em aberto, o atalho é «Ver fatura»; não apresentar «Pagar» nem uma ação de pagamento sem valor por liquidar.
- Faturas ABERTA, FECHADA e EM ATRASO podem receber pagamentos segundo as regras da área Cartões. Faturas PAGA não disponibilizam a ação de pagamento.
- A alternância «Faturas abertas / Faturas fechadas» altera apenas a coleção apresentada no bloco. «Abertas» inclui exclusivamente faturas no estado ABERTA. «Fechadas» inclui faturas FECHADA, EM ATRASO e PAGA. O estado individual continua visível em cada fatura; a alternância não altera o estado financeiro nem o ciclo.
- A ação de gestão do cartão conduz à área Cartões. Não duplicar na Principal ações de editar, encerrar, arquivar ou excluir.
- Não criar pagamento direto sem confirmação, nem uma ação genérica que misture pagamento da fatura com gestão do cartão.

Estas decisões são inferências de interface. Os efeitos financeiros e as condições de pagamento continuam exclusivamente determinados pelas regras de Cartões e Faturas.

#### Pendências

O bloco apresenta apenas duas classes de pendência: despesas ainda não liquidadas e faturas de cartão vencidas com saldo em aberto. Não incluir receitas pendentes neste bloco.

- Tocar no indicador de despesas pendentes abre a página Transações com o contexto de navegação `kind=EXPENSE` e `status=PENDING`. A listagem mantém os filtros visíveis aprovados (Todos, Realizados, Pendentes); o contexto restringe os resultados a despesas pendentes sem criar um novo filtro visual.
- Tocar no indicador de faturas vencidas abre a área Cartões com a coleção de faturas no estado EM ATRASO. Selecionar uma fatura abre o respetivo detalhe.
- Quantidade e valor representam a mesma coleção de obrigações elegíveis; o valor corresponde ao saldo ainda por liquidar, não ao valor original.
- Uma despesa parcialmente paga continua na coleção pelo saldo residual. Uma despesa integralmente paga deixa de aparecer.
- Uma fatura deixa de aparecer em «Vencidas» assim que o saldo em aberto chega a zero, independentemente de o pagamento ter sido total ou coberto por créditos.
- Os acessos não criam filtros permanentes novos nem alteram operações. São atalhos contextuais para as vistas já existentes.

Esta navegação é uma inferência funcional necessária para tornar acionáveis os indicadores já aprovados, sem criar novas áreas ou novos estados financeiros.

### Gestão de contas

#### Preferência de apresentação na Principal — inferência

A captura do Mobills mostra a opção «Incluir na tela inicial» no detalhe e na edição da conta. No Orbe, esta opção é interpretada como preferência de apresentação no bloco Contas da Principal, não como controlo de inclusão no saldo consolidado.

- Disponibilizar a opção «Mostrar na Principal» na criação/edição e no detalhe da conta.
- A opção controla apenas a presença da conta no bloco Contas da Principal. Não altera o estado ativo/arquivado, o saldo consolidado, a Rota Financeira nem a disponibilidade da conta para operações.
- Por predefinição, as contas ativas são apresentadas na Principal. O utilizador pode ocultar individualmente uma conta sem a arquivar.
- Contas arquivadas não aparecem no bloco, independentemente desta preferência.
- A preferência é persistida no registo da conta (propriedade do respetivo utilizador), com predefinição `true` para novas contas. A alteração deve refletir-se imediatamente na Principal.
- O acesso à gestão completa das contas permanece disponível mesmo quando uma conta está oculta na Principal.

Esta interpretação é uma inferência de produto baseada na opção observada e na regra já aprovada de que todas as contas ativas elegíveis integram o consolidado. Não reproduz a lógica interna do Mobills.

#### Listagem de contas

- A página apresenta um resumo consolidado no topo com **Saldo atual** e **Saldo previsto**.
- O saldo atual consolidado corresponde aos saldos efetivos das contas ativas elegíveis e não muda quando o utilizador navega entre meses.
- O saldo previsto é exclusivamente consolidado. Corresponde à projeção da Rota Financeira até ao final do mês selecionado. O seletor de mês altera o horizonte temporal dessa projeção; não altera os saldos atuais nem cria uma fotografia histórica.
- A projeção não é recalculada na interface nem implementada por uma lógica paralela. A página reutiliza a projeção consolidada da Rota Financeira para o horizonte selecionado.
- A lista principal apresenta apenas contas ativas, ordenadas alfabeticamente pelo nome. A V1 não disponibiliza reordenação manual.
- Cada linha apresenta identificação (ícone/tipo e nome) e apenas o saldo atual individual. Não apresenta saldo previsto individual, porque obrigações e valores a receber pendentes não estão associados antecipadamente a uma conta; a conta só é identificada na liquidação efetiva.
- Tocar numa conta abre o detalhe. Ações destrutivas não ficam expostas diretamente na linha.
- Disponibilizar acesso separado às contas arquivadas. Contas encerradas são consultáveis numa vista histórica, sem disponibilidade para novas operações.
- Cartões de crédito não aparecem nesta página.

#### Detalhe da conta

- Apresentar nome, tipo, estado, saldo atual e informações de abertura quando existirem: valor e data do lançamento ACCOUNT_OPENING_BALANCE.
- Disponibilizar «Reajustar saldo» como botão visível junto ao saldo atual, fora do menu de opções.
- A ação abre um formulário específico para corrigir o valor e/ou a data efetiva do registo original ACCOUNT_OPENING_BALANCE, ou removê-lo quando aplicável. Não permite editar diretamente o saldo calculado nem cria movimentos compensatórios.
- A confirmação informa que os saldos afetados e a Rota Financeira serão recalculados. Os restantes movimentos e efeitos efetivos permanecem intactos.
- Apresentar três indicadores de histórico: **Receitas**, **Despesas** e **Transferências**. Contar apenas movimentos efetivos associados à conta, sem contar o saldo de abertura como receita. Cada indicador abre Transações com contexto da conta e tipo correspondente, preservando os filtros aplicados.
- Apresentar a preferência «Mostrar na Principal», editável no detalhe. Esta preferência altera apenas a apresentação na Principal.
- O detalhe disponibiliza «Editar conta» e as ações de ciclo de vida permitidas pelo backend.

#### Ações da lista e do detalhe — inferência

- Disponibilizar «Arquivar» para contas ativas e «Desarquivar» para contas arquivadas.
- «Encerrar» só aparece quando os critérios de saldo zero e ausência de operações pendentes explicitamente dependentes da conta estão satisfeitos.
- «Excluir definitivamente» só aparece quando não existe histórico financeiro associado.
- Ações indisponíveis não devem ser apresentadas como executáveis. Quando relevante, explicar o critério que impede a ação.
- Não inferir nem reproduzir opções do menu Mobills que não estejam legíveis nas capturas.

#### Criar/editar conta

- Campos: nome e tipo (BANK, CASH ou WALLET). Disponibilizar «Mostrar na Principal», com predefinição true.
- Na criação, disponibilizar saldo inicial opcional. Se for informado, exigir valor e data efetiva; a data é preenchida inicialmente com a data atual, mas permanece editável. Se o saldo inicial for omitido, a conta começa com saldo calculado zero e não solicita data.
- Criar a conta e o respetivo lançamento ACCOUNT_OPENING_BALANCE na mesma operação. Não guardar saldo editável na entidade Account.
- Na edição, permitir alterar nome, tipo e show_on_dashboard; não incluir campos de saldo inicial. A correção do saldo inicial é exclusiva da ação «Reajustar saldo».
- Não apresentar seleção de banco/instituição, integração bancária, importação, cor personalizada ou notificação de adição rápida na V1.
- Não apresentar opção para excluir uma conta ativa do saldo consolidado. Todas as contas ativas elegíveis integram automaticamente o consolidado.

#### Estados e navegação da gestão de contas

- A lista principal apresenta contas ativas por ordem alfabética e acesso separado às contas arquivadas.
- Contas arquivadas mantêm histórico e saldo próprio, mas não integram o consolidado nem a Rota enquanto arquivadas; podem ser consultadas e desarquivadas.
- Contas encerradas permanecem consultáveis no histórico e não podem ser usadas em novas operações.
- Sem contas ativas, apresentar estado vazio com acesso à criação e às contas arquivadas.
- Carregamento, erro e vazio são estados distintos; não apresentar zeros fictícios nem dados antigos como atuais.
- A confirmação de arquivamento explica que a conta sai da lista principal e deixa de integrar o consolidado e a Rota. O arquivamento não cancela obrigações pendentes.
- O encerramento exige saldo calculado zero e ausência de operações pendentes dependentes da conta. Não criar ajustes ou transferências automáticos.
- A exclusão definitiva só é permitida sem qualquer histórico financeiro.

## Mais — estrutura e padrão visual aprovados para a V1

A página Mais utiliza três separadores segmentados, nesta ordem: **Gerir**, **Geral** e **Sobre**. A referência visual e os critérios completos estão registados em `docs/referencias/interface/MAIS-ESPECIFICACAO-VISUAL-APROVADA.md`.

### Gerir

- **Contas:** gestão das contas ativas e acesso às contas arquivadas. Também é acessível pelo bloco Contas da Principal.
- **Categorias:** gestão das categorias independentes de Despesas e Receitas.
- Cartões permanece como área principal na navegação inferior e não é duplicado em Mais.
- Tags e Objetivos não fazem parte do âmbito funcional V1 aprovado e não devem ser apresentados como funcionalidades disponíveis.

### Geral

- **Relatórios:** acesso aos três relatórios predefinidos da V1 — Despesas, Receitas e Receitas versus Despesas.
- **Preferências:** Aparência, Moeda principal, Fuso horário e Visualização padrão de Transações.
- **Perfil:** nome de apresentação e e-mail de acesso. Também é acessível pelo atalho no cabeçalho da Principal; ambos os acessos conduzem à mesma informação.
- **Segurança:** mecanismos de conta disponibilizados pelo Laravel Fortify.

### Sobre

Separador reservado a informação institucional e de suporte do Orbe. Só apresentar entradas quando existirem conteúdo, rota e âmbito aprovados. Não inventar páginas de Ajuda, Documentação, Privacidade ou Termos nem apresentar links quebrados. Até esses destinos estarem definidos, apresentar apenas informação institucional efetivamente disponível ou um estado vazio intencional e explicado.

### Padrão visual e comportamento

- Cabeçalho compacto com o título «Mais opções».
- Tabs segmentadas Gerir/Geral/Sobre no topo.
- Lista vertical de linhas com ícones Lucide, títulos e divisórias subtis; evitar transformar cada linha num cartão.
- A linha inteira é acionável quando existe destino real. Indicador de navegação apenas quando útil.
- Usar o componente Tabs partilhado baseado em Radix UI; estado ativo inequívoco, acessível e operável por teclado.
- Aplicar os tokens semânticos Orbe nos temas claro e escuro; não copiar as cores ou identidade da referência.
- Mobile/tablet: tabs no topo e bottom bar global fixa. Desktop a partir de `lg` (1024 px): manter a sidebar global e adaptar o conteúdo à área central.
- Não criar rotas, funcionalidades, dados ou regras de domínio nesta página. Os destinos mantêm as suas próprias implementações e permissões.
- Implementação planeada após a conclusão das etapas 1A.4, 1A.5 e 1A.6.

### Perfil

- O perfil contém apenas nome de apresentação e e-mail de acesso. Não apresentar campos para telefone, morada, data de nascimento ou outros dados pessoais.
- O mesmo perfil é acessível pelo atalho no cabeçalho do Dashboard e por Mais → Configurações → Perfil; ambos conduzem à mesma informação.
- Apresentar o nome de apresentação e o e-mail atual, identificando o estado de verificação do e-mail.
- O nome de apresentação pode ser editado e guardado; durante a gravação, indicar estado pendente e impedir submissões repetidas. Em caso de validação/erro do servidor, manter o valor introduzido para correção e não apresentar sucesso. Após sucesso, atualizar o valor apresentado.
- A alteração do e-mail é um fluxo distinto: exigir confirmação da palavra-passe atual para iniciar o pedido; recolher e validar o novo endereço; manter o endereço atual como endereço de acesso principal enquanto o novo fica pendente. Enviar um link de confirmação para o novo endereço, válido durante 24 horas e de utilização única. O reenvio invalida o link anterior e inicia um novo prazo. Permitir cancelar o pedido pendente. A disponibilidade do endereço é novamente validada no momento da confirmação. Só após confirmação válida atualizar atomicamente o endereço principal e o respetivo estado de verificação. Um pedido cancelado ou expirado não altera o endereço principal. Erros não podem deixar o perfil parcialmente alterado.
- Não presumir alteração do e-mail como concluída apenas por o formulário ter sido submetido; a confirmação é uma etapa obrigatória.

### Direção visual e modos de cor

- Manter uma única identidade visual do Orbe, com modos Claro, Escuro e Automático; não oferecer temas/skins alternativos na V1.
- Modo Claro: utilizar a paleta azul-petróleo/teal aprovada e implementada em `docs/10-design-system-e-fundacao-visual.md` e `resources/css/app.css`; não reutilizar o azul `#315C99` como requisito da identidade final. Verde semântico identifica receitas/positivo e vermelho identifica despesas, exclusões e cancelamentos. Os pares cromáticos definidos foram verificados estaticamente para WCAG AA; a validação de componentes e estados reais mantém-se obrigatória.
- Modo Escuro mantém a mesma identidade, hierarquia e funções semânticas, com superfícies e fundos escuros e cores ajustadas para legibilidade/contraste. Não é uma simples inversão automática de cores.
- Automático segue a preferência `prefers-color-scheme` do sistema operativo/navegador e acompanha alterações enquanto a aplicação está aberta.
- A escolha de modo é persistente por utilizador, sincronizada entre sessões e dispositivos. A seleção manual prevalece sobre a preferência do sistema até o utilizador selecionar Automático.
- O modo de cor altera apenas apresentação; não modifica dados nem efeitos financeiros.

### Preferências

- Apresentar exclusivamente os quatro grupos aprovados: Aparência, Moeda principal, Fuso horário e Visualização padrão de Transações. Não incluir controlo de ocultação de valores, que existe apenas no ícone de olho do Dashboard.
- Aparência: controlo de seleção única entre Claro, Escuro e Automático. Automático acompanha `prefers-color-scheme`; a escolha persiste por utilizador e sincroniza entre sessões/dispositivos.
- Moeda principal: seletor da moeda global escolhida no onboarding, com todas as moedas correntes do catálogo ISO 4217, identificadas por código alfabético de três letras. Excluir códigos de fundos, metais preciosos, unidades de conta e códigos de teste. O catálogo é interno, versionado com a aplicação e não depende de API externa. A alteração muda apenas símbolo/formatação, sem conversão cambial nem recálculo de montantes. Apresentar nomes e símbolos localizados; quando o símbolo for ambíguo, manter o código da moeda visível para desambiguar.
- Fuso horário: apresentar o valor IANA atual, permitir pesquisa/seleção numa lista de fusos suportados e disponibilizar «Detetar novamente». A ação apresenta o valor detetado antes de o substituir; a preferência só muda após confirmação explícita do utilizador.
- Visualização padrão de Transações: seleção única entre Transações e Rota Financeira; determina apenas o modo inicial ao entrar na área e não altera a navegação nem a seleção manual posterior.
- Cada alteração é persistida por utilizador. Durante a gravação, indicar estado pendente; após confirmação do servidor, atualizar o valor confirmado. Em erro, manter a preferência anteriormente confirmada e permitir repetir a alteração. Não apresentar uma seleção local como persistida antes da confirmação.

### Segurança da conta

- A página apresenta os mecanismos de conta disponibilizados pelo Laravel Fortify: alteração de palavra-passe, recuperação de palavra-passe, estado de verificação de e-mail e 2FA opcional. Não criar mecanismos paralelos.
- Alteração de palavra-passe: recolher palavra-passe atual, nova palavra-passe e confirmação; apresentar validações do servidor junto dos campos, estado de gravação e confirmação apenas após sucesso. Não revelar a palavra-passe nem reutilizá-la em mensagens.
- Recuperação de palavra-passe: utilizar o fluxo de recuperação por e-mail do Fortify, distinguindo pedido submetido, mensagem de confirmação e estado de erro sem revelar se um endereço de terceiros possui conta.
- Verificação de e-mail: apresentar claramente se o endereço atual está verificado ou pendente e encaminhar para o mecanismo de verificação do Fortify. A alteração do e-mail continua sujeita à confirmação do novo endereço definida em Perfil.
- 2FA é voluntário. Quando desativado, apresentar a opção de configuração; quando em configuração, apresentar o QR Code/segredo fornecido pelo Fortify e pedir um código TOTP válido para confirmar; só depois da confirmação apresentar 2FA como ativo.
- Quando ativo, disponibilizar consulta/regeneração dos códigos de recuperação através do Fortify e desativação com confirmação da palavra-passe. A regeneração substitui os códigos anteriores conforme o resultado confirmado pelo Fortify; apresentar os novos códigos apenas no fluxo autorizado.
- Exigir confirmação da palavra-passe nas operações de ativação e desativação, conforme o mecanismo do Fortify. Não implementar lógica própria de geração, validação ou armazenamento de segredos/códigos 2FA.
- Estados de carregamento, validação, sucesso e erro devem ser distintos. Não apresentar estado ativo/inativo até confirmação do servidor.

### Relatórios — primeira versão aprovada

Disponibilizar três relatórios predefinidos, sem construtor livre:

**Despesas**

- Apresentar total realizado no período, evolução ao longo do tempo e distribuição por categoria.
- Permitir analisar e filtrar por natureza Fixa/Variável.
- Não incluir compromissos ainda não liquidados como despesas realizadas.
- Compras no cartão são contadas uma única vez segundo os registos da compra/prestações; o pagamento da fatura não é contado novamente como despesa.

**Receitas**

- Apresentar total efetivamente recebido no período, evolução ao longo do tempo e distribuição por categoria.
- Permitir analisar e filtrar por natureza Fixa/Variável.
- Não incluir valores ainda por receber como receitas realizadas.

**Receitas versus Despesas**

- Comparar os totais realizados de receitas e despesas, agrupados por mês.
- Apresentar a diferença do período: receitas realizadas menos despesas realizadas.
- Identificar claramente que esta diferença é analítica e não corresponde ao saldo bancário nem à Rota Financeira.

**Comportamento comum**

- Permitir selecionar um período e filtrar/agrupar por categoria independente e natureza Fixa/Variável, quando aplicável. Categorias não têm subcategorias nem hierarquia.
- Despesas e Receitas apresentam totais realizados, evolução temporal mensal e distribuição por categoria. Ao abrir qualquer relatório, apresentar por predefinição o mês civil atual, permitindo ao utilizador alterar livremente o período de análise.
- Receitas versus Despesas compara os totais realizados agrupados por mês e apresenta receitas menos despesas como diferença analítica do período.
- Permitir abrir os movimentos que compõem qualquer total ou agrupamento, mantendo período, relatório, categoria/natureza e filtros selecionados. O destino deve apresentar apenas os movimentos que compõem o valor selecionado; regressar ao relatório preserva o contexto.
- Registos associados a categorias arquivadas continuam incluídos nos relatórios históricos.
- Alterações à natureza de uma categoria refletem-se na classificação dos movimentos associados, incluindo históricos, sem alterar efeitos financeiros.
- Estados vazios identificam ausência de dados no período selecionado, sem gráficos ou valores fictícios; carregamento e erro são estados distintos.
- Não criar relatórios de património líquido, investimentos, previsões estatísticas ou um construtor livre na primeira versão.

### Gestão de categorias

- Apresentar duas áreas selecionáveis: **Despesas** e **Receitas**. Cada área contém lista contínua de categorias independentes, sem hierarquia.
- Criar uma única vez a estrutura inicial plana aprovada em 02-regras-financeiras.md.
- Cada linha apresenta ícone, nome e natureza Fixa/Variável. Disponibilizar menu contextual e acesso às categorias arquivadas.
- Criar categoria na área selecionada; editar nome, ícone e natureza. Usar bottom sheet. Cor não é campo editável.
- Arquivar/reativar categorias. Arquivadas não entram em novos seletores, mas permanecem consultáveis e no histórico.
- Manter pelo menos uma categoria ativa em cada área.
- Reclassificar movimentos individualmente ou em conjunto para categoria ativa compatível, sem alterar dados ou efeitos financeiros.
- Não permitir exclusão definitiva com movimentos associados. Nunca apagar movimentos como consequência da gestão de categorias.

Nos formulários de despesa/receita, categoria ativa compatível é obrigatória. Seletor plano, identificando natureza. Transferências não apresentam categoria. A natureza decorre da categoria selecionada.

## Transações

### Âmbito dos registos apresentados — decisão aprovada

- A listagem geral apresenta operações de despesa/receita e faturas de cartão já fechadas. As faturas aparecem como obrigações próprias, para acompanhar o respetivo pagamento e preservar o histórico.
- Incluir faturas nos estados **FECHADA**, **EM ATRASO** e **PAGA**. As faturas PAGA permanecem na listagem; não são removidas depois da liquidação.
- Não apresentar nesta listagem as compras individuais feitas com cartão, nem as faturas que ainda estejam no estado **ABERTA**. As compras individuais são consultadas e geridas exclusivamente no contexto da respetiva fatura, na área Cartões/Faturas.
- Nos filtros de situação da listagem: faturas **FECHADA** e **EM ATRASO** pertencem a **Pendentes**; faturas **PAGA** pertencem a **Realizados**. Em **Todos**, incluir todos estes estados. A classificação usa o estado financeiro atual da fatura, sem criar um estado adicional nem alterar o ciclo de vida.
- A apresentação de uma fatura em Transações não transforma cada compra numa despesa adicional nem duplica o consumo. O pagamento da fatura continua a ser a liquidação da obrigação do cartão, não uma segunda despesa de consumo.
- Esta regra define apenas a visibilidade na listagem geral. Não altera os estados/ciclos da fatura nem as condições de pagamento permitidas na área Cartões/Faturas.

### Composição da listagem principal — aprovada

- O cabeçalho apresenta o título **Transações**, um acesso à pesquisa e um ícone discreto para abrir o painel de filtros já especificado. A presença visual da pesquisa fica aprovada; o seu comportamento e contrato de pesquisa serão especificados separadamente, sem inferir critérios ou resultados nesta decisão.
- A pesquisa abre um campo simples e pesquisa por descrição da transação. Os resultados permanecem na listagem cronológica e agrupada por dia; os filtros já aplicados continuam ativos. Disponibilizar uma ação clara para limpar a pesquisa. Não acrescentar critérios avançados, etiquetas, notas ou filtros próprios da pesquisa.
- Abaixo do cabeçalho, apresentar um seletor de mês com navegação para o mês anterior e seguinte.
- **Não apresentar cartões ou indicadores de saldo/balanço no topo da listagem.** A listagem começa após o seletor de mês.
- Cada linha apresenta, por esta ordem visual: ícone identificador; descrição e informação secundária de categoria/conta; montante e situação. Distinguir visualmente receitas e despesas através das cores semânticas do tema, sem depender apenas da cor para comunicar o tipo.
- Agrupar visualmente as transações por dia, apresentando a data como cabeçalho de cada grupo e as respetivas linhas por baixo. Manter a ordenação cronológica; não apresentar menus de três pontos nem ações rápidas adicionais nas linhas.
- A data de agrupamento segue a situação da obrigação: **Pendente** — data prevista; **realizada integralmente** — data efetiva da última liquidação; **parcialmente liquidada** — data prevista enquanto existir saldo em aberto. Uma operação parcialmente liquidada permanece numa única linha; as liquidações individuais e as respetivas datas efetivas são consultáveis no detalhe.
- Manter a navegação inferior aprovada: Principal, Transações, criação central (+), Cartões e Mais.
- A composição aplica-se a mobile/tablet. Não define a experiência desktop, que será desenhada separadamente.
- Os nomes, montantes e quantidades apresentados em protótipos são ilustrativos; não constituem dados ou valores predefinidos.

- O cabeçalho apresenta um ícone de filtro discreto, sem manter os critérios expostos permanentemente na listagem.
- Ao tocar no ícone, abrir um painel/ecrã dedicado de filtros, inspirado na organização visual da referência Mobills, com identidade própria do Orbe.
- O painel contém:
    - **Situação:** Todos, Realizados (`REALIZED`) e Pendentes (`PENDING`), seleção única; Todos é a opção predefinida.
    - **Categorias:** seleção múltipla de categorias compatíveis com o tipo de transação; Todas é a opção predefinida. A seleção de Todas é exclusiva e equivale a não restringir por categoria.
    - **Contas:** seleção múltipla de contas; Todas é a opção predefinida. A seleção de Todas é exclusiva e equivale a não restringir por conta.
    - **Período:** filtro opcional por data inicial e final; permanece inativo por omissão. Quando ativado, exige intervalo válido, com data inicial não posterior à final.
- O botão inferior **Aplicar filtros** confirma os critérios e atualiza a listagem. A aplicação dos filtros não altera operações nem efeitos financeiros.
- Não incluir Tags, filtros guardados ou outros critérios.
- A listagem permanece cronológica e agrupada visualmente por dia, com a data como cabeçalho de cada grupo.
- Informação concisa; sem menus de três pontos por linha.
- Selecionar uma linha abre detalhes. Ações ficam nos detalhes, conforme tipo e estado.
- Distinguir inequivocamente receita/entrada de despesa/saída.

Detalhes: Bottom Sheet no mobile e Drawer no desktop. A listagem permanece como contexto. Editar abre formulário completo. Não criar separadores sem decisão explícita.

### Criação e edição de despesa/receita comum

- Campos do compromisso: valor, data prevista/vencimento e categoria ativa compatível; descrição é opcional.
- O formulário apresenta um toggle binário **Já foi pago/recebido**. Desligado representa uma operação ainda não integralmente liquidada; ligado representa uma operação integralmente liquidada.
- Na criação, o toggle começa desligado. Ao ativá-lo, pedir montante efetivamente liquidado, conta ativa e data efetiva. O montante pode ser inferior ao total; nesse caso, a operação permanece parcialmente liquidada e o toggle não fica ligado após guardar.
- Guardar o compromisso e a liquidação inicial como uma única operação atómica. Não permitir que um estado visual de «Realizado» seja gravado sem o respetivo registo de liquidação.
- Em edição, o toggle reflete o estado derivado das liquidações existentes. Se existir saldo em aberto, permanece desligado, mesmo quando já existem pagamentos/recebimentos parciais. Se o saldo em aberto for zero, fica ligado.
- O toggle não é um campo de estado independente nem permite apagar, reverter ou reescrever liquidações existentes. A correção de uma liquidação é feita no próprio registo; uma devolução/restituição real é registada separadamente.
- As liquidações seguintes continuam a ser registadas individualmente no detalhe, através da ação própria de registo de liquidação.

### Comunicação visual de pagamentos/recebimentos parciais

- Quando existir pelo menos uma liquidação e ainda houver saldo em aberto, apresentar uma barra horizontal proporcional ao total liquidado, acompanhada dos valores **Pago/Recebido** e **Em aberto**.
- A barra começa vazia quando nada foi liquidado, fica parcialmente preenchida quando existe liquidação parcial e fica completa quando o saldo em aberto chega a zero.
- A percentagem corresponde à razão entre o total liquidado e o valor total da operação. A barra é exclusivamente informativa e não é interativa.
- Apresentar a barra no formulário de criação/edição quando aplicável e no detalhe da transação. Não a acrescentar às linhas da listagem principal.
- A barra e o toggle são representações derivadas dos valores/liquidações persistidos; não criam nem alteram estados ou efeitos financeiros.

### Operações com pagamentos/recebimentos parciais

No detalhe de uma despesa ou receita, apresentar de forma clara o valor total, o total já pago/recebido e o saldo em aberto, além do histórico de liquidações individuais.

- A ação Editar reutiliza o formulário completo da operação. Mostrar o total já liquidado e recalcular o saldo em aberto após a alteração. Validar que o novo valor total não é inferior ao montante já liquidado.
- Alterar o vencimento afeta apenas o saldo em aberto; nunca alterar as datas efetivas exibidas no histórico de pagamentos/recebimentos.
- A correção de uma liquidação individual é feita no próprio registo de pagamento/recebimento, não através da alteração da operação original.
- A ação Excluir mantém uma única confirmação contextual, informando quanto saldo pendente será removido e quanto já pago/recebido permanecerá no histórico. Não pedir ao utilizador para recriar ou regularizar manualmente os movimentos preservados.
- Não criar estados, separadores ou ações rápidas adicionais na listagem.

### Criação de recorrência comum

- No formulário de despesa/receita, permitir transformar o lançamento numa série semanal, mensal ou anual.
- A série pode repetir indefinidamente ou por uma quantidade de ocorrências definida. A primeira ocorrência respeita a data escolhida.
- Não confundir recorrência com natureza Fixa/Variável da categoria. Não disponibilizar frequência diária nem recorrência de transferências.
- O utilizador pode indicar que a primeira ocorrência já foi parcialmente ou totalmente paga/recebida, usando a conta e a data efetiva; sem essa opção, a ocorrência começa pendente.

### Planos parcelados fora do cartão

O detalhe do plano apresenta as prestações, o valor total liquidado, o saldo restante e o estado de cada prestação, incluindo o histórico de pagamentos parciais.

- Editar o plano permite ajustar o saldo ainda por liquidar, a quantidade de prestações restantes e as respetivas datas/periodicidade no mesmo formulário.
- As prestações totalmente pagas aparecem como histórico não editável financeiramente. Nas prestações parcialmente pagas, mostrar separadamente a parte liquidada e a parte ainda em aberto.
- Antes de guardar a reconfiguração, apresentar um resumo simples do saldo atual, saldo novo, quantidade de prestações restantes e respetiva distribuição. Não criar um segundo plano nem um fluxo contabilístico separado.
- Excluir o plano ou parte dele apresenta uma confirmação que informa que apenas os saldos não liquidados serão removidos e que os pagamentos realizados serão preservados.
- As opções de âmbito continuam a ser as definidas em 02-regras-financeiras.md.

## Rota Financeira

A Rota apresenta a evolução diária do saldo consolidado das contas ativas BANK, CASH e WALLET, excluindo contas arquivadas e cartões de crédito. Arquivar uma conta retira o saldo dessa conta do saldo consolidado e da projeção; não remove operações pendentes nem valores a receber, que continuam projetados nas datas previstas.

- Partir do saldo efetivamente disponível e projetar receitas e despesas pendentes, recorrências e faturas de cartão abertas e futuras nas respetivas datas de vencimento.
- Para cartões, projetar a obrigação agregada da fatura na data de vencimento, incluindo os valores das prestações já associados ao ciclo. Nas faturas abertas e nos ciclos futuros, o valor projetado evolui à medida que são registadas compras e prestações elegíveis. Não apresentar cada compra como efeito separado nem na data da compra.
- As faturas fechadas também permanecem representadas na Rota pelo saldo ainda em aberto e respetivo vencimento; pagamentos efetivos reduzem a obrigação e produzem saída na conta apenas na data efetiva. Uma fatura integralmente paga deixa de gerar projeção de saldo em aberto, sem apagar o seu histórico em Transações e Cartões/Faturas.
- Distinguir saldo efetivo de valores projetados, sem contar operações realizadas novamente como pendentes.
- Aplicar pagamentos e recebimentos parciais pelo saldo que permanece em aberto; cada parcela liquidada afeta o saldo apenas na respetiva data efetiva.
- Enquanto existir saldo por pagar ou receber, mantê-lo projetado a partir da data original de vencimento/data prevista.
- Quando uma liquidação for registada depois do vencimento, recalcular também os dias anteriores afetados: retirar da data original o valor liquidado e apresentar esse valor apenas na data efetiva. A Rota representa a situação financeira atualmente conhecida, não uma fotografia histórica das previsões anteriores.
- Aplicar a mesma regra a despesas e receitas comuns, prestações, parcelamentos, faturas e quaisquer operações com liquidação parcial, múltipla, antecipada ou em atraso.
- Manter o saldo que continuar em aberto associado à data original; não o deslocar automaticamente para hoje, amanhã ou outra data.
- Transferências não alteram o saldo consolidado. Compras com cartão só afetam a Rota através das faturas.
- Apresentar a sequência diária e, em cada mês, saldo inicial, evolução e saldo final. Os dias anteriores podem ser recalculados quando forem registadas liquidações ou alterações posteriores.
- O horizonte é configurável até 24 meses, sendo 24 meses o padrão.
- Se o saldo não puder ser calculado com segurança, apresentar indisponível; não substituir por zero.

### Detalhe dos movimentos do dia

A consulta dos movimentos de um dia utiliza apenas três filtros: **Todos**, **Entradas** e **Saídas**. Não apresentar filtros por receitas, despesas, fixas, variáveis ou outras classificações.

- **Todos:** apresenta os efeitos financeiros associados ao dia que contribuem para a evolução do saldo consolidado.
- **Entradas:** apresenta os efeitos que aumentam o saldo consolidado.
- **Saídas:** apresenta os efeitos que reduzem o saldo consolidado.
- A classificação é determinada pela direção do efeito sobre o saldo consolidado, e não pela natureza da operação (RECEITA/DESPESA).
- O saldo inicial de uma conta, registado como `ACCOUNT_OPENING_BALANCE` com efeito `INCREASE`, é apresentado como **Entrada**, nunca como receita.

#### Apresentação dos movimentos e estados

A lista do detalhe do dia mantém a composição visual de linhas compactas: ícone identificador à esquerda; descrição e informação secundária; valor alinhado à direita; indicador circular de estado imediatamente abaixo do valor. A referência visual própria do Orbe está registada em `docs/referencias/interface/rota-financeira/02-orbe-movimentos-do-dia.png`.

- Os filtros são exclusivamente **Todos**, **Entradas** e **Saídas**, conforme a direção do efeito no saldo consolidado. Não apresentar filtros por receitas/despesas, fixas/variáveis ou outras classificações.
- O valor de cada linha corresponde apenas ao efeito financeiro atribuído àquele dia, não necessariamente ao valor total da operação ou obrigação.
- O indicador circular representa o estado de liquidação da obrigação de origem, com a mesma convenção visual transversal: **verde (check)** para integralmente liquidada; **vermelho (pin)** para sem liquidação efetiva, ainda projetada; **amarelo (relógio)** para parcialmente liquidada, com saldo em aberto.
- A convenção aplica-se aos movimentos de despesas e receitas, ocorrências de recorrência, prestações de planos parcelados fora do cartão e faturas de cartão, respeitando a respetiva unidade operacional. Nas prestações, o estado é o da prestação individual; nas recorrências, o da ocorrência; nas faturas, o estado visual é derivado dos pagamentos e do saldo em aberto. Não criar um novo estado financeiro «Parcialmente paga» para faturas.
- A situação de atraso é independente do estado de liquidação. Quando existir saldo em aberto após o vencimento, apresentar uma etiqueta textual complementar **«Em atraso · X dias»** junto à descrição/informação secundária. A etiqueta não altera a cor nem o significado do indicador circular.
- Uma obrigação parcialmente liquidada e vencida mantém o indicador amarelo e apresenta também a etiqueta de atraso. O valor projetado na Rota continua a ser apenas o saldo em aberto, associado à data original de vencimento, segundo as regras financeiras aprovadas.
- O rodapé apresenta **Saldo do dia**, correspondente ao saldo consolidado acumulado no final desse dia, incluindo o saldo transportado dos dias anteriores. Não apresentar «Total do dia», nem somar apenas os movimentos visíveis como se fossem um total autónomo.
- Os indicadores e etiquetas são elementos de apresentação de estados derivados dos dados financeiros; não criam estados, liquidações ou efeitos financeiros novos.
- Recebimentos efetivos e valores projetados que aumentem o saldo são apresentados como **Entradas**; pagamentos efetivos e valores projetados que reduzam o saldo são apresentados como **Saídas**, respeitando as respetivas datas efetivas ou previstas.
- Transferências entre contas não são classificadas como entradas ou saídas neste detalhe, porque as duas pernas são neutras no saldo consolidado.
- Os filtros alteram apenas a coleção apresentada. Não alteram os valores da Rota, os saldos diários nem os registos financeiros.
- A apresentação deve distinguir, quando aplicável, efeitos efetivos de efeitos projetados, sem duplicar o mesmo valor.

A distinção é obrigatória: **Receitas/Despesas** identificam a natureza da operação; **Entradas/Saídas** identificam a direção do seu efeito no saldo consolidado.

### Detalhe individual do efeito na Rota Financeira

Ao selecionar um efeito, abrir o detalhe operacional da operação/obrigação de origem, reutilizando o mesmo detalhe e os mesmos fluxos de gestão disponíveis quando a operação é aberta em Transações. Não criar um detalhe consultivo paralelo.

- O detalhe apresenta os dados completos aplicáveis à origem, incluindo valor, categoria, datas, estado, total liquidado, saldo em aberto e histórico individual de liquidações, conforme o tipo de operação.
- Disponibilizar as ações permitidas para a origem: registar/corrigir liquidação, editar e excluir, além dos fluxos próprios de recorrências, prestações e faturas quando aplicáveis. A elegibilidade é determinada pelas regras financeiras e pelos fluxos operacionais já aprovados; não apresentar ações indisponíveis.
- O efeito selecionado na Rota não é uma operação independente. Deve manter a referência à operação de origem e, quando aplicável, à prestação, fatura ou liquidação específica que originou o efeito.
- Ao regressar, preservar o dia, mês, filtro e posição de consulta na Rota. Após uma mutação confirmada, atualizar a projeção a partir dos dados devolvidos pelo backend, sem cálculo financeiro paralelo no cliente.
- A composição visual pode adaptar-se ao contexto de entrada, mas não pode omitir ações ou informação operacional que estejam disponíveis no mesmo detalhe aberto a partir de Transações.

A navegação e os fluxos de gestão são partilhados; a Rota mantém apenas a sua experiência própria de consulta cronológica.

A referência visual Mobills orienta a composição e hierarquia, não determina regras financeiras nem ações do Orbe.

### Componentes e ações comuns aos modos

A reutilização deve ocorrer onde existe o mesmo significado e comportamento, não apenas semelhança visual.

**Partilhados entre Transações e Rota Financeira:**

- O cabeçalho de área que contém o switch animado, com o rótulo e estado ativo adequados. É um componente comum; o conteúdo abaixo dele é fornecido pelo modo ativo.
- A estrutura de página, alinhamentos, espaçamentos, tipografia, tokens de tema, ícones e padrões responsivos do sistema visual.
- A navegação inferior global e os mecanismos globais de acessibilidade/ocultação de valores, quando aplicáveis.
- O botão central «+», o menu de criação e os formulários de receita, despesa, despesa de cartão e transferência, com o mesmo comportamento nos dois modos.
- Primitivas visuais neutras (por exemplo, linha/divisor, ícone, valor monetário formatado e indicador de carregamento/erro), desde que não incorporem regras financeiras ou semântica específica de um modo.

**Específicos de Transações:**

- Pesquisa, filtros da listagem, agrupamento e ordenação de transações.
- Linhas/cartões de operação da listagem.

**Fluxos operacionais partilhados, acessíveis a partir de ambos os modos:**

- Detalhe operacional da operação de origem.
- Ações e fluxos de criação, edição, exclusão, registo/correção de liquidações e gestão de recorrências, prestações e faturas, respeitando a elegibilidade da operação.

**Específicos da Rota Financeira:**

- Resumo mensal, navegação temporal e controlo «Só dias com lançamentos».
- Evolução diária, linha de dia, detalhe dos movimentos do dia e respetivos filtros Todos/Entradas/Saídas.
- Indicadores circulares verde/check, vermelho/pin e amarelo/relógio; etiqueta de atraso.
- Entrada contextual no detalhe operacional partilhado, preservando a referência ao efeito selecionado e os estados especiais próprios da projeção.

**Não reutilizar como se fossem equivalentes:**

- Os filtros de Transações e os filtros Todos/Entradas/Saídas da Rota: os nomes, significado e critérios são diferentes.
- O seletor temporal de Transações e a navegação mensal da Rota, salvo se existir uma primitiva visual neutra; os estados e consultas permanecem independentes.
- A linha de transação operacional e a linha de efeito financeiro da Rota representam conceitos diferentes e podem partilhar primitivas visuais, mas conduzem ao mesmo detalhe operacional da origem.
- Controlos de consulta cronológica da Rota com ações operacionais da origem: a partilha não deve misturar as responsabilidades visuais dos dois contextos.

A reutilização de componentes não deve fazer o frontend duplicar regras financeiras. Valores, estados, classificações, saldos e projeções são fornecidos pelo backend; os componentes comuns limitam-se à apresentação e interação de interface explicitamente definida.

### Estados especiais da Rota Financeira

Os estados especiais devem manter a hierarquia e a linguagem visual já aprovadas, sem introduzir novos estados financeiros ou componentes desnecessários.

- **Mês sem movimentos:** manter o resumo mensal e os saldos inicial/final. Na área de evolução, apresentar uma mensagem discreta «Sem movimentos neste período». Não criar movimentos artificiais; a evolução do saldo mantém-se coerente com o saldo transportado.
- **Dia sem movimentos:** no detalhe do dia, apresentar a data, os valores de entradas e saídas como «—», o **Saldo do dia** acumulado e a mensagem discreta «Sem movimentos neste dia». Não criar linhas fictícias.
- **Saldo indisponível:** quando o backend não conseguir fornecer um cálculo financeiro consistente, apresentar «Saldo indisponível» e uma mensagem curta a informar que não foi possível calcular a evolução financeira. Não apresentar zero, não reutilizar um saldo anterior como se fosse atual e não apresentar uma projeção parcial como resultado válido.
- **Dia ou período apenas com movimentos projetados:** apresentar normalmente os movimentos e os respetivos indicadores vermelhos (pin). Não criar um estado especial para o dia ou mês; os indicadores pertencem a cada movimento.
- **Movimento parcialmente liquidado e/ou em atraso:** manter o indicador amarelo (relógio) e, quando aplicável, a etiqueta textual «Em atraso · X dias». O valor apresentado continua a ser apenas o saldo em aberto. Atraso e liquidação permanecem dimensões independentes.

### Navegação e preservação do contexto

A navegação segue a sequência **Rota Financeira → Movimentos do dia → Detalhe operacional da origem**. A seleção de um efeito abre diretamente o detalhe partilhado, preservando a referência ao dia e ao efeito selecionado para regressar ao contexto exato.

- Selecionar um dia na evolução abre o respetivo detalhe dos movimentos.
- Alterar o filtro Todos/Entradas/Saídas atualiza apenas a lista do dia.
- Selecionar um efeito abre o detalhe operacional partilhado da origem, com as ações permitidas para essa operação.
- Regressar do detalhe individual restaura o dia e o filtro anteriormente selecionados, bem como a posição de consulta na lista quando aplicável.
- Regressar à Rota restaura o mês selecionado e a posição de consulta na evolução diária, incluindo o estado do controlo «Só dias com lançamentos».
- A navegação entre estes níveis não altera a preferência persistente do modo Transações/Rota nem os filtros independentes de cada experiência.
- A mudança explícita de mês apresenta o período escolhido; ao regressar dos níveis de detalhe, deve ser preservado o mês atualmente selecionado.
- A navegação deve manter o contexto durante o percurso, sem duplicar dados financeiros no cliente nem recalcular saldos.

## Formulários

Referência visual Mobills: no mobile, páginas completas em vez de modais; cabeçalho com retorno e título; valor em destaque; campos em linhas com ícones/divisores; ação principal destacada; calculadora integrada. Detalhes secundários podem ser agrupados.

Edição reutiliza o formulário de criação preenchido. Após guardar, regressar ao contexto de origem, atualizar os dados e apresentar confirmação discreta. Em erro, manter os dados introduzidos.

## Cartões

### Listagem de cartões e faturas

A página apresenta os cartões e permite consultar as respetivas faturas através de duas vistas mutuamente exclusivas: **Abertas** e **Fechadas**.

#### Resumo superior

Apresentar dois indicadores agregados, independentes da vista selecionada:

- **Limite disponível total:** soma dos limites disponíveis dos cartões ativos apresentados na lista principal. O limite disponível de cada cartão respeita a regra financeira já definida: considera o principal total das compras parceladas ainda em dívida, incluindo prestações futuras, e é recuperado à medida que pagamentos e créditos reduzem essa dívida.
- **Valor em dívida:** compromisso total ainda por liquidar nos cartões, incluindo prestações futuras já comprometidas, mesmo quando ainda não foram incluídas numa fatura emitida.

Estes indicadores representam dimensões diferentes. O **Valor em dívida** não corresponde apenas à soma dos saldos em aberto das faturas atualmente emitidas. Não o apresentar nem o designar como «Total de faturas abertas». O saldo em aberto de cada fatura continua a ser apresentado individualmente no respetivo cartão/detalhe.

O resumo representa a situação atual e não é alterado pelo seletor global de mês da Principal.

#### Alternância e conteúdo da lista

- **Abertas:** apresenta exclusivamente faturas no estado ABERTA.
- **Fechadas:** apresenta faturas nos estados FECHADA, EM ATRASO e PAGA.
- A alternância altera apenas a coleção apresentada; não altera o estado financeiro nem o ciclo das faturas.
- O estado individual de cada fatura permanece visível. Em particular, uma fatura PAGA nunca deve ser confundida com uma fatura EM ATRASO.
- Cada cartão apresenta bandeira/rede, nome, fatura de referência, estado, saldo em aberto e vencimento quando aplicável.
- Quando a fatura tiver pagamentos parciais, apresentar o progresso de pagamento de forma visual, acompanhado dos valores relevantes. Não criar um estado adicional «Parcialmente paga».
- Cartões ativos sem fatura aberta continuam visíveis na lista, sem criar uma fatura fictícia ou uma dívida inexistente. O limite disponível continua a refletir os compromissos futuros ainda em dívida.
- A ação principal sobre o cartão abre o respetivo detalhe/listagem de faturas. A criação de cartão fica disponível através da ação «+».
- Não apresentar uma recomendação automática de «melhor cartão para comprar»: o limite disponível, isoladamente, não determina qual cartão é mais adequado.

O conteúdo da lista e o resumo são alimentados pelos read models do backend. A interface não calcula limites, dívidas, prestações, estados ou agregações financeiras.

### Criar/editar cartão

- Campos obrigatórios: nome/descrição, limite total, dia de fechamento e dia de vencimento/pagamento.
- Bandeira/rede é opcional e serve apenas para identificação.
- A conta preferencial para pagamento é opcional. Se existir, é pré-selecionada no formulário de pagamento; o utilizador pode escolher outra conta ativa. Se não existir, o formulário exige a seleção de uma conta ativa. A ausência de conta preferencial não impede criar o cartão nem reconstruir o histórico.
- Permitir marcar um único cartão como padrão para pré-seleção em novas compras; o utilizador pode sempre escolher outro cartão.
- Não apresentar ligação obrigatória a banco, integração, importação ou sincronização de cartões.

### Criar despesa no cartão

- Campos: descrição, data da compra, valor total, categoria ativa de DESPESA, cartão e fatura/ciclo de destino apresentada pelo Orbe.
- O cartão padrão é pré-selecionado quando existir; caso contrário, o utilizador escolhe o cartão.
- A fatura é pré-selecionada conforme a data da compra e o ciclo/fechamento. O utilizador pode escolher entre as faturas elegíveis do mesmo cartão; alterar a data atualiza as opções. O formulário mostra o destino antes de guardar e não permite adicionar compras novas a faturas fechadas.
- Disponibilizar a opção **Parcelada**; quando selecionada, pedir quantidade de prestações. O valor é distribuído pelas faturas mensais consecutivas, com residual na última quando necessário.
- Não apresentar Tags, anexos, observações livres, «ignorar transação» ou despesa fixa/recorrente de cartão na V1.

### Navegação e detalhe da fatura

Não existe um ecrã intermédio de detalhe do cartão. O fluxo é **Listagem de cartões → Detalhe da fatura → Operações específicas**.

- Ao selecionar um cartão na área Cartões, abrir diretamente a fatura atualmente relevante.
- Selecionar a fatura para abertura pela seguinte prioridade: (1) fatura do ciclo atual no estado ABERTA; (2) na ausência desta, fatura FECHADA ou EM ATRASO com saldo em aberto, escolhendo a de vencimento mais recente; (3) na ausência destas, fatura mais recente, incluindo PAGA.
- Em empate de vencimento, prevalece o ciclo mais recente. Se o cartão nunca teve faturas, apresentar a experiência vazia, sem criar registos financeiros artificiais.
- Esta seleção é exclusivamente de navegação; não altera ciclos, estados ou valores financeiros.
- A navegação entre ciclos é feita no próprio detalhe da fatura. O menu contextual dá acesso à gestão/configuração do cartão, sem criar uma página intermédia nem duplicar indicadores financeiros.

#### Estrutura do detalhe da fatura

A página é minimalista e orientada ao trabalho sobre a fatura. A estrutura aprovada é:

1. **Cabeçalho e navegação entre ciclos:** nome do cartão, pesquisa, menu contextual, mês/ano da fatura e controlos para navegar entre ciclos. A pesquisa limita-se à fatura selecionada; para pesquisar outro ciclo, o utilizador navega primeiro para essa fatura.
2. **Resumo da fatura:** identificação do cartão/bandeira, datas de fechamento e vencimento, estado e total da fatura em destaque. Apresentar uma barra horizontal proporcional ao montante efetivamente pago, com «Pago» à esquerda e «Em aberto» à direita. A barra fica vazia quando nada foi pago, parcialmente preenchida quando existe pagamento parcial e completa quando o saldo em aberto é zero. Esta representação não cria um estado financeiro adicional.
    - Quando a fatura incluir um `CardOpeningBalance` ainda não totalmente identificado, apresentar no próprio resumo uma linha secundária e discreta com o rótulo **Dívida não identificada**, o valor remanescente e a ação textual **Identificar** acompanhada de seta. A linha fica integrada no resumo, sem cartão/superfície independente, badge ou botão de destaque; não compete visualmente com o total nem com a secção principal de compras. A ação inicia a identificação, no contexto da fatura selecionada e sem reabrir a reconstrução inicial, de compras anteriores à data de registo do cartão que já compõem a dívida distribuída. Não permitir edição direta do valor remanescente nem registo de compras novas através deste fluxo: a identificação substitui a parcela correspondente por uma compra passada e respetivas prestações, preservando o total da obrigação e evitando duplicação. Quando a compra for parcelada, as prestações correspondentes podem refletir-se em faturas atuais e futuras. O remanescente continua apresentado enquanto existir.
3. **Compras:** secção principal, sempre visível, agrupada por dia em ordem cronológica decrescente. Cada linha apresenta ícone da categoria, descrição, categoria, número da prestação quando aplicável e valor alinhado à direita. Selecionar uma compra abre o respetivo detalhe e ações. Não expor ações de edição, estorno ou antecipação diretamente nas linhas.
4. **Pagamentos:** secção compacta, apresentada apenas quando existirem pagamentos e recolhida inicialmente. Expandir permite consultar os pagamentos; selecionar um pagamento abre o respetivo detalhe, onde está disponível «Corrigir pagamento» segundo as regras aprovadas.
5. **Créditos e estornos:** secção compacta, apresentada apenas quando existirem créditos relevantes aplicados/transportados para a fatura e recolhida inicialmente. Distinguir a origem de cada crédito (por exemplo, estorno comercial, desconto de antecipação ou crédito transportado). Nunca apresentar créditos como compras negativas, pagamentos ou receitas.
6. **Adicionar compra:** apresentar a ação «+» apenas quando a fatura aceitar novas compras, segundo as regras de ciclo e fechamento. Não disponibilizar em faturas fechadas.

#### Comportamento visual por estado da fatura

Os quatro estados são calculados pelo Orbe e mantêm as regras financeiras definidas em 02-regras-financeiras.md:

- **ABERTA:** manter a estrutura comum; permitir adicionar compras e registar pagamentos. A fatura continua ABERTA até ao fechamento, mesmo que o saldo chegue a zero antes dessa data.
- **FECHADA:** manter a estrutura comum; não permitir adicionar compras; permitir registar pagamentos e manter as operações de consulta/correção/edição já aprovadas.
- **EM ATRASO:** manter a estrutura comum, com destaque visual próprio para o estado de atraso e indicação junto ao vencimento. Dar maior destaque ao saldo em aberto para evidenciar a obrigação por regularizar. Permitir registar pagamentos e manter as restantes operações já aprovadas.
- **PAGA:** apresentar a barra completa e os valores total/pago; não disponibilizar ações de pagamento nem de adicionar compras. Manter a consulta dos movimentos e as ações de correção/edição já aprovadas, respeitando as respetivas condições.

Não criar o estado «Parcialmente paga». O pagamento parcial é representado pelos valores e pela barra, mantendo-se o estado determinado pelas datas e pelo saldo em aberto. Não disponibilizar uma ação manual para reabrir a fatura.

A ação «Registar pagamento» só está disponível nas faturas ABERTA, FECHADA ou EM ATRASO quando existir saldo em aberto. O formulário recolhe valor, conta de origem e data efetiva, conforme o contrato financeiro existente. Não apresentar uma ação de pagamento sem valor por liquidar.

O menu contextual do cabeçalho destina-se à gestão/configuração do cartão. As operações financeiras são acedidas nos respetivos contextos: compra, pagamento, estorno ou antecipação. Não concentrar todas as operações num menu global nem duplicar ações nas linhas da lista.

Quando existir saldo credor no cartão, a interface deve apresentá-lo separadamente do saldo da fatura e do saldo das contas bancárias. O crédito transportado entre ciclos não pode ser apresentado como receita ou dinheiro disponível numa conta.

No detalhe de uma compra, distinguir três situações e ações, sem as apresentar como sinónimos:

- **Corrigir ou remover compra lançada por engano:** disponível mesmo quando a fatura já está fechada ou paga. Corrige um registo de compra que não correspondeu a uma compra real; não exige consulta a terceiros nem reabertura da fatura. Os pagamentos efetivamente realizados permanecem preservados. Se a correção fizer com que o valor já pago exceda a obrigação remanescente, o excedente é apresentado como saldo credor do cartão.
- **Estornar compra:** aplica-se quando a compra aconteceu e o utilizador regista que recebeu uma devolução.
- **Cancelar prestações futuras:** permite ao utilizador registar o cancelamento das prestações que ainda não entraram numa fatura.
- **Antecipar prestações:** disponível no detalhe da compra/plano parcelado para transferir prestações ainda não incluídas em qualquer fatura para uma fatura de destino escolhida pelo utilizador. Não disponibilizar esta ação na linha geral da listagem.

Para compras parceladas, as ações **Editar prestação**, **Corrigir/remover compra**, **Estornar compra** e **Cancelar prestações futuras** mantêm os seguintes comportamentos:

- Não existe uma ação autónoma **Cancelar prestação faturada** nem uma ação genérica de remoção integral de uma prestação já incluída numa fatura, mesmo que esta esteja aberta ou por pagar.
- Se o valor da prestação estiver incorreto, o utilizador edita essa prestação individualmente.
- Se a compra original tiver sido lançada por engano ou nunca tiver acontecido, o utilizador corrige ou remove a compra original.
- Se a compra tiver acontecido e o utilizador tiver recebido uma devolução, regista um estorno da compra.
- Estas ações devem permanecer distintas e não ser reunidas num fluxo genérico de cancelamento.
- **Editar prestação já faturada:** disponível mesmo depois do fecho ou pagamento da fatura. Permite alterar apenas o valor da prestação selecionada, sem reabrir a fatura e sem modificar as restantes prestações.
- Os pagamentos da fatura já realizados permanecem intactos. Se excederem a obrigação recalculada, a diferença aparece como saldo credor do cartão; se forem inferiores, a diferença permanece em aberto.
- A ação de edição não deve ser apresentada como estorno nem como cancelamento da prestação.
- Estornar compra permite registar estornos parciais ou múltiplos. Cada registo recolhe valor, data efetiva e fatura/ciclo de destino. A soma de todos os estornos da compra não pode ultrapassar o valor original.
- **Editar destino do estorno:** no detalhe de um estorno existente, permitir escolher outra fatura/ciclo do mesmo cartão, incluindo faturas abertas, fechadas ou pagas. Não criar um novo registo de estorno.
- Ao mudar apenas o destino, manter valor, data efetiva e compra original; permitir editar os outros campos no mesmo formulário quando o utilizador o desejar.
- Antes de guardar, apresentar a fatura de origem, a nova fatura de destino e o impacto do crédito em ambas. Após guardar, atualizar os dois valores e preservar os pagamentos já realizados.
- Cancelar prestações futuras só pode atuar sobre prestações que ainda não tenham sido incluídas em nenhuma fatura e mediante ação explícita do utilizador.
- Prestações já incluídas numa fatura não podem ser selecionadas para cancelamento direto no plano, mesmo que a fatura esteja aberta ou por pagar. Prestações pagas e pagamentos efetuados permanecem preservados.
- A interface deve distinguir claramente prestações elegíveis para cancelamento, prestações já faturadas e prestações pagas; não apresentar todas como um único conjunto de prestações futuras.
- Quando já existem prestações pagas, o detalhe e o fluxo de estorno devem permitir ao utilizador registar o valor que informa ter sido devolvido por essas prestações, creditando a fatura/ciclo escolhido. Não gerar o crédito automaticamente a partir da soma do calendário; o Orbe não verifica a devolução junto do emissor.
- A interface deve apresentar os estornos já realizados, o montante ainda disponível para estornar e o valor das prestações futuras ainda elegíveis para cancelamento, sem confundir estes três valores.

Não criar estas ações na linha da listagem nem agrupá-las numa ação genérica. A correção de compra lançada por engano também não deve ser confundida com estorno comercial. A disponibilidade concreta de cada ação depende das condições financeiras definidas em 02-regras-financeiras.md; a interface não deve presumir ações além das condições expressamente aprovadas.

### Antecipação de prestações

O fluxo deve permitir ao utilizador:

- escolher uma prestação inicial que ainda não tenha sido incluída numa fatura e indicar quantas prestações consecutivas pretende antecipar; não permitir selecionar prestações dispersas;
- escolher qualquer fatura/ciclo do mesmo cartão que seja anterior aos ciclos originais de todas as prestações selecionadas, mesmo que a fatura esteja fechada ou paga;
- informar opcionalmente o desconto, entre zero e o valor bruto total das prestações selecionadas;
- rever, antes de confirmar, as prestações selecionadas, os ciclos de origem, o ciclo de destino, o valor transferido, o desconto e o impacto líquido na fatura de destino.
  Após confirmação, as prestações deixam de aparecer como obrigações nos ciclos de origem e passam a integrar a fatura de destino. O desconto aparece como crédito dessa fatura, separado de estornos comerciais. A interface não deve apresentar a operação como pagamento, estorno ou cancelamento de compra.
- **Editar antecipação:** permitir alterar as prestações selecionadas, a fatura de destino e o desconto de uma antecipação já registada. Apresentar os valores recalculados antes de guardar.
- **Cancelar antecipação:** permitir devolver as prestações aos ciclos de origem e retirar o crédito do desconto da fatura de destino, apresentando o impacto financeiro antes de confirmar.
- Ao editar ou cancelar, preservar todos os pagamentos já realizados. Não criar movimentos bancários para simular a reversão da antecipação.
  A interface deve evitar qualquer apresentação que conte as prestações simultaneamente nos ciclos de origem e de destino. O detalhe da antecipação deve permitir consultar a compra original, prestações transferidas, ciclos de origem, fatura de destino, desconto e ações de editar/cancelar. Não criar uma camada de auditoria contabilística nem exigir um fluxo separado de correção: edição e cancelamento são ações normais da própria antecipação.
  Critérios da primeira versão: o destino pode ser qualquer fatura/ciclo do mesmo cartão (aberto, fechado ou pago), desde que seja anterior às prestações selecionadas; o utilizador escolhe uma prestação inicial ainda não faturada e a quantidade de prestações consecutivas a partir dela; não são permitidas seleções dispersas. O desconto é opcional, não pode ser negativo nem superior ao valor bruto selecionado; desconto igual ao valor bruto é permitido. Estes critérios também se aplicam à edição da antecipação. Na confirmação, mostrar num único resumo as prestações e ciclos de origem, destino, valor bruto, desconto e impacto líquido.

### Edição de estorno

A edição de um estorno deve reutilizar o próprio registo e o formulário de edição, sem criar um fluxo autónomo de transferência de crédito. O utilizador pode escolher qualquer fatura/ciclo do mesmo cartão, independentemente de estar aberta, fechada ou paga. Alterar apenas o destino preserva automaticamente o valor, a data efetiva e a ligação à compra original; os restantes campos continuam editáveis no próprio registo.
A confirmação deve deixar claro que o crédito será retirado da fatura de origem e aplicado à fatura de destino. O Orbe recalcula ambas, preserva os pagamentos já efetuados e aplica as regras existentes de saldo em aberto e saldo credor. Não apresentar a edição como um novo estorno, pagamento ou movimento bancário.

### Reconstruir histórico do cartão

Disponibilizar a ação **Reconstruir histórico** no menu contextual de gestão do cartão. Após criar o cartão, apresentar as opções **Reconstruir histórico agora** e **Fazer mais tarde**. A ação permanece acessível no menu contextual enquanto não existir uma reconstrução inicial confirmada. Abre diretamente o fluxo, sem ecrã intermédio de detalhe do cartão.

Antes das quatro etapas, apresentar uma introdução breve que explique o objetivo, as etapas e que nenhum pagamento histórico será criado. O fluxo mantém quatro etapas: configuração do cartão, distribuição da dívida faturada, reconstrução opcional por fatura e revisão final. Usar indicação discreta de progresso (etapa atual e total), sem acrescentar etapas funcionais.

**Rascunho persistente**

- Permitir interromper e retomar a reconstrução noutra sessão/dispositivo.
- Guardar como rascunho os dados introduzidos e ainda não confirmados, preservando a etapa/contexto necessário para retomar.
- O rascunho guarda exclusivamente os dados e o progresso da reconstrução; alterações à configuração do cartão são guardadas pelo fluxo normal de edição do cartão.
- Identificar visualmente que existe uma reconstrução em rascunho e distinguir dados não confirmados de obrigações efetivas.
- Enquanto for rascunho, não criar compras, prestações, saldos anteriores, compromissos financeiros efetivos ou efeitos bancários; não alterar dívida, limite utilizado ou limite disponível.
- Ao regressar, permitir continuar e rever/alterar os dados do rascunho sem duplicação. A navegação para trás preserva os dados introduzidos.
- A confirmação final valida o conjunto completo e promove os dados numa única operação atómica. Se falhar, nenhum efeito financeiro é confirmado e o rascunho permanece disponível para correção.
- Apenas após confirmação bem-sucedida a reconstrução inicial fica concluída e deixa de ser possível iniciá-la novamente. A reconstrução inicial não é confundida com a gestão posterior normal de compras, prestações e compromissos.

A confirmação final continua a ser a única fronteira que produz obrigações financeiras efetivas.

**1. Configuração do cartão**
Reutilizar os campos e comportamentos já definidos em **Criar/editar cartão**. A conta preferencial para pagamento é opcional. Não criar um ecrã intermédio de detalhe do cartão.

**2. Distribuição da dívida faturada**

- Pedir o montante total que permanece em dívida nas faturas já emitidas.
- Apresentar os ciclos elegíveis: faturas fechadas com saldo por liquidar e a fatura do ciclo atual ainda aberta. Não apresentar faturas totalmente liquidadas.
- Apresentar o total em dívida em destaque e as faturas em linhas compactas, sem cartões individuais.
- Permitir editar diretamente o valor atribuído a cada fatura. Apresentar o total distribuído e o valor por distribuir.
- A soma tem de coincidir exatamente com o total declarado antes de avançar; disponibilizar uma única ação principal para continuar.
- Não criar ciclos nem obrigações sem dívida real. Todos os valores ficam pendentes; não disponibilizar campos para pagamentos anteriores.

**3. Reconstrução opcional por fatura**

- A lista de faturas é o ponto de entrada. Apresentar o valor atribuído, o valor identificado e o saldo por identificar em cada fatura; permitir reconstruir ou consultar cada fatura.
- A reconstrução abre uma página própria, focada exclusivamente na fatura selecionada. Não apresentar informação de outras faturas nem prestações futuras nessa página.
- Apresentar compras anteriores à data de registo do cartão em linhas simples e compactas. Uma compra parcelada identifica a prestação correspondente à fatura (por exemplo, «3/4») e o valor ainda em dívida. Prestações anteriores à prestação de referência são apenas informativas e não geram obrigações ou movimentos; as prestações seguintes são distribuídas pelos ciclos/faturas correspondentes, incluindo faturas atuais e futuras.
- As prestações futuras são associadas aos ciclos correspondentes. Os seus valores podem ser editados durante a reconstrução, preservando a soma total do plano. Para editar uma prestação, o utilizador navega para o ciclo correspondente. As setas da Etapa 3 percorrem os ciclos até ao último que contenha valores da compra em reconstrução, mesmo quando um desses ciclos não recebeu dívida faturada na Etapa 2. A página mantém o foco exclusivo no ciclo selecionado; não apresenta outras faturas nem uma distribuição global das prestações futuras.
- O formulário de compra fica integrado na própria página da fatura, sem navegação para outro ecrã.
- Permitir manter parte do saldo anterior não identificado. A reconstrução opcional identifica exclusivamente compras passadas anteriores ao registo do cartão; não permite registar compras novas. Se uma compra passada for parcelada, as prestações ainda em dívida são refletidas nas faturas correspondentes, incluindo ciclos atuais e futuros. Todos os dados permanecem em rascunho, sem efeitos financeiros até à confirmação final.
- O utilizador pode reconstruir uma, várias ou nenhuma fatura. Não existe confirmação individual por fatura; a confirmação financeira ocorre exclusivamente na Etapa 4.
- O compromisso futuro não identificado é um montante agregado ao nível do cartão, separado da dívida faturada. A interface de reconstrução da fatura mantém-se focada na fatura selecionada; não distribuir nem expor artificialmente esse montante como prestações de faturas futuras.

Após a confirmação inicial, a identificação de compras passadas que substitui saldo anterior não identificado e a identificação de parcelas do compromisso futuro agregado pertencem aos contextos normais de gestão da fatura/cartão; não reabrem o fluxo de reconstrução inicial. A primeira operação só reconhece compras anteriores ao registo do cartão já incluídas na dívida distribuída, podendo refletir prestações em faturas atuais e futuras. Não permite editar livremente o valor remanescente nem registar compras novas através da identificação.

**4. Revisão final**
Apresentar quatro indicadores: **Limite total do cartão** (com barra de utilizado vs. disponível), **Dívida total**, **Total reconstruído** e **Pendente de reconstrução**. Apresentar uma segunda barra de reconstruído vs. pendente e os valores absolutos com clareza. Não acrescentar gráficos, cartões redundantes ou rubricas repetidas.

Explicar brevemente que a confirmação regista obrigações pendentes, sem criar pagamentos históricos nem movimentos bancários. A ação principal é **Confirmar reconstrução**. A confirmação final é única, valida o conjunto completo e promove os dados atomicamente; não existe confirmação individual por fatura.

### Ciclo de vida e pagamentos das faturas

Apresentar apenas quatro estados, calculados pelo Orbe: **Aberta**, **Fechada**, **Em atraso** e **Paga**. Não criar um estado «Parcialmente paga» nem uma ação manual para reabrir a fatura.

- **Aberta:** mantém-se até à data de fechamento, mesmo que o saldo esteja a zero; nesse período ainda pode receber compras do ciclo.
- **Fechada:** depois do fechamento, enquanto existir saldo em aberto e ainda não tiver passado o vencimento.
- **Em atraso:** depois do vencimento, se ainda existir saldo em aberto.
- **Paga:** depois do fechamento, quando o saldo em aberto chega a zero por pagamentos e/ou créditos aplicados.

Fechamento determina a que ciclo pertencem as compras; vencimento determina a data-limite para regularizar o saldo. Compras posteriores ao fechamento integram a fatura seguinte.

A fatura apresenta total, total pago, saldo em aberto, datas de fechamento/vencimento e estado. Não criar indicadores ou estados adicionais para representar pagamento parcial.

A única ação de pagamento é **Registar pagamento**. O formulário recolhe valor, conta de origem e data efetiva. Se existir uma conta preferida no cartão, ela é pré-selecionada; o utilizador pode escolher qualquer outra conta ativa. Pode ser usado várias vezes na mesma fatura, antes ou depois do vencimento, para pagamentos parciais, múltiplos ou antecipados. Cada pagamento permanece visível no detalhe da fatura e reduz o saldo em aberto.

No detalhe de cada pagamento existe uma única ação **Corrigir pagamento**. O fluxo identifica o que efetivamente aconteceu:

- Se o pagamento foi registado por engano e o dinheiro nunca saiu, permite corrigir ou remover o registo original.
- Se o dinheiro saiu e depois voltou, permite registar uma reversão parcial ou total, ligada ao pagamento original, informando valor, data em que voltou e conta ativa que recebeu o dinheiro.
- Não apresentar duas ações distintas para exclusão e reversão. Não apagar um pagamento efetivo nem criar uma entrada bancária para um pagamento que nunca aconteceu.
- Apresentar o impacto da correção no saldo em aberto da fatura e nos saldos afetados antes de confirmar.

Se o valor registado como pago exceder o saldo em aberto, o excesso é tratado como saldo credor do cartão. A saída da conta corresponde ao valor efetivamente registado como pago. Não criar receita nem entrada numa conta.

Não transportar automaticamente saldo por pagar para a fatura seguinte. A obrigação continua ligada à fatura original.

O fechamento não bloqueia as correções e edições já aprovadas para compras, prestações, estornos e antecipações. Não apresentar ação de reabrir fatura. Após qualquer alteração, atualizar o total, pagamentos, saldo em aberto e estado, preservando pagamentos e movimentos bancários já realizados. Se a obrigação voltar a ficar positiva numa fatura anteriormente paga, apresentar FECHADA ou EM ATRASO conforme as datas.

### Gestão do cartão — encerrar, arquivar e excluir

No detalhe/gestão do cartão, disponibilizar ações distintas conforme as condições:

- **Encerrar:** impede novas compras e mantém faturas, prestações, pagamentos, créditos e histórico acessíveis para regularização.
- **Arquivar:** retira o cartão da lista principal apenas quando não existirem obrigações em aberto nem prestações futuras por regularizar. Deve existir acesso aos cartões arquivados e possibilidade de desarquivar.
- **Excluir definitivamente:** disponível apenas para cartões sem qualquer operação financeira associada. Cartões com histórico não podem ser eliminados.

Não tratar encerrar e arquivar como sinónimos nem oferecer exclusão definitiva de cartões com histórico.

## Responsividade mobile/tablet e fronteira desktop

Mobile-first. Desktop com hierarquia e navegação coerentes. Detalhes em Drawer; formulários adaptados ao espaço disponível. Não assumir que padrões mobile devem ser simplesmente esticados.

## Transferências entre contas

- O formulário apresenta apenas conta de origem, conta de destino, valor e data efetiva.
- As contas devem ser distintas, pertencer ao utilizador e estar ativas. Não apresentar categoria, recorrência, vencimento, estado pendente ou opção de agendamento.
- A confirmação regista a saída e a entrada como uma única operação; a interface nunca permite confirmar ou editar apenas uma das pernas.
- A edição/correção e a remoção são ações da transferência como um todo. Deve ficar claro que ambas as contas serão atualizadas pelo mesmo valor e data.
- O detalhe segue o padrão visual aprovado: bottom sheet no mobile, listagem preservada como contexto, barra superior de ações circulares, informação em duas colunas e botão inferior **EDITAR TRANSFERÊNCIA**.
- As ações do detalhe são **Editar** e **Excluir**, além da identificação da transferência. Não acrescentar ações ou campos não aprovados.
- A exclusão apresenta confirmação contextual curta com origem, destino e valor, informando que os saldos das duas contas serão recalculados. A confirmação remove a transferência inteira; nunca permite remover apenas uma das pernas.
- A edição reutiliza o formulário de transferência preenchido. Origem, destino, valor e data efetiva são alterados como uma única operação.
- Se a transferência ainda não aconteceu, não a registar. A data introduzida corresponde ao acontecimento efetivo.

## Saldo de abertura da conta

- Na gestão/detalhe da conta, disponibilizar a ação de corrigir o registo `ACCOUNT_OPENING_BALANCE`.
- Permitir corrigir valor e data efetiva ou remover o registo, quando aplicável. Não apresentar um campo para editar diretamente o saldo calculado da conta.
- Antes de confirmar, identificar que a alteração recalcula o saldo da conta, o saldo consolidado e a Rota Financeira nos períodos afetados.
- A ação não cria receita, despesa, transferência ou movimento compensatório. As operações reais posteriores ao saldo de abertura permanecem separadas e inalteradas.


### Bottom bar dinâmica — comportamento aprovado

A bottom bar mobile/tablet recolhe-se suavemente durante a rolagem descendente e reaparece durante a rolagem ascendente. Permanece visível no topo, ignora pequenas oscilações e respeita `prefers-reduced-motion`. A transição implementada é de 300 ms. O utilizador validou o comportamento no navegador e considerou-o ótimo em 30/12/2026. A navegação desktop por sidebar não é afetada.


### Select — prevenção de colisões no viewport

O componente `SelectContent` utiliza o posicionamento `popper` do Radix UI com prevenção automática de colisões ativa (comportamento padrão da primitiva). O menu deve ajustar o lado/posição quando não houver espaço suficiente, mantendo-se dentro da área visível. Validar junto aos limites superior e inferior do viewport.
