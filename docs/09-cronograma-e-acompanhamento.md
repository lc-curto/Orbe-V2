# Cronograma e acompanhamento — Orbe V2

**Estado:** baseline de planeamento proposta  
**Versão:** 1.0  
**Branch de referência:** `main`  
**Última revisão:** 29/12/2026

> Este documento é o painel único de acompanhamento da execução da V1 do Orbe V2. As caixas de verificação só devem ser marcadas após implementação e validação efetivas. A conclusão documental de uma fase não equivale à conclusão funcional.

## 1. Objetivo e regras de acompanhamento

O cronograma transforma as especificações funcionais e técnicas aprovadas nos documentos 01–08 em incrementos implementáveis e verificáveis.

### Regras obrigatórias

1. Manter este documento atualizado durante todo o desenvolvimento.
2. Em tarefas de implementação, marcar como concluída apenas quando o código estiver integrado na `main`, os testes aplicáveis passarem e os critérios de aceitação forem satisfeitos. Tarefas exclusivamente documentais podem ser concluídas após entrega, revisão e aprovação explícita, mantendo claro que isso não equivale a implementação.
3. Não considerar uma página concluída apenas por existir visualmente: persistência, regras de domínio, estados, permissões e efeitos financeiros também têm de estar implementados.
4. Não reabrir decisões já aprovadas nos documentos normativos. Se surgir uma contradição real ou uma lacuna que altere comportamento, suspender apenas a tarefa afetada e pedir decisão.
5. Cada sprint deve produzir um incremento integrado, testável e documentado.
6. No fim de cada sprint, atualizar checkboxes, estado, evidências, riscos e estimativa restante.
7. Não marcar fases futuras como concluídas antecipadamente.
8. A ordem pode ser ajustada por dependências técnicas comprovadas, mantendo o âmbito e registando o motivo.

### Estados

- [ ] Por iniciar
- [~] Em andamento (usar este símbolo no estado textual; não substituir checkboxes por estimativas)
- [x] Concluído e validado
- [!] Bloqueado ou dependente de decisão

### Critério mínimo de conclusão de uma tarefa

- Implementação integrada na `main`.
- Testes unitários/feature aplicáveis aprovados.
- Testes de integração ou concorrência quando aplicáveis.
- Verificação de autorização, isolamento por utilizador e validação de dados.
- Interface e estados alinhados com o documento 03, quando aplicável.
- Contratos e modelo de dados alinhados com os documentos 06 e 07.
- Documentação atualizada.
- Build, lint, análise estática e suite relevante sem regressões.

## 2. Baseline do projeto

### Concluído antes deste cronograma

- [x] Fases documentais de produto, regras financeiras, interface, arquitetura, contratos, modelo de dados e qualidade concluídas conforme documentos 01–08.
- [x] Fundação Laravel + React + Inertia integrada na `main`.
- [x] Instalação de dependências validada.
- [x] Lint/format verificado.
- [x] Build frontend validado.
- [x] TypeScript validado.
- [x] Suite existente validada: 50 testes aprovados e 165 assertions na validação registada em 29/12/2026.
- [x] Commit `9db4d23` publicado em `origin/main`.

### Ainda não considerado concluído

- [x] Baseline CI e execução real de testes MySQL 8.4 confirmadas. Concluído na Sprint 0; jobs SQLite e MySQL aprovados no run 89 de 29/12/2026.
- [x] Auditoria final da fundação, rotas, Fortify e migrations concluída. Concluída e registada em `docs/05-estado-e-plano.md`.
- [ ] Funcionalidades financeiras V1 implementadas.
- [ ] Interface funcional V1 implementada.
- [ ] PWA validada em dispositivos e navegadores alvo.

## 3. Cronograma de execução

Estimativa inicial: **20–26 semanas**, organizada em sprints de aproximadamente duas semanas. As durações são estimativas de planeamento, não datas comprometidas. O calendário será calculado depois de definida a disponibilidade semanal.

### Sprint 0 — Regularização e baseline

**Estimativa:** 1 semana  
**Objetivo:** alinhar documentação e estado técnico real antes do desenvolvimento funcional.

- [x] Atualizar README e protocolo operacional para refletir que a fundação já existe. Concluído e confirmado na `main` em 29/12/2026 (commits `405bd1f` e `dc6b68e`).
- [x] Atualizar o documento 05 com o estado real da implementação. Concluído e confirmado na `main` em 29/12/2026 (commit `2ab754e`).
- [x] Auditar rotas, controllers, Fortify, migrations e dependências existentes. Concluído em 29/12/2026; resultados, limitações e riscos registados em `docs/05-estado-e-plano.md`.
- [x] Confirmar ambiente de testes MySQL 8.4. Concluído e validado em 29/12/2026: MySQL local 8.4.13 identificado; job `mysql-84` do GitHub Actions passou no commit `e952fc1` (incluindo migration backfill/rollback e `composer ci:check`).
- [x] Confirmar CI, comandos de qualidade e baseline de testes. Concluído em 29/12/2026: `composer ci:check` local aprovado (frontend check, TypeScript, Pint, PHPStan 48/48 e 50 testes/165 assertions); `npm run build`, `composer audit` e `npm audit` aprovados. No commit `e952fc1`, os jobs GitHub Actions `ci` (SQLite) e `mysql-84` passaram, incluindo a verificação de backfill/rollback.
- [x] Registar limitações, dívida técnica e riscos que afetem os sprints seguintes. Concluído em 29/12/2026; riscos e ações posteriores atualizados em `docs/05-estado-e-plano.md`: rollback funcional da migration de endereços, configuração segura de produção, aviso opcional `fontaine` e exclusões de âmbito da auditoria (domínio financeiro/PWA). A antiga pendência de instalação npm foi substituída pela migração pnpm/Vite+ e fechada em 30/12/2026.

