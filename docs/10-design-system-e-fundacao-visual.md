# 10 — Design System e fundação visual

**Estado:** decisões, proposta visual, validação visual e checks técnicos aprovados em 29/12/2026; tokens semânticos implementados em `resources/css/app.css`; integração na `main` pendente  
**Versão:** 1.0  
**Âmbito:** V1 web do Orbe-V2  
**Prioridade:** mobile-first; tablet como segundo alvo; desktop como adaptação coerente  
**Documento normativo:** este documento passa a concentrar as decisões de identidade visual, tokens, componentes e critérios de validação da interface.

## 1. Objetivo

Estabelecer uma fundação visual consistente, reutilizável e verificável antes de desenvolver as páginas financeiras. A existência de componentes do Laravel React Starter Kit não significa que a identidade visual do Orbe esteja definida ou aprovada.

A implementação deve permitir acompanhar o resultado no navegador durante todo o desenvolvimento, através de uma página permanente de demonstração visual.

## 2. Decisões de processo aprovadas

- A fundação visual será desenvolvida numa **Sprint 1A — Fundação Visual**, separada da Sprint 1 funcional.
- A prioridade de desenho e validação é **mobile-first**.
- Cada etapa exige revisão e aprovação antes de iniciar a etapa seguinte.
- As referências existentes na documentação e nos diretórios de referências devem ser auditadas antes de definir novos padrões.
- Não se devem inventar decisões visuais que contrariem especificações já aprovadas.
- O Design System deve ser implementado no código, não ficar apenas como documento ou mockup.
- O laboratório visual permanece disponível para validar componentes, estados, temas e responsividade.
- A fundação visual não substitui nem altera as regras de negócio das sprints funcionais.

## 3. Stack de interface

- React 19 e TypeScript.
- Inertia 3.
- Tailwind CSS 4.
- shadcn/ui e Radix UI.
- Ícones Lucide, através da dependência `lucide-react` já declarada no projeto.
- Componentes acessíveis, com semântica e interação de teclado adequadas.

O Starter Kit é uma base técnica. Os seus padrões visuais devem ser adaptados ou substituídos conforme as decisões aprovadas para o Orbe.

## 4. Etapas da Sprint 1A

### 1A.1 — Auditoria de referências e especificações

- [x] Inventariar referências visuais existentes no repositório e na documentação.
- [x] Rever as especificações de navegação, páginas, formulários, drawers, diálogos, estados e responsividade.
- [x] Classificar cada referência como normativa, aprovada, inspiracional ou desatualizada.
- [x] Identificar decisões já fechadas e lacunas que exigem proposta.
- [x] Produzir matriz de rastreabilidade entre referências, decisões e componentes.

**Conclusão:** auditoria documental aprovada formalmente em 29/12/2026; relatório em `docs/referencias/interface/SPRINT-1A-1-AUDITORIA.md`. A conclusão documental não significa integração na `main`.

**Entrega:** inventário e matriz de referências.  
**Gate:** nenhuma decisão visual já aprovada é contradita; lacunas estão identificadas.  
**Aprovação do utilizador:** obrigatória antes da especificação dos tokens.

### 1A.2 — Especificação e implementação do Design System

**Estado atual (29/12/2026):** proposta visual, validação visual no navegador e checks técnicos aprovados pelo utilizador. Os tokens de tema claro/escuro, identidade teal, cores semânticas, tipografia, espaçamento e raios foram implementados em `resources/css/app.css`. A tarefa permanece em `[~]` apenas porque a integração na `main` está pendente.

**Implementação técnica complementar:** a escala tipográfica (12/14/16/18/20/24/30 px), espaçamento-base de 4 px e raios de 8/12/16 px estão expostos como tokens Tailwind 4 em `resources/css/app.css`. A configuração Vite deixou de carregar a fonte externa Instrument Sans, alinhando-se à escolha aprovada de fontes nativas do sistema. O mecanismo existente de tema (`.dark` em `document.documentElement`) foi inspecionado e é compatível com os seletores CSS implementados.

**Verificação estática de contraste:** os pares de texto/fundo definidos para primária, estados semânticos e texto secundário/terciário foram recalculados. Todos os pares avaliados cumprem WCAG AA para texto normal (mínimo 4,5:1); alguns cumprem AAA. Esta verificação não substitui testes de contraste de componentes reais, foco, bordas e estados interativos.

