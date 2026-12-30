# Sprint 1A.1 — Auditoria de referências e especificações visuais

**Estado:** auditoria documental aprovada formalmente pelo utilizador em 29/12/2026  
**Data:** 29/12/2026  
**Branch:** `docs/design-system-decisions-proposal`  
**Limite:** nenhuma alteração de código, estilos, componentes, layouts, migrations ou lógica funcional. Esta entrega não autoriza iniciar a Sprint 1A.2.

## 1. Resultado executivo

Foi feita inspeção recursiva de `docs/referencias/interface/`, leitura dos READMEs por área, confronto com `docs/01-produto.md`, `docs/03-interface.md`, `docs/05-estado-e-plano.md` e `docs/10-design-system-e-fundacao-visual.md`, e inspeção visual individual das imagens existentes.

**Inventário confirmado nesta branch: 40 imagens em 6 áreas:**

- Principal: 14;
- Contas: 7;
- Cartões: 5;
- Categorias: 5;
- Transações: 5;
- Rota Financeira: 4.

A contagem anterior de 41 não foi reproduzida. A árvore Git recursiva atual devolve exatamente 40 ficheiros de imagem nestas pastas. Este inventário passa a ser a contagem de referência.

Existem ainda 5 áreas com README, mas sem imagens: Relatórios, Perfil, Preferências, Segurança e Notificações. A ausência de capturas não bloqueia a especificação: estas áreas têm regras escritas em `docs/03-interface.md` e/ou `docs/01-produto.md`. Notificações está excluída da V1.

**Conclusão:** as referências existentes são suficientes para orientar a fundação visual mobile/tablet quando interpretadas como material inspiracional e subordinadas às regras do Orbe. Não devem ser copiadas literalmente. Foram identificadas divergências documentais e gaps técnicos a resolver antes ou durante a 1A.2.

## 2. Critérios de classificação

- **Normativa:** a regra provém de documento oficial aprovado; a imagem pode apenas ilustrá-la.
- **Aprovada — proposta Orbe:** composição própria do Orbe expressamente aprovada como referência visual, dentro do respetivo âmbito.
- **Inspiracional:** captura externa usada para estudar hierarquia, composição ou interação; não cria requisito.
- **Parcial / limitada:** apenas os elementos descritos são úteis; opções não aprovadas ou não legíveis não podem ser inferidas.
- **Fora de âmbito / não transportar:** conteúdo que contradiz exclusões ou decisões aprovadas.

A classificação incide sobre a utilização da imagem. As regras funcionais continuam nos documentos normativos.

## 3. Inventário e matriz de rastreabilidade — imagens

### 3.1 Principal — 14 imagens