**Gate de saída:** documentação sem contradições relevantes; ambiente e testes reproduzíveis; baseline técnico registado.

### Sprint 1A — Fundação Visual

**Decisões iniciais de Design System (29/12/2026):** foram confirmadas escolhas de localização, tema, direção visual, tipografia, densidade, acessibilidade, feedback, privacidade, movimento e adiamento da biblioteca de gráficos. A consolidação, incluindo a confirmação complementar de idioma automático, hora 24h, paleta teal e Lucide, foi formalmente aprovada pelo utilizador em 29/12/2026 e está registada em `docs/10-design-system-e-fundacao-visual.md`, com resumo em `docs/05-estado-e-plano.md`. A aprovação fecha o gate documental das decisões. A 1A.1 está concluída documentalmente; a 1A.2 foi aprovada visual e tecnicamente pelo utilizador em 29/12/2026, permanecendo pendente apenas a integração na `main` para cumprir a regra de fecho.

**Estimativa:** a definir após a auditoria de referências; execução por etapas com aprovação obrigatória do utilizador.  
**Objetivo:** estabelecer a identidade visual, o Design System, o Layout Master e o laboratório visual antes de desenvolver as páginas financeiras. Esta sprint é independente da Sprint 1 funcional e não altera as suas tarefas.

- [x] **1A.1 — Auditar referências e especificações visuais.** Inventário recursivo e inspeção visual das 40 imagens, classificação e matriz de rastreabilidade concluídos. Relatório `docs/referencias/interface/SPRINT-1A-1-AUDITORIA.md` revisto e aprovado formalmente pelo utilizador em 29/12/2026. Conclusão exclusivamente documental; não implica código implementado nem integração na `main`.
- [~] **1A.2 — Especificar e implementar Design System.** Proposta visual e tokens implementados em `resources/css/app.css`. Checks técnicos reportados pelo utilizador como aprovados: `npm run check` (64 ficheiros), `npm run types:check`, `npm run build`, `composer run lint:check` (79 ficheiros), `composer run types:check` (56 ficheiros), `composer run ci:check` e 93/93 testes (406 assertions). Validação visual no navegador aprovada pelo utilizador em 29/12/2026, com capturas dos temas claro/escuro, sidebar desktop e página de definições. A regra responsiva foi formalizada: bottom bar abaixo de 1024 px; sidebar a partir de 1024 px (`lg` do Tailwind CSS). Gate visual/técnico aprovado; permanece pendente integração na `main`, exigida pela regra de fecho do cronograma.
- [~] **1A.3 — Implementar Layout Master responsivo.** Implementados MobileBottomBar, ocultação da sidebar abaixo de `lg` e apresentação da sidebar a partir de 1024 px. O utilizador aprovou visualmente as capturas mobile, tablet e desktop em 29/12/2026. A integração na `main` permanece pendente; validação funcional completa e checks após as alterações também devem ser confirmados.
- [~] **1A.4 — Implementar biblioteca de componentes.** Biblioteca base implementada na branch de trabalho: FormField, Surface, EmptyState, SectionHeader, Tabs (Radix UI), SearchableSelect e ajustes aos primitivos Button, Input, Select, Sheet, Skeleton, Spinner, Checkbox, DropdownMenu e Dialog. O utilizador confirmou a demonstração visual e o funcionamento dos componentes no laboratório, incluindo navegação por teclado, gestão de foco e reposicionamento do Select junto aos limites do viewport. Checks locais confirmados: `npm run check`, `npm run types:check` e `npm run build`. A utilização de SearchableSelect em fusos horários fica para a implementação desse campo na Sprint 1. A tarefa permanece [~] apenas por ainda não estar integrada na `main`, conforme o critério global de conclusão. A atualização de segurança de Vite Plus foi concluída e validada na atualização de 30/12/2026 registada no final deste documento.
- [~] **1A.5 — Criar laboratório visual permanente.** Página Inertia `resources/js/pages/dev/design-system.tsx` e rota autenticada `/dev/design-system` implementadas; a rota só é registada em ambiente `local`. O laboratório apresenta componentes, tokens e estados interativos. O utilizador aprovou visualmente o laboratório em 30/12/2026 e confirmou os checks `npm run check`, `npm run types:check` e `npm run build`. A validação responsiva e de interações foi concluída no âmbito da 1A.6. A tarefa permanece [~] apenas por ainda não estar integrada na `main`.
- [~] **1A.6 — Validar responsividade e qualidade.** Validação manual concluída e confirmada pelo utilizador em 30/12/2026: laboratório inspecionado em 375px, 430px, 600px, 640px, 768px, 900px, 1023px e 1024px; temas claro/escuro; navegação por teclado e foco nos Tabs, DropdownMenu, Dialog, Sheet, Select e SearchableSelect; reposicionamento do Select junto aos limites superior/inferior do viewport. O utilizador confirmou que todos os comportamentos funcionam. Checks locais confirmados: `npm run check`, `npm run types:check` e `npm run build`. A correção de colisões do Select está no commit `598c3210bde9bcdf12b2693aca76c8e77440f891`. A tarefa permanece `[~]` apenas porque o critério global do cronograma exige integração na `main`; não fazer merge sem autorização explícita.
- [~] **Implementar página Mais (interface aprovada).** Implementada em `resources/js/pages/more.tsx`, com cabeçalho «Mais opções», secções Gerir/Geral/Sobre e ligações para Preferências, Perfil, Segurança e Aparência. O utilizador aprovou o padrão visual. A navegação desktop foi ajustada: «Mais» não aparece na sidebar; a ação «Definições» no menu do utilizador abre `/more`. Mobile/tablet mantém a bottom bar global. As secções sem páginas funcionais (Gestão financeira e Sobre) apresentam estados informativos, sem destinos fictícios. A implementação e a validação estão na branch de trabalho; integração na `main` pendente.
- [ ] **Revisão da experiência de Definições (Mais).** Rever a arquitetura de navegação interna, hierarquia e densidade da página, layout dos formulários, navegação entre Perfil/Segurança/Preferências/Aparência e comportamento em 375–1023px, mantendo a navegação desktop a partir de `lg`. A solução provisória de navegação horizontal/por grelha em mobile/tablet não fecha esta tarefa; a página deve ser revista no laboratório visual e validada com conteúdo real. Esta revisão visual deve ser coordenada com a Sprint 1, que cobre os fluxos funcionais e persistência das preferências.

