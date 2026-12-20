# 06 — API

## Princípio
Os registos explicitamente introduzidos pelo utilizador são a fonte de verdade operacional. Os contratos da API recebem esses dados, validam a sua consistência e aplicam os efeitos financeiros. A API não depende de consulta automática a bancos, comerciantes ou emissores para confirmar pagamentos, devoluções, créditos ou cancelamentos. Integrações externas futuras exigem decisão explícita.
Manter os contratos existentes do Orbe anterior como referência inicial, salvo necessidade concreta identificada durante a análise. Não redesenhar contratos por preferência ou antecipação.

A documentação atual não contém ainda uma especificação completa dos endpoints do V2. Os contratos devem ser recuperados e avaliados antes da implementação.

## Responsabilidades
- Laravel valida e aplica regras financeiras.
- React/Inertia consome dados e apresenta a interface.
- Read models fornecem saldos, agregações, estado de faturas e Rota Financeira.
- O cliente não recalcula regras financeiras nem mantém uma segunda fonte de verdade.
- A API não trata dados externos não confirmados como fonte de verdade; os factos financeiros considerados pelo sistema são os que o utilizador registou.

## Requisitos para contratos
- Receber e devolver montantes financeiros como strings decimais com exatamente duas casas. Rejeitar montantes externos com escala superior a duas casas; a precisão intermediária de até quatro casas é exclusiva do backend e nunca é exposta na API.
- Distinguir data prevista/vencimento original de cada data efetiva de pagamento ou recebimento.
- Suportar liquidações parciais, múltiplas e antecipadas, mantendo a associação de cada liquidação à operação/obrigação correspondente, com valor, conta e data efetiva individual.
- Disponibilizar leitura e atualização dos dados mínimos do perfil: nome de apresentação e e-mail de acesso. A alteração do e-mail deve permanecer pendente de confirmação e só passar a endereço principal de acesso depois de verificado; não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Persistir no perfil o timezone IANA do utilizador. No primeiro acesso, aceitar o valor detetado pelo cliente e validá-lo no backend; disponibilizar leitura e atualização da preferência em Configurações → Preferências. A atualização manual deve ser validada contra a base IANA suportada. A ação «Detetar novamente» envia o timezone atualmente detetado no dispositivo como uma atualização explícita. A Web autenticada e a futura API mobile devem ler a mesma preferência persistida.
- Reutilizar os mecanismos Fortify fornecidos pelo Laravel React Starter Kit para 2FA voluntário por utilizador: ativação, consulta do QR Code, confirmação TOTP, desafio no login, códigos de recuperação e desativação com confirmação da palavra-passe. Não inventar endpoints ou payloads próprios; mapear os contratos e rotas Fortify efetivamente disponíveis durante a auditoria técnica.
- Persistir por utilizador a preferência de aparência (`light`, `dark` ou `system`), disponibilizando-a à aplicação autenticada para manter a escolha entre sessões e dispositivos. `system` representa o modo Automático e não implica guardar a preferência efetiva temporária do sistema (claro/escuro). Não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Persistir por utilizador a preferência global de visibilidade dos valores e disponibilizá-la à aplicação autenticada, mantendo-a entre sessões e dispositivos. Para novos utilizadores, a preferência deve iniciar no estado de valores visíveis. A interface altera esta preferência através do ícone de olho no Dashboard; não existe controlo equivalente em Preferências. A preferência controla somente a apresentação em toda a aplicação; não altera montantes nem cálculos. Não definir endpoints ou payloads antes da auditoria dos contratos existentes.
- Disponibilizar informação suficiente para determinar os lembretes elegíveis da V1 a partir do tipo de obrigação, data prevista/vencimento e saldo ainda por liquidar, abrangendo despesas, receitas, faturas de cartão, recorrências e prestações. Pagamentos parciais devem refletir o saldo residual; liquidação integral, cancelamento ou remoção deve retirar lembretes futuros da obrigação.
- Não gerar lembretes para movimentos realizados, transferências entre contas ou compras de cartão separadamente da respetiva fatura. Os contratos de canais de entrega, antecedência, frequência e preferências de ativação ficam pendentes; não definir endpoints ou payloads antes da auditoria dos contratos existentes e da decisão desses parâmetros.
- Fornecer a estrutura inicial de categorias de despesas e receitas uma única vez por utilizador, sem a recriar quando categorias forem editadas ou arquivadas.
- Representar categorias com tipo obrigatório DESPESA/RECEITA, natureza obrigatória FIXA/VARIÁVEL, referência opcional à categoria principal para subcategorias e estado ativo/arquivado; limitar a hierarquia a um nível. A natureza é definida independentemente em cada categoria principal e subcategoria.
- Exigir uma categoria ativa em todos os novos movimentos de despesa/receita. A API deve rejeitar categoria ausente, nula, arquivada ou incompatível com o tipo do movimento. Não existe categoria de sistema «Sem categoria» nem associação automática de fallback. Transferências não recebem categoria.
- A estrutura predefinida de categorias deve ser criada uma única vez por utilizador e não ser reposta automaticamente após personalização.
- A natureza fixa/variável do movimento deriva da categoria/subcategoria selecionada. Atualizar a natureza de uma categoria altera a classificação analítica dos movimentos associados, incluindo históricos, sem alterar valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Ao arquivar uma categoria principal, arquivar as subcategorias ativas e preservar quais estavam previamente arquivadas, para que a reativação da principal restaure apenas as subcategorias anteriormente ativas.
- Garantir que existe pelo menos uma categoria ativa de cada tipo (DESPESA e RECEITA); rejeitar operações de arquivamento ou exclusão que deixem um dos tipos sem categorias ativas.
- A exclusão de uma categoria/subcategoria exige ausência de movimentos associados; a exclusão nunca pode eliminar movimentos. Suportar reclassificação sem alteração dos valores, datas, contas, estados, liquidações ou efeitos financeiros.
- Fornecer relatórios agrupados por tipo de movimento, natureza fixa/variável e categoria; agregar categorias principais e subcategorias sem dupla contagem, mantendo cada movimento classificado segundo a natureza do nó efetivamente selecionado.
- Suportar os três relatórios V1: Despesas, Receitas e Receitas versus Despesas. Aceitar intervalo de datas e filtros por categoria/subcategoria e natureza, quando aplicáveis; devolver totais, séries temporais, agrupamentos e referências aos movimentos de origem para drill-down, preservando o mesmo período/filtros.
- Distinguir valores efetivamente realizados de compromissos ainda por liquidar e valores ainda por receber. Contabilizar compras de cartão uma única vez como despesa, sem duplicar o pagamento da fatura. A comparação de receitas e despesas deve devolver a diferença analítica do período, sem a apresentar como saldo de conta ou Rota Financeira.
- Fornecer aos relatórios todos os movimentos de despesa/receita, obrigatoriamente associados a uma categoria, incluindo movimentos ligados a categorias arquivadas. Agregar movimentos diretamente associados à categoria principal e movimentos das subcategorias sem dupla contagem; não existe conjunto de movimentos sem categoria.
- Validar que a conta selecionada para uma nova liquidação está ativa. Contas arquivadas não podem ser selecionadas para novas liquidações. A API deve preservar os lançamentos históricos das contas arquivadas, excluindo os seus saldos dos totais atuais, sem eliminar nem ocultar obrigações ainda pendentes da Rota Financeira.
- Permitir determinar o valor original/atual da operação, o total liquidado e o saldo ainda em aberto, sem o cliente reconstruir esses valores.
- Permitir editar o valor/vencimento de uma operação preservando as liquidações existentes e calcular o novo saldo em aberto; impedir que o valor total seja inferior ao total já liquidado.
- Permitir excluir o compromisso ainda não liquidado sem apagar os movimentos efetivos de pagamento/recebimento associados.
- Para planos parcelados fora do cartão, fornecer dados suficientes para reconfigurar apenas o saldo e o calendário ainda não liquidados, preservando as prestações e liquidações já realizadas.
- Evitar duplicar compras de cartão e pagamentos de fatura.
- Fornecer à Rota os efeitos financeiros consolidados necessários, sem exigir ao cliente reconstruir cálculos.
- A informação disponibilizada à Rota deve permitir recompor a sequência diária com os movimentos efetivos nas datas reais e apenas o saldo não liquidado nas datas originais previstas.
- O registo, edição ou remoção de liquidações, bem como alterações de valor ou vencimento, deve refletir-se no read model da Rota em todos os dias/meses afetados, incluindo datas anteriores à liquidação posteriormente registada.
- Preservar compatibilidade entre operações, detalhes, Dashboard, Cartões e Rota.

