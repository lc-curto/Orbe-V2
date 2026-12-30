# 04 — Arquitetura

## Direção

Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

Este documento define a direção tecnológica e a organização modular do Orbe V2. O modelo relacional e os efeitos financeiros estão em `07 — Dados e efeitos financeiros`; os contratos de transporte estão em `06 — API e contratos`. As regras funcionais permanecem em `01` a `03`.

A fundação do projeto será criada a partir do **Laravel React Starter Kit oficial**, e não de uma instalação Laravel vazia com React/Inertia adicionados manualmente.

Responsabilidades:

- Laravel: regras financeiras, validações, autorização, persistência e cálculos.
- React/TypeScript: estado de interface e apresentação.
- Inertia: integração entre rotas/controllers Laravel e páginas React.
- Tailwind CSS 4: estilos utilitários e responsividade.
- shadcn/ui + Radix UI: componentes de interface e primitivas acessíveis do Starter Kit.
- Read models: fornecer dados derivados e projeções de forma consistente.
- MySQL: persistência transacional.

Uma única fonte de verdade para efeitos financeiros.

## Fundação do projeto — decisão aprovada

Usar o **Laravel React Starter Kit oficial com Inertia** como ponto de partida.

Documentação oficial:

- [Laravel 13 — Starter Kits](https://laravel.com/php/docs/starter-kits)
- [Laravel — React Starter Kit](https://laravel.com/starter-kits)
- [Laravel — Inertia](https://laravel.com/inertia)

O Starter Kit fornece a estrutura inicial Laravel + React + Inertia, TypeScript, Vite e o fluxo de autenticação (registo, login, recuperação de palavra-passe e verificação de email), além de páginas/layouts iniciais e workflows de qualidade. A estrutura gerada deve ser inspecionada e adaptada, não mantida cegamente.

### Adoção do frontend do Starter Kit

O Orbe V2 mantém o frontend fornecido pelo Laravel React Starter Kit oficial: Tailwind CSS 4 para estilos e responsividade, shadcn/ui para componentes e Radix UI para primitivas acessíveis. Esta decisão substitui a direção anterior MUI 9/Emotion, anteriormente aprovada mas não adotada na implementação.

Na adaptação:

- preservar Laravel, React, Inertia, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Radix UI e os fluxos de autenticação úteis;
- adaptar os componentes, layouts e páginas existentes à experiência Orbe definida em 03 — Interface;
- reutilizar componentes do Starter Kit quando o significado e comportamento forem compatíveis;
- não introduzir MUI/Emotion nem manter bibliotecas visuais concorrentes;
- não assumir que o aspeto padrão do Starter Kit substitui as referências e decisões visuais do Orbe;
- rever o CI fornecido pelo Starter Kit e ajustá-lo às ferramentas e comandos efetivamente adotados no projeto.

## Stack aprovada

Direção técnica:

- Laravel 13;
- PHP 8.5, mantendo a linha previamente escolhida; **PHP 8.5.14** era o patch de segurança mais recente desta linha em 20/12/2026. Laravel 13 declara suporte a PHP 8.3–8.6; a linha 8.6 não é adotada automaticamente sem validação de compatibilidade e decisão explícita.
- React 19;
- TypeScript;
- Inertia.js 3;
- Tailwind CSS 4;
- shadcn/ui + Radix UI;
- MySQL 8.4 LTS;
- A biblioteca de gráficos será selecionada durante a implementação dos relatórios, conforme as necessidades funcionais, de acessibilidade e compatibilidade;
- Laravel Excel fica fora da stack V1 enquanto exportação de relatórios não fizer parte do escopo aprovado.
- V1: aplicação web React/TypeScript/Inertia entregue também como PWA instalável.
- Evolução futura: aplicação mobile nativa com React Native + Expo + TypeScript, sem substituir a PWA nem duplicar as regras financeiras.
- A futura aplicação nativa consumirá a mesma API/backend Laravel e respeitará os mesmos contratos, regras de domínio, autorização e fonte única de verdade. A partilha de tipos, validações não sensíveis ao ambiente e lógica de apresentação independente de plataforma poderá ser avaliada; não pressupor partilha de componentes React DOM com React Native.
- React Native/Expo não faz parte do escopo de implementação da V1; manter a arquitetura e os contratos preparados para essa evolução, sem antecipar infraestrutura ou abstrações que não tenham necessidade atual.

A documentação oficial consultada para o Laravel React Starter Kit confirma a combinação React 19, TypeScript e Inertia 3. As versões exatas de Laravel, Tailwind CSS, shadcn/ui, Radix UI, MySQL e bibliotecas auxiliares devem ser validadas por compatibilidade no momento de criar a fundação. Não presumir que todas as versões propostas são automaticamente compatíveis.

## Autenticação

- Web: sessões Laravel.
- Futura API mobile: tokens Sanctum.
- Reutilizar Laravel Fortify, já integrado no Laravel React Starter Kit, para autenticação, recuperação de palavra-passe, verificação de e-mail e autenticação de dois fatores.
- 2FA faz parte da V1 como opção voluntária por utilizador; não é obrigatório para utilizar a aplicação.
- Configurar o mecanismo Fortify com confirmação do código TOTP antes de considerar a ativação concluída e confirmação da palavra-passe para ativar ou desativar a proteção.
- Reutilizar a geração e gestão de códigos de recuperação do Fortify.
- O Fortify fornece backend, rotas e lógica, não a interface visual. Implementar apenas a experiência React necessária para configuração, confirmação, desativação e gestão dos códigos de recuperação. Na auditoria de fundação, confirmar as rotas e funcionalidades efetivamente presentes na versão do Starter Kit fixada; não assumir que cada ecrã já vem incluído.
- Não desenvolver mecanismos próprios de 2FA nem adicionar outra biblioteca de autenticação para esse efeito.

### Perfil de utilizador

- O perfil de acesso da V1 contém apenas nome de apresentação e e-mail.
- Reutilizar os mecanismos de conta do Starter Kit sempre que compatíveis; não criar um subsistema de perfil independente.
- A alteração do e-mail usa um fluxo próprio de pedido e confirmação, distinto da verificação normal de e-mail do Fortify. Exige confirmação da palavra-passe atual, reserva o novo endereço como pendente e mantém o endereço atual como login até à confirmação. O link enviado ao novo endereço é de utilização única e expira em 24 horas; o reenvio invalida a confirmação anterior. A disponibilidade é revalidada na confirmação, que atualiza atomicamente o endereço principal e o estado verificado. O pedido pode ser cancelado ou expirar sem alterar o endereço principal. Fortify continua responsável pelos fluxos normais de autenticação e verificação de e-mail.
- Não introduzir campos pessoais adicionais sem decisão de produto.

## Frontend

- React + TypeScript + Inertia.
- Tailwind CSS 4 como estratégia de estilos e responsividade, conforme a fundação do Starter Kit.
- shadcn/ui como base de componentes, com Radix UI para primitivas acessíveis.
- Preservar e adaptar os componentes, layouts e páginas do Starter Kit quando compatíveis com os requisitos do Orbe.
- Manter uma única identidade visual Orbe nos modos Claro, Escuro e Automático. Os tokens e variantes devem utilizar as convenções do Starter Kit (CSS variables, Tailwind e componentes shadcn/ui), sem criar biblioteca visual concorrente.
- A preferência de aparência persiste por utilizador no backend e sincroniza entre sessões/dispositivos; o estado do browser pode apoiar a aplicação imediata, mas não é a fonte de verdade da preferência autenticada.
- A visibilidade global dos valores persiste por utilizador; os valores começam visíveis e o controlo continua exclusivo do Dashboard. Ocultar valores é regra de apresentação e não altera dados ou cálculos financeiros.
- Garantir que o modo inicial e a hidratação não produzem flash de tema incorreto; alinhar a inicialização do tema, CSS variables e preferência do sistema.
- A paleta escura deve ser desenhada como esquema próprio, preservando hierarquia, cor da marca e semântica de estados; verificar contraste e legibilidade, sem inverter cores mecanicamente.
- Não introduzir React Router, Redux ou Zustand sem necessidade arquitetural demonstrável.
- Não criar um design system independente nem uma camada que replique shadcn/ui; criar componentes de domínio apenas quando houver responsabilidade identificável e repetição real.

### Regras de utilização do frontend do Starter Kit

- **Tailwind como mecanismo de composição:** utilizar classes utilitárias existentes para layout, espaçamento, tipografia, cores e breakpoints. Manter consistência através das variáveis CSS e configuração já adotadas no Starter Kit.
- **shadcn/ui como base, não como limite visual:** reutilizar componentes existentes e adaptar variantes/estrutura quando necessário para reproduzir a interface aprovada. Não preservar automaticamente estilos ou composições genéricos que conflitem com `03 — Interface`.
- **Radix UI:** aproveitar as primitivas de acessibilidade, foco, teclado e interação incorporadas pelos componentes existentes. Não adicionar uma segunda implementação para o mesmo comportamento sem necessidade comprovada.
- **Componentes próprios:** compor componentes existentes e criar componentes React específicos quando encapsularem responsabilidade ou interação do Orbe. Não criar wrappers que apenas renomeiem um componente sem acrescentar comportamento ou semântica.
- **Responsividade:** começar pela disposição mobile aprovada e adaptar para tablet. Utilizar breakpoints e classes responsivas do Tailwind; não usar lógica React para diferenças de layout que CSS consegue resolver. Desktop continua dependente de desenho próprio numa etapa posterior.
- **Tema e estilos:** manter cores, tipografia, superfícies e estados coerentes através das variáveis CSS e tokens do Starter Kit. Evitar valores arbitrários repetidos e estilos concorrentes.
- **TypeScript:** manter tipagem explícita nas props dos componentes próprios e evitar abstrações genéricas sem necessidade funcional.

Referências oficiais:

- [Laravel React Starter Kit](https://laravel.com/starter-kits)
- [Tailwind CSS 4](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/docs)
- [Radix UI](https://www.radix-ui.com/primitives/docs/overview/introduction)

### Composição e reutilização de componentes React

A interface deve ser construída por composição de componentes reutilizáveis. A reutilização é uma orientação de implementação, não uma razão para uniformizar operações que têm significado, campos ou fluxos diferentes.

- **Reutilizar por defeito o que é realmente comum:** partilhar campos, secções, estruturas de apresentação, ações e comportamentos quando mantêm o mesmo significado e contrato de interação. Evitar duplicar marcação, estado e tratamento de erros equivalentes em páginas ou formulários diferentes.
- **Compor em vez de criar um formulário universal:** construir formulários específicos de cada caso de uso a partir de componentes e secções comuns. Não criar um único formulário que conheça todos os tipos de operação nem enchê-lo de condições por tipo, estado ou módulo.
- **Partilhar estruturas de formulário quando os campos e o comportamento coincidem:** por exemplo, receita e despesa comum podem reutilizar a mesma estrutura e os mesmos campos comuns, mantendo as diferenças funcionais explicitamente configuradas. Operações com estrutura própria, como transferência ou despesa de cartão, mantêm os seus formulários específicos, reutilizando elementos comuns aplicáveis.
- **Criação e edição:** quando representam o mesmo caso de uso e têm a mesma estrutura, a edição deve reutilizar o formulário de criação preenchido com os dados existentes, respeitando diferenças de estado e restrições documentadas. Não duplicar um formulário apenas para separar criação de edição.
- **Reutilizar campos com responsabilidade real:** seletores de conta/categoria, montantes, datas e outros elementos podem ser componentes partilhados quando encapsulam comportamento, acessibilidade, apresentação ou integração recorrente. Não criar wrappers que apenas renomeiem um componente existente sem acrescentar valor.
- **Manter o formulário responsável pelo estado de edição:** os componentes de campo recebem valores e callbacks; a composição superior coordena dados do formulário e submissão. Elevar estado apenas quando mais do que um componente precisa de o coordenar. Não duplicar o mesmo valor em estados diferentes.
- **Separar apresentação e operação:** componentes visuais não calculam nem impõem regras financeiras. A preparação do payload/comando pertence à fronteira de submissão; validações e invariantes financeiras continuam no backend.
- **Extrair componentes com base em repetição e coesão:** considerar repetição real, estabilidade do significado e responsabilidade identificável. Não antecipar um catálogo completo de componentes nem criar abstrações preventivas.
- **Preservar a experiência aprovada:** reutilização técnica não autoriza alterar hierarquia, navegação, campos, rótulos, superfícies ou comportamento visual definidos em `03 — Interface`.

A reutilização deve ser avaliada entre módulos e dentro de cada módulo. A semelhança visual, isoladamente, não torna dois componentes semanticamente equivalentes; inversamente, componentes com o mesmo significado e comportamento não devem ser duplicados apenas por aparecerem em páginas diferentes.

Referências oficiais:

- [React — Thinking in React](https://react.dev/learn/thinking-in-react)
- [React — Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React — Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React — Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [shadcn/ui](https://ui.shadcn.com/docs)
- [Radix UI — Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction)

### Orientações técnicas para formulários

- Cada formulário representa um caso de uso concreto; não criar um formulário universal que conheça todos os tipos de operação.
- Usar elementos semânticos HTML (`form`, `label`, `input`, `button`) e associar cada campo ao rótulo, ajuda e mensagem de erro. Os erros devem ser apresentados junto ao campo e comunicados de forma acessível.
- Reutilizar os campos e componentes de formulário disponíveis no Starter Kit quando forem adequados; adaptar composição e variantes sem duplicar controlos equivalentes.
- Escolher componentes de seleção de acordo com volume e comportamento da lista. Listas longas devem permitir pesquisa e tratar carregamento, erro e ausência de resultados.
- Manter no formulário apenas o estado necessário à edição. Não duplicar o mesmo valor em estado local e no gestor do formulário. Ao receber dados iniciais ou mudar de registo, definir explicitamente quando reinicializar o formulário para não apagar alterações do utilizador.
- A validação no cliente serve para feedback imediato; o backend continua a validar obrigatoriamente todos os dados e a aplicar regras financeiras. Mensagens do backend devem ser associadas aos campos quando possível.
- Separar valores editáveis do payload/comando de transporte. Normalizar datas, montantes, identificadores e valores opcionais na fronteira de submissão; não colocar regras financeiras no componente visual.
- Durante a submissão, impedir duplicações acidentais, indicar processamento e preservar os dados introduzidos quando ocorrer erro recuperável. Só fechar o diálogo/navegar após confirmação de sucesso.
- Em formulários dentro de diálogos, ligar a submissão ao evento submit do formulário, permitir teclado e leitores de ecrã, e tratar explicitamente o fecho com alterações não guardadas quando aplicável.
- Para formulários longos ou com vários campos controlados, avaliar React Hook Form. A escolha de biblioteca e validador deve ser confirmada na preparação da fundação, após verificar compatibilidade e evitar dependências redundantes; não introduzir bibliotecas em paralelo sem necessidade.

### Orientações técnicas para diálogos, drawers e folhas inferiores

Utilizar os componentes e primitivas de diálogo/superfície já fornecidos pelo Starter Kit e Radix UI quando cobrirem o comportamento necessário. Não introduzir outra biblioteca apenas para reproduzir padrões já disponíveis.

- **Diálogo:** usar para tarefas focadas que exigem atenção e bloqueiam temporariamente a interação com o fundo. Garantir título, descrição, foco inicial, ciclo de foco, fecho por teclado quando permitido e retorno do foco ao acionador.
- **Drawer/folha inferior:** usar apenas para seletores contextuais compactos quando a referência aprovada assim o exigir. Definir altura máxima, rolagem interna, cabeçalho identificável e ação de fecho; garantir que o conteúdo não fica tapado pelo teclado ou áreas seguras do dispositivo.
- **Confirmação destrutiva:** identificar a operação e consequência com clareza; não substituir confirmações contextuais aprovadas por alertas genéricos.
- **Estado de submissão:** impedir duplo envio, comunicar progresso e preservar valores em caso de erro.

## Frontend: responsabilidades sem monólitos de interface

- Uma página corresponde à composição da experiência descrita em `03 — Interface`; não deve conter toda a lógica de dados, formulários, validações e componentes de todas as suas ações.
- Separar componentes reutilizáveis de interface dos componentes específicos de domínio. Não criar um design system paralelo ao Starter Kit.
- Formulários devem separar estado/experiência de edição da serialização do comando enviado ao backend.
- Hooks de consulta e mutação devem ser específicos do caso de uso ou do contexto; evitar um hook global que conheça todas as páginas.
- Tipos de transporte não substituem regras de domínio no backend.
- Não introduzir Redux, Zustand, React Router ou outra camada global sem necessidade demonstrada.

## Critérios de revisão de qualquer novo ficheiro

Antes de adicionar responsabilidade a um ficheiro existente, verificar:

1. O novo comportamento pertence ao mesmo módulo e à mesma razão de mudança?
2. O ficheiro já coordena mais de um caso de uso ou agregado?
3. Está a misturar domínio, persistência, HTTP, apresentação ou consultas?
4. A alteração cria dependência circular ou acesso a detalhes internos de outro módulo?
5. A responsabilidade pode ser expressa num contrato menor e testável?
6. A extração proposta reduz acoplamento real ou apenas cria fragmentação?

Se um ficheiro começar a concentrar responsabilidades distintas, dividir antes de adicionar mais comportamento. Não usar apenas número de linhas como critério automático; coesão, dependências e razões de mudança são os critérios principais.

## Critérios de aceitação arquitetural

- Cada regra financeira tem um módulo proprietário identificável.
- Cada comando tem um caso de uso explícito e uma fronteira transacional definida.
- Consultas de página não são implementadas em controllers nem espalhadas por componentes React.
- Não existem serviços globais responsáveis por vários domínios.
- Não existem dependências circulares entre módulos.
- A camada de efeitos não é editável nem fonte de verdade.
- Os testes podem verificar regras de domínio sem iniciar a interface.
- A futura aplicação nativa poderá consumir os contratos do backend sem obrigar a partilhar componentes React DOM.

## Auditoria da fundação — baseline e verificação pós-scaffold

A fundação Laravel + React + Inertia foi integrada na `main` durante a Sprint 0. A auditoria técnica da fundação, incluindo rotas, controllers, Fortify, migrations, dependências e workflows, foi concluída em 29/12/2026. O estado, as evidências e as limitações verificadas estão registados em `docs/05-estado-e-plano.md`. Não inferir que todos os fluxos funcionais financeiros já estejam implementados: a auditoria da fundação não equivale à implementação do domínio V1.

### Baseline oficial do Laravel React Starter Kit

A documentação oficial Laravel 13 descreve o Starter Kit React com React 19, TypeScript, Inertia 3, Tailwind 4 e shadcn/ui. O Orbe preserva Laravel/React/Inertia/TypeScript/Vite e adota o frontend incluído no Starter Kit: Tailwind CSS 4, shadcn/ui e Radix UI.

Os Starter Kits usam Fortify como backend headless de autenticação. Os fluxos base documentados incluem registo, login/logout, recuperação de palavra-passe e verificação de e-mail. A autenticação de dois fatores TOTP é suportada e configurada em config/fortify.php. No Orbe, a configuração pretendida exige confirmação TOTP antes da ativação (`confirm=true`) e confirmação da palavra-passe para ativar/desativar (`confirmPassword=true`), conforme as opções suportadas pelo Fortify. A V1 mantém 2FA voluntário. A configuração e as rotas reais foram incluídas na auditoria da Sprint 0; qualquer fluxo 2FA não coberto pela evidência dessa auditoria deve ser confirmado antes da implementação da interface.

Fortify fornece backend, rotas e lógica; a experiência visual é construída com React e os componentes do Starter Kit. A interface tem de cobrir configuração/QR, confirmação TOTP, desafio no login, apresentação/regeneração dos recovery codes e desativação. Não presumir que todos os ecrãs já existem.

Referências oficiais: [Laravel 13 — Starter Kits](https://laravel.com/php/docs/13.x/starter-kits) e [Laravel 13 — Fortify](https://laravel.com/php/docs/13.x/fortify). Fortify fornece backend e rotas; o Starter Kit inclui a interface inicial de autenticação, mas a presença/configuração de cada fluxo deve ser comprovada no código gerado. Estas fontes descrevem a capacidade do framework; não provam qual versão ou conjunto de rotas será gerado no repositório.

### Checklist de auditoria pós-scaffold — referência e evidência

1. **Fixar versões:** registar versões de PHP, Laravel, React, TypeScript, Inertia, Tailwind CSS, shadcn/ui, Radix UI, Vite, MySQL e bibliotecas auxiliares nos lockfiles/ambiente. Não instalar versões flutuantes em produção.
2. **Inventariar rotas:** executar php artisan route:list --except-vendor e php artisan route:list -v; separar rotas web/Inertia, autenticação Fortify e API. Registar método, URI, nome, middleware e controller/action.
3. **Auditar Fortify:** inspecionar config/fortify.php, providers, modelos/migrations de autenticação e middleware; verificar registo, login/logout, reset, verificação/reenvio de e-mail, password confirmation, 2FA enable/confirm/challenge/QR/recovery/disable, rate limiting, CSRF e sessão. Confirmar confirm=true e confirmPassword=true.
4. **Auditar perfil/e-mail:** confirmar que a alteração do e-mail só substitui o endereço de acesso após verificação do novo endereço. Não aceitar automaticamente o fluxo genérico se não cumprir 02.
5. **Adaptar frontend:** adaptar páginas/layouts com Tailwind, shadcn/ui e Radix UI; garantir que não são introduzidas bibliotecas visuais concorrentes.
6. **Auditar CI:** executar os workflows gerados, registar comandos reais e adaptar lint, typecheck, testes e build à stack final.
7. **Registar diferenças:** classificar cada função/rota ausente como configuração, reutilização ou interface React necessária. Não duplicar lógica Fortify nem inventar fluxos financeiros.

O checklist acima foi utilizado na auditoria da Sprint 0. A conclusão e os resultados observados estão registados em `docs/05-estado-e-plano.md`; qualquer nova alteração estrutural deve revalidar apenas os itens afetados, sem repetir a auditoria integral por rotina.

## PWA (Progressive Web App)

A V1 deve ser concebida como uma PWA instalável, mantendo a aplicação web como produto principal e uma única base de código React/TypeScript/Inertia. A instalação é uma forma de acesso à mesma aplicação, não uma aplicação ou cliente financeiro separado. Esta é a primeira etapa da estratégia multiplataforma aprovada: no futuro, o produto poderá evoluir também para uma aplicação nativa com React Native + Expo, consumindo o mesmo backend e os mesmos contratos da API.

### Objetivos

- Permitir instalação no Android, iOS/iPadOS e desktop nos navegadores/plataformas compatíveis.
- Abrir em modo standalone, com nome, ícones e cores do Orbe, respeitando os modos Claro/Escuro/Automático já aprovados.
- Garantir carregamento rápido e uma experiência offline explícita, sem apresentar dados desatualizados como se fossem atuais.
- Manter todas as regras financeiras, autorização e validação no backend Laravel. A PWA não constitui fonte de verdade nem altera os contratos financeiros.

### Fundação técnica

- Implementar Web App Manifest com id, name, short_name, start_url, scope, display: standalone, cores de tema/fundo e ícones adequados, incluindo tamanhos 192×192 e 512×512 e variantes maskable quando aplicável.
- Servir a aplicação exclusivamente por HTTPS em produção.
- Implementar Service Worker com estratégia de atualização previsível e controlo de versões; avaliar Workbox ou integração equivalente com Vite, sem introduzir dependências redundantes.
- Pré-cachear apenas o app shell e recursos estáticos versionados essenciais. Usar cache-first para assets imutáveis. Respostas autenticadas de páginas Inertia, documentos com props de utilizador, rotas privadas e API devem ser network-only e nunca persistidas pelo Service Worker. O fallback offline deve ser uma página estática genérica, sem reutilizar a última página autenticada. Qualquer cache de páginas públicas exige identificação explícita como conteúdo público.
- Não colocar respostas autenticadas, dados financeiros, saldos, transações, faturas, perfil ou respostas da API em cache HTTP/Cache Storage genérico do Service Worker. Para páginas Inertia autenticadas, rotas privadas e respostas da API, o backend deve também enviar cabeçalhos HTTP adequados, incluindo `Cache-Control: no-store, private`, para impedir armazenamento por caches HTTP do navegador/proxies. Definir explicitamente qualquer armazenamento local privado, por finalidade, utilizador, expiração e política de limpeza.
- Ao terminar sessão, limpar dados locais privados e invalidar o contexto local do utilizador; nunca permitir que dados de uma sessão sejam apresentados a outro utilizador no mesmo dispositivo.
- Não considerar IndexedDB ou Cache Storage como armazenamento seguro por si só. Qualquer cache local de dados financeiros exige avaliação de risco, proteção contra exposição por XSS, política de retenção e decisão explícita.

### Comportamento offline e integridade financeira

- Na primeira entrega, garantir abertura da aplicação, apresentação da interface offline e acesso aos recursos estáticos essenciais sem rede. Indicar claramente o estado de ligação e a última sincronização conhecida quando houver dados disponíveis.
- Não permitir criar, editar, pagar, receber, transferir, liquidar faturas ou executar qualquer operação financeira offline na primeira entrega. Não simular sucesso nem alterar saldos localmente.
- Não apresentar informação financeira em cache como atual; se futuramente for aprovado acesso offline de leitura, mostrar data/hora da última sincronização e distinguir dados locais desatualizados.
- Qualquer futura escrita offline exige desenho próprio de outbox durável, chaves de idempotência, confirmação do servidor, deteção/resolução de conflitos, ordenação de operações dependentes, tratamento de falhas e reconciliação com a Rota Financeira. Não implementar sincronização otimista de operações financeiras sem essa especificação.
- A recuperação da ligação deve atualizar os dados a partir do backend; não assumir que o evento online significa que o servidor está acessível.

### Instalação e compatibilidade

- Disponibilizar orientação de instalação contextual: usar o prompt nativo quando suportado e instruções específicas para iOS/Safari e navegadores sem prompt programático. Não insistir nem bloquear o uso web para quem não instalar.
- Testar separadamente Android/Chrome, iOS/Safari (PWA instalada), Windows/Chrome ou Edge e macOS/Safari ou Chrome. Detetar capacidades em runtime e oferecer fallback; não presumir paridade entre plataformas.

### Critérios de aceitação PWA

#### Matriz de plataformas

- **Android + Chrome estável atual:** instalação, abertura standalone, ícones, arranque offline do fallback estático, navegação online e atualização do Service Worker.
- **iOS/iPadOS + Safari estável atual:** Adicionar ao ecrã principal, standalone, safe areas, retoma após suspensão, sessão expirada e recuperação de rede.
- **Windows + Chrome/Edge estáveis atuais:** instalação quando suportada, standalone, atualização e atalho.
- **macOS + Safari/Chrome estáveis atuais:** abertura, manifest, atualização e fallback; instalação apenas onde o sistema/browser disponibilizar.
- A matriz de release regista versões mínimas dos sistemas/navegadores suportados. A compatibilidade contínua usa a versão estável atual e a versão anterior ainda suportada pelo fabricante. Testar em dispositivo físico iOS e Android antes de release; emulação não basta para declarar suporte completo.

#### Critérios verificáveis

- Manifest válido com id, name, short_name, start_url, scope, display standalone, theme_color, background_color e ícones 192×192 e 512×512; variantes maskable quando aplicável.
- HTTPS obrigatório em produção.
- App shell e recursos estáticos essenciais funcionam sem rede; fallback offline é uma página genérica, sem conteúdo privado ou financeiro.
- Service Worker usa cache-first apenas para recursos estáticos versionados e imutáveis. Páginas Inertia autenticadas, props com dados de utilizador, rotas privadas, respostas JSON/API e mutations são network-only e nunca são persistidas em Cache Storage.
- Respostas autenticadas/financeiras enviam Cache-Control: no-store, private. Testes inspecionam Cache Storage e cabeçalhos HTTP para provar a ausência de armazenamento privado.
- Logout e mudança de utilizador limpam estado privado efémero e qualquer armazenamento local explicitamente aprovado. Nunca expor dados da sessão anterior.
- Não permitir criar, editar, pagar, receber, transferir ou liquidar faturas offline. Não simular sucesso, guardar writes para envio automático ou apresentar valores antigos como atuais.
- A recuperação da rede provoca leitura atual do backend; o evento online isolado não prova que o servidor está acessível.
- A atualização do Service Worker não interrompe um formulário/operação em curso, não reenvia automaticamente um comando e não combina HTML novo com assets incompatíveis. Aplicar a nova versão num estado seguro, com fallback/recarga controlada.
- Testar perda/recuperação de rede, sessão expirada, logout, isolamento entre utilizadores, cache, instalação e atualização.

### Referências técnicas e benchmark Mobills

- MDN — [Caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching), [Using Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers), [Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps), [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Best practices](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Best_practices) e [Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).
- web.dev — [Progressive Web Apps](https://web.dev/learn/pwa/progressive-web-apps) e [Getting started](https://web.dev/learn/pwa/getting-started).
- Mobills — [Minhas transações não estão sincronizando](https://ajuda.mobills.com.br/artigo/360052096654-minhas-transacoes-nao-estao-sincronizando-o-que-devo-fazer.html): a documentação descreve a Web como base principal dos dados na nuvem e a necessidade de conectividade para sincronização; também alerta para risco de perda de registos locais ainda não sincronizados ao terminar sessão.
- Limite da evidência: a documentação pública consultada do Mobills descreve uma arquitetura Web/mobile sincronizada, mas não confirma explicitamente que o Mobills Web seja uma PWA instalável nem documenta suporte offline completo. Não assumir essas capacidades sem evidência adicional.
- Valores armazenados numericamente, nunca como texto formatado.
- Aplicar HALF UP / HALF AWAY FROM ZERO explicitamente no backend antes da persistência. Manter a precisão adicional apenas durante o cálculo, com testes de fronteira, sinais negativos e conservação de totais.
- Backend calcula saldos, faturas e projeções.
- Frontend apresenta resultados; não duplicar regras financeiras no cliente.

### Categorias e classificação

- Categorias têm tipo explícito DESPESA ou RECEITA e natureza obrigatória FIXA ou VARIÁVEL. Não existem categorias principais, subcategorias ou relações hierárquicas.
- A natureza pertence à categoria independente; não é herdada de outra categoria.
- Cada movimento de despesa/receita tem obrigatoriamente uma referência a uma categoria ativa compatível com o seu tipo. Não existe categoria sem classificação nem fallback «Sem categoria». Transferências não recebem categoria.
- A natureza fixa/variável do movimento deriva da categoria independente selecionada. Alterar a natureza de uma categoria atualiza a classificação analítica dos movimentos associados, incluindo os históricos, sem alterar efeitos financeiros.
- A estrutura predefinida de categorias é criada uma única vez por utilizador. Não recriar automaticamente categorias que o utilizador tenha editado ou arquivado.
- Categorias arquivadas não podem ser usadas em novas classificações. Os movimentos históricos mantêm as referências originais e continuam incluídos nos relatórios.
- Arquivar uma categoria impede a sua utilização em novos movimentos. A reativação volta a disponibilizá-la para novas classificações.
- Deve existir pelo menos uma categoria ativa de cada tipo (DESPESA e RECEITA); não permitir arquivar ou excluir a última categoria ativa de cada tipo.
- A exclusão definitiva exige ausência de movimentos associados. Nunca apagar movimentos por efeito de exclusão de categorias.
- Reclassificar altera apenas a referência de categoria; não pode modificar valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Os read models devem agregar cada movimento uma única vez por categoria independente, tipo (DESPESA/RECEITA) e natureza (FIXA/VARIÁVEL), sem dupla contagem.

## Relatórios e read models

Os contratos, semântica, fontes e limites dos read models de Reports estão especificados em `07 — Dados e efeitos financeiros`. As regras funcionais dos três relatórios permanecem em `02 — Regras financeiras` e a experiência de utilização em `03 — Interface`.

Este documento mantém apenas a direção arquitetural: os relatórios usam a mesma fonte de verdade financeira, não duplicam pagamentos de faturas como consumo e permitem drill-down para os movimentos de origem. Não implementar cálculos financeiros paralelos no frontend.

## Rota e read models

A semântica funcional da Rota permanece em `02 — Regras financeiras`. A responsabilidade do read model, recomposição retroativa, consistência e materialização estão detalhadas em `07 — Dados e efeitos financeiros`.

O backend devolve a sequência diária calculada; o frontend não recompõe saldos. Não manter snapshots de previsões como fonte de verdade.

## Notificações

Notificações e lembretes estão descontinuados e excluídos do âmbito da V1. Não existe módulo de domínio, serviço de elegibilidade, agendamento, fila, canal, entrega ou integração Push nesta versão. A descontinuação não altera operações, vencimentos, estados, saldos ou regras de liquidação.

## Qualidade

Testes devem cobrir saldos, pagamentos parciais/múltiplos, recebimentos parciais/múltiplos, edição de valores e vencimentos após liquidações, exclusão de compromissos com preservação dos movimentos efetivos, reconfiguração e exclusão de planos parcelados com prestações pagas/parcialmente pagas, liquidações antecipadas e em atraso, recomposição retroativa de dias e meses anteriores, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. Aproveitar os workflows de CI do Starter Kit como ponto de partida, validando-os após a adaptação da interface Orbe sobre o Starter Kit.

## Sequência técnica

1. **Fase 7 — Auditoria final da documentação: concluída em 22/12/2026.** A coerência documental, as referências relativas, o escopo mobile/tablet e o estado das decisões foram revistos. A auditoria complementar formalizou as interfaces secundárias, fechou Relatórios, descontinuou Notificações e consolidou as regras de identificação de compras passadas na reconstrução de cartões. A Rota Financeira foi preservada.
2. **Gate de autorização:** não iniciar criação da fundação sem autorização expressa do utilizador. A conclusão da Fase 7 não constitui essa autorização.
3. **Fundação:** após autorização, criar o projeto a partir do Laravel React Starter Kit oficial; fixar versões e lockfiles.
4. **Auditoria pós-scaffold:** validar rotas reais, Fortify, autenticação, perfil/e-mail e workflows de CI conforme o checklist deste documento.
5. **Adaptação visual:** adaptar o frontend Tailwind/shadcn/ui/Radix do Starter Kit à interface Orbe, preservando a fundação Laravel/React/Inertia.
6. **Prova técnica:** validar migrations/constraints em MySQL 8.4, contratos, testes e CI.
7. **Implementação por áreas:** avançar incrementalmente com testes, sem protótipos paralelos e sem duplicar regras financeiras.

Não iniciar por protótipos paralelos.
