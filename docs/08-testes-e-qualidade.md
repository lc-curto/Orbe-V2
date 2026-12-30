# 08 — Testes e qualidade

## Estado e autoridade

Este documento complementa `04 — Arquitetura`, `06 — API e contratos` e `07 — Dados e efeitos financeiros`.

- **Estado:** baseline consolidado da estratégia de qualidade para a V1.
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

Testar os fluxos de formulários e páginas em React com Tailwind CSS, shadcn/ui e Radix UI:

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
- toggle do formulário começa desligado para operação sem liquidações; permanece desligado com liquidação parcial e fica ligado apenas quando o saldo em aberto é zero;
- ativar «Já foi pago/recebido» com montante inferior ao total cria liquidação inicial parcial e mantém saldo em aberto, sem representar a operação como integralmente realizada;
- a barra de progresso representa corretamente 0%, liquidação parcial e 100%, apresenta os valores liquidado e em aberto, não é interativa e não aparece na listagem;
- o detalhe devolve `settlement_progress_percentage` calculada pelo servidor; o cliente apresenta-a sem recalcular montantes ou estado;
- o contrato não aceita campo de estado/toggle como valor de escrita independente; a liquidação integral é determinada pelo saldo em aberto igual a zero;
- registar liquidações posteriores atualiza os valores, a barra e o toggle derivados sem alterar ou duplicar liquidações anteriores;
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
- a conta preferencial de pagamento do cartão é opcional; criação sem conta preferencial é aceite;
- quando existe conta preferencial ativa, é pré-selecionada; sem ela, o pagamento exige seleção de uma conta ativa;
- cada pagamento pode usar outra conta ativa, independentemente da preferência;
- no máximo um cartão padrão por utilizador;
- conta associada arquivada deixa de ser pré-selecionada, sem alterar pagamentos históricos e sem bloquear a edição de outros campos do cartão;
- dias de fechamento/vencimento 29, 30 e 31 respeitam o último dia válido dos meses mais curtos;
- alteração dos dias de fechamento/vencimento preserva datas da fatura atual já iniciada e de todas as faturas fechadas;
- nova configuração do calendário só afeta ciclos ainda não iniciados;
- pagamento cria saída efetiva na conta pelo valor integral efetivamente pago e reduz a obrigação até zero;
- pagamento superior à dívida preserva o excedente como crédito de cartão, sem fatura negativa ou entrada bancária;
- pagamento de fatura não duplica despesa nos relatórios;
- a listagem geral de Transações inclui faturas apenas depois do fechamento, nos estados FECHADA, EM ATRASO e PAGA, e mantém faturas PAGA no histórico;
- a listagem geral de Transações não inclui compras individuais com cartão nem faturas no estado ABERTA; as compras são apresentadas no detalhe da fatura correspondente;
- o filtro **Pendentes** inclui faturas FECHADA e EM ATRASO, mas exclui faturas PAGA; o filtro **Realizados** inclui faturas PAGA, mas exclui FECHADA e EM ATRASO; **Todos** inclui os três estados;
- a classificação nos filtros não altera o estado de domínio da fatura, o saldo em aberto, os pagamentos ou o vencimento;
- a página da fatura apresenta as compras e prestações do ciclo, sem as duplicar como linhas autónomas em Transações;
- a Rota projeta faturas abertas e futuras na data de vencimento, atualizando o valor projetado quando são registadas compras/prestações elegíveis; não cria efeito individual na data da compra;
- o pagamento efetivo da fatura reduz a conta apenas na data efetiva e reduz a obrigação projetada no vencimento, sem duplicar o efeito;
- reversão está ligada ao pagamento original e não excede o montante ainda não revertido;
- reversão restaura as alocações da fatura original; sobrepagamento não usado reduz o crédito disponível e sobrepagamento já aplicado é desfeito pela ordem inversa, restaurando as faturas de destino sem alterar os respetivos pagamentos;
- correção de pagamento sem saída real não cria entrada bancária;
- estorno não excede valor original da compra;
- crédito é aplicado uma única vez;
- excesso de pagamento/crédito permanece saldo credor, nunca receita ou saldo bancário;
- reconstrução não cria pagamentos históricos nem altera saldos bancários;
- rascunho mantém dados e etapa ao navegar para trás, avançar/recuar entre faturas e regressar à Etapa 2 para selecionar outra fatura;
- Etapa 3 apresenta apenas o ciclo selecionado; as setas percorrem todos os ciclos até ao último que contenha valores da compra em reconstrução, incluindo ciclos sem dívida faturada atribuída na Etapa 2; edição de prestação futura ocorre no ciclo correspondente, preservando a soma do plano;
- não existe confirmação individual por fatura; a confirmação financeira ocorre uma única vez na Etapa 4;
- alterações à configuração do cartão são guardadas pelo fluxo normal de edição e não integram o rascunho da reconstrução;
- prestações não podem estar simultaneamente nos ciclos de origem e destino após antecipação;
- pagamentos preservados após edição/correção continuam intactos;
- após confirmação inicial, identificar parcialmente saldo anterior não identificado aceita apenas compras passadas anteriores ao registo do cartão, substitui igual montante por compra/prestações, preserva o remanescente e não aumenta a dívida da fatura; rejeita compras novas e edição direta do remanescente;
- identificação de compra passada parcelada distribui as prestações ainda em dívida pelas faturas correspondentes, incluindo ciclos atuais e futuros, sem duplicar o compromisso total; prestações anteriores à referência são apenas informativas e não criam obrigações nem movimentos;
- após confirmação inicial, identificar parcialmente compromisso futuro não identificado reduz `future_unidentified_commitment_amount` na mesma transação em que cria compras/prestações, preservando o capital comprometido e o limite utilizado;
- o montante agregado do compromisso futuro não identificado persiste no próprio cartão, aceita zero por omissão e rejeita valores negativos;
- reconciliação parcial e total reduz o agregado pelo valor exato identificado, sem alterar o capital comprometido total nem duplicar obrigações;
- tentativa de reconciliar montante superior ao remanescente é rejeitada sem alterações;
- falha durante a criação de compras/prestações ou atualização do agregado provoca rollback integral;
- identificação posterior não reabre nem duplica a reconstrução inicial e é idempotente; só reconhece compras anteriores ao registo do cartão, podendo refletir prestações em faturas atuais e futuras;
- rejeitar edição livre do montante ainda não identificado e registo de compras novas no fluxo de identificação.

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
- duas reconciliações concorrentes do compromisso futuro não identificado do mesmo cartão, incluindo pedidos cuja soma exceda o remanescente;
- correção de transferência enquanto outra operação tenta alterar uma das contas;
- geração concorrente da mesma ocorrência de recorrência;
- repetição simultânea do mesmo comando com a mesma chave de idempotência;
- repetição do mesmo comando depois de perder a resposta original;

