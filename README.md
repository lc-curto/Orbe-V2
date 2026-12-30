# Orbe V2

Aplicação de gestão financeira pessoal. Este repositório contém a implementação do Orbe V2 e a documentação normativa que orienta decisões de produto, regras financeiras, arquitetura, interface, dados, API e qualidade.

A documentação oficial é a fonte de verdade do projeto. O código deve permanecer alinhado às decisões aprovadas e aos contratos documentados.

---

## Estado atual do projeto

**Frente visual atual: Sprint 1A — Fundação Visual.** As tarefas 1A.1 a 1A.5 foram implementadas e validadas visualmente na branch `docs/design-system-decisions-proposal`. A tarefa 1A.6 está parcialmente concluída: a auditoria estática dos wrappers Radix e a correção de colisões do Select foram feitas, mas a validação interativa de teclado, foco, tecnologia assistiva e limites do viewport continua pendente. A integração na `main` permanece sujeita à revisão e autorização explícita. A Sprint 1 funcional continua em paralelo conforme as suas dependências.

A fundação técnica Laravel + React + Inertia já está integrada na branch `main`. O trabalho atual consiste em auditar essa fundação, alinhar a documentação ao estado real do repositório e estabelecer uma baseline reproduzível antes de avançar para os módulos financeiros.

A existência da fundação técnica não significa que os módulos funcionais do domínio financeiro estejam implementados. A implementação de contas, categorias, operações financeiras, cartões, faturas, Rota Financeira, Dashboard e relatórios continua sujeita ao cronograma e aos respetivos critérios de aceitação.

### Stack aprovada

| Camada                       | Tecnologia      |
| ---------------------------- | --------------- |
| Backend                      | Laravel 13      |
| Linguagem backend            | PHP 8.5         |
| Frontend                     | React 19        |
| Linguagem frontend           | TypeScript      |
| Integração                   | Inertia 3       |
| Build e desenvolvimento      | Vite Plus       |
| Estilização                  | Tailwind CSS 4  |
| Componentes                  | shadcn/ui       |
| Primitivos de interface      | Radix UI        |
| Autenticação                 | Laravel Fortify |
| Banco de dados de referência | MySQL 8.4 LTS   |
| Aritmética financeira        | Brick Math      |
| Testes backend               | PHPUnit         |

A camada frontend utiliza a base do Laravel React Starter Kit, adaptada às especificações do Orbe. MUI e Emotion não fazem parte da stack atual. A biblioteca de gráficos permanece por selecionar durante a implementação dos relatórios.

### Estado da implementação

**Já integrado na `main`:**

- Fundação Laravel 13 + React 19 + TypeScript + Inertia 3.
- Estrutura inicial de autenticação baseada em Laravel Fortify.
- Estrutura de frontend, componentes e ferramentas de build do Starter Kit.
- Configuração de qualidade e workflows de GitHub Actions.
- Implementação inicial do fluxo próprio de alteração de e-mail e respetivas estruturas de persistência, sujeita à auditoria da Sprint 0.

**Ainda não equivale a funcionalidade financeira concluída:**

- Módulos e operações financeiras da V1.
- Modelo completo de domínio, efeitos financeiros e respetivos read models.
- Interfaces funcionais de contas, categorias, transações, cartões, faturas, Rota Financeira, Dashboard e relatórios.
- Validação integral dos fluxos de conta e preferências definidos nos documentos normativos.
- Validação PWA nos dispositivos e navegadores alvo.

A distinção entre implementado, parcial, pendente e validado deve ser mantida em `docs/05-estado-e-plano.md` e no cronograma `docs/09-cronograma-e-acompanhamento.md`.

### Evidências técnicas disponíveis

- A execução GitHub Actions #64, no commit `f86f033`, terminou com sucesso nos jobs `ci` e `mysql-84` em 29/12/2026. [Consultar execução](https://github.com/lc-curto/Orbe-V2/actions/runs/52589372128).
- O job `ci` executa a suite com SQLite.
- O job `mysql-84` utiliza MySQL 8.4 e executa verificações de migrations/backfill/rollback e a suite de CI.
- A validação registada anteriormente pelo projeto reportou 50 testes e 165 assertions. Este resultado é uma evidência histórica, não substitui a reexecução da baseline no ambiente local atual.
- A auditoria completa da fundação e a confirmação de uma execução local reproduzível fazem parte da Sprint 0.