**Estado da 1A.2 (29/12/2026):** proposta visual, tokens, validação visual no navegador e checks técnicos foram aprovados pelo utilizador. A implementação inclui tokens semânticos claro/escuro, paleta teal, estados, tipografia, espaçamento e raios em `resources/css/app.css`; a fonte externa Instrument Sans foi removida da configuração Vite para respeitar a escolha `system-ui`. Os pares cromáticos avaliados cumprem WCAG AA na verificação estática. Os resultados técnicos reportados pelo utilizador estão registados no item 1A.2 acima. A tarefa permanece `[~]` exclusivamente porque ainda não foi integrada na `main`, conforme o critério de conclusão deste cronograma.

**Estado da 1A.1 (29/12/2026):** auditoria documental concluída e aprovada formalmente pelo utilizador. O relatório e a matriz estão atualizados. Não houve implementação de código nesta tarefa; a branch de trabalho contém as entregas posteriores da Sprint 1A.

**Regras específicas:** mobile-first; aprovação obrigatória no fim de cada etapa antes de iniciar a seguinte; não avançar com base apenas em mockups; não marcar concluído sem implementação integrada, revisão no navegador, checks aplicáveis e evidência. Consultar `docs/10-design-system-e-fundacao-visual.md` como documento normativo da sprint.

**Gate de saída:** Design System implementado e aprovado; Layout Master e componentes reutilizáveis integrados; laboratório visual disponível; validação responsiva e checks técnicos aprovados.

### Sprint 1 — Identidade, perfil e preferências

**Estimativa:** 2 semanas  
**Objetivo:** concluir a experiência de conta e preferências aprovada.

- [x] Concluir e validar alteração de e-mail, incluindo expiração, reenvio, cancelamento e concorrência. Suite e CI SQLite/MySQL 8.4 aprovados nos runs registados.
- [x] Concluir perfil: nome de apresentação e e-mail de acesso. Nome editável; e-mail de acesso não editável no formulário normal e alteração através do fluxo separado.
- [x] Validar recuperação e alteração de palavra-passe com Fortify, respostas uniformes e tokens single-use.
- [x] Concluir 2FA opcional com Fortify, confirmação TOTP, códigos de recuperação e operações protegidas.
- [x] Implementar persistência 1:1 de preferências por utilizador, backfill, defaults e partilha via Inertia.
- [~] Moeda principal e catálogo ISO 4217: catálogo/backend, onboarding e Select pesquisável existentes; página Preferências ligada ao endpoint de persistência nesta branch. Aguardam CI e validação integrada.
- [~] Fuso horário IANA: catálogo pesquisável, deteção inicial no primeiro acesso, ação explícita de redeteção e validação backend implementados nesta branch. Aguardam CI e validação integrada.
- [~] Aparência Claro/Escuro/Automático: persistência no utilizador ligada à aplicação; preferência autenticada é usada no render inicial e sincronizada com o armazenamento local. Aguardam CI e validação integrada.
- [~] Visibilidade global dos valores: preferência editável e persistida. A aplicação financeira ainda não tem componentes de valores implementados; estes devem consumir a preferência partilhada antes da entrega dos módulos financeiros.
- [~] Visualização padrão de Transações/Rota Financeira: controlo e persistência implementados nesta branch. A navegação de Transações deve consumir `preferences.transactions_default_view` quando a página funcional for entregue.
- [~] Internacionalização: apenas `pt-PT` disponível; `en-GB` permanece indisponível. Middleware, fallback, precedência e persistência backend existentes. Catálogos frontend/backend e tradução integral continuam pendentes; não declarar i18n concluída.
- [ ] Validar persistência entre sessões e dispositivos e conflitos de atualização após CI.

**Gate de saída:** preferências funcionais e persistidas; idioma efetivamente aplicado em toda a interface entregue; validações e mensagens coerentes; isolamento por utilizador; testes, lint, TypeScript, build e CI SQLite/MySQL 8.4 aprovados.

**Estado desta continuação:** implementação remota na branch `feat/preferences-i18n-completion`; ainda não integrada na `main`. Não marcar os itens [~] como concluídos antes de CI e revisão funcional.