Resultados exigidos:

- nunca ultrapassar limites por corrida;
- nunca duplicar efeitos;
- nunca deixar transferência parcialmente registada;
- nunca aplicar crédito mais de uma vez;
- reconciliações concorrentes nunca reduzem o agregado abaixo de zero nem criam obrigações acima do compromisso disponível;
- uma reconciliação concorrente perdedora revalida o remanescente após obter o lock e falha sem efeitos parciais se o montante já não estiver disponível;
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
- exclusão de transferência: a confirmação remove a operação lógica inteira, recalcula os efeitos das duas contas atomicamente e não permite remover uma única perna; cancelamento da confirmação não altera dados nem saldos;
- filtros permitidos e rejeição de filtros não previstos; na página Transações, apenas Todos, Realizados e Pendentes; pesquisa opcional limitada à descrição, pesquisa vazia equivalente à ausência, combinação da pesquisa com filtros ativos e limpeza da pesquisa sem perder filtros; verificar agrupamento por `group_date` devolvida pelo servidor: pendentes e parcialmente liquidadas usam a data prevista, integralmente liquidadas usam a data da última liquidação; verificar que liquidações múltiplas não criam linhas autónomas e que a data do grupo muda corretamente quando a última liquidação é registada, corrigida ou removida;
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

## 10. Critérios de aceitação da qualidade na implementação

