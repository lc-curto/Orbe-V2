
# Orbe V2

Aplicação de gestão financeira pessoal. Este repositório contém a implementação do Orbe V2 e a documentação normativa que orienta decisões de produto, regras financeiras, arquitetura, interface, dados, API e qualidade.

A documentação oficial é a fonte de verdade do projeto. O código deve permanecer alinhado às decisões aprovadas e aos contratos documentados.

---

## Estado atual do projeto

**Fase atual: auditoria pós-fundação e preparação da identidade visual Orbe.**

A documentação normativa foi revisada e consolidada. A stack foi definida e a fundação técnica baseada no Laravel React Starter Kit foi integrada à `main` pela PR #1 em 29/12/2026.

A fundação utiliza a estrutura oficial do Starter Kit, preservando suas ferramentas de frontend, autenticação e desenvolvimento. A identidade visual e os comportamentos funcionais continuam subordinados às especificações próprias do Orbe.

### Stack aprovada

| Camada | Tecnologia |
|---|---|
| Backend | Laravel 13 |
| Linguagem backend | PHP 8.5 |
| Frontend | React 19 |
| Linguagem frontend | TypeScript |
| Integração | Inertia 3 |
| Build e desenvolvimento | Vite |
| Estilização | Tailwind CSS 4 |
| Componentes | shadcn/ui |
| Primitivos de interface | Radix UI |
| Autenticação | Laravel Fortify |
| Banco de dados | MySQL 8.4 LTS |
| Aritmética financeira | Brick Math |
| Testes backend | PHPUnit |

A camada frontend utiliza integralmente a base do Laravel React Starter Kit. MUI e Emotion não fazem parte da stack atual.

A biblioteca de gráficos permanece pendente de seleção para a implementação dos relatórios.

### Validação técnica local

Na fundação integrada foram realizados os seguintes testes:

- Dependências PHP instaladas.
- Dependências frontend instaladas.
- Conexão com MySQL 8.4.13 validada.
- 42 testes automatizados aprovados, com 139 assertions.
- Laravel Pint: 53 arquivos verificados.
- PHPStan: 38 arquivos analisados, sem erros, utilizando limite de memória de 512 MB.
- Verificação TypeScript aprovada.
- Verificação de lint e formatação frontend aprovada.
- Build frontend concluído com sucesso.

A CI do GitHub foi executada com sucesso na `main` após a integração da fundação. Esta validação cobre a fundação técnica, não funcionalidades financeiras.

### Limites da implementação atual

A fundação técnica não representa a implementação funcional do domínio financeiro.

Ainda não foram implementados os módulos funcionais do Orbe, suas migrations de domínio, endpoints de negócio ou efeitos financeiros.

O banco `orbe_v2` foi criado e a conexão validada. A implementação das estruturas de domínio deve respeitar integralmente os documentos normativos.

---

## Documentação oficial

Os documentos abaixo são normativos e devem ser consultados antes de qualquer alteração relevante.

| Documento | Conteúdo |
|---|---|
| [Protocolo Operacional](docs/PROTOCOLO-OPERACIONAL-CHATGPT.md) | Regras de trabalho, continuidade, decisões e execução |
| [01 — Produto](docs/01-produto.md) | Escopo, funcionalidades e decisões de produto |
| [02 — Regras Financeiras](docs/02-regras-financeiras.md) | Regras de domínio e efeitos financeiros |
| [03 — Interface](docs/03-interface.md) | Interface, navegação, componentes e comportamentos |
| [04 — Arquitetura](docs/04-arquitetura.md) | Arquitetura técnica e organização da aplicação |
| [05 — Estado e Plano](docs/05-estado-e-plano.md) | Estado do projeto, fases e decisões consolidadas |
| [06 — API](docs/06-api.md) | Contratos, operações e interfaces de comunicação |
| [07 — Dados e Efeitos Financeiros](docs/07-dados-e-efeitos-financeiros.md) | Modelo de dados e efeitos das operações financeiras |
| [08 — Testes e Qualidade](docs/08-testes-e-qualidade.md) | Estratégia de testes, critérios de aceitação e qualidade |