| Referência                                               | Classificação           | Rastreabilidade e tratamento                                                                                                                                                                          |
| -------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `principal/01-resumo-financeiro.webp`                    | Inspiracional           | Cabeçalho e resumo financeiro. Aplicar composição da Principal definida em 03; saldo consolidado, receitas/despesas realizadas e ocultação global seguem as regras do Orbe.                           |
| `principal/02-principal-seccoes-inferiores.jpg`          | Inspiracional           | Continuação da Principal e secções inferiores. Estudar hierarquia e agrupamento; não transportar navegação ou conteúdo não aprovado.                                                                  |
| `principal/02-principal-seccoes-inferiores-variacao.jpg` | Inspiracional / parcial | Cartões e distribuição por categoria são referências. A secção Planejamento e o respetivo acesso ficam excluídos.                                                                                     |
| `principal/03-pendencias-e-alertas.jpg`                  | Parcial / limitada      | Referência para lista de despesas pendentes. Não transportar lembretes, notificações ou receitas pendentes. Na Principal do Orbe, os indicadores aprovados são despesas pendentes e faturas vencidas. |
| `principal/04-pendencias-com-selecao.jpg`                | Parcial / limitada      | Referência para seleção de linhas e barra de ação. Não aprova por si só pagamento ou edição em lote; só usar se houver correspondência explícita no fluxo aprovado.                                   |
| `principal/05-contas-e-saldos.jpg`                       | Inspiracional / parcial | Referência para secção de contas. No Orbe, a Principal mostra saldos atuais; não importar saldo previsto individual. A projeção é consolidada e pertence à Rota.                                      |
| `principal/06-cartoes-e-faturas.jpg`                     | Inspiracional / parcial | Referência para cartões e faturas. Aplicar «Limite disponível total» e «Valor em dívida», sem recomendação automática de melhor cartão.                                                               |
| `principal/07-despesas-por-categoria.jpg`                | Inspiracional           | Referência de distribuição por categoria e gráfico de rosca. Backend fornece agregações; biblioteca de gráficos permanece por escolher; estado vazio sem dados artificiais.                           |
| `principal/08-planeamento-mensal-estado-vazio.jpg`       | Fora de âmbito          | A área Planejamento do Mobills está explicitamente excluída da V1 em 01. Não criar secção, tab, rota ou estado equivalente.                                                                           |
| `principal/09-seletor-de-data.jpg`                       | Inspiracional           | Padrão de seletor de data. Aplicar DD/MM/YYYY, idioma ativo, semana iniciada à segunda-feira e distinção entre data civil e instante.                                                                 |
| `principal/10-calculadora-de-valor.jpg`                  | Inspiracional / parcial | Referência de calculadora integrada. Respeitar precisão decimal exata e validação Laravel; não usar float nem assumir que a captura define o comportamento completo.                                  |
| `principal/11-edicao-de-despesa.jpg`                     | Inspiracional / parcial | Referência para formulário mobile em ecrã completo, linhas de campos e hierarquia do valor. Tags e campos não aprovados não devem ser transportados.                                                  |
| `principal/12-lista-de-pendencias.jpg`                   | Parcial / limitada      | Referência para lista de pendências. Limitar a apresentação às classes e filtros definidos em 03; lembretes/notificações estão excluídos.                                                             |
| `principal/13-selecao-de-conta-para-pagamento.jpg`       | Inspiracional / parcial | Referência para seletor de conta em contexto de pagamento. Listar apenas contas ativas elegíveis e manter validação/autorização no backend.                                                           |

### 3.2 Contas — 7 imagens

| Referência                               | Classificação               | Rastreabilidade e tratamento                                                                                                                                           |
| ---------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `contas/01-lista-de-contas.jpg`          | Inspiracional / parcial     | Referência para lista e resumo. O Orbe apresenta saldo atual por conta e saldo previsto apenas no resumo consolidado; não mostrar saldo previsto individual.           |
| `contas/02-menu-opcoes-da-conta.jpg`     | Parcial / limitada          | Menu observado no Mobills. Disponibilizar apenas ações previstas no ciclo de vida do Orbe; não importar gráficos, transferência fixa ou opções não aprovadas.          |
| `contas/03-detalhe-da-conta.jpg`         | Inspiracional / parcial     | Hierarquia de detalhe e saldo. Adaptar para saldo de abertura, «Reajustar saldo» e contagens de movimentos efetivos; não importar instituição bancária.                |
| `contas/04-ajuste-do-saldo.jpg`          | Inspiracional / parcial     | Referência de entrada numérica. No Orbe, reajustar corrige/remove o registo original `ACCOUNT_OPENING_BALANCE`; não sobrescreve saldo calculado nem cria compensação.  |
| `contas/05-edicao-da-conta.jpg`          | Parcial / limitada          | Referência de formulário. O Orbe não apresenta instituição bancária, integração, cor personalizada nem exclusão do consolidado; tipos permitidos: BANK, CASH e WALLET. |
| `contas/06-selecao-do-tipo-de-conta.jpg` | Parcial / limitada          | Padrão de seletor. Não copiar tipos do Mobills como Investimentos ou outros tipos fora do contrato do Orbe.                                                            |
| `contas/07-selecao-da-cor-da-conta.jpg`  | Fora de âmbito para o campo | Paleta de cor personalizada não integra o formulário V1 de contas. Não criar tokens ou persistência de cor por conta a partir desta captura.                           |

