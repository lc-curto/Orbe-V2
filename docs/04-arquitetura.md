# 04 — Arquitetura

## Direção
Monólito modular Laravel com frontend React integrado via Inertia. Não separar serviços sem necessidade comprovada.

Responsabilidades:
- Laravel: regras financeiras, validações, autorização, persistência e cálculos.
- React/TypeScript: estado de interface e apresentação.
- MUI: componentes e tema.
- Read models: fornecer dados derivados e projeções de forma consistente.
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

Versões e compatibilidade devem ser verificadas contra documentação oficial antes de criar a fundação. A lista é direção técnica, não declaração de versões já instaladas ou validadas.

## Autenticação
- Web: sessões Laravel.
- Futura API mobile: tokens Sanctum.
- 2FA não obrigatório na primeira versão.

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
Testes devem cobrir saldos, pagamentos parciais/múltiplos, faturas, parcelamentos, estornos, recorrências, alterações e contratos de dados. CI e convenções de branches serão definidos antes da implementação.

## Sequência técnica
1. Concluir levantamento e pendências críticas.
2. Auditar regras/contratos relevantes do Orbe anterior.
3. Validar versões e compatibilidades oficiais.
4. Definir modelo de domínio, contratos, migrations e read models.
5. Criar fundação do projeto.
6. Implementar por áreas, mantendo testes e CI desde o início.

Não iniciar por protótipos paralelos.