- [x] Definir princípios visuais e hierarquia da interface.
- [x] Definir paletas e tokens semânticos para temas claro e escuro.
- [x] Definir tipografia, escala, pesos e alturas de linha.
- [x] Definir espaçamento, dimensões, raios, bordas, sombras e elevação.
- [x] Definir superfícies, separadores, estados e cores semânticas.
- [x] Definir ícones e regras de utilização.
- [x] Definir tokens e convenções de Tailwind CSS 4.
- [x] Definir variantes e composição dos componentes shadcn/ui.
- [x] Implementar os tokens base no projeto em `resources/css/app.css`; validação visual e checks técnicos aprovados em 29/12/2026.
- [x] Documentar exemplos e decisões.

**Entrega:** tokens implementados, documentação e exemplos.  
**Gate:** temas e tokens coerentes, sem valores arbitrários repetidos, e aprovação visual do utilizador.

### 1A.3 — Layout Master responsivo

- [x] Definir estrutura global da aplicação autenticada.
- [x] Implementar navegação inferior mobile conforme especificação aprovada.
- [x] Implementar adaptação para tablet, mantendo bottom bar abaixo de `lg`.
- [x] Definir e implementar comportamento desktop coerente, com sidebar a partir de `lg` (1024 px).
- [x] Implementar cabeçalho e área de conteúdo no layout existente.
- [ ] Validar integralmente estados de navegação, foco, ativo e interação.
- [x] Manter o layout independente de conteúdo financeiro fictício.

**Estado:** implementação e aprovação visual mobile/tablet/desktop registadas; integração na `main` e validação funcional/checks após as alterações continuam pendentes.

**Entrega:** Layout Master integrado e navegável.  
**Gate:** navegação e composição aprovadas em mobile e tablet antes de avançar.

### 1A.4 — Biblioteca e catálogo de componentes

**Estado da implementação na branch de trabalho:**

- [~] Botões e variantes: tamanhos base ajustados; validação visual integrada ainda pendente.
- [~] Campos e controlos: Input e Select ajustados; FormField criado; validar composição e semântica com controlos reais.
- [~] Superfícies e estados vazios: Surface, EmptyState e SectionHeader criados; validar composição e consistência.
- [~] Dialogs, drawers/bottom sheets e menus: Sheet, Dialog e Dropdown Menu ajustados para responsividade e interação por toque.
- [x] Tabs: componente Radix UI implementado em `resources/js/components/ui/tabs.tsx`; dependência `@radix-ui/react-tabs` instalada e `package-lock.json` atualizado. Em 30/12/2026, `npm install`, `npm run check` (70 ficheiros), `npm run types:check` e `npm run build` foram confirmados pelo utilizador como aprovados. A demonstração visual e a validação em contexto real permanecem pendentes, pelo que a conclusão do componente não fecha a etapa 1A.4.
- [~] Checkbox, Skeleton e Spinner: ajustes de dimensão, reduced motion e rótulo acessível aplicados.
- [ ] Feedback de sucesso, erro, aviso e carregamento: rever integração e demonstração dos estados existentes.
- [ ] Validar acessibilidade, teclado, foco e nomes acessíveis nos componentes reais.
- [ ] Documentar regras de composição e exemplos no laboratório visual da 1A.5.

Os checks `npm run check:fix`, `npm run check`, `npm run types:check` e `npm run build` foram reportados pelo utilizador como aprovados após os ajustes. A inspeção visual dos componentes em todos os breakpoints continua pendente; por isso, a 1A.4 permanece em andamento.

**Entrega:** catálogo reutilizável implementado.  
**Gate:** componentes essenciais demonstrados e aprovados.

### 1A.5 — Laboratório visual

**Estado:** implementação inicial criada na branch `docs/design-system-decisions-proposal`; validação local e aprovação visual pendentes.

- [x] Criar página Inertia permanente de demonstração em `resources/js/pages/dev/design-system.tsx`.
- [x] Criar rota autenticada `/dev/design-system`, registada apenas quando `app()->isLocal()` é verdadeiro.
- [x] Organizar a demonstração em separadores Componentes, Tokens e Estados.
- [x] Demonstrar botões, campos, Select, SearchableSelect, Checkbox, DropdownMenu, Tabs, Dialog, Sheet, Surface, Separator, Spinner e Skeleton.
- [x] Demonstrar cores semânticas, superfícies, hierarquia tipográfica e feedback/toasts.
- [ ] Executar `npm run check`, `npm run types:check` e `npm run build` após a implementação.
- [ ] Confirmar que a rota não é registada fora do ambiente local.
- [ ] Validar interações, acessibilidade, tema claro/escuro e responsividade no navegador.
- [ ] Rever visualmente e aprovar o catálogo com o utilizador.
- [ ] Manter a página como ferramenta de regressão visual durante as sprints seguintes.

