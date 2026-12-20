# 09 — Contratos de comando

## Estado e autoridade

Este documento complementa `06 — API`. Define a semântica dos comandos de escrita da V1, por intenção de domínio. Não define rotas HTTP finais, controllers, classes, migrations ou implementação.

- **Estado:** proposta técnica de contratos para revisão na Fase 6.
- As regras funcionais aprovadas em `02 — Regras financeiras` e os fluxos de `03 — Interface` prevalecem.
- A Web V1 usa Laravel/Inertia; os comandos abaixo são contratos de aplicação independentes do transporte. A futura API mobile poderá expor os mesmos comandos sem duplicar regras.
- Todos os nomes de campos são conceptuais até à auditoria final.

## 1. Envelope comum

Cada comando deve identificar uma intenção explícita e conter apenas os dados que o utilizador pode decidir.

Semântica comum:
- Montantes: strings decimais com exatamente duas casas, ex. `"125.40"`.
- IDs: strings.
- Datas civis/financeiras: `YYYY-MM-DD`; timestamps de acontecimentos com offset ISO 8601 quando o instante for relevante.
- A moeda é global do utilizador; não enviar moeda por operação nem por conta.
- A chave de idempotência é obrigatória em comandos financeiros sujeitos a repetição. Escopo: utilizador + tipo de comando + chave.
- Repetir a mesma chave e o mesmo payload devolve o resultado original; repetir a chave com payload diferente é conflito.
- O servidor valida propriedade, estado atual, relações, limites e invariantes; nunca confia apenas nos IDs do cliente.
- Não aceitar saldos calculados, saldo em aberto, estado calculado, limite disponível, crédito transportado ou projeções como campos de escrita.
- A confirmação só é devolvida após commit da transação.

O formato HTTP do cabeçalho de idempotência e o envelope universal de erros/respostas serão fechados em `06 — API` quando os contratos estiverem aprovados.

## 2. Operações e liquidações

### Criar despesa/receita

Intenção: criar um compromisso de despesa ou receita.

Dados conceptuais:
- tipo: DESPESA ou RECEITA;
- descrição;
- valor total;
- data prevista/vencimento;
- categoria/subcategoria compatível;
- conta não é selecionada na criação do compromisso;
- dados de recorrência ou plano apenas quando o fluxo específico os exigir.

Não criar efeito de conta nesta operação. O compromisso começa com saldo total em aberto.

### Editar despesa/receita

Intenção: alterar o compromisso sem reescrever liquidações existentes.

Dados alteráveis conforme regras aprovadas: descrição, valor total, vencimento e classificação compatível.

Pré-condições:
- novo valor total não pode ser inferior à soma já liquidada;
- vencimento alterado aplica-se apenas ao saldo em aberto;
- liquidações existentes permanecem intactas.

Resultado: compromisso atualizado, total liquidado preservado, saldo em aberto derivado e projeções afetadas recompostas.

### Excluir despesa/receita

Intenção: remover o compromisso ainda não liquidado.

Pré-condição: identificar a operação e confirmar o saldo que será removido. Liquidações já realizadas são preservadas como factos efetivos, sem movimento compensatório.

Não criar estado CANCELADA na listagem normal.

### Registar liquidação

Intenção: registar pagamento/recebimento total ou parcial de uma operação.

Dados:
- operação;
- montante;
- conta ativa;
- data efetiva.

Validações:
- conta pertence ao utilizador e está ativa;
- montante positivo;
- montante não excede o saldo em aberto;
- tipo de conta/efeito corresponde ao tipo de operação.

Resultado: novo registo de liquidação, efeito de conta derivado e saldo em aberto atualizado. Pagamentos/recebimentos múltiplos são registos individuais.

### Corrigir liquidação

Intenção: corrigir ou remover o próprio registo quando foi introduzido incorretamente.

A correção preserva a distinção entre erro de registo e devolução real. Se o dinheiro efetivamente voltou, registar o acontecimento real segundo o fluxo de domínio apropriado; não apagar o facto original.

O comando deve bloquear a operação e as contas afetadas, recalcular limites e atualizar o efeito derivado atomicamente.

## 3. Transferências

### Criar transferência efetiva

Dados:
- conta de origem;
- conta de destino;
- montante;
- data efetiva.

Validações:
- contas distintas, ativas e pertencentes ao utilizador;
- montante positivo;
- ambas as contas elegíveis;
- não aceitar agendamento, vencimento, recorrência ou estado pendente.