A aprovação da CI no commit referido não comprova, por si só, que todas as rotas, fluxos de autenticação, constraints, permissões e comportamentos da aplicação estejam conformes com as especificações.

---

## Começar aqui — onboarding de colaboradores

Antes de alterar código, seguir esta ordem:

1. **Este README:** compreender o projeto, a stack, as regras operacionais e o ambiente.
2. **`docs/PROTOCOLO-OPERACIONAL-CHATGPT.md`:** perceber o processo de trabalho, aprovações, continuidade e limites de execução.
3. **`docs/05-estado-e-plano.md`:** confirmar o que está implementado, parcial, pendente e validado.
4. **`docs/09-cronograma-e-acompanhamento.md`:** identificar a tarefa atual, dependências, bloqueios e critérios de conclusão.
5. **Documento normativo da área:** consultar apenas o que corresponde à tarefa — por exemplo, `03-interface.md` para UI, `02-regras-financeiras.md` para domínio financeiro ou `04-arquitetura.md` para arquitetura.
6. **Código existente e testes:** confirmar como a regra está implementada antes de propor alterações.

**Regra de documentação:** os documentos oficiais listados abaixo são a fonte de verdade. Atualizar a secção existente que corresponde à decisão; não criar um novo Markdown para cada tarefa, captura, decisão ou etapa. Criar ficheiros documentais novos apenas quando surgir uma área normativa realmente distinta, sem local adequado nos documentos atuais, e após justificar essa necessidade.

## Documentação oficial

Os documentos abaixo são normativos e devem ser consultados antes de qualquer alteração relevante.

| Documento                                                                          | Conteúdo                                                  |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| [Protocolo Operacional](docs/PROTOCOLO-OPERACIONAL-CHATGPT.md)                     | Regras de trabalho, continuidade, decisões e execução     |
| [01 — Produto](docs/01-produto.md)                                                 | Escopo, funcionalidades e decisões de produto             |
| [02 — Regras Financeiras](docs/02-regras-financeiras.md)                           | Regras de domínio e efeitos financeiros                   |
| [03 — Interface](docs/03-interface.md)                                             | Interface, navegação, componentes e comportamentos        |
| [04 — Arquitetura](docs/04-arquitetura.md)                                         | Arquitetura técnica e organização da aplicação            |
| [05 — Estado e Plano](docs/05-estado-e-plano.md)                                   | Estado do projeto, fases e decisões consolidadas          |
| [06 — API](docs/06-api.md)                                                         | Contratos, operações e interfaces de comunicação          |
| [07 — Dados e Efeitos Financeiros](docs/07-dados-e-efeitos-financeiros.md)         | Modelo de dados e efeitos das operações financeiras       |
| [08 — Testes e Qualidade](docs/08-testes-e-qualidade.md)                           | Estratégia de testes, critérios de aceitação e qualidade  |
| [09 — Cronograma e Acompanhamento](docs/09-cronograma-e-acompanhamento.md)         | Sprints, tarefas, marcos, evidências e bloqueios          |
| [10 — Design System e Fundação Visual](docs/10-design-system-e-fundacao-visual.md) | Identidade visual, tokens, componentes e validação visual |

### Referências complementares

A pasta `docs/referencias/` contém documentação específica dos módulos, referências visuais e materiais auxiliares.

Esses materiais complementam os documentos oficiais, mas não os substituem. As capturas de ecrã são referências visuais e devem ser interpretadas em conjunto com as especificações funcionais e decisões normativas.

---

## Hierarquia documental

Em caso de dúvida ou divergência, observar a seguinte hierarquia:

1. Os documentos oficiais definem as regras normativas do produto, domínio, arquitetura e qualidade.
2. As referências específicas dos módulos detalham telas, estados, fluxos, componentes, validações e comportamentos.
3. As referências externas e materiais de compatibilidade servem como apoio, sem substituir decisões aprovadas.