A V1 só pode ser considerada tecnicamente aceite após a execução e aprovação das seguintes verificações:

- cada invariante financeiro tem teste associado identificado;
- cada comando crítico tem testes unitários e de integração;
- concorrência e idempotência estão cobertas em MySQL 8.4;
- efeitos têm testes de constraints e reconciliação;
- read models têm testes de consistência e recomposição;
- precisão e timezone têm testes de fronteira;
- CI executa verificações relevantes de backend, frontend e contratos;
- critérios de aceitação da PWA estão cobertos por matriz de dispositivos/navegadores.

A matriz e os critérios da estratégia de qualidade estão documentalmente fechados na Fase 6. A execução efetiva dos testes pertence à fase de implementação e só começa após Fase 7 e autorização expressa.

## 11. Matriz de rastreabilidade — comandos, invariantes e suites

A matriz liga os comandos do catálogo de 06 aos testes mínimos. Os identificadores são estáveis para a futura implementação. A execução real só começa depois da Fase 7 e autorização expressa.

| Suite     | Comandos/área cobertos                                                                                                                         | Invariantes e cenários obrigatórios                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AUTH-01   | Registo, login/logout, reset, verificação de e-mail, alteração de e-mail e 2FA Fortify                                                         | Alteração de e-mail exige palavra-passe atual; endereço atual permanece principal até à confirmação; link enviado ao novo endereço, válido 24 horas e de utilização única; reenvio invalida token anterior; token inválido, expirado, consumido ou cancelado não altera o perfil; disponibilidade revalidada na confirmação; conflito mantém endereço atual; confirmação atualiza principal/verificado atomicamente; cancelamento/expiração liberta reserva pendente; throttling, sessão/CSRF, 2FA opcional, confirmação TOTP e password, regeneração de recovery codes; tokens/segredos nunca aparecem em logs ou respostas não autorizadas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ACC-01    | Criar/editar/arquivar/desarquivar/encerrar/excluir conta; criar/corrigir/remover saldo de abertura                                             | Tipos permitidos, saldo zero por omissão, abertura atómica, uma abertura vigente, regras de encerramento/exclusão, efeito e consolidado corretos, histórico técnico preservado.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| CAT-01    | Criar/editar/arquivar/reativar/excluir/reclassificar categorias independentes                                                                  | Tipo e proprietário corretos, sem hierarquia, natureza obrigatória, pelo menos uma categoria ativa de cada tipo, exclusão recusada com histórico, reclassificação sem alteração financeira.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| OPS-01    | Criar/editar/excluir despesa/receita, com ou sem liquidação inicial                                                                            | Pendente por omissão, categoria obrigatória, descrição opcional, liquidação inicial parcial/total atómica, total não inferior ao já liquidado, vencimento não reescreve liquidações, exclusão preserva factos efetivos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| SET-01    | Registar/corrigir/remover liquidação de operação ou prestação                                                                                  | Uma origem por liquidação, conta ativa e do mesmo utilizador, valor positivo, soma não excede saldo sob lock, data efetiva independente do vencimento, efeito único.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| TRF-01    | Criar/corrigir/remover transferência                                                                                                           | Contas distintas e ativas do mesmo utilizador, duas pernas opostas e mesmo valor/data, efeito neutro no consolidado, rollback integral em falha.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| REC-01    | Criar/editar/excluir série e ocorrências de recorrência                                                                                        | Semanal/mensal/anual, finita/indefinida, UNIQUE série+data, geração concorrente idempotente, sem pagamentos automáticos, preservar liquidações realizadas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| INS-01    | Criar/reconfigurar/excluir plano e prestações fora do cartão                                                                                   | Soma exata, residual na última, categoria/natureza herdadas, prestações individuais, pagamento inicial opcional, reconfiguração apenas saldo/calendário não liquidado, pagamentos preservados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| CARD-01   | Criar/editar/arquivar/desarquivar/encerrar/excluir cartão; associar conta; escolher padrão; alterar calendário                                 | Conta preferencial opcional/anulável; quando associada, conta BANK/CASH/WALLET ativa do mesmo utilizador; criação sem conta preferencial; pagamento exige conta ativa quando não há preferência ativa; outra conta ativa permitida em cada pagamento; referência preservada após arquivamento; apenas um cartão padrão por utilizador; alteração de fechamento/vencimento preserva ciclo atual iniciado e faturas fechadas, aplicando a nova configuração apenas a ciclos ainda não iniciados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| CARD-02   | Registar compra, compra à vista/parcelada, guardar/retomar rascunho, confirmar distribuição da dívida inicial e reconstruir compras por fatura | Distribuição apenas por faturas fechadas com saldo e fatura atual aberta; faturas pagas/ciclos sem obrigação rejeitados; soma distribuída coincide exatamente com dívida declarada; reconstrução opcional e independente por fatura; compras identificadas substituem saldo agregado sem aumentar a dívida; remanescente permanece não identificado; prestações anteriores são apenas informativas, prestação de referência entra pelo valor ainda em dívida e valores futuros editáveis preservam a soma do plano; navegação por setas até ao último ciclo que contenha valores da compra, mesmo sem dívida faturada atribuída na Etapa 2, e regresso à Etapa 2 preservam o rascunho; Etapa 3 mantém contexto de um único ciclo; não há confirmação individual por fatura; compromisso futuro não identificado fica agregado ao cartão, fora das faturas, separado da dívida faturada e incluído no limite utilizado; identificação posterior substitui o agregado sem duplicar; rascunho persiste entre sessões, pode ser retomado/alterado e não afeta faturas, obrigações, saldos, limite nem efeitos; configuração do cartão é editada fora do rascunho; confirmação final promove tudo atomicamente; falha não promove parcialmente e preserva rascunho; confirmação repetida não duplica reconstrução; tudo pendente, sem pagamentos históricos nem efeitos bancários. |
| CARD-03   | Registar pagamento de fatura, pagamento múltiplo/parcial, corrigir pagamento e reverter valor efetivamente devolvido                           | Alocações não excedem pagamento nem obrigação, conta/data reais, pagamento e efeito atómicos, correção sem saída não cria entrada, reversão efetiva ligada ao original, excedente cria crédito e não saldo bancário.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| CARD-04   | Estornar compra, editar destino de estorno, cancelar prestações futuras e corrigir compra lançada por engano                                   | Soma de estornos não excede compra, crédito aplicado uma vez, destino mesmo cartão, apenas prestações não faturadas canceláveis, pagamentos reais preservados após correção e excedentes tratados como crédito.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| CARD-05   | Editar prestação faturada, antecipar prestações e editar/cancelar antecipação                                                                  | Edição só afeta prestação selecionada, antecipação contígua e ainda não faturada, sem duplicação nos ciclos, desconto limitado ao bruto, recomposição/cancelamento preserva pagamentos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| CREDIT-01 | Aplicar/transportar/reverter crédito e sobrepagamento                                                                                          | Origem rastreável, aplicação nunca excede origem, saldo credor não é receita/conta, uma aplicação por origem/fatura, reversão desfaz aplicações posteriores em LIFO sem alterar pagamentos reais destino.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| IDEM-01   | Idempotência de todos os comandos financeiros suscetíveis de repetição                                                                         | Chave obrigatória, mesma chave+hash devolve resultado original, hash diferente dá 409, concorrência não duplica, chave e factos persistem atomicamente e não expiram por TTL arbitrário.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| READ-01   | Account Balance, Transações, Cartões, Faturas, Dashboard, Relatórios, Categorias, Perfil e Preferências                                        | Contratos e campos aprovados, IDs/valores string, paginação estável, filtros aprovados, validação de IDs e filtros aplicados reportados; perfil limitado a nome/e-mail, confirmação do novo e-mail antes da substituição; preferências globais persistidas por utilizador e sem opção de ocultação fora do Dashboard; relatórios com valores realizados, categorias/natureza, séries e drill-down contextual; isolamento multiutilizador, sem efeitos técnicos nem duplicação.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| READ-02   | Separação entre compras de cartão, faturas e listagem geral de Transações; navegação operacional entre modos                                   | Compras individuais só aparecem no contexto da fatura; Transações exclui compras e faturas ABERTA; inclui FECHADA, EM ATRASO e PAGA, preservando histórico pago; filtros classificam FECHADA/EM ATRASO como PENDING e PAGA como REALIZED; a Rota não duplica compras e projeta faturas abertas/futuras na data de vencimento; o botão «+» e os formulários são iguais nos dois modos; abrir um efeito da Rota conduz ao mesmo detalhe operacional de Transações, com ações elegíveis e preservação do contexto ao regressar.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ROUTE-01  | Rota Financeira                                                                                                                                | Suite de cenários detalhada na secção 11.1: elegibilidade do consolidado, projeções, liquidações parciais/múltiplas/antecipadas/tardias, recomposição, contas arquivadas, transferências, faturas, saldo de abertura, estados vazios, indisponibilidade, horizonte, consistência mensal e contratos de leitura. Validar resultados contra dados esperados independentes e sem recalcular a regra a partir do código testado.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| SEC-01    | Todas as leituras e mutações                                                                                                                   | Isolamento por utilizador em relações diretas e encadeadas, recurso alheio responde como 404, rate limits, CSRF/sessão, dados sensíveis ausentes de logs e cache.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| MONEY-01  | Todos os comandos e read models financeiros                                                                                                    | Brick Math, HALF UP, negativos/positivos, sem float/double, API/persistência em duas casas, cálculo intermédio sem duplo arredondamento.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| TIME-01   | Contas, vencimentos, cartões, recorrências, relatórios e Rota                                                                                  | Datas civis sem conversão UTC, timestamps usam timezone do perfil, mudança de timezone não reescreve histórico, ciclos nos dias 29–31.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