## Reaproveitamento aprovado e limites dos contratos anteriores

O utilizador aprovou o reaproveitamento dos padrões técnicos identificados na auditoria do Orbe anterior: MySQL/InnoDB, montantes finais DECIMAL(19,2), até quatro casas apenas em cálculos intermediários, aritmética decimal exata, HALF UP / HALF AWAY FROM ZERO no arredondamento final, conservação exata de totais em distribuições e proibição de float/double nos cálculos financeiros, transações atómicas, idempotência, isolamento por utilizador e separação entre operações/obrigações e efeitos financeiros. Estes requisitos devem orientar os contratos e a implementação da V2.

O contrato `docs/06-contratos-api.md` do repositório `lc-curto/Orbe` foi consultado como baseline. Contém contratos concretos para contas, categorias, operações, transferências, recorrências, compras/prestações de cartão, estornos, pagamentos de faturas, planos parcelados e read models de contas, Dashboard e Rota.

Regras para a V2:
- Reutilizar os invariantes aprovados, mas não copiar endpoints ou payloads automaticamente. A V2 tem regras funcionais revistas para pagamentos parciais/múltiplos, edição de planos, cartões/faturas, categorias e Rota; cada contrato antigo precisa de comparação com essas regras.
- A Web V2 usa sessão Laravel/Inertia. A futura aplicação React Native deverá usar autenticação API apropriada (direção atual: Sanctum), sem obrigar a Web a abandonar o fluxo de sessão.
- Montantes financeiros expostos nos contratos JSON devem circular como strings decimais com exatamente duas casas; precisão intermediária adicional nunca é exposta pela API. Não serializar valores financeiros como números binários JavaScript nem convertê-los para `number` no cliente.
- Contratos que dependem de data civil devem usar a política de timezone definida para o utilizador; não assumir UTC como timezone financeiro apenas por ser o timezone de armazenamento técnico.