### 3.3 Cartões e faturas — 5 imagens

| Referência                               | Classificação           | Rastreabilidade e tratamento                                                                                                                                                    |
| ---------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cartoes/01-lista-faturas-abertas.jpeg`  | Inspiracional / parcial | Referência para alternância Abertas/Fechadas. Substituir semântica genérica por «Limite disponível total» e «Valor em dívida»; não importar «melhor cartão».                    |
| `cartoes/02-lista-faturas-fechadas.jpeg` | Inspiracional / parcial | Referência para vista de faturas fechadas e cartão sem fatura em aberto. Preservar estados automáticos e não criar faturas artificiais.                                         |
| `cartoes/03-menu-opcoes-cartao.jpeg`     | Parcial / limitada      | Referência de menu contextual. Ações dependem das regras e elegibilidade do Orbe; não importar automaticamente pagamento adiantado, estorno direto, despesas fixas ou gráficos. |
| `cartoes/04-detalhe-fatura.jpeg`         | Inspiracional / parcial | Referência para cabeçalho, navegação de ciclos, datas, estado e compras agrupadas. O detalhe do Orbe segue a estrutura e os pagamentos definidos em 03/02.                      |
| `cartoes/05-edicao-despesa-cartao.jpeg`  | Parcial / limitada      | Referência de formulário de compra. Excluir Tags e «Ignorar despesa»; manter categoria, cartão e ciclo elegível. Compras são geridas no contexto da fatura.                     |

### 3.4 Categorias — 5 imagens

| Referência                                                  | Classificação               | Rastreabilidade e tratamento                                                                                                                                                         |
| ----------------------------------------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `categorias/WhatsApp Image 2026-12-22 at 14.33.42.jpeg`     | Inspiracional / parcial     | Estado vazio de categorias arquivadas. Adaptar ao estado vazio real do Orbe; categorias são planas.                                                                                  |
| `categorias/WhatsApp Image 2026-12-22 at 14.33.42 (1).jpeg` | Parcial / limitada          | Menu contextual com editar ícone, editar, arquivar e mover transações. Reclassificação individual/em lote existe no contrato do Orbe, mas só ações aprovadas devem ser apresentadas. |
| `categorias/WhatsApp Image 2026-12-22 at 14.33.42 (2).jpeg` | Parcial / limitada          | Folha de edição com nome, cor e ícone. No Orbe, editar nome, ícone e natureza; cor não é campo editável.                                                                             |
| `categorias/WhatsApp Image 2026-12-22 at 14.33.42 (3).jpeg` | Inspiracional / parcial     | Lista de categorias com separação Despesas/Receitas. A lista do Orbe é contínua e plana; não criar hierarquia ou subcategorias.                                                      |
| `categorias/WhatsApp Image 2026-12-22 at 14.33.42 (4).jpeg` | Fora de âmbito / contextual | Captura do menu Mais com Tags e Objetivos, não uma tela de categorias. Não define a navegação do Orbe; Tags e Objetivos estão fora da V1.                                            |

### 3.5 Transações — 5 imagens

| Referência                               | Classificação                          | Rastreabilidade e tratamento                                                                                                                                                |
| ---------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `transacoes/01-listagem-transacoes.jpeg` | Inspiracional / parcial                | Referência de lista cronológica e navegação. O resumo de saldo atual/balanço mensal no topo não deve ser transportado: 03 define listagem sem resumo de saldos.             |
| `transacoes/02-menu-criacao-rapida.jpeg` | Aprovada como referência de composição | O menu radial corresponde às quatro ações aprovadas: Receita, Despesa cartão, Transferência e Despesa. Preservar regras de cada formulário definidas em 03.                 |
| `transacoes/03-detalhe-transacao.jpeg`   | Parcial / limitada                     | Referência de detalhe e ações. Tags, lembretes e favoritos não são requisitos V1; não copiar estes campos.                                                                  |
| `transacoes/04-edicao-transacao.jpeg`    | Parcial / limitada                     | Referência de formulário e estado de pagamento. O Orbe permite liquidações parciais/múltiplas e preserva efeitos efetivos; um toggle não substitui o modelo de liquidações. |
| `transacoes/05-calculadora-valor.jpeg`   | Inspiracional                          | Referência de calculadora. Aplicar regras monetárias do Orbe e MoneyInput, sem ponto flutuante.                                                                             |

### 3.6 Rota Financeira — 4 imagens

| Referência                                                | Classificação                            | Rastreabilidade e tratamento                                                                                                                                                             |
| --------------------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rota-financeira/01-orbe-rota-principal.png`              | Aprovada — proposta Orbe                 | Referência própria para saldo projetado, resumo mensal e evolução diária. Valores da imagem são ilustrativos; dados e cálculos vêm do backend/read model definido em 06/07.              |
| `rota-financeira/02-orbe-movimentos-do-dia.png`           | Aprovada — proposta Orbe                 | Referência própria para detalhe diário, filtros Todos/Entradas/Saídas, estados e saldo do dia. A imagem não é fonte de dados ou cálculo.                                                 |
| `rota-financeira/03-mobills-detalhe-do-movimento.jpeg`    | Inspiracional                            | Referência externa limitada ao detalhe de uma operação. Não substitui o detalhe operacional partilhado nem introduz campos Mobills.                                                      |
| `rota-financeira/04-orbe-alternancia-transacoes-rota.png` | Aprovada — referência de composição Orbe | Referência aprovada para switch entre Transações e Rota Financeira como dois modos da mesma área. A navegação inferior permanece única; a transição não cria lógica financeira paralela. |