**Evidência CI desta branch (30/12/2026):** GitHub Actions run #255 (`52769189603`), commit `e3c6eb3bb9900c3ce78582923d4eddb3398d1c34`, concluído com sucesso nos jobs `ci` (SQLite) e `mysql-84`. O job SQLite executou `composer ci:check` com **103 testes e 475 assertions aprovados**; o job MySQL 8.4 passou também nas verificações de migrations/backfill/rollback e concorrência. O build frontend, lint/formatação, TypeScript, Pint e PHPStan passaram. O aviso do bundle acima de 500 kB mantém-se não bloqueante. Esta evidência valida a branch; não equivale a integração na `main` nem substitui validação visual manual.


### Sprint 2 — Contas e categorias

**Estimativa:** 2 semanas  
**Objetivo:** disponibilizar as entidades-base do domínio financeiro.

- [ ] Implementar modelo, migrations e constraints de contas.
- [ ] Implementar criação, edição, consulta e arquivo de contas.
- [ ] Implementar saldo inicial e respetivo efeito financeiro.
- [ ] Implementar modelo e migrations de categorias planas.
- [ ] Implementar categorias de Despesas e Receitas.
- [ ] Implementar natureza Fixa/Variável e estados ativa/arquivada.
- [ ] Implementar catálogo inicial de categorias aprovado.
- [ ] Implementar regras de exclusão, arquivo e reclassificação.
- [ ] Criar testes de isolamento por utilizador e integridade referencial.

**Gate de saída:** contas e categorias persistidas, utilizáveis e com regras de domínio testadas.

### Sprint 3 — Operações financeiras

**Estimativa:** 2 semanas  
**Objetivo:** implementar despesas e receitas comuns.

- [ ] Implementar modelo de transação e tipos de operação.
- [ ] Implementar criação de despesa e receita.
- [ ] Implementar estados pendente e realizado conforme especificação.
- [ ] Implementar edição, consulta e exclusão permitidas.
- [ ] Implementar associação obrigatória a conta e categoria quando aplicável.
- [ ] Implementar validação de moeda, montante, datas e propriedade.
- [ ] Implementar efeitos financeiros e read models básicos.
- [ ] Implementar formulários, listagens, filtros e estados da interface.
- [ ] Criar testes de regras, persistência e efeitos.

**Gate de saída:** despesas e receitas comuns funcionais de ponta a ponta.

### Sprint 4 — Liquidações e transferências

**Estimativa:** 2 semanas  
**Objetivo:** garantir execução financeira correta de pagamentos, recebimentos e transferências.

- [ ] Implementar liquidações parciais e múltiplas.
- [ ] Implementar alocação de liquidações às operações.
- [ ] Implementar correção e reversão de liquidações.
- [ ] Implementar transferências entre contas.
- [ ] Garantir atomicidade das operações.
- [ ] Garantir idempotência e proteção contra duplicação.
- [ ] Testar concorrência, saldos e consistência dos efeitos.
- [ ] Implementar interface de registo e consulta das liquidações.

**Gate de saída:** operações com liquidação e transferências consistentes sob falhas e concorrência.

### Sprint 5 — Parcelamentos e recorrências

**Estimativa:** 2 semanas  
**Objetivo:** implementar compromissos programados e respetiva materialização.

- [ ] Implementar planos de parcelamento fora de cartão.
- [ ] Implementar prestações individuais e respetivo ciclo de vida.
- [ ] Implementar criação e gestão de recorrências.
- [ ] Implementar frequências semanais, mensais e anuais aprovadas.
- [ ] Implementar geração idempotente de ocorrências.
- [ ] Implementar edição/cancelamento com preservação do histórico realizado.
- [ ] Integrar criação de recorrências e parcelamentos nos fluxos de criação aprovados.
- [ ] Testar datas, limites, duplicação, alterações e liquidações.

**Gate de saída:** recorrências e parcelamentos produzem compromissos corretos sem duplicar efeitos financeiros.

### Sprint 6 — Cartões e faturas: estrutura

**Estimativa:** 2 semanas  
**Objetivo:** construir a estrutura de cartões, ciclos e compras.

- [ ] Implementar modelo e migrations de cartões.
- [ ] Implementar criação, edição, arquivo e consulta de cartões.
- [ ] Implementar limites, datas de fecho e vencimento.
- [ ] Implementar ciclos e composição das faturas.
- [ ] Implementar compras à vista.
- [ ] Implementar compras parceladas e prestações de cartão.
- [ ] Implementar cálculo de limite disponível e dívida comprometida.
- [ ] Garantir que compras de cartão não duplicam despesas nas contas.
- [ ] Criar testes de ciclos, limites e composição das faturas.

**Gate de saída:** cartões, compras e ciclos de fatura estruturados e financeiramente consistentes.

### Sprint 7 — Cartões e faturas: operações avançadas

**Estimativa:** 2–3 semanas  
**Objetivo:** concluir o ciclo financeiro dos cartões.

- [ ] Implementar emissão e evolução de faturas.
- [ ] Implementar rascunhos persistentes e respetivas regras.
- [ ] Implementar pagamentos totais, parciais e múltiplos.
- [ ] Implementar alocação dos pagamentos às faturas.
- [ ] Implementar créditos, estornos e sobrepagamentos.
- [ ] Implementar antecipação de prestações.
- [ ] Implementar reconstrução inicial de dívida.
- [ ] Implementar correções e reversões.
- [ ] Validar concorrência, idempotência e integridade histórica.
- [ ] Implementar interfaces de cartões, detalhe e faturas.

**Gate de saída:** ciclo completo de cartão validado, incluindo casos excecionais e correções.

### Sprint 8 — Rota Financeira