### Referências complementares

A pasta `docs/referencias/` contém documentação específica dos módulos, referências visuais e materiais auxiliares.

Esses materiais complementam os documentos oficiais, mas não os substituem.

A documentação de compatibilidade com o Mobills é uma referência auxiliar. Não autoriza a reprodução de funcionalidades ou comportamentos que não tenham sido aprovados para o Orbe V2.

As capturas de tela são referências visuais. Devem ser interpretadas em conjunto com as especificações funcionais e decisões normativas.

---

## Hierarquia documental

Em caso de dúvida ou divergência, observar a seguinte hierarquia:

1. Os nove documentos oficiais definem as regras normativas do produto, domínio, arquitetura e qualidade.
2. As referências específicas dos módulos detalham telas, estados, fluxos, componentes, validações e comportamentos.
3. As referências externas e materiais de compatibilidade servem como apoio, sem substituir decisões aprovadas.

Nenhuma referência visual ou externa autoriza, por si só, a introdução de funcionalidades.

---

## Princípios de desenvolvimento

### 1. Fidelidade ao produto

A implementação deve reproduzir o comportamento especificado nos documentos oficiais.

Não criar funcionalidades, fluxos, campos, estados ou regras financeiras por conveniência técnica ou preferência pessoal.

### 2. Separação entre frontend e domínio financeiro

O frontend é responsável pela apresentação, interação e experiência do utilizador.

As regras financeiras e seus efeitos devem permanecer centralizados no backend, conforme os contratos documentados.

Não duplicar cálculos ou regras de domínio no frontend.

### 3. Precisão financeira

Operações monetárias devem respeitar as regras de precisão e representação definidas na documentação.

Não utilizar aritmética de ponto flutuante para cálculos financeiros.

Utilizar Brick Math conforme os contratos e critérios documentados.

### 4. Integridade dos dados

Toda operação com efeitos financeiros deve respeitar as regras de consistência, integridade e concorrência definidas nos documentos oficiais.

Não criar migrations, constraints ou relacionamentos sem verificar o modelo normativo de dados.

### 5. Identidade visual

A interface deve seguir a identidade visual própria do Orbe.

O uso do Starter Kit não significa manter sua aparência genérica.

A implementação deve respeitar os documentos de interface e as referências visuais aprovadas.

### 6. Responsividade

A abordagem é mobile-first, com foco atual em dispositivos móveis e tablets.

A experiência desktop exige desenho próprio e não deve simplesmente reproduzir a interface desktop de produtos de referência.

### 7. Autenticação e segurança

Preservar Laravel Fortify e os fluxos de autenticação aprovados.

Não criar mecanismos paralelos de autenticação ou substituir os fluxos documentados sem decisão explícita.

### 8. Escopo funcional da V1

Não reintroduzir funcionalidades explicitamente retiradas do escopo.

Notificações e lembretes estão descontinuados na V1.

Categorias são planas. Não implementar hierarquia de categorias.

### 9. Qualidade verificável

Uma compilação bem-sucedida não comprova conformidade funcional.

As alterações devem ser validadas pelos testes e critérios definidos em `08-testes-e-qualidade.md`.

### 10. Documentação sincronizada

Alterações que afetem decisões, contratos ou comportamentos devem ser refletidas nos documentos correspondentes.

O código não deve se tornar uma fonte de verdade independente da documentação normativa.

---

## Regras operacionais para agentes e colaboradores

