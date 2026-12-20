# 08 — Testes e qualidade

## Estado e autoridade

Este documento complementa `04 — Arquitetura`, `06 — API e contratos` e `07 — Dados e efeitos financeiros`.

- **Estado:** proposta de estratégia de qualidade para a V1.
- Não define implementação, framework de testes definitivo, migrations ou código.
- Os testes devem verificar regras aprovadas, não inventar comportamentos adicionais.

## 1. Objetivos

A estratégia deve provar:
1. regras de domínio corretas independentemente da interface;
2. isolamento entre utilizadores;
3. atomicidade dos comandos multi-registo;
4. idempotência e segurança contra concorrência;
5. correspondência exata entre factos de origem e `account_effects`;
6. consistência de saldos, faturas, Dashboard, Relatórios e Rota;
7. preservação de pagamentos e efeitos efetivos nas correções;
8. ausência de duplicação entre obrigação, liquidação, compra de cartão e pagamento de fatura.

## 2. Camadas de teste

### Domínio (unitário)

Testar regras sem HTTP, Inertia, React ou base de dados:
- montantes e arredondamento Brick Math HALF UP;
- conservação de totais em parcelamentos;
- limites de liquidação, estorno, reversão e crédito;
- estados derivados de operações e faturas;
- elegibilidade de prestações para antecipação/cancelamento;
- cálculo de saldo em aberto;
- regras de recorrência e datas civis;
- regras de Rota para datas efetivas e previstas.

### Aplicação (integração)

Executar casos de uso com MySQL/InnoDB real:
- validação de propriedade;
- transações e rollback;
- locks;
- FKs, CHECKs, índices únicos;
- persistência dos factos e efeitos;
- idempotência;
- recomposição de read models.

Não considerar SQLite substituto suficiente para validar comportamento específico de MySQL 8.4, especialmente constraints, locks e concorrência.

### Contratos

Verificar que:
- montantes são strings com duas casas;
- IDs são strings;
- datas seguem os formatos definidos;
- campos calculados não são aceites em comandos;
- filtros e paginação correspondem ao contrato;
- erros de domínio têm códigos estáveis e não revelam recursos de outros utilizadores;
- read models não expõem entidades internas nem efeitos técnicos como movimentos.

### Interface

Testar os fluxos de formulários e páginas em React/MUI:
- campos e ações coerentes com tipo/estado;
- submissão envia o comando correto;
- erros preservam os dados introduzidos;
- sucesso só é mostrado após confirmação do servidor;
- atualização de página/detalhe após mutação;
- valores ocultos são apenas apresentação;
- responsividade não altera regras financeiras.

## 3. Matriz mínima de invariantes

### Operações e liquidações

- soma das liquidações associadas a uma obrigação nunca excede o respetivo valor total;
- cada liquidação referencia exatamente uma obrigação: operação comum ou prestação fora do cartão;
- criação de operação com liquidação inicial grava operação, liquidação e efeito na mesma transação; sem liquidação inicial não exige conta nem cria efeito;
- cada prestação herda a categoria/natureza do plano e mantém essa classificação nos relatórios; primeira prestação pode ter liquidação inicial parcial/total;
- edição do total não pode ficar abaixo do já liquidado;
- alteração de vencimento não muda datas efetivas;
- exclusão remove apenas saldo não liquidado;
- correção de liquidação atualiza o efeito correspondente, sem apagar outros factos.

### Transferências e saldos de abertura

- transferência produz duas pernas opostas e mesma data;
- falha em qualquer perna faz rollback integral;
- correção/remoção atua nas duas pernas;
- transferência não altera saldo consolidado;
- criação de conta sem saldo inicial inicia com saldo calculado zero;
- criação de conta com saldo inicial cria `ACCOUNT_OPENING_BALANCE` na mesma transação;
- saldo de abertura não é classificado como receita;
- correção de abertura não cria movimento compensatório.

### Cartões e faturas

