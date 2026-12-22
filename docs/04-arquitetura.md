# 04 — Arquitetura

## Direção
Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

Este documento define a direção tecnológica e a organização modular do Orbe V2. O modelo relacional e os efeitos financeiros estão em `07 — Dados e efeitos financeiros`; os contratos de transporte estão em `06 — API e contratos`. As regras funcionais permanecem em `01` a `03`.

A fundação do projeto será criada a partir do **Laravel React Starter Kit oficial**, e não de uma instalação Laravel vazia com React/Inertia adicionados manualmente.

Responsabilidades:
- Laravel: regras financeiras, validações, autorização, persistência e cálculos.
- React/TypeScript: estado de interface e apresentação.
- Inertia: integração entre rotas/controllers Laravel e páginas React.
- MUI: componentes e tema da interface.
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

### Adaptação obrigatória para MUI
O Starter Kit React oficial inclui Tailwind CSS e shadcn/ui. O Orbe V2 **não adotará shadcn/ui como biblioteca de componentes**: a biblioteca visual principal será Material UI 9 com Emotion.

Na adaptação:
- preservar a fundação Laravel, React, Inertia, TypeScript, Vite e os fluxos de autenticação úteis;
- substituir componentes e padrões visuais shadcn/ui por componentes MUI;
- não misturar duas bibliotecas de componentes;
- remover Tailwind e configurações/dependências associadas se não forem necessárias após a adaptação; não manter uma segunda estratégia de estilização sem motivo concreto;
- substituir as páginas e layouts genéricos do Starter Kit pela experiência Orbe definida em 03 — Interface;
- rever o CI fornecido pelo Starter Kit e ajustá-lo às ferramentas e comandos efetivamente adotados no projeto.

A autenticação e os recursos de conta fornecidos pelo Starter Kit devem ser aproveitados quando compatíveis com os requisitos do Orbe, evitando reimplementar boilerplate. Não adotar automaticamente funcionalidades visuais ou de produto que não façam parte do escopo aprovado.

## Stack proposta
Direção técnica:
- Laravel 13;
- PHP 8.5, mantendo a linha previamente escolhida; **PHP 8.5.14** era o patch de segurança mais recente desta linha em 20/12/2026. Laravel 13 declara suporte a PHP 8.3–8.6; a linha 8.6 não é adotada automaticamente sem validação de compatibilidade e decisão explícita.
- React 19;
- TypeScript;
- Inertia.js 3;
- Material UI 9;
- Emotion;
- MySQL 8.4 LTS;
- MUI X Charts Community;
- Laravel Excel fica fora da stack V1 enquanto exportação de relatórios não fizer parte do escopo aprovado.
- V1: aplicação web React/TypeScript/Inertia entregue também como PWA instalável.
- Evolução futura: aplicação mobile nativa com React Native + Expo + TypeScript, sem substituir a PWA nem duplicar as regras financeiras.
- A futura aplicação nativa consumirá a mesma API/backend Laravel e respeitará os mesmos contratos, regras de domínio, autorização e fonte única de verdade. A partilha de tipos, validações não sensíveis ao ambiente e lógica de apresentação independente de plataforma poderá ser avaliada; não pressupor partilha de componentes MUI/React DOM com React Native.
- React Native/Expo não faz parte do escopo de implementação da V1; manter a arquitetura e os contratos preparados para essa evolução, sem antecipar infraestrutura ou abstrações que não tenham necessidade atual.

A documentação oficial consultada para o Laravel React Starter Kit confirma a combinação React 19, TypeScript e Inertia 3. As versões exatas de Laravel, MUI, Emotion, MySQL e bibliotecas auxiliares devem ser validadas por compatibilidade no momento de criar a fundação. Não presumir que todas as versões propostas são automaticamente compatíveis.

## Autenticação
- Web: sessões Laravel.
- Futura API mobile: tokens Sanctum.
- Reutilizar Laravel Fortify, já integrado no Laravel React Starter Kit, para autenticação, recuperação de palavra-passe, verificação de e-mail e autenticação de dois fatores.
- 2FA faz parte da V1 como opção voluntária por utilizador; não é obrigatório para utilizar a aplicação.
- Configurar o mecanismo Fortify com confirmação do código TOTP antes de considerar a ativação concluída e confirmação da palavra-passe para ativar ou desativar a proteção.
- Reutilizar a geração e gestão de códigos de recuperação do Fortify.
- O Fortify fornece backend, rotas e lógica, não a interface visual. Implementar apenas a experiência React/MUI necessária para configuração, confirmação, desativação e gestão dos códigos de recuperação. Na auditoria de fundação, confirmar as rotas e funcionalidades efetivamente presentes na versão do Starter Kit fixada; não assumir que cada ecrã já vem incluído.
- Não desenvolver mecanismos próprios de 2FA nem adicionar outra biblioteca de autenticação para esse efeito.

### Perfil de utilizador
- O perfil de acesso da V1 contém apenas nome de apresentação e e-mail.
- Reutilizar os mecanismos de conta do Starter Kit sempre que compatíveis; não criar um subsistema de perfil independente.
- Uma alteração do e-mail só substitui o endereço de acesso atual depois da confirmação do novo endereço, aproveitando o fluxo de verificação de e-mail existente.
- Não introduzir campos pessoais adicionais sem decisão de produto.

