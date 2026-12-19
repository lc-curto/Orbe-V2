# 08 — Arquitetura e tecnologia

## Direção arquitetural
Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

Responsabilidades:
- Laravel: regras financeiras, validações, autorização, persistência e cálculos.
- React/TypeScript: estado de interface e apresentação.
- MUI: componentes e tema visual.
- Read models/API: fornecer dados derivados e projeções de forma consistente.
- MySQL: persistência transacional.

Uma única fonte de verdade para efeitos financeiros.

## Stack proposta
Direção técnica discutida:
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

Versões e compatibilidade devem ser verificadas contra documentação oficial antes da fundação. A lista é direção técnica, não declaração de versões já instaladas/validadas.

## Autenticação
- Web: sessões Laravel.
- Futuro mobile/API: Sanctum tokens.
- 2FA não obrigatório na primeira versão.

## Frontend
- React + TypeScript + Inertia.
- MUI como biblioteca principal.
- Emotion para estilos.
- Não introduzir React Router, Redux ou Zustand sem necessidade arquitetural demonstrável.
- Não criar design system paralelo ao MUI; definir tema e componentes de domínio estritamente necessários.

## Dados financeiros
- Valores armazenados numericamente, não como texto.
- Definir precisão e arredondamento no backend antes da implementação.
- Backend calcula saldos, faturas e projeções.
- Frontend apresenta resultados; não criar segunda implementação das regras financeiras.

## Rota e read models
Cálculo da Rota no backend/read model. Movimentos e Rota consultam a mesma realidade: um apresenta operações; o outro, evolução do saldo e obrigações consolidadas.

## Responsividade
Mobile-first. Formulários completos no mobile. Bottom Sheet mobile e Drawer desktop para detalhes/contextos já definidos. Desktop deve ser desenhado coerentemente, não ser apenas ampliação da interface mobile nem cópia das limitações Mobills.

## Qualidade
Testes devem cobrir saldos, pagamentos parciais/múltiplos, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. CI e convenções de branches ainda serão definidos.

## Sequência recomendada
1. Concluir levantamento e pendências críticas.
2. Auditar regras e contratos do Orbe anterior.
3. Validar versões e compatibilidades oficiais.
4. Definir modelo de domínio, contratos, migrations e read models.
5. Criar fundação do projeto.
6. Implementar por áreas, mantendo testes e CI desde o início.

Não iniciar por protótipos paralelos.