**Entrega:** laboratório visual acessível no ambiente local e validado no navegador.  
**Gate:** checks técnicos aprovados, ausência de exposição em produção e aprovação visual do utilizador.

### 1A.6 — Validação responsiva e fecho

- [ ] Validar largura mobile de 375 px.
- [ ] Validar largura mobile de 430 px.
- [ ] Validar largura intermédia de 600 px.
- [ ] Validar largura intermédia de 640 px.
- [ ] Validar tablet de 768 px.
- [ ] Validar largura intermédia de 900 px.
- [ ] Validar imediatamente abaixo do breakpoint: 1023 px.
- [ ] Validar o breakpoint `lg`: 1024 px.
- [ ] Validar desktop como adaptação de referência.
- [ ] Rever overflow, áreas de toque, legibilidade e hierarquia.
- [ ] Rever acessibilidade e estados de interação.
- [ ] Executar format, TypeScript, lint, testes e build aplicáveis.
- [ ] Atualizar documentação, evidências e estado global.

**Entrega:** fundação visual validada.  
**Gate de saída:** aprovação visual do utilizador, checks técnicos aprovados e documentação atualizada.

## 5. Critérios transversais de aceitação

Cada entrega visual é avaliada separadamente em quatro dimensões:

1. **Código:** implementação integrada, reutilizável e sem duplicação injustificada.
2. **Visual:** correspondência com referências e decisões aprovadas.
3. **Funcional:** interações, navegação, feedback e estados reais.
4. **Qualidade:** responsividade, acessibilidade, testes e ausência de regressões.

Uma dimensão aprovada não implica aprovação automática das restantes. Uma tarefa só passa a concluída quando todos os critérios aplicáveis forem satisfeitos.

## 6. Protocolo de acompanhamento

Para cada etapa:

1. Apresentar objetivo, âmbito, referências e critérios de aceitação.
2. Implementar apenas o âmbito aprovado.
3. Integrar a versão executável no ambiente local.
4. Disponibilizar a rota/página para revisão no navegador.
5. O utilizador valida e envia observações ou capturas.
6. Corrigir até satisfazer os critérios.
7. Executar verificações técnicas.
8. Registar evidências e atualizar o cronograma.
9. Solicitar aprovação explícita antes da etapa seguinte.

Não avançar para a etapa seguinte enquanto a aprovação da etapa atual estiver pendente.

## 7. Ambiente de validação local

A validação visual deve utilizar os servidores de desenvolvimento já previstos pelo projeto. A página de laboratório deve ser acessível no navegador e refletir as alterações do código através de HMR.

Serviços auxiliares, como Mailpit, são infraestrutura de desenvolvimento e não fazem parte do Design System.

## 8. Fora do âmbito desta sprint

- Implementação funcional do Dashboard financeiro.
- Implementação de contas, categorias, transações, cartões, faturas, Rota Financeira e relatórios.
- Alteração de regras de negócio ou modelo de dados financeiro.
- Implementação da PWA e de funcionalidades offline.
- Redesenho aprofundado da experiência desktop.

## 9. Relação com outros documentos

- `03-interface.md`: especificação funcional e composição das páginas.
- `05-estado-e-plano.md`: estado global, decisões e riscos.
- `09-cronograma-e-acompanhamento.md`: tarefas, estados, evidências e gates.
- Este documento: identidade visual, tokens, componentes e processo de validação visual.

As especificações funcionais em 03 prevalecem sobre exemplos visuais genéricos deste documento. Em caso de conflito, suspender apenas a tarefa afetada e registar a decisão necessária.

## 10. Decisões iniciais de Design System — proposta consolidada de 29/12/2026

**Estado:** consolidação documental aprovada formalmente pelo utilizador em 29/12/2026. A aprovação fecha as decisões documentais registadas, mas não autoriza implementação de código.  
**Âmbito:** localização, identidade visual, apresentação, acessibilidade e comportamento transversal da V1.