Esta matriz é a ligação normativa entre o catálogo de comandos de 06, os invariantes de domínio em 02/07 e as suites de QA. Um novo comando ou invariante só pode ser implementado depois de receber suite/casos correspondentes nesta matriz.

### 11.1. ROUTE-01 — cenários detalhados

Os cenários seguintes verificam a Rota Financeira sem introduzir regras novas. Cada teste deve preparar factos financeiros controlados, calcular o resultado esperado independentemente da implementação e comparar a sequência diária e os agregados mensais devolvidos pelo backend.

| ID          | Cenário e preparação                                                                                                                  | Resultado esperado                                                                                                                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ROUTE-01.01 | Saldo inicial com contas ativas BANK, CASH e WALLET; incluir também uma conta arquivada e um cartão de crédito com saldos próprios.   | O saldo consolidado inicial soma apenas as contas ativas elegíveis. Conta arquivada e cartão não contribuem.                                                                                                                                         |
| ROUTE-01.02 | Despesa pendente com vencimento dentro do horizonte e sem liquidações.                                                                | O valor integral reduz o saldo projetado na data original; não existe efeito realizado duplicado.                                                                                                                                                    |
| ROUTE-01.03 | Receita pendente com data prevista dentro do horizonte e sem recebimentos.                                                            | O valor integral aumenta o saldo projetado na data original; não é apresentado como recebido.                                                                                                                                                        |
| ROUTE-01.04 | Despesa integralmente liquidada numa data efetiva anterior, coincidente ou posterior ao vencimento.                                   | A redução efetiva ocorre apenas na data efetiva; não permanece projeção para a mesma obrigação.                                                                                                                                                      |
| ROUTE-01.05 | Despesa de 200,00 €, vencimento em 10/12, saldo de referência de 1.000,00 € e pagamento parcial de 120,00 € em 08/12.                 | Em 08/12 o saldo passa a 880,00 €; em 10/12 o residual de 80,00 € reduz o saldo para 800,00 €. O residual permanece associado ao vencimento original.                                                                                                |
| ROUTE-01.06 | No cenário anterior, registar o pagamento dos 80,00 € restantes em 12/12.                                                             | Após a recomposição, 10/12 e 11/12 apresentam 880,00 €; em 12/12 o saldo passa a 800,00 €. Os 80,00 € não permanecem projetados em 10/12.                                                                                                            |
| ROUTE-01.07 | Uma obrigação recebe várias liquidações parciais em datas efetivas diferentes, incluindo uma liquidação integral final.               | Cada parcela afeta o saldo apenas na sua data efetiva; o saldo residual permanece projetado na data original até ficar integralmente liquidado.                                                                                                      |
| ROUTE-01.08 | Liquidar integralmente uma obrigação antes da data prevista.                                                                          | O efeito é atribuído à data efetiva antecipada; a data prevista deixa de produzir efeito projetado para essa obrigação.                                                                                                                              |
| ROUTE-01.09 | Corrigir e remover uma liquidação previamente registada, sem devolução real de dinheiro.                                              | A sequência é recomposta a partir dos factos corrigidos; não é criado efeito compensatório fictício e os dias dependentes são atualizados.                                                                                                           |
| ROUTE-01.10 | Alterar valor e/ou vencimento de obrigação parcialmente liquidada.                                                                    | Liquidações efetivas permanecem intactas; apenas o saldo em aberto e a sua data prevista são refletidos na sequência recalculada.                                                                                                                    |
| ROUTE-01.11 | Arquivar a conta que era usada como referência operacional de uma obrigação ainda pendente.                                           | O saldo da conta arquivada deixa de integrar o consolidado; a obrigação continua projetada na data prevista. Uma liquidação futura exige conta ativa e usa a conta/data efetivamente registadas.                                                     |
| ROUTE-01.12 | Criar, corrigir e remover transferência entre duas contas elegíveis.                                                                  | Os efeitos opostos nas contas não alteram o saldo consolidado; a transferência não surge como entrada ou saída na Rota.                                                                                                                              |
| ROUTE-01.13 | Compra de cartão com prestação em fatura e posterior pagamento parcial da fatura.                                                     | A compra não reduz diretamente o saldo na data da compra. A obrigação da fatura é projetada e o pagamento reduz o saldo da conta apenas na data efetiva, mantendo o residual da fatura.                                                              |
| ROUTE-01.14 | Criar saldo de abertura e, depois, corrigir valor ou data efetiva.                                                                    | O saldo de abertura aparece como aumento, nunca como receita. A correção recompõe os dias dependentes sem duplicar o valor já incorporado no saldo de referência.                                                                                    |
| ROUTE-01.15 | Período inteiro sem efeitos e dias individuais sem efeitos.                                                                           | Não são criados movimentos artificiais. Os saldos mantêm-se; as somas diárias de aumentos/reduções são zero e a interface pode apresentar «Sem movimentos».                                                                                          |
| ROUTE-01.16 | Forçar falha ou impossibilidade de cálculo de uma dependência necessária à sequência.                                                 | A resposta indica indisponibilidade explícita; não apresenta zero, saldo antigo como atual nem projeção parcial como válida.                                                                                                                         |
| ROUTE-01.17 | Horizonte mínimo/máximo configurado e navegação entre meses nos limites disponíveis.                                                  | A sequência respeita 1–24 meses e o padrão de 24; não devolve dias fora do horizonte e os saldos de abertura/fecho mensal reconciliam com os dias incluídos.                                                                                         |
| ROUTE-01.18 | Alterações financeiras com efeitos em dois ou mais meses, incluindo liquidação tardia, alteração de vencimento e pagamento de fatura. | Todos os dias e meses dependentes são recompostos; saldos diários, mensais e do horizonte reconciliam sem duplicação.                                                                                                                                |
| ROUTE-01.19 | Validar a leitura devolvida para dias com efeitos realizados, projetados, parciais e em atraso.                                       | IDs de origem, direção, valor atribuído ao dia, datas previstas/efetivas, estado de liquidação e atraso correspondem aos factos e à unidade operacional aplicável.                                                                                   |
| ROUTE-01.20 | Validar datas civis e timezone do perfil em operações previstas e efetivas, incluindo mudança de timezone após o registo.             | Datas financeiras mantêm a semântica civil aprovada; a mudança de timezone não reescreve datas históricas nem desloca efeitos entre dias.                                                                                                            |
| ROUTE-01.21 | Validar resposta com vários dias e meses, incluindo dias sem efeitos.                                                                 | Todos os dias civis do horizonte estão presentes e ordenados; totais diários, saldos de fecho diários e agregados mensais são consistentes. O cliente não necessita de acumular saldos.                                                              |
| ROUTE-01.22 | Registar compras e prestações em faturas ABERTA e em ciclos futuros, antes do vencimento.                                             | A projeção da Rota atualiza o valor agregado da fatura na respetiva data de vencimento; não cria efeitos na data da compra nem apresenta compras individuais como movimentos da Rota.                                                                |
| ROUTE-01.23 | Fechar fatura com saldo em aberto, pagar integralmente antes/depois do vencimento e consultar os três contextos.                      | A fatura passa a integrar Transações após o fechamento e permanece no histórico quando PAGA; a Rota considera apenas o saldo em aberto e os pagamentos nas datas efetivas; as compras permanecem no detalhe da fatura, sem duplicação em Transações. |