## 4. Áreas sem imagens

| Área         | Imagens | Estado e fonte normativa                                                                       |
| ------------ | ------: | ---------------------------------------------------------------------------------------------- |
| Relatórios   |       0 | Sem capturas. 03 define três relatórios V1, filtros, drill-down, período e estados vazios.     |
| Perfil       |       0 | Sem capturas. Fluxos e campos definidos em 01/03.                                              |
| Preferências |       0 | Sem capturas. Quatro grupos funcionais definidos em 03; localização/tema complementados em 10. |
| Segurança    |       0 | Sem capturas. Fluxos delegados ao Fortify definidos em 01/03.                                  |
| Notificações |       0 | Área excluída da V1; não criar telas, preferências ou infraestrutura.                          |

Os READMEs destas pastas são marcadores de organização, não evidência de capturas existentes. Não criar imagens para preencher as pastas.

## 5. Confronto com especificações

- Mobile-first; mobile e tablet são os alvos de desenho. Desktop terá adaptação coerente e desenho próprio.
- Navegação inferior aprovada: Principal, Transações, ação central (+), Cartões e Mais. A antiga entrada Planejamento nas capturas não é válida para a V1.
- Menu radial com apenas quatro ações: Receita, Despesa cartão, Transferência e Despesa.
- Transações e Rota Financeira são modos exclusivos da mesma área.
- A listagem geral de Transações não apresenta resumo de saldos; compras individuais de cartão são geridas no detalhe da fatura.
- Categorias são planas; não existem categorias principais/subcategorias. Cor não é editável na V1. Tags estão excluídas.
- Contas usam BANK, CASH e WALLET; não há instituição bancária, integração ou cor personalizada. Saldo previsto é consolidado, não individual.
- Cartões apresentam «Limite disponível total» e «Valor em dívida» com semânticas distintas; não recomendar automaticamente o melhor cartão.
- Formulários extensos no mobile são páginas completas; detalhes secundários podem usar padrões adaptados ao espaço.
- Ocultação de montantes é global; o controlo parte do Dashboard, mas a apresentação ocultada propaga-se a toda a aplicação.
- Valores monetários usam representação decimal exata; aceitar entrada comum com vírgula/ponto conforme contrato MoneyInput e revalidar no Laravel.
- Loading, processing, success, warning, error, empty e optimistic são estados distintos. Nunca substituir ausência de dados por dados fictícios.