### 10.1. Idiomas e localização

| Decisão             | Escolha                        | Regra proposta                                                                                                                                                                                                                                                                            |
| ------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Idiomas             | Internacionalização extensível | Disponibilizar `pt-PT` e `en-GB` como locales mínimos da V1. A arquitetura deve permitir acrescentar idiomas e variantes regionais através de um registo central e catálogos completos, sem reescrever componentes. Só apresentar no seletor locales efetivamente traduzidos e validados. |
| Idioma inicial      | Deteção automática             | Na primeira visita, usar o idioma do dispositivo/navegador quando suportado; caso contrário, usar `pt-PT`. Permitir alteração manual nas Preferências e persistir por utilizador.                                                                                                         |
| Fuso horário        | Automático                     | Detetar no primeiro acesso, persistir por utilizador e permitir alteração manual e ação explícita «Detetar novamente». Não substituir uma escolha guardada silenciosamente quando o utilizador muda de dispositivo.                                                                       |
| Moeda principal     | Configurável                   | Escolhida no onboarding e alterável nas Preferências. A moeda de apresentação não implica conversão cambial, alteração do valor armazenado nem moeda por conta.                                                                                                                           |
| Data                | `DD/MM/YYYY`                   | Manter este formato numérico nos dois idiomas. Nomes de meses e outros textos de calendário seguem o idioma ativo.                                                                                                                                                                        |
| Hora                | 24 horas                       | Usar relógio de 24 horas em toda a interface, incluindo seletores e apresentação de instantes.                                                                                                                                                                                            |
| Início da semana    | Segunda-feira                  | Aplicar a calendários e seletores de período.                                                                                                                                                                                                                                             |
| Formatação numérica | Automática                     | Usar separadores e convenções do idioma ativo: por exemplo, `1.234,56` em `pt-PT` e `1,234.56` em `en-GB`.                                                                                                                                                                                |
| Datas e instantes   | Fuso horário do utilizador     | Persistir instantes de forma inequívoca no backend e apresentar datas/horas no fuso guardado; datas civis sem hora não devem sofrer conversões de fuso.                                                                                                                                   |

**Regras de integridade:**

- Idioma, fuso horário e moeda são preferências independentes; alterar uma não deve alterar as outras.
- A moeda principal é uma preferência de apresentação e não um mecanismo de conversão. Os valores financeiros mantêm a moeda/unidade definida pelo contrato financeiro e não são recalculados por mudar a preferência.
- A localização automática só atua na primeira configuração ou mediante ação explícita de deteção novamente; não deve sobrescrever escolhas persistidas.
- A seleção de idioma deve abranger interface, validações, mensagens, acessibilidade e conteúdo do sistema. Conteúdo introduzido pelo utilizador não é traduzido.
- A adição de idioma exige cobertura de tradução e fallback consistente; não misturar strings traduzidas com texto hardcoded em páginas novas.

### 10.2. Identidade visual

- **Direção:** moderna, minimalista, funcional e orientada à leitura de informação financeira, sem copiar a identidade ou elementos proprietários de referências externas.
- **Paleta aprovada como direção:** superfícies e texto neutros, com uma cor primária própria azul-petróleo/teal; verde para estados positivos, vermelho para negativos/erros e âmbar para avisos. As cores semânticas devem ser acompanhadas por texto/ícone e nunca ser o único meio de transmitir significado. Os valores HEX e as escalas de tonalidade continuam por definir e validar em amostras claro/escuro.
- **Tipografia:** fontes nativas do sistema (`system-ui` e equivalentes por plataforma). Definir escala semântica, pesos, alturas de linha e hierarquia consistentes; não depender de uma fonte externa para a legibilidade.
- **Densidade:** equilibrada, com espaçamento e áreas de toque confortáveis sem desperdiçar espaço em ecrãs móveis.
- **Ícones:** Lucide, através da dependência `lucide-react` já declarada em `package.json`; utilizar nomes e significados consistentes.
- **Superfícies:** composição limpa, contraste suficiente, separação por hierarquia e espaçamento; evitar excesso de cartões, sombras decorativas e ornamentos.
- **Valores financeiros:** alinhamento e hierarquia consistentes; positivos, negativos e valores neutros identificáveis sem depender apenas da cor.

A direção teal está aprovada, mas não constitui ainda um token implementado nem uma aprovação de valores HEX. Os valores finais devem ser apresentados em amostras claro/escuro antes de implementação.