Os cenários que envolvem falhas devem usar mecanismos de teste controlados, sem depender de falhas aleatórias de infraestrutura. Testes de concorrência e idempotência das mutações de origem permanecem também cobertos por IDEM-01, SET-01, CARD-03 e pelas suites correspondentes; ROUTE-01 verifica que a leitura resultante reflete uma única vez os factos confirmados.

A cobertura de contrato deve ainda validar tipos, nulabilidade, strings decimais com duas casas, IDs string, datas civis e a distinção explícita entre resposta disponível e indisponível.

### 11.2. Perfil, Preferências, Segurança e Relatórios

**Perfil**

- O read model e a interface expõem apenas nome de apresentação e e-mail de acesso; não existem campos pessoais adicionais.
- Alterar o nome apresenta estado de gravação e só atualiza o valor confirmado após resposta de sucesso; erros preservam o valor introduzido e não apresentam falso sucesso.
- Submeter um novo e-mail não substitui o endereço principal; a substituição só ocorre após confirmação válida do novo endereço.
- Um endereço pendente ou não verificado é apresentado com o estado correto; falhas de confirmação não deixam o perfil parcialmente alterado.

**Preferências**

- Aparência aceita apenas Claro/Escuro/Automático e mantém a escolha por utilizador entre sessões/dispositivos; Automático acompanha a preferência do sistema.
- Moeda principal aceita apenas códigos de três letras do catálogo interno versionado de moedas correntes ISO 4217; rejeita códigos de fundos, metais preciosos, unidades de conta e códigos de teste. Nomes/símbolos são localizados na apresentação; alteração não converte nem recalcula montantes.
- Fuso horário aceita apenas identificadores IANA suportados; «Detetar novamente» só substitui a preferência após confirmação explícita.
- Visualização padrão aceita apenas Transações/Rota Financeira e afeta apenas a entrada inicial na área.
- Cada alteração só é considerada persistida após confirmação do servidor; falha mantém a preferência anteriormente confirmada.
- Não existe preferência de ocultação de valores: o controlo global continua exclusivo do Dashboard.

