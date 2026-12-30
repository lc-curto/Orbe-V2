# Sprint 1A.2 — Proposta visual inicial do Design System

**Estado:** aprovada pelo utilizador em 29/12/2026; tokens implementados em `resources/css/app.css`  
**Data:** 29/12/2026  
**Branch:** `docs/design-system-decisions-proposal`  
**Âmbito desta entrega:** proposta de identidade cromática, tokens semânticos e fundação tipográfica/espacial.  
**Aprovação:** os valores e a direção visual desta proposta foram aprovados pelo utilizador em 29/12/2026. A implementação inicial dos tokens foi realizada em `resources/css/app.css`, sem alterações a componentes ou layouts.

## 1. Princípios de desenho

1. **Mobile-first:** hierarquia e legibilidade em 375 px e 430 px; tablet é o segundo alvo.
2. **Informação financeira primeiro:** montantes, descrições, estados e ações devem ter hierarquia inequívoca.
3. **Teal como identidade:** usar a cor primária para ações e foco, não pintar grandes áreas indiscriminadamente.
4. **Semântica consistente:** cores de sucesso, erro e aviso comunicam estados, nunca substituem texto/ícone.
5. **Tema claro/escuro equivalente:** os dois temas devem preservar hierarquia, contraste e significado.
6. **Semântica antes de aparência:** componentes consomem tokens semânticos, não valores HEX avulsos.
7. **Acessibilidade:** WCAG 2.2 AA como mínimo; texto normal com contraste ≥ 4,5:1 e texto grande ≥ 3:1. Controlos, limites e indicadores visuais relevantes devem atingir ≥ 3:1 face às cores adjacentes.

## 2. Paleta cromática candidata

### 2.1. Identidade teal

| Token candidato  | HEX       | Utilização                                |
| ---------------- | --------- | ----------------------------------------- |
| `brand-50`       | `#F0FDFA` | Fundo subtil de destaque                  |
| `brand-100`      | `#CCFBF1` | Seleção suave e realce                    |
| `brand-500`      | `#14B8A6` | Elementos gráficos e estados intermédios  |
| `brand-600`      | `#0F766E` | Primária no tema claro                    |
| `brand-700`      | `#115E59` | Hover/pressed no tema claro               |
| `brand-300-dark` | `#5EEAD4` | Primária no tema escuro                   | \n  | `brand-400-dark` | `#2DD4BF` | Variante/estado hover no tema escuro |
| `brand-900-dark` | `#042F2E` | Texto/ícone sobre primária no tema escuro |

A proposta evita usar o mesmo teal como fundo e texto nos dois temas. No tema claro, o botão primário usa `#0F766E` com texto branco. No tema escuro, usa `#5EEAD4` com texto `#042F2E`.

### 2.2. Neutros

| Token              | Tema claro | Tema escuro |
| ------------------ | ---------- | ----------- |
| `background`       | `#F8FAFC`  | `#0B1220`   |
| `surface`          | `#FFFFFF`  | `#111C2E`   |
| `surface-elevated` | `#FFFFFF`  | `#172438`   |
| `surface-muted`    | `#F1F5F9`  | `#1E293B`   |
| `text-primary`     | `#0F172A`  | `#F1F5F9`   |
| `text-secondary`   | `#475569`  | `#A8B5C7`   |
| `text-tertiary`    | `#64748B`  | `#94A3B8`   |
| `border`           | `#CBD5E1`  | `#334155`   |
| `border-subtle`    | `#E2E8F0`  | `#26364B`   |

### 2.3. Cores semânticas candidatas

| Estado        | Tema claro: texto/ícone | Fundo claro | Tema escuro: texto/ícone | Fundo escuro |
| ------------- | ----------------------- | ----------- | ------------------------ | ------------ |
| Positivo      | `#166534`               | `#F0FDF4`   | `#86EFAC`                | `#052E16`    |
| Negativo/erro | `#B91C1C`               | `#FEF2F2`   | `#FCA5A5`                | `#450A0A`    |
| Aviso         | `#92400E`               | `#FFFBEB`   | `#FCD34D`                | `#451A03`    |
| Informação    | `#1D4ED8`               | `#EFF6FF`   | `#93C5FD`                | `#172554`    |

Os estados financeiros (positivo/negativo) não devem colorir automaticamente o fundo de linhas inteiras. A aplicação deve usar cor com parcimónia e manter sinal, texto e contexto.

## 3. Verificação preliminar de contraste

Rácios calculados pela fórmula WCAG relativa de luminância. São verificações preliminares das combinações de texto/ícone e fundo propostas; não substituem a validação de componentes completos, foco, bordas, gráficos e estados.

| Combinação                                        | Contraste | Resultado para texto normal |
| ------------------------------------------------- | --------: | --------------------------- |
| Branco sobre teal `#0F766E`                       |    5,47:1 | AA                          |
| Branco sobre teal hover `#115E59`                 |    7,58:1 | AAA                         |
| Teal `#0F766E` sobre branco                       |    5,47:1 | AA                          |
| Teal `#0F766E` sobre `#F8FAFC`                    |    5,23:1 | AA                          |
| `#5EEAD4` sobre `#0B1220`                         |   12,66:1 | AAA                         |
| `#042F2E` sobre `#2DD4BF`                         |    7,77:1 | AAA                         |
| Positivo claro `#166534` sobre `#F0FDF4`          |    6,81:1 | AA                          |
| Erro claro `#B91C1C` sobre `#FEF2F2`              |    5,91:1 | AA                          |
| Aviso claro `#92400E` sobre `#FFFBEB`             |    6,84:1 | AA                          |
| Texto secundário claro `#475569` sobre `#F8FAFC`  |    7,24:1 | AA                          |
| Texto secundário escuro `#A8B5C7` sobre `#0B1220` |    9,00:1 | AAA                         |

