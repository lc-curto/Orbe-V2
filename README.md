# Orbe V2

Aplicação de gestão de finanças pessoais. Este repositório mantém a especificação oficial do produto e orienta agentes e colaboradores durante o desenvolvimento.

## Estado atual
- Fase: levantamento e especificação.
- Implementação: ainda não iniciada.
- A documentação é a fonte de verdade para decisões de produto, regras, interface, arquitetura, estado do projeto e API.

## Documentos oficiais
1. [01 — Produto](docs/01-produto.md)
2. [02 — Regras financeiras](docs/02-regras-financeiras.md)
3. [03 — Interface](docs/03-interface.md)
4. [04 — Arquitetura](docs/04-arquitetura.md)
5. [05 — Estado e plano](docs/05-estado-e-plano.md)
6. [06 — API](docs/06-api.md)
7. [07 — Módulos e responsabilidades](docs/07-modulos-e-responsabilidades.md)
8. [08 — Efeitos financeiros e read models](docs/08-efeitos-e-read-models.md)
9. [09 — Contratos de comando](docs/09-contratos-de-comando.md)
10. [10 — Contratos de leitura](docs/10-contratos-de-leitura.md)
11. [11 — Testes e qualidade](docs/11-testes-e-qualidade.md)

Os documentos 07 a 11 são especificações técnicas complementares subordinadas à direção arquitetural de 04 e aos contratos transversais de 06. Não substituem nem reabrem as decisões funcionais de 01, 02 e 03.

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
14. Manter cada documento, módulo, classe e ficheiro dentro de uma responsabilidade coesa. Não concentrar regras de domínios diferentes, comandos, consultas, persistência e apresentação num único serviço ou ficheiro. Consultar 07 — Módulos e responsabilidades antes de criar novas fronteiras ou ampliar ficheiros existentes.

## Classificação
- **Aprovado:** decisão explícita do utilizador.
- **Direção:** orientação acordada, ainda sujeita a validação técnica ou detalhe.
- **Pendente:** assunto que exige pesquisa, decisão ou confirmação.
- **Referência observada:** comportamento visível em capturas ou documentação Mobills; não implica copiar todas as funcionalidades.
- **Referência Orbe anterior:** material para consulta e recuperação seletiva, não autorização para migrar código indiscriminadamente.

Quando documentos divergirem, prevalece a decisão explícita mais recente do utilizador. A divergência deve ser corrigida na documentação, não resolvida silenciosamente.

## Princípios de trabalho
Consolidar produto, experiência e regras financeiras antes de programar. Trabalhar incrementalmente, sem protótipos paralelos, refatorações desnecessárias ou complexidade que não acrescente valor a uma aplicação de finanças pessoais.