### 10.3. Temas, privacidade e movimento

- **Tema:** seguir o sistema operativo por predefinição; disponibilizar Claro, Escuro e Automático nas Preferências. Automático acompanha o sistema em tempo real. A escolha manual prevalece sobre o sistema e persiste por utilizador.
- **Ocultação de valores:** controlo global para ocultar/mostrar montantes monetários na aplicação, com persistência por utilizador entre sessões e dispositivos. O estado inicial é visível. A ocultação afeta a apresentação, não os dados, cálculos, respostas do backend ou permissões.
- **Proteção contra revelação indireta:** quando os valores estiverem ocultos, tooltips, legendas, acessibilidade, pré-visualizações e componentes derivados não devem revelar os montantes.
- **Animações:** discretas e funcionais, utilizadas para comunicar transições e estado, não como decoração. Respeitar `prefers-reduced-motion` e disponibilizar alternativas sem movimento significativo.
- **Notificações:** feedback visual dentro da aplicação (toast/alerta contextual) não reintroduz notificações push, lembretes ou o módulo de Notificações, que permanece fora da V1.

### 10.4. Acessibilidade e feedback

- Alvo de conformidade: **WCAG 2.2 AA**.
- Navegação integral por teclado, foco visível, ordem de foco previsível e nomes acessíveis.
- Alvos de toque recomendados de 44–48 px, respeitando o contexto e as exceções aplicáveis.
- Contraste AA para texto e controlos; não transmitir estado exclusivamente por cor.
- Mensagens de validação associadas ao campo e anunciadas adequadamente por tecnologias de apoio.
- Diálogos e drawers devem gerir foco, permitir saída previsível e devolver foco ao elemento de origem.
- Respeitar preferências de redução de movimento e zoom/reflow.
- **Feedback contextual:** validação junto ao campo; toast para confirmação breve; alerta inline para erros que exigem correção no contexto; diálogo para decisões destrutivas ou confirmação de impacto relevante. Não usar toast como único meio para erros que exigem ação.

### 10.5. Gráficos e dados

- A biblioteca de gráficos permanece por selecionar até existir um caso real de implementação.
- Os gráficos devem consumir agregações fornecidas pelo backend, apresentar alternativa textual acessível e adaptar-se a mobile/tablet.
- Estados vazios devem refletir ausência real de dados; nunca gerar séries, categorias, valores ou percentagens fictícias.
- A escolha da biblioteca não bloqueia a definição dos tokens semânticos para positivo, negativo, neutro e aviso.

### 10.6. Contratos técnicos e limites

- Tailwind CSS 4, shadcn/ui e Radix UI permanecem a stack visual aprovada.
- Tokens semânticos devem ser centralizados em variáveis CSS e integrados com Tailwind; evitar valores arbitrários repetidos.
- Componentes devem expor estados explícitos: idle, loading, processing, success, warning, error, empty e optimistic quando aplicável. Optimistic não equivale a sucesso confirmado.
- A validação de domínio permanece no Laravel; o frontend melhora a experiência, mas não substitui Form Requests nem autorização do backend.
- Valores monetários devem continuar a ser tratados como decimais exatos, sem `float`. O componente MoneyInput deve aceitar vírgula e ponto decimal, normalizar a apresentação ao sair do campo e enviar representação decimal canónica; o backend valida novamente.
- A adição de idiomas e preferências deve ser avaliada contra o contrato atual de `user_preferences`. Não alterar migrations, modelos, requests ou payloads nesta fase documental.
- **Navegação responsiva:** utilizar exclusivamente a bottom bar global em mobile/tablet. A sidebar é apresentada a partir do breakpoint padrão `lg` do Tailwind CSS (`min-width: 1024px`). Não apresentar sidebar como navegação principal abaixo desse breakpoint.
- **Sidebar desktop:** a referência visual aprovada em 29/12/2026 define a direção de apresentação em tema claro/escuro para viewports no breakpoint `lg` e acima. A sidebar deve usar os tokens semânticos do Design System; as capturas não alteram a navegação mobile/tablet.
- Breakpoints e validações de referência existentes (375, 430, 768 e 1024 px) mantêm-se; mobile-first e tablet continuam prioritários. Validar a transição de navegação no breakpoint `lg` (1024 px).

### 10.7. Pontos de compatibilidade e decisões pendentes