Esta auditoria é uma referência de desenho. Não autoriza a implementação de endpoints nem a adoção de payloads antigos sem validação de compatibilidade.

O contrato `docs/06-contratos-api.md` do repositório `lc-curto/Orbe` foi consultado como baseline. Contém contratos concretos para contas, categorias, operações, transferências, recorrências, compras/prestações de cartão, estornos, pagamentos de faturas, planos parcelados e read models de contas, Dashboard e Rota.

Regras para a V2:
- Reutilizar conceitos e invariantes que continuem compatíveis, especialmente isolamento por utilizador, transações atómicas, idempotência, validação server-side e separação entre operações e efeitos financeiros.
- Não copiar endpoints ou payloads automaticamente. A V2 tem regras funcionais revistas para pagamentos parciais/múltiplos, edição de planos, cartões/faturas, categorias e Rota; cada contrato antigo precisa de comparação com essas regras.
- A Web V2 usa sessão Laravel/Inertia. A futura aplicação React Native deverá usar autenticação API apropriada (direção atual: Sanctum), sem obrigar a Web a abandonar o fluxo de sessão.
- Valores monetários devem circular como strings decimais nos contratos JSON; não serializar valores financeiros como números binários JavaScript nem convertê-los para `number` no cliente.
- Contratos que dependem de data civil devem usar a política de timezone definida para o utilizador; não assumir UTC como timezone financeiro apenas por ser o timezone de armazenamento técnico.
- A leitura do perfil deve devolver o timezone IANA persistido. O cliente pode detetar o timezone do dispositivo no primeiro acesso ou após ação explícita do utilizador, mas não deve sobrescrever automaticamente a preferência persistida em cada sessão/dispositivo.

Esta auditoria é uma referência de desenho. Não autoriza a implementação de endpoints nem a adoção de payloads antigos sem validação de compatibilidade.

## Antes de definir ou alterar endpoints
1. Consultar contratos e documentação do Orbe anterior.
2. Identificar incompatibilidade real com os requisitos aprovados do V2.
3. Propor a alteração e explicar impacto.
4. Obter decisão quando a alteração mudar comportamento de produto.
5. Atualizar este documento e testes de contrato.

Não inventar endpoints, payloads, estados ou campos antes de conhecer os contratos relevantes.