Resultado: uma transferência lógica e dois efeitos derivados (OUT na origem e IN no destino), mesma data e mesma transação. Ou ambos persistem, ou nenhum.

### Corrigir/remover transferência

A intenção atua sobre a transferência inteira. Não existe comando para alterar uma perna isoladamente. Bloquear transferência e ambas as contas; recalcular os dois efeitos em conjunto.

Uma transferência inversa posterior é uma nova transferência efetiva, não correção retroativa da primeira.

## 4. Saldo de abertura de conta

### Criar/corrigir saldo de abertura

O saldo de abertura é um facto de abertura da conta, não uma receita, despesa ou transferência.

Dados:
- conta;
- valor;
- data efetiva.

A correção altera o registo original. A remoção elimina o registo de abertura quando aplicável. Não criar lançamentos compensatórios. Recalcular saldo da conta, consolidado e Rota nos períodos afetados.

## 5. Recorrências

### Criar série

Dados conceptuais:
- tipo despesa/receita;
- atributos do compromisso;
- frequência semanal, mensal ou anual;
- início e regra de término conforme a experiência aprovada.

A série gera ocorrências idempotentes. A geração não liquida ocorrências nem cria efeitos de conta.

### Editar série/ocorrências

O comando deve declarar o âmbito escolhido pelo utilizador: apenas esta ocorrência, esta e futuras, ou todas, conforme regra aprovada. Alterações não podem reduzir uma ocorrência abaixo do montante já liquidado. Liquidações existentes permanecem intactas.

### Excluir série/ocorrências

O comando declara o âmbito aprovado: apenas esta, esta e futuras pendentes, ou todas incluindo efetivadas. Em qualquer âmbito, remover apenas compromissos não liquidados; preservar factos efetivos. Não criar estado CANCELADA na listagem normal.

A estratégia técnica de geração idempotente e concorrência permanece detalhada em `04 — Arquitetura` e deve ser testada antes de implementação.

## 6. Parcelamentos fora do cartão

### Criar plano

Dados:
- compromisso original;
- saldo/valor a parcelar;
- quantidade de prestações;
- primeira data e periodicidade/datas;
- configuração necessária para gerar as prestações.

Cada prestação é uma linha de obrigação. Pagamentos são liquidações separadas.

### Reconfigurar plano

Dados:
- plano;
- saldo ainda por liquidar;
- quantidade de prestações restantes;
- próxima data e periodicidade/datas futuras.

Pré-condições e invariantes:
- prestações totalmente pagas e respetivos pagamentos permanecem intactos;
- numa prestação parcialmente paga, a parte liquidada permanece; apenas o saldo em aberto pode ser reprogramado;
- o novo saldo é distribuído pelas prestações restantes;
- a soma das novas prestações corresponde exatamente ao saldo redistribuído, com residual na última;
- não criar plano paralelo.

### Excluir prestações/plano

O comando declara o âmbito: apenas esta prestação, esta e seguintes, ou todas as prestações ainda em aberto. Preservar prestações totalmente pagas e partes já liquidadas. Não criar reembolso ou movimento compensatório.

## 7. Cartões e faturas

Os comandos deste módulo pertencem a Cards & Invoices. Não os implementar como variantes genéricas de Operations/Settlements.

### Reconstruir histórico

Comando único para adicionar:
- compras anteriores identificadas, à vista ou parceladas, com dados conhecidos; e/ou
- saldo anterior não identificado, associado a fatura/ciclo.

Todos os valores reconstruídos são pendentes. Não aceitar pagamentos anteriores nem alterar saldos bancários históricos. Validar que o mesmo valor não é contado simultaneamente como compra e saldo anterior.

### Registar pagamento de fatura

Dados:
- fatura;
- montante;
- conta ativa de origem;
- data efetiva.

Permite pagamentos parciais, múltiplos ou antecipados. O pagamento é um facto próprio, com alocações à obrigação da fatura e efeito de saída na conta. Não transferir saldo por pagar para outro ciclo.

### Corrigir pagamento de fatura

Uma única intenção de interface: Corrigir pagamento. O domínio distingue:

- **Erro de registo sem saída real:** corrigir/remover o pagamento original; não criar entrada bancária.
- **Dinheiro saiu e voltou:** criar reversão parcial/total ligada ao pagamento original, com montante, data da devolução e conta ativa que recebeu o dinheiro.