1. **Privacidade de apresentação — alinhada:** o controlo é acionado no Dashboard e a ocultação aplica-se globalmente, conforme 01/03. A formulação histórica divergente no documento 05 foi corrigida na consolidação documental.
2. **Idioma e persistência:** o contrato atual de preferências documenta aparência, moeda, fuso horário e visualização padrão; a seleção de idioma ainda não está formalizada no modelo. É necessário aprovar a inclusão de idioma nas preferências persistidas antes de qualquer alteração de schema.
3. **Paleta — decisão fechada:** a direção teal, os valores concretos dos tokens e as amostras para temas claro/escuro foram aprovados pelo utilizador em 29/12/2026 e implementados em `resources/css/app.css`. A verificação estática dos pares avaliados cumpre WCAG AA; a validação integral de componentes, foco, bordas e estados interativos continua a fazer parte das verificações visuais.
4. **Moedas suportadas:** `docs/03-interface.md` já define a política: moedas correntes ISO 4217, códigos alfabéticos de três letras, exclusões e catálogo interno versionado. A implementação ainda deve materializar e testar esse catálogo; não inferir uma lista apenas a partir da moeda inicial do utilizador.

**Gate documental:** aprovado formalmente em 29/12/2026. As lacunas de detalhe identificadas permanecem como trabalho técnico das etapas seguintes, sem reabrir as escolhas já aprovadas. A aprovação da proposta visual autorizou a implementação dos tokens; não autorizou migrations, componentes, layouts ou integração na `main`.

### 10.8. Confirmação complementar — 29/12/2026

O utilizador confirmou os seguintes pontos complementares:

- Idioma inicial: deteção automática, com fallback para português de Portugal (`pt-PT`).
- Formato da hora: 24 horas.
- Direção da paleta: azul-petróleo/teal.
- Ícones: Lucide.

A dependência `lucide-react` está declarada em `package.json` na branch `main` (versão `^0.475.0`), pelo que a escolha está tecnicamente alinhada com a dependência atual. A direção teal e os valores concretos da paleta foram aprovados pelo utilizador em 29/12/2026 e implementados como tokens base em `resources/css/app.css`. A validação visual em componentes reais foi aprovada pelo utilizador em 29/12/2026; a integração na `main` permanece pendente.

### 10.9. Registo de aprovação formal — 29/12/2026

O utilizador aprovou formalmente a consolidação documental do Design System. Ficam aprovadas as escolhas e regras registadas nas secções 10.1–10.6, incluindo idioma e localização, direção visual teal, tipografia de sistema, densidade equilibrada, Lucide, temas, ocultação global de montantes, animações discretas, WCAG 2.2 AA, feedback contextual, tratamento monetário decimal exato e adiamento da escolha de biblioteca de gráficos.

A aprovação documental não significa que o catálogo de moedas ou a persistência de idioma estejam implementados. Esses detalhes permanecem sujeitos à especificação técnica própria, respeitando os contratos existentes e sem alterar schema antes de decisão fundamentada. A aprovação visual autorizou a implementação dos tokens; não autorizou alterações de migrations nem integração na `main`.

### 10.10. Biblioteca de componentes — decisões e implementação inicial (29/12/2026)

**Estado:** auditoria inicial e decisões de catálogo aprovadas formalmente pelo utilizador. Implementação inicial em curso na branch `docs/design-system-decisions-proposal`; não integrada na `main`.

#### Decisões aprovadas

- **Sheet/Drawer:** padrão para formulários e ações contextuais em mobile. Dialog mantém-se para confirmações e diálogos compactos.
- **Tabs:** incluído no catálogo base, com implementação baseada em Radix UI.
- **FormField:** composição comum para label, controlo, descrição auxiliar e mensagem de erro, com associação semântica e acessível.

#### Primitivos existentes a reutilizar

A auditoria identificou Button, Input, Label, Checkbox, Select, Dialog, Dropdown Menu, Separator, Alert, Badge, Skeleton, Spinner, Tooltip, Avatar, Toggle, Toggle Group, Sidebar, Sheet e Sonner. Estes componentes devem ser normalizados e compostos antes de se considerar uma reimplementação.

Componentes existentes fora de `ui`: PasswordInput, InputError, Heading e MobileBottomBar. Não criar equivalentes sem primeiro avaliar e normalizar os existentes.