Nenhuma referência visual ou externa autoriza, por si só, a introdução de funcionalidades.

---

## Princípios de desenvolvimento

### 1. Fidelidade ao produto

A implementação deve reproduzir o comportamento especificado nos documentos oficiais. Não criar funcionalidades, fluxos, campos, estados ou regras financeiras por conveniência técnica ou preferência pessoal.

### 2. Separação entre frontend e domínio financeiro

O frontend é responsável pela apresentação, interação e experiência do utilizador. As regras financeiras e os seus efeitos devem permanecer centralizados no backend, conforme os contratos documentados. Não duplicar cálculos ou regras de domínio no frontend.

### 3. Precisão financeira

Operações monetárias devem respeitar as regras de precisão e representação definidas na documentação. Não utilizar aritmética de ponto flutuante para cálculos financeiros. Utilizar Brick Math conforme os contratos e critérios documentados.

### 4. Integridade dos dados

Toda operação com efeitos financeiros deve respeitar as regras de consistência, integridade e concorrência definidas nos documentos oficiais. Não criar migrations, constraints ou relacionamentos sem verificar o modelo normativo de dados.

### 5. Identidade visual

A interface deve seguir a identidade visual própria do Orbe. O uso do Starter Kit não significa manter a sua aparência genérica. A implementação deve respeitar os documentos de interface e as referências visuais aprovadas.

### 6. Responsividade

A abordagem é mobile-first, com foco em dispositivos móveis e tablets. A experiência desktop exige desenho próprio e não deve simplesmente reproduzir a interface desktop de produtos de referência.

### 7. Autenticação e segurança

Preservar Laravel Fortify e os fluxos de autenticação aprovados. Não criar mecanismos paralelos de autenticação ou substituir os fluxos documentados sem decisão explícita.

### 8. Escopo funcional da V1

Não reintroduzir funcionalidades explicitamente retiradas do escopo. Notificações e lembretes estão descontinuados na V1. Categorias são planas; não implementar hierarquia de categorias.

### 9. Qualidade verificável

Uma compilação bem-sucedida não comprova conformidade funcional. As alterações devem ser validadas pelos testes e critérios definidos em `08-testes-e-qualidade.md`.

### 10. Documentação sincronizada

Alterações que afetem decisões, contratos ou comportamentos devem ser refletidas nos documentos correspondentes. O código não deve tornar-se uma fonte de verdade independente da documentação normativa.

---

## Regras operacionais para agentes e colaboradores

1. Antes de iniciar uma tarefa, ler este README e os documentos oficiais relevantes.
2. Confirmar o estado da branch e o commit de referência.
3. Identificar o escopo exato da tarefa e os critérios de aceitação.
4. Consultar a implementação existente quando a tarefa depender de código.
5. Declarar quais decisões documentadas fundamentam a implementação.
6. Separar comportamento observado, regra aprovada e inferência técnica.
7. Não preencher lacunas documentais com suposições.
8. Não introduzir funcionalidades não aprovadas.
9. Não alterar regras financeiras por conveniência de implementação.
10. Não duplicar regras de domínio no frontend.
11. Não criar migrations ou endpoints que contrariem os contratos documentados.
12. Em caso de conflito documental, interromper apenas o ponto conflitante e solicitar decisão.
13. Atualizar todos os documentos afetados por uma decisão aprovada.
14. Executar os testes aplicáveis e verificar a conformidade antes de concluir a tarefa.
15. Não declarar comandos, testes, alterações locais ou publicação concluídos sem evidência.

---

## Ambiente de desenvolvimento

### Requisitos

- PHP 8.5.
- Composer 2.
- Node.js 22.
- pnpm 12.6.0 (via Corepack).
- MySQL 8.4 para validação de integração e comportamento específico do motor de base de dados.

### Instalação de dependências

Na raiz do repositório:

```bash
composer install
corepack enable
corepack prepare pnpm@12.6.0 --activate
pnpm install --frozen-lockfile
```

O projeto utiliza `pnpm-lock.yaml` e o catálogo definido em `pnpm-workspace.yaml`. Não utilizar `npm install` nem gerar `package-lock.json`; a instalação reproduzível é feita com `pnpm install --frozen-lockfile`.