1. Antes de iniciar uma tarefa, ler este README e os documentos oficiais relevantes.
2. Identificar o escopo exato da tarefa.
3. Declarar quais decisões documentadas fundamentam a implementação.
4. Consultar as referências específicas do módulo quando aplicável.
5. Separar comportamento observado, regra aprovada e inferência técnica.
6. Não preencher lacunas documentais com suposições.
7. Não introduzir funcionalidades não aprovadas.
8. Não alterar regras financeiras por conveniência de implementação.
9. Não duplicar regras de domínio no frontend.
10. Não criar migrations ou endpoints que contrariem os contratos documentados.
11. Em caso de conflito documental, interromper a implementação do ponto conflitante e solicitar decisão.
12. Quando uma alteração modificar comportamento aprovado, apresentar impactos e alternativas antes de implementá-la.
13. Atualizar todos os documentos afetados por uma decisão aprovada.
14. Executar os testes aplicáveis e verificar a conformidade antes de concluir a tarefa.

---

## Ambiente de desenvolvimento

### Requisitos

- PHP 8.5.
- Composer 2.
- Node.js 22.
- npm.
- MySQL 8.4.

### Instalação de dependências

```bash
composer install
npm install
```

### Configuração do ambiente

Criar o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Gerar a chave da aplicação:

```bash
php artisan key:generate
```

Configurar as variáveis de conexão MySQL no `.env`, utilizando as credenciais locais do ambiente.

O `.env` não deve ser versionado.

### Banco de dados

O ambiente de desenvolvimento utiliza MySQL 8.4.

A configuração deve respeitar as variáveis definidas em `.env.example`.

Não executar migrations de domínio antes de verificar os documentos normativos de dados e regras financeiras.

### Executar a aplicação

```bash
composer dev
```

### Verificações

Verificação frontend:

```bash
npm run check
```

Verificação TypeScript:

```bash
npm run types:check
```

Build frontend:

```bash
npm run build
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

Verificação integrada:

```bash
composer ci:check
```

---

## Git e organização do trabalho

A branch `main` é a referência principal e deve receber somente alterações revisadas e validadas.

A branch `feat/fundacao-tecnica` concentra a consolidação da fundação técnica.

A branch `docs/stack-starter-kit` contém as atualizações documentais relativas à decisão de adoção integral do frontend do Starter Kit.

Não misturar alterações documentais, fundação técnica e implementação funcional sem revisar o escopo e o estado do Git.

Antes de realizar commit:

```bash
git status
git diff --check
git diff
```

Verificar cuidadosamente se arquivos locais, credenciais, caches ou artefatos gerados estão sendo incluídos.

Não versionar:

- `.env`
- `vendor/`
- `node_modules/`
- `public/build/`
- bancos SQLite locais
- caches gerados
- logs
- credenciais ou segredos

---

## Próximas etapas

1. Concluir a auditoria pós-fundação: rotas, controllers, Fortify, lockfiles, migrations e CI.
2. Revisar separadamente a branch `feat/identity-preferences`, que contém 33 commits ainda não integrados e alterações de identidade/perfil, incluindo uma migration de reservas globais de email.
3. Atualizar e validar os documentos de estado e continuidade após a auditoria.
4. Estabelecer a identidade visual, os tokens, o layout mobile-first e a navegação própria do Orbe.
5. Implementar as quatro preferências persistidas por utilizador, conforme a especificação.
6. Iniciar os módulos financeiros segundo a ordem e os contratos documentados.
7. Criar migrations, serviços, endpoints e testes de domínio somente em conformidade com as especificações oficiais.

---

## Critério de conclusão

Uma tarefa só deve ser considerada concluída quando:

- O comportamento implementado corresponde ao escopo aprovado.
- As regras financeiras e os contratos de dados são respeitados.
- Os estados de interface previstos foram tratados.
- Os testes aplicáveis foram executados.
- As verificações técnicas relevantes foram aprovadas.
- A documentação afetada foi atualizada.
- Não existem alterações colaterais ou arquivos indevidos no commit.

**A documentação oficial permanece a fonte de verdade do Orbe V2.**