**Nota:** o token `#2DD4BF` na combinação teal escura é um candidato de estado/hover; a escala final deverá ser coerente e validada como conjunto antes de ser congelada.

## 4. Tipografia candidata

- Família: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- Não carregar fonte externa para a interface principal.
- Escala inicial:
    - `xs`: 12 px / 16 px;
    - `sm`: 14 px / 20 px;
    - `base`: 16 px / 24 px;
    - `lg`: 18 px / 28 px;
    - `xl`: 20 px / 28 px;
    - `2xl`: 24 px / 32 px;
    - `3xl`: 30 px / 36 px.
- Pesos: 400 para texto corrente, 500 para ênfase funcional, 600 para títulos e montantes de destaque; 700 apenas quando a hierarquia justificar.
- Montantes devem usar algarismos tabulares (`font-variant-numeric: tabular-nums`) para estabilidade de alinhamento.
- Não reduzir texto funcional abaixo de 12 px; texto auxiliar deve manter contraste AA.

## 5. Espaçamento, dimensões e formas

Escala de espaçamento baseada em múltiplos de 4 px:

| Token      | Valor |
| ---------- | ----: |
| `space-1`  |  4 px |
| `space-2`  |  8 px |
| `space-3`  | 12 px |
| `space-4`  | 16 px |
| `space-5`  | 20 px |
| `space-6`  | 24 px |
| `space-8`  | 32 px |
| `space-10` | 40 px |
| `space-12` | 48 px |
| `space-16` | 64 px |

Raios candidatos: 8 px para controlos compactos, 12 px para campos/cards, 16 px para superfícies de maior destaque e 9999 px apenas para pills/elementos circulares. Evitar arredondamento excessivo em todos os elementos.

Alturas de controlos: 44–48 px como padrão mobile; exceções apenas quando o contexto e os critérios de acessibilidade o permitirem. Área interativa efetiva deve respeitar WCAG 2.2, incluindo Target Size (Minimum).

Sombras discretas e reservadas a elementos sobrepostos (menus, dialogs, bottom sheets); separar conteúdo normal sobretudo por superfície, borda e espaçamento.

## 6. Tokens semânticos propostos

Os componentes devem consumir nomes funcionais equivalentes a:

- `--background`, `--foreground`;
- `--surface`, `--surface-elevated`, `--surface-muted`;
- `--text-primary`, `--text-secondary`, `--text-tertiary`;
- `--border`, `--border-subtle`, `--ring`;
- `--primary`, `--primary-foreground`, `--primary-hover`;
- `--success`, `--success-surface`;
- `--destructive`, `--destructive-surface`;
- `--warning`, `--warning-surface`;
- `--info`, `--info-surface`;
- `--focus-ring`, `--disabled`, `--overlay`.

Os nomes finais devem ser alinhados com os tokens shadcn/ui já existentes para evitar uma camada paralela. A lista é semântica, não um compromisso de criar variáveis redundantes.

## 7. Integração prevista

- Tailwind CSS 4: mapear tokens CSS para utilitários semânticos através do mecanismo de tema CSS do projeto.
- shadcn/ui: preservar os componentes existentes que forem úteis; adaptar tokens e variantes sem substituir a biblioteca.
- Radix UI: manter primitivos de interação, foco e acessibilidade; a camada visual pertence aos componentes Orbe.
- Lucide: manter `lucide-react`; tamanhos e stroke devem seguir regras consistentes.
- Tema: claro/escuro/automático, com preferência persistida por utilizador conforme decisão já aprovada.
- Movimento: transições discretas e respeito por `prefers-reduced-motion`.

## 8. Validações pendentes

1. Rever os tokens no navegador em componentes reais, incluindo foco, disabled, hover, loading e estados semânticos.
2. Confirmar contraste de todas as combinações efetivamente usadas, não apenas os pares exemplificados.
3. Executar format/lint, TypeScript e build aplicáveis.
4. Confirmar comportamento dos temas claro/escuro com o mecanismo de preferência já existente.

## 9. Critérios de aceitação desta proposta

- [x] Proposta de paleta teal e neutros apresentada.
- [x] Pares semânticos claro/escuro apresentados.
- [x] Contraste preliminar calculado para combinações-chave.
- [x] Tipografia, espaçamento e raios propostos.
- [x] Convenções de tokens e integração Tailwind/shadcn descritas.
- [x] Aprovação explícita do utilizador em 29/12/2026.

**Gate:** proposta aprovada. Tokens semânticos implementados numa alteração isolada em `resources/css/app.css`. A validação visual no navegador e os checks técnicos permanecem pendentes; não avançar para 1A.3 até concluir e aprovar a etapa.