## 6. Baseline visual/técnica observada (sem alterações)

- `package.json`: React 19, Inertia 3, Tailwind CSS 4, Radix UI, `lucide-react` e `sonner` estão declarados.
- `components.json`: shadcn/ui usa estilo `new-york`, variáveis CSS, baseColor `neutral` e iconLibrary `lucide`.
- `resources/js/components/ui/`: existem 26 componentes shadcn/ui, incluindo Alert, Avatar, Badge, Button, Card, Checkbox, Collapsible, Dialog, DropdownMenu, Input, Label, Select, Sheet, Sidebar, Skeleton, Spinner, Toggle, Tooltip e outros. São primitivos existentes, não uma biblioteca Orbe já fechada.
- `resources/css/app.css`: existem tokens semânticos CSS e temas claro/escuro do Starter Kit, mas permanecem na paleta neutra genérica. A fonte declarada é Instrument Sans, divergente da decisão aprovada de tipografia nativa do sistema. Não há evidência de tokens Orbe teal implementados.
- `resources/js/layouts/app-layout.tsx` utiliza `app-sidebar-layout.tsx`, com AppShell/AppSidebar/AppSidebarHeader. Não é a navegação inferior mobile aprovada.
- `resources/js/components/app-header.tsx` mantém elementos do Starter Kit, incluindo Dashboard, Repository e Documentation. Não é o cabeçalho/navegação Orbe.
- `resources/js/pages/dashboard.tsx` continua com PlaceholderPattern; não representa a Principal financeira.
- Não foram encontrados Layout Master Orbe, navegação inferior Orbe ou laboratório visual permanente na estrutura examinada.

**Interpretação:** preservar os primitivos Radix/shadcn que forem úteis e acessíveis; não substituir indiscriminadamente os 26 componentes. A identidade visual, o layout e a Principal atuais ainda são os do Starter Kit e não satisfazem as decisões aprovadas do Orbe.

## 7. Divergências, lacunas e ações propostas

| ID  | Achado                                                                                                                              | Impacto                                                        | Ação proposta                                                                                                                     | Etapa                     |
| --- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| A1  | README ainda declara Sprint 0 como fase atual.                                                                                      | Estado operacional desatualizado.                              | Atualizar para Sprint 1A.1 em auditoria e Sprint 1 funcional em paralelo.                                                         | Correção documental       |
| A2  | Inventário anterior reportava 41 imagens; árvore atual contém 40.                                                                   | Contagem não reproduzível.                                     | Adotar este inventário de 40 imagens como baseline.                                                                               | Resolvido neste relatório |
| A3  | README de Categorias não lista 5 imagens que existem na pasta.                                                                      | Referências sem legenda/rastreabilidade.                       | Atualizar o README com as cinco imagens e descrições, sem as tornar normativas.                                                   | Correção documental       |
| A4  | 03 ainda fixa primária azul `#315C99`; 10 define direção teal aprovada.                                                             | Contradição visual.                                            | Remover o HEX antigo como requisito; registar teal como direção e deixar os valores concretos para amostras claro/escuro na 1A.2. | Correção documental       |
| A5  | 10 dizia que a solução de ícones ainda seria confirmada.                                                                            | Texto ultrapassado; Lucide já foi aprovado e está configurado. | Atualizar para Lucide/`lucide-react`.                                                                                             | Correção documental       |
| A6  | `resources/css/app.css` usa Instrument Sans.                                                                                        | Diverge da tipografia de sistema aprovada.                     | Substituir na etapa de tokens, avaliando fallback por plataforma.                                                                 | 1A.2 — código             |
| A7  | Tokens CSS atuais são neutros genéricos do Starter Kit.                                                                             | Não refletem a direção teal nem os tokens semânticos finais.   | Definir escalas e tokens claro/escuro, validar WCAG 2.2 AA e só então implementar.                                                | 1A.2                      |
| A8  | Layout autenticado atual é sidebar Starter Kit e cabeçalho mantém links de exemplo.                                                 | Estrutura não corresponde à navegação mobile/tablet aprovada.  | Substituir progressivamente pelo Layout Master Orbe, preservando componentes acessíveis úteis.                                    | 1A.3                      |
| A9  | Dashboard atual usa PlaceholderPattern.                                                                                             | Não existe Principal financeira implementada.                  | Manter fora da 1A; não criar dados fictícios.                                                                                     | Sprint funcional          |
| A10 | Relatórios, Perfil, Preferências e Segurança não têm capturas; READMEs são modelos vazios.                                          | Menor apoio visual, mas sem lacuna normativa essencial.        | Usar especificações escritas; só adicionar capturas reais se fornecidas/ autorizadas.                                             | Não bloqueia 1A.1         |
| A11 | Notificações não tem imagens e está excluída da V1.                                                                                 | Risco de confusão por existir pasta/README.                    | Manter como arquivo histórico; não criar UI nem infraestrutura.                                                                   | Sem implementação         |
| A12 | Capturas externas incluem Tags, Planejamento, Objetivos, lembretes, recomendações, cores de conta e opções de cartão não aprovadas. | Risco de importar funcionalidades alheias ao âmbito.           | Aplicar exclusões e regras de 01–03; não transformar captura em requisito.                                                        | Regra transversal         |

