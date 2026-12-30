# Página Mais — especificação visual aprovada

**Estado:** direção visual aprovada pelo utilizador em 30/12/2026.  
**Referência:** captura mobile fornecida pelo utilizador em 30/12/2026.  
**Implementação:** planeada após a conclusão das etapas de fundação visual 1A.4, 1A.5 e 1A.6.  
**Âmbito:** estrutura de navegação e apresentação. Não autoriza a criação de funcionalidades ou regras de domínio novas.

## 1. Princípio visual

A página Mais adota a organização visual da referência: cabeçalho compacto, navegação segmentada no topo, lista vertical de opções com ícones Lucide, divisórias subtis e bottom bar global persistente.

A referência orienta composição, hierarquia e interação. Não copiar identidade, cores, ícones proprietários ou elementos exclusivos da aplicação de origem. Aplicar a identidade Orbe, os tokens semânticos aprovados e os temas Claro/Escuro/Automático.

## 2. Cabeçalho

- Título: **Mais opções**.
- Acesso a Preferências/Definições e Ajuda apenas quando os respetivos destinos estiverem implementados e definidos.
- Não introduzir ações sem destino funcional.
- O cabeçalho deve respeitar safe areas e não sobrepor o conteúdo.

## 3. Navegação segmentada

Três separadores, nesta ordem:

1. **Gerir**
2. **Geral**
3. **Sobre**

O separador ativo deve ser inequívoco por texto, contraste e indicador visual; não depender apenas da cor. A interação deve suportar teclado, leitores de ecrã e estados de foco visíveis, usando o componente Tabs baseado em Radix UI.

### Gerir

Apresenta destinos de gestão já previstos na V1:

- **Contas** — gestão de contas ativas e acesso a contas arquivadas.
- **Categorias** — gestão de categorias de Despesas e Receitas.

**Cartões não deve ser duplicado nesta lista**, pois permanece como área principal na bottom bar.

Tags e Objetivos não fazem parte do âmbito funcional V1 aprovado e não devem ser apresentados como funcionalidades disponíveis.

### Geral

Apresenta os destinos gerais já previstos na V1:

- **Relatórios** — Despesas, Receitas e Receitas versus Despesas.
- **Preferências** — Aparência, Moeda principal, Fuso horário e Visualização padrão de Transações.
- **Perfil** — nome de apresentação e e-mail de acesso.
- **Segurança** — mecanismos de conta disponibilizados pelo Laravel Fortify.

Cada entrada conduz à rota real correspondente. Não criar uma segunda implementação de Perfil, Preferências ou Segurança dentro da página Mais.

### Sobre

Separador reservado a informação institucional e de suporte do Orbe. Só apresentar entradas quando existirem conteúdo, rota e âmbito aprovados. Não inventar páginas de Ajuda, Documentação, Privacidade ou Termos nem apresentar links quebrados. Até esses destinos estarem definidos, o separador pode apresentar apenas informação institucional efetivamente disponível (por exemplo, nome e versão da aplicação), ou permanecer sem entradas acionáveis, com estado vazio intencional e explicado.

## 4. Linhas de navegação

- Cada linha apresenta ícone Lucide à esquerda e título legível.
- A linha inteira é a área de interação quando existe destino.
- Utilizar divisórias subtis, sem transformar cada linha num cartão.
- Altura e área de toque adequadas a mobile (alvo recomendado de 44–48 px).
- Usar indicador de navegação (chevron) apenas quando ajudar a comunicar que a linha abre outra vista.
- Controlos inline, como switches, só podem ser usados para preferências com comportamento e persistência já definidos. Não adicionar switches decorativos.
- Estados disabled ou indisponíveis devem ser excecionais e explicar a indisponibilidade; preferir não apresentar destinos ainda não implementados.

## 5. Responsividade

- **Mobile:** tabs segmentadas no topo; lista vertical; bottom bar global fixa; respeitar safe area inferior.
- **Tablet:** manter a mesma hierarquia e padrão, ajustando largura, espaçamento e dimensões sem introduzir uma sidebar.
- **Desktop (lg, 1024 px ou superior):** preservar a sidebar global do Orbe; a página Mais adapta o conteúdo à área central, sem reproduzir mecanicamente o layout mobile.
- Não permitir scroll horizontal, sobreposição entre tabs, conteúdo e bottom bar, nem perda de foco durante a mudança de separador.

## 6. Regras técnicas e de produto

- Stack: React + TypeScript + Inertia, Tailwind CSS 4, shadcn/ui e Radix UI.
- Tabs: componente partilhado baseado em Radix UI; não criar uma implementação paralela.
- Ícones: lucide-react.
- Cores, tipografia, espaçamento, raios e estados: tokens do Design System Orbe.
- Navegação: usar apenas rotas existentes e nomes gerados/definidos pelo projeto. Não inventar URLs.
- Dados e permissões: cada destino mantém a sua implementação e autorização próprias; a página Mais é apenas um ponto de navegação.
- Tema escuro e claro devem manter a mesma hierarquia e legibilidade.
- Respeitar WCAG 2.2 AA, navegação por teclado, foco visível, reduced motion e nomes acessíveis.

## 7. Critérios de aceitação

- Os três separadores Gerir, Geral e Sobre são apresentados e operáveis.
- O estado ativo é claro e acessível.
- Os destinos V1 definidos acima abrem as páginas existentes corretas.
- Cartões não é duplicado em Mais.
- Não existem links fictícios, rotas inventadas ou funcionalidades simuladas.
- A página funciona em 375, 430, 600, 640, 768, 900, 1023 e 1024 px.
- A bottom bar mantém-se visível em mobile/tablet sem tapar conteúdo.
- A apresentação é coerente em tema claro e escuro.
- Teclado, foco, leitores de ecrã e reduced motion são verificados.
- Testes, lint, TypeScript e build passam antes do gate de aprovação.

## 8. Limites desta aprovação

A aprovação de 30/12/2026 fecha a direção visual e a organização em três separadores. Não aprova novos módulos, dados, endpoints, regras financeiras ou páginas institucionais. A implementação continua sujeita à sequência do cronograma: concluir a biblioteca (1A.4), laboratório visual (1A.5) e validação de responsividade/qualidade (1A.6) antes de implementar a página Mais.
