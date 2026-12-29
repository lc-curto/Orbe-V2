# 10 — Design System e fundação visual

**Estado:** especificação de processo aprovada; decisões visuais detalhadas por validar  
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
- Ícones através da solução já adotada no projeto, a confirmar na auditoria.
- Componentes acessíveis, com semântica e interação de teclado adequadas.

O Starter Kit é uma base técnica. Os seus padrões visuais devem ser adaptados ou substituídos conforme as decisões aprovadas para o Orbe.

## 4. Etapas da Sprint 1A

### 1A.1 — Auditoria de referências e especificações

- [ ] Inventariar referências visuais existentes no repositório e na documentação.
- [ ] Rever as especificações de navegação, páginas, formulários, drawers, diálogos, estados e responsividade.
- [ ] Classificar cada referência como normativa, aprovada, inspiracional ou desatualizada.
- [ ] Identificar decisões já fechadas e lacunas que exigem proposta.
- [ ] Produzir matriz de rastreabilidade entre referências, decisões e componentes.

**Entrega:** inventário e matriz de referências.  
**Gate:** nenhuma decisão visual já aprovada é contradita; lacunas estão identificadas.  
**Aprovação do utilizador:** obrigatória antes da especificação dos tokens.

### 1A.2 — Especificação e implementação do Design System

- [ ] Definir princípios visuais e hierarquia da interface.
- [ ] Definir paletas e tokens semânticos para temas claro e escuro.
- [ ] Definir tipografia, escala, pesos e alturas de linha.
- [ ] Definir espaçamento, dimensões, raios, bordas, sombras e elevação.
- [ ] Definir superfícies, separadores, estados e cores semânticas.
- [ ] Definir ícones e regras de utilização.
- [ ] Definir tokens e convenções de Tailwind CSS 4.
- [ ] Definir variantes e composição dos componentes shadcn/ui.
- [ ] Implementar os tokens no projeto.
- [ ] Documentar exemplos e decisões.

**Entrega:** tokens implementados, documentação e exemplos.  
**Gate:** temas e tokens coerentes, sem valores arbitrários repetidos, e aprovação visual do utilizador.

### 1A.3 — Layout Master responsivo

- [ ] Definir estrutura global da aplicação autenticada.
- [ ] Implementar navegação inferior mobile conforme especificação aprovada.
- [ ] Implementar adaptação para tablet.
- [ ] Definir e implementar comportamento desktop coerente, sem o tornar prioridade de desenho.
- [ ] Implementar cabeçalho, área de conteúdo, menus e pontos de entrada globais.
- [ ] Integrar estados de navegação, foco, ativo e interação.
- [ ] Garantir que o layout não depende de conteúdo financeiro fictício.

**Entrega:** Layout Master integrado e navegável.  
**Gate:** navegação e composição aprovadas em mobile e tablet antes de avançar.

### 1A.4 — Biblioteca e catálogo de componentes

- [ ] Definir e implementar botões e respetivas variantes.
- [ ] Definir campos, labels, mensagens de validação e controlos de formulário.
- [ ] Definir cards, superfícies, listas e divisores.
- [ ] Definir badges, indicadores e estados.
- [ ] Definir dialogs, drawers/bottom sheets e menus.
- [ ] Definir seletores, tabs e controlos de navegação.
- [ ] Definir feedback de sucesso, erro, aviso e carregamento.
- [ ] Validar acessibilidade, teclado, foco e nomes acessíveis.
- [ ] Documentar regras de composição e exemplos.

**Entrega:** catálogo reutilizável implementado.  
**Gate:** componentes essenciais demonstrados e aprovados.

### 1A.5 — Laboratório visual

- [ ] Criar página permanente de demonstração de tokens e componentes.
- [ ] Permitir visualizar temas claro e escuro.
- [ ] Demonstrar estados normal, hover, focus, disabled, loading, erro e sucesso quando aplicáveis.
- [ ] Demonstrar formulários, diálogos, drawers e navegação.
- [ ] Garantir acesso à página apenas no ambiente de desenvolvimento, sem exposição indevida em produção.
- [ ] Manter a página como ferramenta de regressão visual durante as sprints seguintes.

**Entrega:** laboratório visual acessível no ambiente local.  
**Gate:** utilizador consegue rever os componentes no navegador e aprovar o catálogo.

### 1A.6 — Validação responsiva e fecho

- [ ] Validar largura mobile de 375 px.
- [ ] Validar largura mobile de 430 px.
- [ ] Validar tablet de 768 px.
- [ ] Validar tablet de 1024 px.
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