**Estimativa:** 2 semanas  
**Objetivo:** disponibilizar projeção consolidada da situação financeira.

- [ ] Implementar read model diário da Rota.
- [ ] Implementar saldo de abertura e movimentos que afetam a projeção.
- [ ] Implementar compromissos pendentes e ocorrências futuras.
- [ ] Implementar integração com cartões e faturas.
- [ ] Implementar horizonte configurável de 1 a 24 meses.
- [ ] Implementar recomposição retroativa e atualização dos dados derivados.
- [ ] Implementar detalhe e acesso às ações operacionais previstas.
- [ ] Validar cenários ROUTE-01 e restantes testes do documento 08.
- [ ] Implementar interface, filtros e estados da Rota.

**Gate de saída:** projeções coerentes com o domínio financeiro e cenários de aceitação aprovados.

### Sprint 9 — Dashboard e relatórios

**Estimativa:** 2 semanas  
**Objetivo:** concluir análise e apresentação dos dados financeiros.

- [ ] Implementar read models do Dashboard.
- [ ] Implementar saldo consolidado, receitas e despesas.
- [ ] Implementar distribuição por categoria e seletor de período.
- [ ] Implementar relatório de Despesas.
- [ ] Implementar relatório de Receitas.
- [ ] Implementar relatório Receitas versus Despesas.
- [ ] Implementar análise por categoria e natureza Fixa/Variável.
- [ ] Implementar drill-down para movimentos de origem.
- [ ] Validar exclusão de duplicação entre compras de cartão e pagamentos de fatura.
- [ ] Implementar estados vazios, carregamento e erro.

**Gate de saída:** indicadores e relatórios reconciliados com as operações financeiras.

### Sprint 10 — PWA e qualidade transversal

**Estimativa:** 2–3 semanas  
**Objetivo:** preparar a V1 para utilização consistente e entrega.

- [ ] Implementar manifest e instalação PWA.
- [ ] Implementar Service Worker conforme política de cache aprovada.
- [ ] Garantir respostas autenticadas em network-only.
- [ ] Implementar fallback offline genérico.
- [ ] Validar atualização segura da aplicação.
- [ ] Testar Android, iOS e desktop dentro do âmbito aprovado.
- [ ] Executar testes de segurança e isolamento multiutilizador.
- [ ] Executar suite de integração, regressão e concorrência.
- [ ] Rever acessibilidade, responsividade e estados da interface.
- [ ] Rever desempenho e consultas críticas.
- [ ] Atualizar documentação operacional e preparar checklist de release.

**Gate de saída:** critérios de qualidade, segurança, PWA e aceitação da V1 satisfeitos.

## 4. Marcos de entrega

- [x] **M0 — Baseline:** fundação auditada e documentação alinhada.
- [ ] **M1 — Conta:** identidade, segurança e preferências concluídas.
- [ ] **M2 — Base financeira:** contas e categorias concluídas.
- [ ] **M3 — Operações:** despesas, receitas, liquidações e transferências concluídas.
- [ ] **M4 — Compromissos:** parcelamentos e recorrências concluídos.
- [ ] **M5 — Cartões:** ciclo de cartões e faturas concluído.
- [ ] **M6 — Projeção:** Rota Financeira concluída.
- [ ] **M7 — Análise:** Dashboard e relatórios concluídos.
- [ ] **M8 — V1:** PWA e qualidade transversal aprovadas.

## 5. Registo de sprint

Atualizar esta secção no fecho de cada sprint.

| Sprint                         | Estado       | Início      | Fim real   | Observações                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------ | ------------ | ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 — Baseline                   | Concluída    | 29/12/2026  | 29/12/2026 | Tarefas 0.1–0.6 concluídas e verificadas na `main`. MySQL local 8.4.13; jobs `ci` e `mysql-84` aprovados no commit `e952fc1`; baseline local e riscos registados em `docs/05-estado-e-plano.md`. A Sprint 0 valida a fundação, não implementa domínio financeiro nem PWA.                                                                                              |
| 1 — Identidade                 | Em andamento | 29/12/2026  | —          | Alteração de e-mail, perfil, palavra-passe, 2FA e infraestrutura de preferências concluídos e validados na `main`. Run 119 aprovado: 83 testes/345 assertions; jobs SQLite e MySQL 8.4 aprovados. Restam interfaces e persistência das preferências individuais: moeda, fuso horário, aparência, visualização inicial de Transações e visibilidade global dos valores. |
| 2 — Contas/categorias          | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 3 — Operações                  | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 4 — Liquidações                | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 5 — Parcelamentos/recorrências | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 6 — Cartões/estrutura          | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 7 — Cartões/operações          | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 8 — Rota Financeira            | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 9 — Dashboard/relatórios       | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |
| 10 — PWA/qualidade             | Por iniciar  | Por definir | —          | —                                                                                                                                                                                                                                                                                                                                                                      |

## 6. Bloqueios e decisões

Registar apenas bloqueios que impeçam uma tarefa ou alterem o planeamento.

| Data | Sprint/tarefa | Bloqueio ou decisão | Resolução | Estado |
| ---- | ------------- | ------------------- | --------- | ------ |
| —    | —             | Nenhum registado    | —         | —      |

## 7. Fora do âmbito da V1

- Notificações, lembretes e push.
- Escritas financeiras offline.
- Aplicação nativa React Native/Expo.
- Experiência desktop redesenhada em detalhe.
- Investimentos, património líquido e construtor livre de relatórios.
- Integrações externas para obter catálogo de moedas.