## Frontend
- React + TypeScript + Inertia.
- MUI como biblioteca principal.
- Emotion para estilos.
- Implementar os modos Claro/Escuro com `colorSchemes` do MUI e CSS theme variables; manter uma única identidade visual e tokens semânticos partilhados entre os dois esquemas.
- Usar o modo `system` do MUI para o modo Automático, acompanhado por `prefers-color-scheme`; expor ao utilizador os rótulos Claro, Escuro e Automático.
- Guardar a escolha (`light`, `dark` ou `system`) como preferência do utilizador no backend, para persistir e sincronizar entre sessões/dispositivos. Não depender apenas do `localStorage` como fonte de verdade da preferência autenticada.
- Persistir no backend a preferência global de visibilidade dos valores por utilizador, disponibilizando-a à interface autenticada e sincronizando-a entre sessões/dispositivos. Para novos utilizadores, o estado inicial é de valores visíveis. O ícone de olho no Dashboard é o controlo de interface para alternar a preferência; não deve existir um controlo equivalente em Preferências. O estado local pode refletir a preferência para interação imediata, mas não será a sua única fonte de verdade.
- Ocultar valores é exclusivamente uma regra de apresentação; não alterar cálculos, dados financeiros, saldos nem respostas financeiras do backend.
- Integrar a preferência persistida com o mecanismo de armazenamento/estado de cor do MUI. Garantir que o modo inicial e a hidratação não produzam flash de tema incorreto; quando aplicável, alinhar `InitColorSchemeScript` e `ThemeProvider` com a mesma predefinição Automático.
- A paleta escura deve ser desenhada como esquema próprio, preservando hierarquia, cor da marca e semântica de estados; verificar contraste e legibilidade, sem inverter cores mecanicamente.
- Não introduzir React Router, Redux ou Zustand sem necessidade arquitetural demonstrável.
- Não criar design system independente; definir tema MUI e componentes de domínio estritamente necessários.

### Regras de utilização do MUI 9

Aplicar as APIs documentadas para a versão 9, sem criar uma camada própria que replique a biblioteca.

- **Tema como fonte visual comum:** cores semânticas, tipografia, espaçamento, breakpoints, superfícies e estados devem partir do tema. Usar os dois color schemes já definidos para Claro/Escuro; não espalhar valores visuais arbitrários pelos componentes.
- **Estilo local:** usar `sx` para ajustes pontuais e responsivos de uma instância. É a opção normal para composição de página e pequenos ajustes; os valores responsivos devem recorrer aos breakpoints do tema.
- **Padrão reutilizado:** quando uma personalização MUI se repetir com significado e contexto próprios, extrair um componente React ou usar `styled()` para uma variante visual reutilizável. Não criar wrappers para cada componente MUI nem abstrações sem repetição real.
- **Personalização global:** usar `theme.components` (`defaultProps`, `styleOverrides` e `variants`) apenas quando a regra deve valer para todas as ocorrências daquele componente. Evitar CSS global como mecanismo normal de personalização.
- **Slots e APIs atuais:** preferir `slots`/`slotProps` e as APIs públicas da versão 9. Não depender de classes internas geradas ou APIs removidas/depreciadas.
- **Layout responsivo:** privilegiar CSS e os valores responsivos de `sx` para mudanças de disposição. Usar `useMediaQuery` apenas quando a lógica ou a estrutura React realmente precisar de mudar; não para alternar margens, larguras ou alinhamentos.
- **Componentes de domínio:** compor componentes MUI existentes para expressar conceitos do Orbe. Criar componentes próprios apenas quando encapsularem uma responsabilidade ou interação de domínio identificável; não reconstruir componentes básicos que o MUI já fornece.
- **TypeScript:** manter tipagem explícita nas props dos componentes próprios e usar module augmentation apenas quando forem acrescentados tokens ou variantes reais ao tema. Evitar alargar tipos do tema para conveniência local.

A versão 9 removeu antigas system props de layout em componentes como `Box`, `Stack`, `Grid` e `Typography`; usar `sx` em vez dessas props. Antes de escolher APIs de componentes, consultar a documentação MUI v9 e não exemplos antigos de versões anteriores.