- criação de compra com cartão exige categoria ativa de DESPESA, atribuição ao ciclo correto e não cria saída bancária;
- compra parcelada compromete o limite pelo principal total em dívida, incluindo prestações futuras não faturadas;
- o ciclo inicial é validado como pertencente ao cartão e aberto a novas compras;
- alterar a data da compra atualiza as faturas elegíveis; o servidor rejeita fatura de outro cartão ou ciclo fechado;
- cada cartão novo exige uma conta de pagamento associada ativa;
- a conta associada é pré-selecionada, mas cada pagamento pode usar outra conta ativa;
- no máximo um cartão padrão por utilizador;
- conta associada arquivada deixa de ser pré-selecionada, sem alterar pagamentos históricos e sem bloquear a edição de outros campos do cartão;
- dias de fechamento/vencimento 29, 30 e 31 respeitam o último dia válido dos meses mais curtos;
- pagamento cria saída efetiva na conta pelo valor integral efetivamente pago e reduz a obrigação até zero;
- pagamento superior à dívida preserva o excedente como crédito de cartão, sem fatura negativa ou entrada bancária;
- pagamento de fatura não duplica despesa nos relatórios;
- reversão está ligada ao pagamento original e não excede o montante ainda não revertido;
- reversão restaura as alocações da fatura original; sobrepagamento não usado reduz o crédito disponível e sobrepagamento já aplicado é desfeito pela ordem inversa, restaurando as faturas de destino sem alterar os respetivos pagamentos;
- correção de pagamento sem saída real não cria entrada bancária;
- estorno não excede valor original da compra;
- crédito é aplicado uma única vez;
- excesso de pagamento/crédito permanece saldo credor, nunca receita ou saldo bancário;
- reconstrução não cria pagamentos históricos nem altera saldos bancários;
- prestações não podem estar simultaneamente nos ciclos de origem e destino após antecipação;
- pagamentos preservados após edição/correção continuam intactos.

### Rota e relatórios

- liquidação aparece apenas na data efetiva;
- apenas saldo não liquidado permanece na data prevista original;
- liquidação tardia recompõe dias anteriores afetados;
- transferência é neutra no consolidado;
- conta arquivada sai do consolidado, sem apagar obrigações pendentes;
- relatórios excluem transferências e não contam pagamento de fatura como consumo;
- indisponibilidade de cálculo não é substituída por zero.

## 4. Testes de atomicidade e concorrência

Executar cenários concorrentes em MySQL 8.4 com transações separadas:

- dois pagamentos simultâneos para a mesma obrigação/fatura;
- dois estornos simultâneos próximos do limite acumulado da compra;
- duas reversões simultâneas do mesmo pagamento;
- duas edições concorrentes de uma antecipação;
- correção de transferência enquanto outra operação tenta alterar uma das contas;
- geração concorrente da mesma ocorrência de recorrência;
- repetição simultânea do mesmo comando com a mesma chave de idempotência;
- repetição do mesmo comando depois de perder a resposta original;

Resultados exigidos:
- nunca ultrapassar limites por corrida;
- nunca duplicar efeitos;
- nunca deixar transferência parcialmente registada;
- nunca aplicar crédito mais de uma vez;
- uma repetição idempotente não duplica factos nem efeitos;
- a linha de idempotência e os factos/efeitos do comando são confirmados atomicamente;
- repetir o comando após perder a resposta não duplica efeitos e recupera a referência original;
- a chave permanece reservada enquanto os factos de origem forem retidos, incluindo após correção/arquivamento do agregado;
- conflito concorrente é explícito e recuperável pelo cliente.

## 5. Testes de account_effects

### Integridade relacional

Verificar em MySQL 8.4:
- rejeição de zero origens;
- rejeição de duas ou mais origens;
- rejeição simultânea de `financial_operation_id` e `installment_id` numa liquidação;
- rejeição de ambas as referências vazias numa liquidação;
- rejeição de origem inexistente;
- rejeição de origem pertencente a outro utilizador;
- rejeição de conta pertencente a outro utilizador;
- rejeição de montante zero/negativo;
- rejeição de direção/transfer_leg incompatível;
- rejeição de duplicação da mesma origem;
- aceitação de duas pernas distintas da mesma transferência (OUT e IN).