## 8. Regra de continuidade

No início de cada sessão de desenvolvimento:

1. Consultar este cronograma e identificar o primeiro item não concluído da sprint ativa.
2. Ler os documentos normativos relevantes para a tarefa.
3. Declarar o escopo e os critérios de aceitação antes de alterar código.
4. Implementar apenas o escopo aprovado.
5. Executar os testes e verificações aplicáveis.
6. Atualizar este documento e a documentação normativa afetada.
7. Marcar [x] apenas após validação real e integração na `main`.

**Trabalho atual:** Sprint 1A.6 — validação responsiva e acessibilidade em curso. O laboratório visual foi aprovado; `npm run check`, `npm run types:check` e `npm run build` passaram após correção de formatação. As oito larguras de referência (375, 430, 600, 640, 768, 900, 1023 e 1024 px) foram inspecionadas visualmente, incluindo os temas claro e escuro. A bottom bar dinâmica — oculta na rolagem descendente e reapresentada na ascendente — foi validada no navegador e aprovada pelo utilizador em 30/12/2026. Permanecem por validar teclado/foco, acessibilidade e comportamento dos componentes interativos nos limites do viewport. A integração na `main` continua pendente e depende de autorização explícita.

### Registo de aprovação — Design System (29/12/2026)

- [x] Consolidação documental das decisões do Design System aprovada formalmente pelo utilizador.
- [x] Sprint 1A.1 — auditoria de referências e especificações (concluída documentalmente e aprovada em 29/12/2026).
- [~] Sprint 1A.2 — especificação e implementação do Design System (proposta, validação visual e checks técnicos aprovados; integração na `main` pendente).

**Limite de autorização:** a aprovação da proposta autoriza a implementação dos tokens aprovados. Não autoriza alterações de migrations, componentes, layouts ou integração na `main`.

### Registo de aprovação — Sprint 1A.3 e 1A.4 (29/12/2026)

- [x] Sprint 1A.3 — Layout Master responsivo: aprovação visual do utilizador após revisão das capturas mobile, tablet e desktop; integração na `main` pendente.
- [x] Sprint 1A.4 — auditoria inicial e decisões de catálogo: aprovação formal do utilizador.
- [~] Sprint 1A.4 — implementação da biblioteca: demonstrada no laboratório visual e aprovada visualmente pelo utilizador em 30/12/2026; permanece pendente fechar os checks aplicáveis e a integração na `main`.

Decisões aprovadas para 1A.4: Sheet/Drawer como padrão para formulários e ações contextuais mobile; Dialog para confirmações e diálogos compactos; Tabs incluído no catálogo base; FormField como composição comum de label, controlo, ajuda e erro.

### Registo de acompanhamento — experiência de Definições (30/12/2026)

- [~] Página de Definições acessada por «Mais»: identificada necessidade de revisão responsiva, sobretudo entre 600 e 1023 px. A proposta provisória de navegação horizontal/por grelha foi aceite para continuidade, mas não representa aprovação final da página.
- [ ] Rever navegação interna, hierarquia, formulários e adaptação mobile/tablet no laboratório visual da 1A.5 e validar na 1A.6.
- [ ] Rever em conjunto com a Sprint 1 os fluxos funcionais de Perfil, Segurança, Preferências e Aparência, evitando duplicar trabalho entre a fundação visual e a implementação funcional.

### Registo de planeamento — página Mais (30/12/2026)

- [x] Referência visual recebida e direção geral identificada: cabeçalho, navegação segmentada, grupos de opções, ícones e integração com a navegação inferior.
- [ ] Aprovar arquitetura final dos grupos e destinos da página.
- [ ] Implementar a interface Mais após a estabilização da biblioteca e do laboratório visual.
- [ ] Validar responsividade e navegação em mobile/tablet e adaptação desktop.
- [ ] Ligar apenas destinos funcionais existentes; não simular funcionalidades não implementadas.

- [~] Revisão responsiva inicial da biblioteca (30/12/2026): ajustes registados em SectionHeader, Select, DialogFooter, Checkbox, DropdownMenu e Sheet. A validação local e visual continua pendente; não marcar como concluída antes dos testes em 375, 430, 600, 640, 768, 900, 1023 e 1024 px.

### Registo de aprovação — padrão visual da página Mais (30/12/2026)

- [x] Direção visual aprovada: cabeçalho compacto, tabs segmentadas Gerir/Geral/Sobre, lista vertical com ícones Lucide, divisórias subtis e bottom bar global.
- [x] Especificação incorporada em `docs/03-interface.md`; não manter documento separado para esta página.
- [x] Âmbito funcional preservado: apenas destinos V1 já definidos; Cartões não é duplicado; não criar Tags, Objetivos ou páginas institucionais como funcionalidades disponíveis sem aprovação e implementação próprias.
- [ ] Implementação da página Mais — permanece planeada para depois de 1A.4, 1A.5 e 1A.6.
- [ ] Revisão responsiva da experiência de Definições — continua como tarefa separada, a validar no laboratório visual e na 1A.6.

A aprovação fecha a direção visual e a organização em três separadores, mas não antecipa a implementação nem altera a sequência das etapas de fundação.

### Registo de implementação — página Mais