Referências oficiais:
- [Material UI v9 — Upgrade guide](https://mui.com/material-ui/migration/upgrade-to-v9/)
- [Theming](https://mui.com/material-ui/customization/theming/)
- [How to customize](https://mui.com/material-ui/customization/how-to-customize/)
- [MUI System — Usage e sx](https://mui.com/system/getting-started/usage/)
- [styled()](https://mui.com/system/styled/)

### Composição e reutilização de componentes React

A interface deve ser construída por composição de componentes reutilizáveis. A reutilização é uma orientação de implementação, não uma razão para uniformizar operações que têm significado, campos ou fluxos diferentes.

- **Reutilizar por defeito o que é realmente comum:** partilhar campos, secções, estruturas de apresentação, ações e comportamentos quando mantêm o mesmo significado e contrato de interação. Evitar duplicar marcação, estado e tratamento de erros equivalentes em páginas ou formulários diferentes.
- **Compor em vez de criar um formulário universal:** construir formulários específicos de cada caso de uso a partir de componentes e secções comuns. Não criar um único formulário que conheça todos os tipos de operação nem enchê-lo de condições por tipo, estado ou módulo.
- **Partilhar estruturas de formulário quando os campos e o comportamento coincidem:** por exemplo, receita e despesa comum podem reutilizar a mesma estrutura e os mesmos campos comuns, mantendo as diferenças funcionais explicitamente configuradas. Operações com estrutura própria, como transferência ou despesa de cartão, mantêm os seus formulários específicos, reutilizando os elementos comuns aplicáveis.
- **Criação e edição:** quando representam o mesmo caso de uso e têm a mesma estrutura, a edição deve reutilizar o formulário de criação preenchido com os dados existentes, respeitando as diferenças de estado e as restrições documentadas para a operação. Não duplicar um formulário apenas para separar criação de edição.
- **Reutilizar campos com responsabilidade real:** seletores de conta/categoria, montantes, datas e outros elementos podem ser componentes partilhados quando encapsulam comportamento, acessibilidade, apresentação ou integração recorrente. Não criar wrappers que apenas renomeiem um componente MUI sem acrescentar valor.
- **Manter o formulário responsável pelo estado de edição:** os componentes de campo recebem valores e callbacks; a composição superior coordena os dados do formulário e a submissão. Elevar estado apenas quando mais do que um componente precisa de o coordenar. Não duplicar o mesmo valor em estados diferentes.
- **Separar apresentação e operação:** componentes visuais não calculam nem impõem regras financeiras. A preparação do payload/comando pertence à fronteira de submissão; validações e invariantes financeiras continuam no backend.
- **Extrair componentes com base em repetição e coesão:** considerar repetição real, estabilidade do significado e responsabilidade identificável. Não antecipar um catálogo completo de componentes nem criar abstrações preventivas.
- **Preservar a experiência aprovada:** reutilização técnica não autoriza alterar hierarquia, navegação, campos, rótulos, superfícies ou comportamento visual definidos em `03 — Interface`. A referência Mobills documentada orienta os padrões visuais já aprovados; não deve ser substituída por uma convenção genérica do MUI.

A reutilização deve ser avaliada entre módulos e dentro de cada módulo. A semelhança visual, isoladamente, não torna dois componentes semanticamente equivalentes; inversamente, componentes com o mesmo significado e comportamento não devem ser duplicados apenas por aparecerem em páginas diferentes.

Referências oficiais:
- [React — Thinking in React](https://react.dev/learn/thinking-in-react)
- [React — Passing Props to a Component](https://react.dev/learn/passing-props-to-a-component)
- [React — Sharing State Between Components](https://react.dev/learn/sharing-state-between-components)
- [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [React — Reusing Logic with Custom Hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [MUI — Composition](https://mui.com/material-ui/guides/composition/)
- [MUI — How to Customize](https://mui.com/material-ui/customization/how-to-customize/)
### Orientações técnicas para formulários

- Cada formulário representa um caso de uso concreto; não criar um formulário universal que conheça todos os tipos de operação.
- Usar os elementos semânticos HTML de formulário (`form`, `label`, `input`, `button`) e associar cada campo ao respetivo rótulo, ajuda e mensagem de erro. Os erros devem ser apresentados junto ao campo e também comunicados de forma acessível.
- Usar `TextField` como campo de texto padrão quando adequado. Aproveitar `FormControl`, `InputLabel`, `FormHelperText` e os slots públicos quando for necessária composição mais específica.
- Escolher `Select` para listas curtas e estáveis. Usar `Autocomplete` quando a lista for longa, pesquisável ou carregada de forma assíncrona. Não substituir todos os seletores por Autocomplete sem necessidade.
- Em `Autocomplete`, tratar separadamente o valor selecionado (`value`) e o texto de pesquisa (`inputValue`). Manter estável a referência das opções selecionadas e controlar carregamento, erro e ausência de resultados em pesquisas remotas.
- Manter no formulário apenas o estado necessário à edição. Não duplicar o mesmo valor em estado local e no gestor do formulário. Ao receber dados iniciais ou mudar de registo, definir explicitamente quando reinicializar o formulário para não apagar alterações do utilizador.
- A validação no cliente serve para feedback imediato e prevenção de submissões inválidas; o backend continua a validar obrigatoriamente todos os dados e a aplicar as regras financeiras. Mensagens do backend devem ser associadas aos campos quando possível, sem depender de validação exclusivamente no browser.
- Separar os valores editáveis do formulário do payload/comando de transporte. Normalizar datas, montantes, identificadores e valores opcionais na fronteira de submissão; não colocar regras financeiras no componente visual.
- Durante a submissão, impedir duplicações acidentais, indicar estado de processamento e preservar os dados introduzidos quando ocorrer um erro recuperável. Só fechar o diálogo/navegar após confirmação de sucesso.
- Em formulários dentro de diálogos, manter a submissão ligada ao evento submit do formulário, permitir teclado e leitores de ecrã, e tratar explicitamente o fecho com alterações não guardadas quando aplicável.
- Para formulários longos ou com vários campos controlados, avaliar React Hook Form. A documentação demonstra integração com componentes controlados através de `Controller`/`useController` e validação por schema através de resolvers. A escolha de biblioteca e validador deve ser confirmada na preparação da fundação, após verificar compatibilidade de versões e evitar dependências redundantes; não introduzir Formik ou outra biblioteca em paralelo.
- Não adotar automaticamente MUI X Date Pickers, máscaras ou bibliotecas de campos especializados. Confirmar primeiro os requisitos reais de datas, acessibilidade, localização e interação e verificar se a dependência adicional é necessária.

Referências:
- [MUI — Text Field](https://mui.com/material-ui/react-text-field/)
- [MUI — Select](https://mui.com/material-ui/react-select/)
- [MUI — Autocomplete](https://mui.com/material-ui/react-autocomplete/)
- [MUI — Dialog e formulários](https://mui.com/material-ui/react-dialog/)
- [React Hook Form — integração com componentes controlados](https://react-hook-form.com/get-started)
- [React Hook Form — resolvers e validação por schema](https://react-hook-form.com/docs/useform)

### Orientações técnicas para diálogos, drawers e folhas inferiores

O MUI disponibiliza `Dialog`, `Drawer` e `Snackbar`; não existe necessidade de introduzir uma biblioteca adicional apenas para reproduzir estes padrões. A escolha deve decorrer da função da interação, não apenas da semelhança visual.

- **Dialog:** usar para tarefas focadas que exigem atenção e bloqueiam temporariamente a página, como confirmações de ações financeiras ou seleções de data em formato de diálogo. Também pode alojar formulários quando esse padrão estiver previsto em `03 — Interface`; utilizar a composição `DialogTitle`, `DialogContent` e `DialogActions` e definir largura e rolagem adequadas ao conteúdo. Para conteúdo extenso, decidir explicitamente se a rolagem pertence ao painel (`scroll="paper"`) ou ao documento (`scroll="body"`).
- **Formulários em mobile:** respeitar a decisão visual de `03 — Interface`. Quando estiverem definidos como páginas completas, não os converter em Dialog ou Bottom Sheet por conveniência técnica. O comportamento responsivo deve preservar o padrão aprovado; não generalizar uma única superfície a todos os formulários.
- **Drawer inferior (bottom sheet):** o `Drawer` com `anchor="bottom"` pode servir de base MUI para seletores compactos e contextuais, como a escolha de conta ou categoria observada nas referências Mobills. Deve ser tratado como padrão de superfície inferior, não como navegação principal. Definir altura máxima, rolagem interna, cabeçalho identificável e ação de fecho; garantir que o conteúdo não fica tapado pelo teclado ou pelas áreas seguras do dispositivo.
- **Drawer lateral:** reservar para navegação ou conteúdo suplementar que beneficie de uma superfície lateral. Não o escolher apenas por ser um componente disponível.
- **SwipeableDrawer:** não adotar por defeito. A documentação MUI assinala custo adicional e possíveis limitações de desempenho em dispositivos móveis menos potentes; só considerar gesto de arrasto quando melhorar comprovadamente a interação e depois de testar em dispositivos reais.
- **Snackbar:** usar para feedback breve e não crítico, por exemplo uma confirmação de sucesso após uma operação concluída. Não substituir por Snackbar uma confirmação que exige decisão, nem usar a mensagem transitória como único meio de comunicar um erro importante. O feedback de sucesso não substitui a atualização dos dados apresentados.
- **Confirmações financeiras:** antes de executar uma ação com impacto financeiro relevante ou difícil de reverter, apresentar contexto suficiente e uma ação explícita de confirmação. A confirmação deve descrever o que será efetivado; cancelar não pode produzir efeitos. Não usar uma notificação de sucesso como confirmação prévia.
- **Fecho e estado:** controlar a abertura a partir do contexto responsável pelo fluxo. Tratar explicitamente fecho por botão, Escape e interação com o backdrop, de acordo com o risco da ação e com a consistência dos dados. Se existirem alterações não guardadas, não as descartar silenciosamente.
- **Acessibilidade:** cada superfície modal deve ter título acessível, foco inicial adequado, foco contido enquanto aberta e devolução do foco ao elemento que a abriu (ou a um destino lógico após a conclusão). Disponibilizar uma ação visível para fechar/cancelar. Não marcar como modal uma superfície que permita interação real com o conteúdo de fundo.
- **Empilhamento:** evitar diálogos sobre diálogos e múltiplas superfícies modais simultâneas. Quando um seletor for aberto a partir de um formulário, definir um único fluxo de foco e retorno; não criar uma pilha de modais sem necessidade.
- **Rolagem e viewport:** impedir a rolagem acidental da página de fundo enquanto a superfície modal está aberta. Testar conteúdo longo, teclado virtual, orientação do dispositivo e alturas reduzidas; a rolagem deve ocorrer na região prevista, sem esconder os botões principais.
- **Responsividade:** preferir CSS e breakpoints do tema. Usar `useMediaQuery` apenas quando for necessário alterar o tipo de superfície ou o comportamento React, não apenas a dimensão/estilo.

Aplicação inicial aos padrões observados da Principal:
- seleção de conta e seleção de categoria: drawer inferior compacto, com pesquisa quando a lista o justificar;
- edição de despesa: Dialog, com apresentação de ecrã inteiro em mobile apenas se a densidade do formulário o exigir;
- seletor de data: Dialog adequado ao calendário, com ações explícitas de cancelar e confirmar;
- confirmação de pagamento: Dialog de confirmação antes da operação; após sucesso, feedback breve (por exemplo Snackbar) e atualização do estado da página;
- menu central de criação aprovado: manter o padrão visual e comportamento definidos em 03; não o substituir por um Drawer convencional.

Referências oficiais:
- [MUI — Dialog](https://mui.com/material-ui/react-dialog/)
- [MUI — Drawer](https://mui.com/material-ui/react-drawer/)
- [MUI — Modal e gestão de foco](https://mui.com/material-ui/react-modal/)
- [MUI — Snackbar](https://mui.com/material-ui/react-snackbar/)
- [MUI — Responsive useMediaQuery](https://mui.com/material-ui/react-use-media-query/)
- [W3C — WAI-ARIA Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

## Reaproveitamento aprovado da auditoria do Orbe anterior

O utilizador aprovou o reaproveitamento dos seguintes padrões técnicos do repositório `lc-curto/Orbe`, sem copiar automaticamente entidades, endpoints ou comportamentos funcionais:

- MySQL 8.4 LTS com InnoDB como base transacional.
- Montantes finais em `DECIMAL(19,2)`, aritmética decimal exata, Brick Math e arredondamento HALF UP / HALF AWAY FROM ZERO uma única vez antes da persistência. Até quatro casas decimais são exclusivamente intermédias; `float`/`double` são proibidos.
- Transações atómicas para operações financeiras multi-registo e bloqueios coerentes para validar limites sob concorrência.
- Idempotência para comandos financeiros suscetíveis de repetição.
- Isolamento por utilizador validado no backend em todas as consultas e mutações.
- Separação entre compromissos/operações, liquidações efetivas e efeitos de conta derivados.
- Saldos e projeções derivados dos factos de origem; read models reconstruíveis e reconciliáveis.

A auditoria histórica e a matriz de compatibilidade estão preservadas em [Referência de compatibilidade Orbe anterior e Mobills](referencias/compatibilidade-orbe-mobills.md). Essa referência não prevalece sobre as decisões V2 registadas em 01–08.

A política de timezone da V2 está aprovada e especificada na secção seguinte. A antiga ausência dessa preferência no Orbe anterior é apenas contexto histórico, não uma pendência V2.

Versões consultadas:
- [Laravel 13 — requisitos e versões de PHP](https://laravel.com/php/docs/13.x/releases)
- [PHP — atualização de segurança 8.5.14, publicada em 17/12/2026](https://www.php.net/news/2026-12-17-1/php-8-2-37-php-8-3-38-php-8-4-29-php-8-5-14-and-php-8-6-1-released)

## Timezone e datas civis
- No primeiro acesso, detetar o timezone IANA do dispositivo/navegador e persistir o resultado no perfil do utilizador. Se a deteção não estiver disponível ou devolver um identificador inválido, usar um fallback técnico explícito e solicitar/permitir a escolha em Preferências; não inferir a localização geográfica.
- Expor em Mais → Configurações → Preferências o timezone atual e uma seleção manual pesquisável baseada na lista IANA suportada pelo runtime. Disponibilizar a ação explícita para detetar novamente o timezone do dispositivo.
- O timezone é uma preferência por utilizador, sincronizada entre sessões e dispositivos. Uma mudança de dispositivo, rede ou localização não altera a preferência persistida automaticamente.
- A seleção manual substitui o valor anterior e passa a ser a referência para datas civis, limites de 'hoje', vencimentos e agrupamentos diários da Rota Financeira.
- Guardar timestamps técnicos em UTC. Datas financeiras que representam dias civis (`YYYY-MM-DD`) permanecem datas sem conversão de instante; ao apresentar timestamps, converter usando o timezone persistido do utilizador.
- Alterar o timezone não reescreve timestamps, datas civis, pagamentos, vencimentos ou histórico já persistidos. Afeta apenas a interpretação/apresentação futura dos instantes e os cálculos de calendário que dependem do timezone, com regras explícitas para evitar deslocar obrigações históricas.
- Validar o timezone no backend contra identificadores IANA suportados; não aceitar offsets arbitrários nem valores enviados pelo cliente sem validação.


## Dados financeiros

- Todos os montantes financeiros definitivos são persistidos como `DECIMAL(19,2)`. O backend usa aritmética decimal exata; `float`/`double` e conversões para números binários JavaScript são proibidos no cálculo financeiro.
- Cálculos intermediários podem usar até quatro casas decimais quando necessário. Essas casas adicionais nunca são persistidas como montante definitivo nem expostas na interface ou na API.
- Política canónica de conversão para cêntimos: **HALF UP / HALF AWAY FROM ZERO**. Em caso de empate exato na metade do cêntimo, arredondar afastando o valor de zero, tanto para montantes positivos como negativos.
- O arredondamento ocorre uma única vez, na fronteira em que o cálculo se transforma num montante financeiro definitivo. Não arredondar em cada etapa de uma fórmula. Para evitar duplo arredondamento, não reduzir prematuramente uma expressão intermédia a quatro casas quando isso puder alterar o cêntimo final.
- Para divisões periódicas e distribuição de valores por prestações, usar cálculo em cêntimos inteiros ou quociente e resto, em vez de arredondar cada quociente isoladamente. A soma das prestações deve ser exatamente igual ao saldo distribuído; a diferença residual fica na última prestação, conforme a regra funcional aprovada.
- O backend deve normalizar explicitamente o valor para duas casas antes de persistir. O arredondamento automático do MySQL é uma salvaguarda do tipo de coluna, não substitui a regra de domínio.
- **Biblioteca decimal escolhida: Brick Math (`brick/math`)**, usando `BigDecimal` e `RoundingMode::HalfUp` para os cálculos financeiros. A biblioteca requer PHP 8.2 ou superior, portanto é compatível com Laravel 13 (PHP 8.3 ou superior). Opera com aritmética de precisão arbitrária e tem fallback em PHP puro; GMP ou BCMath podem acelerar os cálculos quando instalados, mas não são requisitos obrigatórios. Isto evita depender de `bcround()`, disponível apenas a partir do PHP 8.4, e mantém o mesmo comportamento em todos os ambientes suportados. Fixar a versão resolvida no `composer.lock` e atualizar dentro das versões estáveis suportadas. Não usar `round()` sobre `float` para valores financeiros. <https://github.com/brick/math> <https://laravel.com/php/docs/13.x/releases> <https://www.php.net/bcround>
- Critérios mínimos de teste: fronteira imediatamente abaixo, exatamente no empate e imediatamente acima do meio cêntimo, para valores positivos e negativos; percentagens e descontos; distribuição de `100,00` por três prestações (`33,33`, `33,33`, `33,34`); soma exata de parcelas; pagamentos parciais, créditos e estornos; e confirmação de que nenhum valor com quatro casas chega à API ou à interface.


## Organização modular e responsabilidades

## Princípio central: módulos coesos, não ficheiros centrais

Cada módulo deve representar uma área de domínio com regras e dados relacionados. Dentro dele, separar comandos, consultas, políticas, persistência e apresentação conforme a necessidade real.

Não criar:
- um `FinancialService`, `TransactionService`, `OrbeService` ou controller que concentre operações de vários domínios;
- um repositório genérico que esconda consultas e regras diferentes;
- um ficheiro de rotas, DTOs, enums, helpers ou hooks que se torne depósito de conceitos sem relação;
- uma camada de abstração apenas para antecipar uma aplicação mobile futura;
- dependências circulares entre módulos.

A granularidade deve ser suficiente para localizar uma regra e testar a sua responsabilidade, sem transformar cada método ou entidade num módulo isolado.

## Módulos de domínio propostos

| Módulo | Responsabilidade exclusiva | Não deve assumir |
|---|---|---|
| Identity & Preferences | Identidade, autenticação, perfil e preferências do utilizador | Regras de movimentos ou cálculos financeiros |
| Accounts | Contas financeiras, ciclo de vida e saldo de abertura | Criar receitas/despesas para ajustar saldo |
| Categories | Categorias independentes, natureza e ciclo de vida | Alterar montantes ou efeitos financeiros |
| Operations | Compromissos de despesas/receitas e respetivo saldo por liquidar | Registar efeitos de conta sem uma liquidação |
| Settlements | Liquidações parciais/múltiplas de operações comuns e prestações fora do cartão, com correções próprias | Gerir pagamentos de faturas de cartão |
| Transfers | Transferências efetivas, atómicas, entre contas | Ser tratadas como receita/despesa ou planeamento futuro |
| Recurrences | Séries e geração idempotente de ocorrências | Executar pagamentos ou gerir saldos de conta |
| Installments | Planos parcelados fora do cartão e reprogramação de prestações | Gerir prestações de compras de cartão |
| Cards & Invoices | Cartões, compras, prestações de cartão, faturas, pagamentos, reversões, estornos e créditos | Registar compras de cartão como saída bancária direta |
| Account Effects | Representação derivada dos efeitos efetivos nas contas | Ser fonte de verdade editável ou receber escrita do frontend |
| Read Models | Consultas e projeções de leitura por área/página | Introduzir regras de negócio ou aceitar mutações |
| Notifications | Elegibilidade e entrega de lembretes, depois de aprovados os parâmetros | Alterar obrigações ou efeitos financeiros |

### Limites entre módulos

1. **Operações, prestações e liquidações:** Operations é responsável pelos compromissos comuns; Installments é responsável pelo plano e pelas prestações; Settlements regista e corrige liquidações tanto de operações comuns como de prestações fora do cartão. Cada liquidação pertence a exatamente uma obrigação. A alteração do compromisso/plano não reescreve liquidações já realizadas.
2. **Transferências:** Transfers é dono do comando e da integridade das duas pernas. Account Effects recebe a representação derivada das duas pernas na mesma transação.
3. **Saldo de abertura:** Accounts é dono do registo de abertura e da sua correção. Account Effects reflete a alteração; não cria uma operação de receita/despesa.
4. **Cartões:** Cards & Invoices é dono da dívida do cartão, pagamentos, alocações, reversões e créditos. Account Effects representa apenas a saída/entrada efetiva na conta bancária quando aplicável.
5. **Recorrências e prestações:** Recurrences gera ocorrências; Operations ou Installments gerem os compromissos resultantes conforme a natureza. Recurrences não liquida nem movimenta contas.
6. **Read Models:** consultam dados de origem e Account Effects; não são donos dos dados operacionais. Uma página pode compor dados de mais de um módulo através de uma consulta explícita, sem transferir a propriedade das regras.

## Organização interna de cada módulo

Adotar uma estrutura por responsabilidade, ajustada ao tamanho real do módulo:

- **Domain:** conceitos, invariantes e políticas puras do domínio, sem dependência de HTTP, Inertia ou MUI.
- **Application/Commands:** casos de uso que coordenam uma intenção explícita, transações e chamadas aos módulos necessários.
- **Queries:** consultas de leitura específicas do módulo.
- **Infrastructure/Persistence:** Eloquent, mapeamentos e detalhes MySQL.
- **Http:** controllers, requests e recursos/serialização do contrato, sem lógica financeira.
- **Tests:** testes da responsabilidade do módulo, próximos da implementação quando a estrutura permitir.

Não é obrigatório criar todas estas pastas em todos os módulos. Criar uma pasta ou classe apenas quando existir uma responsabilidade concreta. Evitar classes de uma única linha sem valor de isolamento.

## Controllers, serviços e ficheiros

- Controllers Inertia/API devem ser finos: autorização de entrada, validação de transporte, invocação do caso de uso/consulta e resposta.
- Um caso de uso representa uma intenção de negócio identificável, não um agrupamento arbitrário de métodos CRUD.
- Uma classe de domínio deve ter uma razão clara para mudar.
- Uma classe não deve coordenar simultaneamente vários agregados não relacionados, formatar respostas HTTP e calcular projeções.
- Requests validam formato e regras de entrada; invariantes financeiras e de propriedade são novamente garantidos no backend no contexto adequado.
- Resources/DTOs definem a fronteira de transporte; não devem tornar-se modelos de domínio.
- Evitar ficheiros com múltiplas classes não relacionadas, enums globais para todos os módulos e helpers globais com regras de domínio.

## Dependências permitidas

- Os módulos podem depender de contratos públicos de outros módulos, nunca de detalhes internos de persistência.
- A direção de dependência deve ser explícita e acíclica.
- Account Effects pode consumir factos confirmados de Settlements, Transfers, Accounts e Cards & Invoices; esses módulos não podem depender de uma tabela de efeitos como fonte de verdade.
- Read Models podem consultar projeções e fontes de origem através de queries/contratos de leitura; não podem chamar comandos para construir uma página.
- O módulo de domínio não depende de Laravel HTTP, Inertia, React, MUI ou APIs do browser.
- A camada React organiza páginas e componentes de interface; não replica invariantes nem aritmética financeira.

## Frontend: responsabilidades sem monólitos de interface

- Uma página corresponde à composição da experiência descrita em `03 — Interface`; não deve conter toda a lógica de dados, formulários, validações e componentes de todas as suas ações.
- Separar componentes reutilizáveis de interface dos componentes específicos de domínio. Não criar um design system paralelo ao MUI.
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
- A futura aplicação nativa poderá consumir os contratos do backend sem obrigar a partilhar componentes React DOM/MUI.

## Auditoria da fundação — baseline e verificação pós-scaffold

A direção arquitetural e o inventário de auditoria estão fechados. A verificação das rotas/controllers executados não pode ser declarada concluída neste repositório: o branch main atual contém documentação, mas ainda não contém composer.json, package.json, routes/, config/fortify.php ou lockfiles. Não inventar a saída de route:list nem afirmar que uma rota específica já existe.

### Baseline oficial do Laravel React Starter Kit

A documentação oficial Laravel 13 descreve o Starter Kit React com React 19, TypeScript, Inertia 3, Tailwind 4 e shadcn/ui. O Orbe preserva Laravel/React/Inertia/TypeScript/Vite, mas substitui shadcn/ui e Tailwind não necessários por MUI 9/Emotion.

Os Starter Kits usam Fortify como backend headless de autenticação. Os fluxos base documentados incluem registo, login/logout, recuperação de palavra-passe e verificação de e-mail. A autenticação de dois fatores TOTP é suportada e configurada em config/fortify.php. No Orbe, a configuração pretendida exige confirmação TOTP antes da ativação (`confirm=true`) e confirmação da palavra-passe para ativar/desativar (`confirmPassword=true`), conforme as opções suportadas pelo Fortify. A V1 mantém 2FA voluntário. A configuração e as rotas reais ainda terão de ser verificadas após o scaffold.

Fortify fornece backend, rotas e lógica; não entrega a experiência MUI do Orbe. A interface tem de cobrir configuração/QR, confirmação TOTP, desafio no login, apresentação/regeneração dos recovery codes e desativação. Não presumir que todos os ecrãs já existem.

Referências oficiais: [Laravel 13 — Starter Kits](https://laravel.com/php/docs/13.x/starter-kits) e [Laravel 13 — Fortify](https://laravel.com/php/docs/13.x/fortify). Fortify fornece backend e rotas; o Starter Kit inclui a interface inicial de autenticação, mas a presença/configuração de cada fluxo deve ser comprovada no código gerado. Estas fontes descrevem a capacidade do framework; não provam qual versão ou conjunto de rotas será gerado no repositório.

### Checklist obrigatório quando a fundação for criada

1. **Fixar versões:** registar versões de PHP, Laravel, React, TypeScript, Inertia, MUI, Emotion, Vite, MySQL e bibliotecas auxiliares nos lockfiles/ambiente. Não instalar versões flutuantes em produção.
2. **Inventariar rotas:** executar php artisan route:list --except-vendor e php artisan route:list -v; separar rotas web/Inertia, autenticação Fortify e API. Registar método, URI, nome, middleware e controller/action.
3. **Auditar Fortify:** inspecionar config/fortify.php, providers, modelos/migrations de autenticação e middleware; verificar registo, login/logout, reset, verificação/reenvio de e-mail, password confirmation, 2FA enable/confirm/challenge/QR/recovery/disable, rate limiting, CSRF e sessão. Confirmar confirm=true e confirmPassword=true.
4. **Auditar perfil/e-mail:** confirmar que a alteração do e-mail só substitui o endereço de acesso após verificação do novo endereço. Não aceitar automaticamente o fluxo genérico se não cumprir 02.
5. **Adaptar frontend:** remover shadcn/ui e Tailwind não utilizados; substituir páginas/layouts por MUI; garantir que não permanecem bibliotecas concorrentes nem dois sistemas de tokens.
6. **Auditar CI:** executar os workflows gerados, registar comandos reais e adaptar lint, typecheck, testes e build à stack final.
7. **Registar diferenças:** classificar cada função/rota ausente como configuração, reutilização ou interface MUI necessária. Não duplicar lógica Fortify nem inventar fluxos financeiros.

A ausência atual do código-fonte gerado é uma dependência de execução pós-scaffold, não uma decisão arquitetural em aberto e não impede o fecho documental da Fase 6.

## PWA (Progressive Web App)

A V1 deve ser concebida como uma PWA instalável, mantendo a aplicação web como produto principal e uma única base de código React/TypeScript/Inertia. A instalação é uma forma de acesso à mesma aplicação, não uma aplicação ou cliente financeiro separado. Esta é a primeira etapa da estratégia multiplataforma aprovada: no futuro, o produto poderá evoluir também para uma aplicação nativa com React Native + Expo, consumindo o mesmo backend e os mesmos contratos da API.

### Objetivos
- Permitir instalação no Android, iOS/iPadOS e desktop nos navegadores/plataformas compatíveis.
- Abrir em modo standalone, com nome, ícones e cores do Orbe, respeitando os modos Claro/Escuro/Automático já aprovados.
- Garantir carregamento rápido e uma experiência offline explícita, sem apresentar dados desatualizados como se fossem atuais.
- Integrar notificações push apenas após fechar os parâmetros de notificações da V1 e verificar suporte por plataforma.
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

### Instalação, notificações e compatibilidade
- Disponibilizar orientação de instalação contextual: usar o prompt nativo quando suportado e instruções específicas para iOS/Safari e navegadores sem prompt programático. Não insistir nem bloquear o uso web para quem não instalar.
- Pedir permissão de notificações apenas após ação explícita e contexto compreensível do utilizador. Não pedir permissão no primeiro carregamento.
- Web Push requer Service Worker, subscrição explícita e suporte do navegador/plataforma. Em iOS/iPadOS, considerar que notificações web push dependem de a aplicação estar adicionada ao ecrã inicial e de versões compatíveis do sistema.
- O conteúdo de notificações financeiras deve minimizar dados sensíveis no ecrã bloqueado; preferir mensagens genéricas sem montantes, nomes de credores ou detalhes de transações.
- Testar separadamente Android/Chrome, iOS/Safari (PWA instalada), Windows/Chrome ou Edge e macOS/Safari ou Chrome. Detetar capacidades em runtime e oferecer fallback; não presumir paridade entre plataformas.

### Critérios de aceitação PWA

#### Matriz de plataformas

- **Android + Chrome estável atual:** instalação, abertura standalone, ícones, arranque offline do fallback estático, navegação online e atualização do Service Worker.
- **iOS/iPadOS + Safari estável atual:** Adicionar ao ecrã principal, standalone, safe areas, retoma após suspensão, sessão expirada e recuperação de rede. Push só é considerado quando a plataforma suportar e a decisão de produto existir.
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
- Push não é requisito de aceitação da PWA base enquanto canais e parâmetros de lembretes não forem decididos. A ausência de suporte não compromete a funcionalidade web.

### Referências técnicas e benchmark Mobills
- MDN — [Caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching), [Using Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers), [Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps), [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Best practices](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Best_practices) e [Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).
- web.dev — [Progressive Web Apps](https://web.dev/learn/pwa/progressive-web-apps) e [Getting started](https://web.dev/learn/pwa/getting-started).
- Mobills — [Como habilitar notificações do navegador?](https://ajuda.mobills.com.br/artigo/8317667219995-como-habilitar-notificacoes-do-navegador.html): a documentação confirma notificações do Mobills Web através das permissões do navegador.
- Mobills — [Minhas transações não estão sincronizando](https://ajuda.mobills.com.br/artigo/360052096654-minhas-transacoes-nao-estao-sincronizando-o-que-devo-fazer.html): a documentação descreve a Web como base principal dos dados na nuvem e a necessidade de conectividade para sincronização; também alerta para risco de perda de registos locais ainda não sincronizados ao terminar sessão.
- Limite da evidência: a documentação pública consultada do Mobills confirma notificações no navegador e uma arquitetura Web/mobile sincronizada, mas não confirma explicitamente que o Mobills Web seja uma PWA instalável nem documenta suporte offline completo. Não assumir essas capacidades sem evidência adicional.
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
## Notificações e lembretes
- A elegibilidade dos lembretes financeiros é determinada no backend a partir das operações registadas, das datas previstas/vencimentos e do saldo atualmente por liquidar. O frontend não deve reconstruir estes critérios.
- O processamento deve considerar despesas e receitas pendentes, faturas de cartão com saldo em aberto, recorrências e prestações, conforme o âmbito funcional definido em 02 — Regras financeiras.
- Pagamentos/recebimentos parciais atualizam o montante elegível; liquidação integral, cancelamento ou remoção da obrigação devem impedir o envio de lembretes futuros relativos à obrigação já resolvida/removida.
- Movimentos realizados e transferências entre contas não são fontes de lembretes. Compras com cartão são tratadas através do saldo da fatura, sem duplicação.
- A arquitetura deve permitir configurar canais, janela de antecedência, frequência e preferências por utilizador, mas não escolher nem implementar um canal ou calendário antes da respetiva decisão de produto.
- A estratégia de agendamento, entrega, tentativas e idempotência será definida na consolidação técnica, após fechar canais e regras de envio.

## Qualidade
Testes devem cobrir saldos, pagamentos parciais/múltiplos, recebimentos parciais/múltiplos, edição de valores e vencimentos após liquidações, exclusão de compromissos com preservação dos movimentos efetivos, reconfiguração e exclusão de planos parcelados com prestações pagas/parcialmente pagas, liquidações antecipadas e em atraso, recomposição retroativa de dias e meses anteriores, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. Aproveitar os workflows de CI do Starter Kit como ponto de partida, validando-os após a adaptação para MUI.

## Sequência técnica

1. **Fase 7 — Auditoria final da documentação: concluída em 20/12/2026.** A coerência documental, as referências relativas, o escopo mobile/tablet e o estado das decisões foram revistos. A Rota Financeira foi preservada sem alterações.
2. **Gate de autorização:** não iniciar criação da fundação sem autorização expressa do utilizador. A conclusão da Fase 7 não constitui essa autorização.
3. **Fundação:** após autorização, criar o projeto a partir do Laravel React Starter Kit oficial; fixar versões e lockfiles.
4. **Auditoria pós-scaffold:** validar rotas reais, Fortify, autenticação, perfil/e-mail e workflows de CI conforme o checklist deste documento.
5. **Adaptação visual:** substituir shadcn/ui/Tailwind por MUI 9/Emotion, preservando a fundação Laravel/React/Inertia.
6. **Prova técnica:** validar migrations/constraints em MySQL 8.4, contratos, testes e CI.
7. **Implementação por áreas:** avançar incrementalmente com testes, sem protótipos paralelos e sem duplicar regras financeiras.

Não iniciar por protótipos paralelos.