### Reconciliação

Criar dados de origem e efeitos esperados, depois introduzir deliberadamente:
- efeito em falta;
- efeito duplicado;
- efeito com conta/direção/data/montante divergente;
- referência órfã, se a constraint for deliberadamente desativada apenas no ambiente isolado de teste;
- perna de transferência associada à conta errada.

O processo deve detetar e reportar cada divergência. A reconstrução deve ser idempotente e nunca alterar os factos de origem.

## 6. Precisão monetária

Cobrir:
- valores positivos e negativos imediatamente abaixo, exatamente no empate e imediatamente acima do meio cêntimo;
- percentagens e descontos;
- distribuição de 100,00 por três prestações (33,33 + 33,33 + 33,34);
- divisão em múltiplas quantidades e valores;
- estornos parciais/múltiplos;
- crédito transportado entre faturas;
- serialização sem perda de precisão.

Nenhum cálculo financeiro usa float/double. Nenhum montante final tem escala diferente de duas casas na persistência/API/interface.

## 7. Timezone e calendário

Testar:
- datas civis sem conversão de instante;
- timestamps convertidos pelo timezone persistido do utilizador;
- mudança de timezone sem reescrever histórico;
- ciclos de cartão com dias de fechamento/vencimento 29, 30 e 31 em fevereiro e meses de 30 dias, sempre com vencimento posterior ao fechamento;
- vencimento e fecho junto da meia-noite;
- deteção automática inválida e fallback explícito;
- geração de recorrências semanais, mensais e anuais em meses com diferentes durações;
- datas da Rota antes/depois de alteração de timezone sem deslocar obrigações históricas.

## 8. Testes de read models

Para cada read model:
- fixture mínima e fixture com múltiplos utilizadores;
- comparação do resultado com cálculo de referência independente;
- paginação sem duplicar/omitir registos em datas iguais;
- filtros permitidos e rejeição de filtros não previstos; para Movimentos, apenas Todos, Realizados e Pendentes, sem agrupamento por dia;
- drill-down preserva período e agrupamento;
- alteração de origem invalida/recompõe todos os contextos afetados;
- nenhuma resposta financeira confirmada apresenta projeção antiga.

## 9. Dados de teste e fixtures

Os cenários devem ser determinísticos, nomeados por regra e isolados. Evitar seeders genéricos que criem dados para todos os módulos sem necessidade.

Organizar fixtures por contexto:
- Accounts;
- Operations/Settlements;
- Transfers;
- Recurrences/Installments;
- Cards/Invoices;
- Account Effects;
- Read Models/Reports/Route.

Cada cenário deve indicar a premissa e o resultado esperado. Não usar dados de produção ou informação pessoal real.

## 10. Critérios de conclusão da qualidade

A Fase 6 só pode considerar a estratégia de qualidade fechada quando:
- cada invariante financeiro tem teste associado identificado;
- cada comando crítico tem testes unitários e de integração;
- concorrência e idempotência estão cobertas em MySQL 8.4;
- efeitos têm testes de constraints e reconciliação;
- read models têm testes de consistência e recomposição;
- precisão e timezone têm testes de fronteira;
- CI executa verificações relevantes de backend, frontend e contratos;
- critérios de aceitação da PWA estão cobertos por matriz de dispositivos/navegadores.

A execução efetiva dos testes pertence à fase de implementação e só começa após Fase 7 e autorização expressa.

## Pendências

1. Confirmar framework/ferramentas concretas de teste ao criar a fundação, respeitando o Starter Kit e Laravel 13.
2. Fechar a lista final de casos por comando após congelar os contratos de `06 — API e contratos`.
3. Definir matriz de browsers/dispositivos e estratégia de testes PWA.
4. Definir métricas/limites de performance após consultas reais e volume de dados de referência.