## 8. Decisões de auditoria propostas

1. Considerar 40 imagens como inventário oficial atual de referências visuais.
2. Tratar capturas Mobills como inspiracionais, exceto os elementos explicitamente convertidos em requisitos nos documentos oficiais.
3. Tratar as imagens próprias da Rota Financeira (01, 02 e 04) como referências aprovadas de composição, subordinadas aos contratos e regras funcionais.
4. Preservar os 26 componentes shadcn/Radix existentes que forem úteis e acessíveis; adaptar variantes e tokens em vez de substituir a biblioteca.
5. Não copiar paleta Mobills. A direção teal aprovada é a referência de identidade; HEX/tonalidades devem ser propostos e validados visualmente na 1A.2.
6. Corrigir as divergências documentais A1, A3, A4 e A5 antes de encerrar a auditoria.
7. Não considerar 1A.1 concluída até o utilizador rever e aprovar esta matriz e as ações propostas.

## 9. Critérios de aceitação da 1A.1

- [x] Árvore de referências inspecionada recursivamente.
- [x] Todas as 40 imagens identificadas e inspecionadas visualmente.
- [x] READMEs das 11 áreas consultados.
- [x] Áreas sem imagens identificadas.
- [x] Matriz de rastreabilidade por imagem produzida.
- [x] Confronto com decisões normativas de Produto e Interface realizado.
- [x] Baseline visual/técnica existente inspecionada sem alterações.
- [x] Divergências e ações propostas registadas.
- [x] Correções documentais A1, A3, A4 e A5 confirmadas na branch.
- [x] Revisão e aprovação formal do utilizador — aprovada em 29/12/2026.

**Gate:** aprovação documental concluída em 29/12/2026. A Sprint 1A.2 não começa sem autorização explícita para implementar.

## 10. Próxima etapa após aprovação

**Sprint 1A.2 — Especificação e implementação do Design System**, começando por:

- proposta de paleta teal com amostras claro/escuro e contraste;
- tokens semânticos e escalas;
- tipografia nativa do sistema;
- espaçamento, raios, superfícies, bordas, elevação e estados;
- convenções Tailwind CSS 4 e variantes shadcn/ui;
- plano de reaproveitamento/adaptação dos componentes existentes.

A escolha de valores HEX, o contrato final de tokens e as alterações de código serão apresentados para aprovação conforme o gate da etapa.