**Segurança**

- Alteração e recuperação de palavra-passe reutilizam os fluxos Fortify; validar erros, throttling e ausência de divulgação da existência de contas de terceiros.
- Estado de verificação de e-mail corresponde ao estado confirmado pelo Fortify.
- 2FA permanece opcional; a ativação só fica concluída após confirmação TOTP válida, e a desativação exige confirmação da palavra-passe.
- Regenerar códigos de recuperação invalida o conjunto anterior conforme o resultado Fortify; segredos, QR payloads e códigos não aparecem em logs nem em respostas não autorizadas.
- Erros ou falhas durante configuração não apresentam 2FA como ativo.

**Relatórios**

- Despesas e Receitas incluem apenas valores realizados no período; compromissos pendentes e valores por receber ficam excluídos.
- Compras de cartão são contadas uma única vez; pagamentos de fatura não duplicam despesas.
- Filtros/agregações por categoria e natureza respeitam a classificação plana; categorias arquivadas continuam no histórico.
- Drill-down devolve exatamente os movimentos que compõem o total/agrupamento e preserva período e filtros ao regressar.
- Receitas versus Despesas agrega por mês e a diferença é identificada como analítica, nunca como saldo bancário.
- As séries temporais de Despesas e Receitas são agrupadas por mês, com limites e totais mensais coerentes com os movimentos realizados incluídos no período. Ao abrir um relatório, o período selecionado por predefinição corresponde ao mês civil atual; a alteração manual do período deve atualizar os resultados sem alterar a granularidade mensal.

