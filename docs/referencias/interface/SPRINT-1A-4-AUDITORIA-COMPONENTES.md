# Sprint 1A.4 — Auditoria inicial da biblioteca de componentes

**Data:** 29/12/2026  
**Branch auditada:** `docs/design-system-decisions-proposal`  
**Estado:** auditoria inicial; catálogo proposto para aprovação antes de ampliar a implementação.

## 1. Objetivo

Identificar os componentes já existentes no projeto, separar primitivos de infraestrutura de componentes de experiência e definir um catálogo mínimo para a V1 do Orbe. Esta auditoria evita duplicar funcionalidades já fornecidas por Radix UI/shadcn e evita introduzir componentes sem um caso de uso aprovado.

## 2. Inventário confirmado

A inspeção dos ficheiros existentes confirmou os seguintes componentes em `resources/js/components/ui`:

| Componente         | Base                                        | Estado observado                                                                                  | Decisão inicial                                                                               |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Button             | Radix Slot + CVA                            | Variantes default, destructive, outline, secondary, ghost e link; tamanhos default, sm, lg e icon | Reutilizar; rever alturas e variantes face aos tokens Orbe                                    |
| Input              | HTML input                                  | Estilo base e foco/erro                                                                           | Reutilizar como primitivo; rever altura para padrão mobile 44–48 px                           |
| Label              | Radix Label                                 | Label acessível                                                                                   | Reutilizar                                                                                    |
| Checkbox           | Radix Checkbox                              | Estados checked/disabled e foco                                                                   | Reutilizar; validar target de toque na composição                                             |
| Select             | Radix Select                                | Trigger, content, item e estados                                                                  | Reutilizar; rever largura, altura, colisão e experiência mobile                               |
| Dialog             | Radix Dialog                                | Portal, overlay, content, título, descrição, footer e close                                       | Reutilizar como base; não assumir que substitui bottom sheet                                  |
| Dropdown Menu      | Radix Dropdown Menu                         | Menu, item, checkbox e radio item                                                                 | Reutilizar para menus de contexto                                                             |
| Separator          | Radix Separator                             | Horizontal/vertical                                                                               | Reutilizar                                                                                    |
| Alert              | HTML + CVA                                  | Variantes default/destructive, role alert                                                         | Reutilizar como base; completar semântica de estados conforme necessidade                     |
| Badge              | CVA + Radix Slot                            | Variantes default, secondary, destructive e outline                                               | Reutilizar como primitivo; definir semântica visual Orbe                                      |
| Skeleton           | HTML                                        | Placeholder animado                                                                               | Reutilizar; rever reduced motion                                                              |
| Spinner            | Lucide                                      | Indicador com role=status e label em inglês                                                       | Reutilizar após internacionalizar texto acessível                                             |
| Tooltip            | Radix Tooltip                               | Provider, trigger e content                                                                       | Reutilizar como complemento; nunca como único acesso a informação essencial                   |
| Avatar             | Radix Avatar                                | Image e fallback                                                                                  | Reutilizar                                                                                    |
| Toggle             | Radix Toggle + CVA                          | Variantes default/outline e tamanhos                                                              | Reutilizar quando existir caso de uso                                                         |
| Toggle Group       | Radix Toggle Group                          | Grupo single/multiple herdando variantes                                                          | Reutilizar quando existir caso de uso                                                         |
| Sidebar            | Composição própria sobre Radix Slot e Sheet | Navegação desktop/mobile do starter kit                                                           | Manter como componente estrutural; não duplicar na biblioteca genérica                        |
| Sonner Toaster     | Sonner                                      | Toaster global ligado a appearance e flash toast                                                  | Manter infraestrutura; rever posição/comportamento mobile e regras de feedback                |
| PlaceholderPattern | SVG próprio                                 | Padrão usado em conteúdo placeholder                                                              | Não incluir no catálogo de produção; manter apenas enquanto a página de demonstração precisar |

Componentes adicionais fora de `ui` confirmados:

- `PasswordInput`: composição de Input com alternância de visibilidade.
- `InputError`: apresentação condicional de mensagem de erro.
- `Heading`: cabeçalho simples com título e descrição.
- `MobileBottomBar`: navegação inferior implementada na etapa 1A.3.

A inspeção confirmou também que `textarea.tsx`, `tabs.tsx`, `progress.tsx`, `radio-group.tsx`, `switch.tsx` e `accordion.tsx` não existem nos caminhos convencionais consultados. Isto não prova que não existam componentes equivalentes noutros diretórios.

## 3. Lacunas identificadas

### 3.1 Formulários

Ainda não foi identificado um conjunto comum de composição que garanta de forma consistente:

- Label acima do campo, conforme decisão aprovada.
- Campo, descrição auxiliar e mensagem de erro associados semanticamente.
- Estados disabled, read-only, loading e invalid.
- Alvo de toque adequado em mobile.
- Mensagens acessíveis e ligação via `aria-describedby`/`aria-invalid`.
- Campo monetário com parsing e formatação próprios (MoneyInput), sem lógica financeira genérica no Input base.

### 3.2 Superfícies e conteúdo

É necessário estabelecer composições reutilizáveis para:

- Card/surface com padding e hierarquia consistentes.
- List item para conteúdo financeiro e navegação, sem assumir regras de domínio.
- Empty state e error state com ação opcional.
- Section header e separadores de conteúdo.
- Indicadores/badges com semântica explícita, evitando depender apenas da cor.

### 3.3 Sobreposições e seleção

Dialog e Dropdown Menu já existem. Falta decidir e demonstrar:

- Drawer/bottom sheet mobile para tarefas e formulários contextuais.
- Tabs acessíveis.
- Radio group e switch, se necessários aos fluxos aprovados.
- Comportamento de confirmação destrutiva e ações de impacto.
- Gestão de foco, scroll e safe area em overlays mobile.

### 3.4 Feedback

Alert, Skeleton, Spinner e Sonner já existem, mas ainda não formam um sistema coerente de estados. A composição deve distinguir feedback inline de campo, alerta persistente e toast breve. Toast não deve ser o único canal de erro que exige correção.

## 4. Catálogo mínimo proposto

A proposta é construir a biblioteca em camadas:

### A. Primitivos a manter e normalizar

- Button
- Input
- Label
- Checkbox
- Select
- Dialog
- Dropdown Menu
- Separator
- Badge
- Alert
- Skeleton
- Spinner
- Tooltip
- Avatar

Não reescrever estes componentes sem necessidade. Ajustar tokens, dimensões, foco, acessibilidade e variantes apenas quando houver divergência comprovada com as decisões aprovadas.

### B. Primitivos a adicionar quando necessários à composição

- Textarea
- Tabs
- Radio Group
- Switch
- Sheet/Drawer, se o componente existente não satisfizer a experiência mobile aprovada.

A existência de dependências Radix no package.json não equivale a componente implementado. Antes de adicionar uma dependência, verificar o que já está instalado.

### C. Componentes de composição Orbe

- FormField: label, controlo, descrição e erro ligados semanticamente.
- PasswordInput: normalizar o componente existente e corrigir acessibilidade do botão de visibilidade.
- MoneyInput: componente especializado, apenas quando a etapa de formulários o exigir; aceitar vírgula e ponto decimal, formatar ao sair do campo e enviar valor decimal canónico. O backend Laravel continua a validar e a ser autoridade; cálculos não usam float.
- EmptyState e ErrorState.
- SectionHeader.
- Surface/Card.
- ListItem genérico, sem acoplar regras de movimentos, contas ou cartões.
- Feedback components para alertas inline e estados de carregamento.

## 5. Critérios técnicos transversais

- Mobile-first; validar alvos de toque de 44–48 px como padrão.
- Tokens semânticos do Design System; evitar cores e medidas arbitrárias.
- Foco visível, teclado e nomes acessíveis.
- Estados disabled, invalid, loading e read-only quando aplicáveis.
- Compatibilidade com tema claro/escuro.
- Respeitar `prefers-reduced-motion`.
- Não esconder informação essencial apenas em tooltip.
- Não introduzir conteúdo financeiro fictício.
- Não adicionar abstrações genéricas sem pelo menos um caso de uso concreto.
- Não colocar regras de domínio financeiro em componentes visuais base.

## 6. Pontos a resolver antes da implementação completa

1. Confirmar se o catálogo mínimo proposto cobre as necessidades da V1 sem incluir componentes prematuros.
2. Confirmar se Sheet/Drawer será a composição oficial para bottom sheet mobile e em que situações.
3. Definir se Tabs entram já no catálogo base ou apenas quando uma página aprovada exigir.
4. Definir o âmbito de FormField e dos estados de erro/ajuda.
5. Confirmar se a biblioteca será demonstrada no laboratório visual da 1A.5, sem criar uma página temporária descartável.

## 7. Limitações desta auditoria

A auditoria foi feita por inspeção dos caminhos e componentes identificados no repositório. A ausência de ficheiro num caminho convencional não prova ausência de uma implementação equivalente noutro diretório. Não foram executados testes, build ou inspeção visual nesta etapa. Não foram feitas alterações a componentes de aplicação nesta auditoria.

## 8. Gate de aprovação

Antes de implementar o catálogo:

- O utilizador aprova o âmbito e as camadas do catálogo.
- Os componentes existentes são preservados sempre que adequados.
- Os componentes novos são implementados incrementalmente e validados no laboratório visual.
- A etapa 1A.4 só será considerada aprovada após demonstração visual, validação funcional, acessibilidade e checks técnicos aplicáveis.