#### Implementação inicial registada

- `resources/js/components/form-field.tsx`: composição FormField com label, descrição, erro e atributos de acessibilidade no controlo filho.
- `resources/js/components/ui/button.tsx`: tamanhos atualizados para 44 px (default), 40 px (sm), 48 px (lg) e 44 px (icon).
- `resources/js/components/ui/input.tsx`: altura padrão atualizada para 44 px.
- `resources/js/components/ui/select.tsx`: trigger default atualizado para 44 px e sm para 40 px.
- **Select pesquisável/Combobox (implementado e aprovado em 30/12/2026):** `resources/js/components/ui/searchable-select.tsx`, aplicado aos seletores de idioma e moeda em Preferências. Inclui pesquisa textual por label, valor/código e palavras-chave, navegação por teclado, foco gerido, estado sem resultados, fecho por Escape/clique exterior e opção configurável de limpar. Não transformar automaticamente todos os selects em campos pesquisáveis: opções curtas e fechadas mantêm Select simples.
- `resources/js/components/ui/sheet.tsx`: Sheet inferior preparado para bottom sheet mobile, com altura máxima, scroll e safe area.
- `resources/js/components/ui/skeleton.tsx`: animação desativada quando `prefers-reduced-motion` está ativo.
- `resources/js/components/ui/spinner.tsx`: rótulo acessível configurável.
- `resources/js/components/ui/surface.tsx`: superfície genérica com variantes default, muted e elevated e opções de padding.
- `resources/js/components/empty-state.tsx`: estado vazio genérico com título, descrição, ícone e ação opcional.
- `resources/js/components/section-header.tsx`: cabeçalho de secção com título, descrição e ação opcional.

#### Dependências e limitações

Tabs foi implementado em `resources/js/components/ui/tabs.tsx`, com `@radix-ui/react-tabs` adicionado a `package.json`. O componente fornece Root, List, Trigger e Content, com foco visível, estados ativos/desativados e adaptação horizontal para listas de separadores. A atualização do `package-lock.json` ainda está pendente e deve ser feita pelo gestor de pacotes (`npm install`), seguida de validação local.

A auditoria e os commits iniciais não substituem validação TypeScript, lint, build, testes funcionais ou revisão visual. Foram posteriormente reportados pelo utilizador checks de formatação, TypeScript e build aprovados; continua necessária a revisão visual da biblioteca. FormField deve ser validado com Input, Select e outros controlos reais, incluindo verificação de `id`, `aria-describedby` e `aria-invalid`. A altura dos controlos deve ser revista também em composições com ícones, mensagens e botões adjacentes.

#### Critérios ainda por concluir

- [x] Implementar e validar Select pesquisável/Combobox para listas extensas, mantendo o Select simples para conjuntos pequenos. Aprovado pelo utilizador em 30/12/2026.

- [~] Implementar Tabs com Radix e atualizar package/lockfile. Componente criado e dependência declarada; falta atualizar o lockfile e validar em ambiente local.
- Rever e demonstrar Button, Input, Select, Checkbox, Badge, Alert, Dialog e Sheet em claro/escuro.
- Definir e implementar Surface/Card, EmptyState, ErrorState e SectionHeader.
- Normalizar PasswordInput e InputError.
- Validar foco, teclado, nomes acessíveis, estados disabled/loading/invalid e reduced motion.
- Criar demonstrações no laboratório visual da Sprint 1A.5.
- Executar checks técnicos e revisão no navegador antes de solicitar aprovação final da Sprint 1A.4.

#### Ajustes de responsividade na biblioteca (30/12/2026)

Na revisão da faixa mobile amplo/tablet foram aplicados ajustes preventivos aos componentes reutilizáveis:

- `SectionHeader`: mantém título e ações empilhados até ao breakpoint `lg` (1024 px), evitando uma disposição horizontal prematura entre 640 e 1023 px; ações podem quebrar linha.
- `SelectTrigger`: passa a ocupar a largura disponível por padrão, evitando controlos estreitos e inconsistentes em formulários responsivos. É possível substituir a largura através de classes específicas quando necessário.
- `DialogFooter`: mantém ações empilhadas até `lg`, passando à disposição horizontal em desktop; os elementos filhos ocupam a largura disponível em mobile/tablet.
- `Checkbox`: área visual aumentada para 20 px; a área clicável final deve ser validada na composição com label.
- `DropdownMenuItem` e opções checkbox/radio: padding vertical aumentado para melhorar a área de interação por toque.
- Botão de fechar do `Sheet`: alvo de interação aumentado para 44 × 44 px.