### Configuração do ambiente

Criar o ficheiro `.env` a partir do exemplo, apenas se ainda não existir:

PowerShell:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Gerar a chave da aplicação, se necessário:

```bash
php artisan key:generate
```

Configurar as variáveis de conexão MySQL no `.env`, utilizando as credenciais locais do ambiente. Nunca substituir um `.env` existente sem verificar o seu conteúdo. O ficheiro `.env` não deve ser versionado.

### Banco de dados

O banco de dados de referência para desenvolvimento e validação de integração é MySQL 8.4. SQLite é utilizado no job `ci` como ambiente complementar, mas não substitui MySQL na validação de constraints, locks, concorrência e diferenças de comportamento do motor.

Não executar migrations de domínio antes de verificar os documentos normativos de dados e regras financeiras. Não executar comandos de instalação que apliquem migrations num ambiente com dados relevantes sem confirmar previamente a configuração e o alvo.

### Executar a aplicação

```bash
composer dev
```

### Verificações disponíveis

Verificação frontend (lint e formatação):

```bash
pnpm run check
```

Verificação TypeScript:

```bash
pnpm run types:check
```

Build frontend:

```bash
pnpm run build
```

Verificação de estilo PHP:

```bash
composer lint:check
```

Análise estática PHP:

```bash
composer types:check
```

Testes automatizados:

```bash
php artisan test
```

Verificação integrada definida pelo projeto:

```bash
composer ci:check
```

Nota: `composer ci:check` executa as verificações frontend, TypeScript, Pint, PHPStan e testes PHP. O build frontend deve ser executado separadamente com `pnpm run build`. O script `composer setup` também executa instalação, configuração e migrations; não o utilizar cegamente num ambiente já configurado.

---

## Git e organização do trabalho

A branch `main` é a referência principal do projeto. O cronograma em `docs/09-cronograma-e-acompanhamento.md` determina a sequência e o estado das tarefas.

Antes de começar:

```bash
git status --short --branch
git fetch origin
git rev-list --left-right --count HEAD...origin/main
```

Sincronizar apenas quando a árvore de trabalho estiver limpa e a relação entre as branches permitir avanço rápido:

```bash
git pull --ff-only origin main
```

Antes de commit:

```bash
git status
git diff --check
git diff
```

Verificar cuidadosamente se ficheiros locais, credenciais, caches ou artefactos gerados estão a ser incluídos.

Não versionar:

- `.env`
- `vendor/`
- `node_modules/`
- `public/build/`
- bancos SQLite locais
- caches gerados
- logs
- credenciais ou segredos

Após publicação, confirmar o commit remoto e o resultado dos workflows aplicáveis.

---

## Próximas etapas

A sequência oficial é a definida em `docs/09-cronograma-e-acompanhamento.md`. A Sprint 0 está concluída. A frente visual atual é a Sprint 1A — Fundação Visual, validada na branch `docs/design-system-decisions-proposal`. A integração na `main` permanece pendente de auditoria final e autorização explícita. A validação local reportada pelo utilizador não deve ser confundida com CI no HEAD remoto. A Sprint 1 funcional continua em paralelo, seguindo as suas dependências documentadas.

O próximo trabalho é concluir a revisão pré-integração, resolver os bloqueios identificados, confirmar a execução de CI no HEAD da branch e preparar a proposta de PR. Não efetuar merge na `main` sem autorização explícita.

---

## Critério de conclusão

Uma tarefa só deve ser considerada concluída quando:

- O comportamento implementado corresponde ao escopo aprovado.
- As regras financeiras e os contratos de dados são respeitados.
- Os estados de interface previstos foram tratados, quando aplicável.
- Os testes aplicáveis foram executados e aprovados.
- As verificações técnicas relevantes foram aprovadas.
- A documentação afetada foi atualizada.
- O diff foi revisto e não contém alterações colaterais ou ficheiros indevidos.
- A integração na `main` e a publicação estão confirmadas quando exigidas pelo cronograma.

**A documentação oficial permanece a fonte de verdade do Orbe V2.**
