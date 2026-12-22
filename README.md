# Orbe V2

Aplicação de gestão de finanças pessoais. Este repositório mantém a especificação oficial do produto e orienta agentes e colaboradores durante o desenvolvimento.

## Estado atual
- **Fase 6 — Arquitetura e API: concluída documentalmente em 20/12/2026.**
- **Fase 7 — Auditoria final da documentação: concluída documentalmente em 22/12/2026**, após auditoria complementar das interfaces secundárias, formalização de Relatórios, descontinuação de Notificações e fecho das regras de identificação de compras passadas na reconstrução de cartões.
- Próxima etapa: aguardar autorização expressa para criar a fundação; a implementação funcional ainda não começou e permanece bloqueada.
- A conclusão das Fases 6 e 7 é documental; não afirma que existam migrations, aplicação Laravel gerada, testes MySQL/CI ou rotas executadas.
- A documentação é a fonte de verdade para decisões de produto, regras, interface, arquitetura, estado do projeto e API.
## Documentos oficiais

1. [01 — Produto](docs/01-produto.md)
2. [02 — Regras financeiras](docs/02-regras-financeiras.md)
3. [03 — Interface](docs/03-interface.md)
4. [04 — Arquitetura](docs/04-arquitetura.md)
5. [05 — Estado e plano](docs/05-estado-e-plano.md)
6. [06 — API e contratos](docs/06-api.md)
7. [07 — Dados e efeitos financeiros](docs/07-dados-e-efeitos-financeiros.md)
8. [08 — Testes e qualidade](docs/08-testes-e-qualidade.md)

**Protocolo operacional:** [Desenvolvimento assistido por ChatGPT](docs/PROTOCOLO-OPERACIONAL-CHATGPT.md). Este documento orienta o fluxo de trabalho e não substitui as especificações oficiais do produto.\n\n**Referências complementares:** [Compatibilidade Orbe anterior e Mobills](docs/referencias/compatibilidade-orbe-mobills.md). Consultar apenas quando a tarefa exigir contexto histórico. [Referências visuais da Principal](docs/referencias/interface/principal/README.md) são material de observação visual, não substituem as regras normativas de `01` a `03`.

## Regras obrigatórias para agentes
1. Ler este README e os documentos relevantes antes de propor ou executar alterações.
2. Tratar decisões marcadas como **Aprovado** ou registadas como decisões estruturais em 05 — Estado e plano como requisitos vigentes.
3. Não inventar funcionalidades, filtros, estados, ações ou regras que não estejam especificados.
4. Não transformar observações, hipóteses ou recomendações em decisões aprovadas.
5. Se encontrar contradição, lacuna ou ambiguidade relevante, descrevê-la e pedir decisão; não escolher unilateralmente.
6. Respeitar o escopo da primeira versão e as exclusões explícitas.
7. Atualizar os documentos afetados quando uma decisão for alterada, mantendo-os coerentes entre si.
8. Antes de implementar, indicar quais documentos e decisões fundamentam o trabalho.
9. Não alterar repositórios ou aplicações anteriores como parte do trabalho no Orbe V2, salvo pedido explícito.
10. Não considerar uma tarefa concluída sem verificar os critérios aplicáveis e os testes correspondentes.
11. Tratar os registos explicitamente introduzidos pelo utilizador como fonte de verdade operacional. Não pressupor consulta ou confirmação automática por bancos, comerciantes ou emissores de cartões.
12. O sistema valida consistência, limites e efeitos financeiros dos dados introduzidos; não verifica externamente se um acontecimento declarado ocorreu. Qualquer integração externa futura exige decisão explícita.
13. Não iniciar implementação funcional, migrations, endpoints ou testes de implementação enquanto os documentos oficiais e anexos técnicos aplicáveis não estiverem suficientemente documentados, revistos em conjunto e com o escopo da primeira versão congelado.
14. Manter cada documento, módulo, classe e ficheiro dentro de uma responsabilidade coesa. Não concentrar regras de domínios diferentes, comandos, consultas, persistência e apresentação num único serviço ou ficheiro. Consultar 04 — Arquitetura antes de criar novas fronteiras ou ampliar ficheiros existentes.

## Classificação
- **Aprovado:** decisão explícita do utilizador.
- **Direção:** orientação acordada, ainda sujeita a validação técnica ou detalhe.
- **Pendente:** assunto que exige pesquisa, decisão ou confirmação.
- **Referência observada:** comportamento visível em capturas ou documentação Mobills; não implica copiar todas as funcionalidades.
- **Referência Orbe anterior:** material para consulta e recuperação seletiva, não autorização para migrar código indiscriminadamente.

Quando documentos divergirem, prevalece a decisão explícita mais recente do utilizador. A divergência deve ser corrigida na documentação, não resolvida silenciosamente.

## Princípios de trabalho
Consolidar produto, experiência e regras financeiras antes de programar. Trabalhar incrementalmente, sem protótipos paralelos, refatorações desnecessárias ou complexidade que não acrescente valor a uma aplicação de finanças pessoais.