Estes ajustes são alterações de código. O utilizador reportou posteriormente aprovação de `npm run check:fix`, `npm run check` (68 ficheiros), `npm run types:check` e `npm run build`; estes resultados validam formatação, análise estática, TypeScript e build, mas não substituem a inspeção visual responsiva. A cobertura visual da biblioteca deve incluir 375, 430, 600, 640, 768, 900, 1023 e 1024 px, em ambos os temas. Não representam a conclusão da Sprint 1A.4.

### 10.11. Laboratório visual — implementação e aprovação (30/12/2026)

Foi criada a página autenticada `/dev/design-system`, registada apenas em ambiente local, em `resources/js/pages/dev/design-system.tsx`. O laboratório apresenta três áreas — Componentes, Tokens e Estados — para inspeção dos elementos da biblioteca, tokens visuais e estados de interface, reutilizando os componentes existentes do projeto.

**Aprovação:** o utilizador reviu a página no navegador e aprovou visualmente o laboratório em 30/12/2026. Esta aprovação valida a direção visual e a utilidade do laboratório como ferramenta de inspeção; não substitui a validação sistemática de responsividade, acessibilidade, temas e interações prevista na Sprint 1A.6.

**Verificações locais reportadas:** `npm run check`, `npm run types:check` e `npm run build` passaram após a correção de formatação.

**Próxima etapa:** Sprint 1A.6 — testar os componentes e o laboratório em mobile/tablet/desktop, nos breakpoints de referência e nos temas claro/escuro; validar teclado, foco, acessibilidade, reduced motion e estados. A integração na `main` permanece sujeita ao gate explícito de integração.

### 10.12. Validação responsiva e bottom bar dinâmica (30/12/2026)

O laboratório foi inspecionado visualmente nas larguras 375, 430, 600, 640, 768, 900, 1023 e 1024 px. A passagem da navegação inferior para a sidebar desktop ocorre no breakpoint de 1024 px. Foram observados os temas claro e escuro.

A bottom bar mobile/tablet recolhe-se suavemente durante a rolagem descendente e reaparece durante a rolagem ascendente. O comportamento foi testado no navegador e aprovado pelo utilizador. A transição respeita `prefers-reduced-motion`; a navegação desktop não é afetada.

Checks locais confirmados pelo utilizador: `npm run check`, `npm run types:check` e `npm run build` passaram. Permanecem por executar os testes sistemáticos de teclado/foco, acessibilidade e comportamento dos componentes interativos junto aos limites do viewport. A Sprint 1A.6 continua em curso.

### 10.13. Auditoria inicial de teclado e posicionamento (30/12/2026)

Na auditoria estática dos componentes Radix foi identificado que `SelectContent` definia `avoidCollisions={false}`. A propriedade foi removida para restaurar o comportamento padrão de prevenção de colisões e reposicionamento do Radix UI. A correção ainda precisa de validação visual no navegador, junto aos limites do viewport. Também permanecem pendentes os testes manuais de teclado e foco dos componentes interativos, incluindo SearchableSelect.

### 10.14. Validação final de responsividade, teclado e foco — 30/12/2026

Após a correção de prevenção de colisões do Select (commit `598c3210bde9bcdf12b2693aca76c8e77440f891`), o utilizador confirmou a validação manual no navegador: os componentes interativos funcionam corretamente, incluindo navegação por teclado e gestão de foco em Tabs, DropdownMenu, Dialog, Sheet, Select e SearchableSelect. O Select reposiciona-se corretamente quando aberto próximo dos limites superior e inferior do viewport.

Foram também confirmadas as verificações locais `npm run check`, `npm run types:check` e `npm run build`, bem como a inspeção responsiva nas larguras 375, 430, 600, 640, 768, 900, 1023 e 1024 px e nos temas claro/escuro.

**Estado:** validação funcional manual e checks locais aprovados pelo utilizador. A Sprint 1A.6 fica validada no ambiente da branch de trabalho, mas o fecho formal da Sprint 1A e a integração continuam sujeitos ao critério do cronograma: integração na `main` e autorização explícita do utilizador. Esta validação não constitui, por si só, uma certificação formal de conformidade WCAG 2.2 AA.