- [~] Criada a rota autenticada `/more` e a página Inertia `resources/js/pages/more.tsx`.
- [~] Implementados os separadores Gerir/Geral/Sobre com o ToggleGroup Radix já existente no projeto.
- [~] Separador Geral ligado às páginas existentes de Preferências, Perfil, Segurança e Aparência.
- [~] Ligação Mais adicionada à navegação inferior mobile/tablet; a entrada direta na sidebar desktop foi removida e o acesso ao hub passa pela ação «Settings/Definições» do menu do utilizador.
- [ ] Gerir aguarda as páginas reais de Contas e Categorias; Sobre aguarda conteúdo institucional aprovado.
- [ ] Executar checks finais e validar visualmente a navegação e os destinos em mobile/tablet/desktop. A implementação não está concluída até estes gates passarem.

### Ajuste de navegação desktop — página Mais (30/12/2026)

- [x] Removido «Mais» da navegação principal da sidebar desktop.
- [x] A ação «Settings/Definições» existente no menu do utilizador passa a abrir `/more`, preservando o acesso às opções de Perfil, Segurança, Preferências e Aparência através do hub.
- [x] Navegação inferior mobile/tablet mantida sem alterações.
- [ ] Validar visualmente o acesso no desktop e confirmar que os destinos internos continuam funcionais.

### Registo de aprovação — Laboratório visual (30/12/2026)

- [x] Laboratório visual da Sprint 1A.5 revisto no navegador e aprovado visualmente pelo utilizador.
- [x] Demonstração dos componentes, tokens e estados aceite como referência de inspeção da fundação visual.
- [x] `npm run types:check` passou e `npm run build` passou na execução local reportada pelo utilizador.
- [x] Corrigir a formatação reportada por `npm run check` e confirmar execução verde dos checks técnicos.
- [ ] Prosseguir para Sprint 1A.6 — validação responsiva, temas, teclado/foco, acessibilidade e estados nos breakpoints definidos.

A aprovação visual não equivale à conclusão técnica da 1A.5 nem autoriza integração na `main`. A branch de trabalho mantém-se `docs/design-system-decisions-proposal`.

### Ajuste de navegação — bottom bar dinâmica (30/12/2026)

- [x] Implementado recolhimento da bottom bar durante rolagem descendente e reaparecimento durante rolagem ascendente.
- [x] Transição suave de 300 ms, com respeito por `prefers-reduced-motion`.
- [x] Mantida visível no topo e protegida contra recolhimento quando um controlo da navegação tem foco.
- [x] Validar no navegador: direção, estabilidade em pequenos movimentos e suavidade da transição; comportamento aprovado pelo utilizador em 30/12/2026.
- [ ] Validar safe area em dispositivos físicos e navegação por teclado.

### Validação responsiva e bottom bar dinâmica — 30/12/2026

- [x] Inspeção visual do laboratório nas larguras 375, 430, 600, 640, 768, 900, 1023 e 1024 px.
- [x] Confirmada a transição da bottom bar para sidebar desktop no breakpoint de 1024 px.
- [x] Inspeção visual nos temas claro e escuro.
- [x] Bottom bar recolhe na rolagem descendente e reaparece na ascendente, com transição suave; utilizador validou e aprovou o comportamento.
- [x] `npm run check`, `npm run types:check` e `npm run build` passaram após correção de formatação.
- [ ] Prosseguir com teclado, foco, acessibilidade, reduced motion e testes de Dialog, Sheet, Select e SearchableSelect nos limites do viewport.

### Sprint 1A.6 — auditoria inicial de teclado e viewport (30/12/2026)

- [x] Auditoria estática dos wrappers Radix de Dialog, Sheet, Select e Tabs.
- [x] Identificada e removida a desativação explícita de `avoidCollisions` em `SelectContent`, restaurando a prevenção de colisões do Radix.
- [ ] Validar no navegador Select junto aos limites superior/inferior e confirmar reposicionamento.
- [ ] Validar sequência de Tab/Shift+Tab, Enter, Espaço, setas e Escape em Tabs, DropdownMenu, Dialog, Sheet e Select.
- [ ] Validar SearchableSelect com teclado, foco de retorno, leitura por tecnologia assistiva e fecho ao sair do controlo.
- [ ] Confirmar nomes acessíveis, estados disabled e indicadores de foco visível.

A alteração de código foi feita na branch `docs/design-system-decisions-proposal`; a validação interativa permanece pendente de execução local.

## Auditoria pré-integração — correções aplicadas (30/12/2026)

Na revisão remota da branch `docs/design-system-decisions-proposal`, foram corrigidos os seguintes pontos:

- O middleware Inertia deixou de recalcular o idioma de forma independente. O locale é resolvido uma única vez por `SetLocale`; o frontend recebe o identificador BCP 47 (`pt-PT` / `en-GB`) e o Laravel mantém o formato interno (`pt_PT` / `en_GB`).
- A navegação inferior oculta passa a usar `aria-hidden` e `inert`, removendo os seus controlos da árvore de acessibilidade e da ordem de foco durante a animação de recolha.
- A página Mais restaura também o separador Sobre quando recebe `?section=about`.
- Adicionado teste feature para precedência da preferência guardada, resolução por `Accept-Language`, fallback, persistência e rejeição de locale não suportado.
- README alinhado com o estado validado da Sprint 1A.

**Validação CI concluída em 30/12/2026:** no commit `4f97f71da0f211380820382f21e3217446564124`, o GitHub Actions run `52748461285` terminou com sucesso nos dois jobs:

- `ci` (SQLite): sucesso.
- `mysql-84`: sucesso, incluindo backfill/rollback de migrations, concorrência de alteração de e-mail e checks gerais.

A causa do erro PHPStan foi corrigida na origem, normalizando explicitamente as chaves de idiomas suportados para strings antes de as utilizar. O commit seguinte deve preservar esta validação verde.