Reversões acumuladas não podem exceder o montante ainda não revertido do pagamento original. Repor a obrigação na mesma fatura e preservar a ligação às alocações originais. A conta que recebe a devolução pode ser diferente da conta de saída original se isso corresponder ao acontecimento real.

### Estornar compra

Dados:
- compra;
- valor;
- data efetiva;
- fatura/ciclo de destino do mesmo cartão.

Permitir estornos parciais/múltiplos; soma não excede o valor original. O crédito é aplicado uma única vez à fatura escolhida. Não alterar automaticamente o plano de prestações.

### Editar estorno

Editar o próprio registo. Permitir alterar destino para qualquer fatura/ciclo do mesmo cartão, independentemente do estado, mantendo a ligação à compra. Remover a aplicação anterior e aplicar a nova na mesma transação; preservar pagamentos existentes.

### Cancelar prestações futuras de compra

Apenas prestações ainda não incluídas em qualquer fatura. Comando explícito e separado do estorno. Não gerar crédito adicional pelas mesmas prestações.

### Corrigir compra lançada por engano

Corrigir/remover a compra original mesmo após fecho/pagamento da fatura. Preservar pagamentos efetivos. Não classificar como estorno comercial nem criar movimento bancário. Excesso de pagamento após recálculo torna-se saldo credor do cartão.

### Editar prestação já faturada

Editar apenas o valor da prestação selecionada, mesmo em fatura fechada/paga. Não reabrir fatura, alterar outras prestações ou modificar pagamentos. Excesso pago torna-se saldo credor.

### Antecipar prestações

Dados:
- compra/plano;
- prestação inicial ainda não faturada;
- quantidade de prestações consecutivas;
- fatura/ciclo de destino elegível;
- desconto opcional.

Validar que as prestações são consecutivas e não faturadas, destino é do mesmo cartão e anterior aos ciclos originais, desconto entre zero e valor bruto. Transferir as prestações sem duplicar origem/destino. Desconto é crédito separado de estorno comercial.

### Editar/cancelar antecipação

Editar prestações selecionadas, destino e desconto, ou cancelar a antecipação e devolver prestações aos ciclos de origem. Preservar pagamentos realizados; não criar movimentos bancários compensatórios.

## 8. Ciclo de vida de contas, cartões e categorias

Comandos de arquivar, desarquivar, encerrar e excluir devem ser específicos do agregado e validar as condições aprovadas em `02`. Não expor exclusão física onde exista histórico financeiro protegido.

Categorias: criar/editar/arquivar/reativar/excluir apenas conforme regras aprovadas. A exclusão definitiva é bloqueada quando existem movimentos associados; reclassificar não altera efeitos financeiros.

## 9. Transação e efeitos derivados

Todo comando que afeta factos financeiros e `account_effects` deve:
1. validar utilizador, propriedade, estado e relações;
2. bloquear os agregados afetados em ordem consistente;
3. validar limites/somas sob lock;
4. persistir factos de domínio;
5. criar/corrigir/remover os efeitos derivados correspondentes;
6. atualizar/inutilizar projeções de leitura necessárias à consistência imediata;
7. confirmar a transação;
8. só então devolver sucesso.

Uma falha em qualquer etapa faz rollback integral. Não permitir escrita direta em efeitos nem em read models.

## 10. Erros de domínio mínimos

Os contratos devem distinguir pelo menos:
- recurso inexistente ou não pertencente ao utilizador;
- estado atual incompatível;
- montante inválido ou acima do saldo/limite permitido;
- conta inativa ou incompatível;
- referência entre agregados/cartões/faturas incompatível;
- conflito de idempotência (mesma chave, payload diferente);
- conflito de concorrência quando o estado mudou entre leitura e comando;
- regra de calendário/recorrência inválida;
- tentativa de alterar/remover facto protegido por uma regra funcional.

A resposta não deve revelar existência de recursos pertencentes a outro utilizador.

## Pendências

- Fechar campos obrigatórios e opcionais de cada comando após rever os formulários aprovados em `03`.
- Fechar os envelopes externos e códigos estáveis de erro em `06`.
- Confirmar a estratégia de autenticação/versionamento da futura API mobile.
- Não definir rotas REST para a Web V1; Inertia executa os casos de uso no backend.