## 12. Matriz PWA — critérios verificáveis

| Ambiente                     | Verificação obrigatória                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Android + Chrome atual       | Manifest, instalação, standalone, ícones, fallback estático offline, navegação online e atualização do Service Worker.                |
| iOS/iPadOS + Safari atual    | Adicionar ao ecrã principal, standalone, safe areas, retoma, sessão expirada e recuperação de rede.                                   |
| Windows + Chrome/Edge atuais | Instalação quando suportada, standalone, atualizações e atalho; layout desktop é compatibilidade, não redefine o escopo mobile-first. |
| macOS + Safari/Chrome atuais | Abertura, manifest, atualização e fallback; instalação apenas onde suportada.                                                         |

Casos automatizados/manuais obrigatórios:

- manifest carregado e validado, ícones 192/512 e display standalone;
- HTTPS em produção e scope/start URL corretos;
- app shell estático e página offline genérica acessíveis sem rede, sem conteúdo financeiro/privado;
- páginas autenticadas, respostas Inertia privadas, JSON/API e mutations usam network-only e não surgem no Cache Storage;
- Cache-Control: no-store, private nas respostas autenticadas/financeiras;
- perda de rede durante leitura e envio: nenhuma mutation é assumida como concluída, duplicada ou guardada para envio automático;
- atualização de Service Worker não interrompe formulário em curso nem deixa assets antigos incompatíveis com HTML novo;
- restauração da rede força leitura atual do backend; evento online isolado não prova conectividade;
- logout/sessão expirada e mudança de utilizador não expõem dados da sessão anterior;

Os testes PWA verificam comportamento e proteção de dados; uma pontuação isolada Lighthouse não substitui os critérios acima.

## 13. Critérios de fecho documental da Fase 6

A estratégia de qualidade fica documentalmente fechada quando:

- todos os comandos/invariantes estão ligados a suites nesta matriz;
- critérios de testes unitários, integração MySQL, contratos e interface estão definidos;
- cenários concorrentes e idempotência estão explícitos;
- a matriz PWA cobre plataformas e riscos de cache/atualização;
- a execução é identificada como etapa posterior à Fase 7 e autorização expressa.

Não declarar testes executados sem código, migrations, ambiente MySQL e resultados CI.