**Risco Vite Plus — resolvido em 30/12/2026:** a branch utiliza `vite-plus@1.12.0` e Vite 8.4.5, com pnpm 12.6.0 e `pnpm-lock.yaml`. A instalação foi reproduzida com `pnpm install --frozen-lockfile`; `pnpm audit` não encontrou vulnerabilidades conhecidas. Os comandos `pnpm run check`, `pnpm run types:check` e `pnpm run build` passaram localmente. O CI #198 passou nos jobs SQLite e MySQL 8.4. O lockfile foi gerado pelo gestor de pacotes; não foi editado manualmente.

A integração na `main` continua pendente e não foi autorizada. O sucesso do CI nesta branch valida o HEAD testado, mas não satisfaz por si só o critério de integração definido no cronograma.

### Atualização — migração PNPM/Vite+ e validação final (30/12/2026)

- [x] Atualizado `vite-plus` de 1.8.0 para 1.12.0, versão corrigida para o advisory de segurança identificado; Vite atualizado para 8.4.5.
- [x] Migrado o gestor de pacotes frontend de npm para pnpm 12.6.0, com catálogo e overrides em `pnpm-workspace.yaml`.
- [x] Incorporado `pnpm-lock.yaml` gerado pelo pnpm; removido o lockfile npm obsoleto.
- [x] Atualizado o setup e os checks do Composer/CI para utilizar `pnpm install --frozen-lockfile` e comandos pnpm.
- [x] CI #198 aprovado nos dois jobs: SQLite e MySQL 8.4. Inclui checks de frontend, TypeScript, PHPStan, Pint, testes, build e verificações específicas de migration/concorrência no MySQL.
- [x] Validação local confirmada pelo utilizador após sincronização do remoto: instalação congelada; `pnpm audit` sem vulnerabilidades conhecidas; `pnpm run check`, `pnpm run types:check` e `pnpm run build` aprovados.
- [ ] Avaliar aviso não bloqueante de bundle: chunk principal de aproximadamente 611 kB minificado, acima do limite de aviso de 500 kB. Não alterar o limite apenas para ocultar o aviso; avaliar code splitting e carregamento diferido quando houver escopo próprio.
- [ ] Rever diff completo da branch e preparar integração. Não criar PR nem integrar na `main` sem autorização explícita.

**Estado:** migração de dependências e validação técnica concluídas na branch de trabalho. A Sprint 1A e as restantes alterações da branch continuam sem integração na `main`; por isso, os estados globais do cronograma não são automaticamente marcados como concluídos.

### Auditoria i18n — disponibilidade real de locales (30/12/2026)

- [x] Identificada divergência: `en-GB` era apresentado como suportado apesar de não existir catálogo integral nem cobertura completa da interface.
- [x] Removido `en-GB` do registo de locales disponíveis no backend e no frontend; cabeçalho `Accept-Language: en-GB` passa a usar fallback `pt-PT`.
- [x] Bloqueada a persistência de `en-GB` enquanto idioma incompleto, com teste de rejeição.
- [x] Ocultado o seletor de idioma enquanto só existir um locale completo disponível.
- [x] Atualizados `docs/05-estado-e-plano.md` e `docs/11-internacionalizacao-e-localizacao.md`; README alinhado com o estado pendente da Sprint 1A.6.
- [ ] Criar catálogos frontend/backend completos e testes de paridade antes de reativar `en-GB`.
- [ ] Executar validação interativa de teclado, foco e tecnologia assistiva da Sprint 1A.6.

**Estado:** `pt-PT` é o único locale disponibilizado. `en-GB` permanece planeado, mas não é anunciado como funcional até cumprir os critérios de tradução integral.

### Correção de consistência — Mais e Preferências (30/12/2026)

- [x] Removida a entrada autónoma «Aparência» de Mais → Geral; o tema é configurado apenas em Preferências.
- [x] Removida a rota e a página legada de Aparência, evitando dois destinos para a mesma configuração.
- [x] A secção «Idioma» permanece visível em Preferências mesmo quando só existe um locale completo; apresenta o idioma atual e explica a indisponibilidade de outras opções.
- [x] Textos da página Mais migrados para o catálogo Laravel lang/pt_PT/ui.php, mantendo Laravel como fonte única de traduções.
- [ ] Confirmar os checks do CI para o HEAD atualizado e validar visualmente a navegação no browser.

**Limite funcional:** pt-PT continua a ser o único locale completo e selecionável. A secção visível não implica que exista outro idioma para escolher.

### Estratégia de locales — evolução paralela (30/12/2026)

- [x] Os cinco locales aprovados (`pt-PT`, `pt-BR`, `en-GB`, `es-ES`, `fr-FR`) ficam disponíveis em paralelo.
- [x] Seletor de idioma apresenta os cinco locales em Preferências.
- [x] Catálogos Laravel `ui.php` criados para os quatro locales adicionais, alinhados em estrutura com `pt-PT`.
- [x] Teste de Feature confirma a lista aprovada, persistência de locale suportado e paridade de chaves dos catálogos UI.
- [ ] Confirmar CI para o HEAD atualizado e continuar a acrescentar traduções nos cinco idiomas a cada funcionalidade implementada.

**Regra permanente:** não bloquear um locale até à tradução integral de toda a aplicação. Os cinco idiomas evoluem com cada funcionalidade; uma funcionalidade só fica concluída quando todos os cinco catálogos incluem os seus textos, estados, validações e mensagens.
