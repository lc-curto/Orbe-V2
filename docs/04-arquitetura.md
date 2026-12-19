# 04 — Arquitetura

## Direção
Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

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
- React 19;
- TypeScript;
- Inertia.js 3;
- Material UI 9;
- Emotion;
- MySQL 8.4 LTS;
- MUI X Charts Community;
- Laravel Excel para futuras exportações;
- futura aplicação mobile: React Native + Expo + TypeScript.

A documentação oficial consultada para o Laravel React Starter Kit confirma a combinação React 19, TypeScript e Inertia 3. As versões exatas de Laravel, MUI, Emotion, MySQL e bibliotecas auxiliares devem ser validadas por compatibilidade no momento de criar a fundação. Não presumir que todas as versões propostas são automaticamente compatíveis.

## Autenticação
- Web: sessões Laravel.
- Futura API mobile: tokens Sanctum.
- 2FA não obrigatório na primeira versão.
- Aproveitar os fluxos de autenticação do Starter Kit, adaptando-os aos requisitos do produto.

## Frontend
- React + TypeScript + Inertia.
- MUI como biblioteca principal.
- Emotion para estilos.
- Não introduzir React Router, Redux ou Zustand sem necessidade arquitetural demonstrável.
- Não criar design system independente; definir tema MUI e componentes de domínio estritamente necessários.

## Dados financeiros
- Valores armazenados numericamente, nunca como texto formatado.
- Definir precisão e arredondamento no backend antes da implementação.
- Backend calcula saldos, faturas e projeções.
- Frontend apresenta resultados; não duplicar regras financeiras no cliente.

## Rota e read models
Rota calculada no backend/read model. Movimentos e Rota consultam a mesma realidade: um apresenta operações, o outro a evolução do saldo e obrigações consolidadas.

## Qualidade
Testes devem cobrir saldos, pagamentos parciais/múltiplos, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. Aproveitar os workflows de CI do Starter Kit como ponto de partida, validando-os após a adaptação para MUI.

## Sequência técnica
1. Concluir levantamento e pendências críticas.
2. Auditar regras/contratos relevantes do Orbe anterior.
3. Validar versões e compatibilidades oficiais.
4. Definir modelo de domínio, contratos, migrations e read models.
5. Criar o projeto usando o Laravel React Starter Kit oficial.
6. Adaptar a camada visual para MUI 9/Emotion, removendo shadcn/ui e Tailwind se não forem necessários.
7. Validar autenticação, build, testes e CI da fundação.
8. Implementar por áreas, mantendo testes e CI desde o início.

Não iniciar por protótipos paralelos.
