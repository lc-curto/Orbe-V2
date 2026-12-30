# 01 — Produto

## Objetivo e posicionamento

Orbe V2 é uma aplicação de finanças pessoais, não um sistema de contabilidade. Deve oferecer uma experiência simples, flexível e compreensível, mantendo coerência nos saldos e nos efeitos financeiros essenciais.

Mobills é a principal referência funcional e visual observável para o trabalho atual de interface em **mobile/tablet**. O desktop não faz parte deste escopo de desenho: terá uma solução própria numa etapa independente e não deve ser uma ampliação mecânica da interface Mobills. Usar padrões observáveis com identidade própria e as tecnologias de interface do Laravel React Starter Kit; não copiar código, marca ou elementos proprietários.

O repositório anterior [Orbe](https://github.com/lc-curto/Orbe) é fonte de consulta para recuperar regras e comportamentos úteis. Não é uma base de código a migrar diretamente.

## Princípios aprovados

1. Mobile-first.
2. Uma única realidade financeira partilhada por Dashboard, Transações, Cartões, Faturas e Rota Financeira.
3. Simplicidade de utilização; não importar automaticamente funcionalidades do Mobills.
4. Flexibilidade para corrigir operações sem bloqueios artificiais.
5. Preservar pagamentos e recebimentos efetivos e a coerência dos saldos.
6. Evitar duplicação de efeitos financeiros.
7. Não expor auditoria contabilística complexa ao utilizador.
8. Evitar excesso de informação, ações rápidas e menus na listagem.
9. Não inventar funcionalidades ou comportamentos sem decisão.
10. Os registos explicitamente introduzidos pelo utilizador são a fonte de verdade operacional do Orbe.
11. O Orbe valida a consistência dos dados e calcula os respetivos efeitos financeiros; não consulta automaticamente bancos, comerciantes ou emissores para confirmar acontecimentos. Integrações externas futuras exigem decisão explícita.

## Escopo e exclusões da primeira versão

Excluídos:

- Planejamento mensal/área Planejamento do Mobills.
- Tags.
- Despesas fixas/recorrentes associadas a compras no cartão.
- Geração automática de compras recorrentes no cartão.
- Investimentos como tipo de conta.
- Funcionalidades Mobills não aprovadas expressamente.

Recorrências comuns de despesas e receitas permanecem incluídas. Compras parceladas no cartão também permanecem incluídas.

As compras com cartão são geridas e consultadas no contexto da respetiva fatura, na área Cartões/Faturas; não aparecem como linhas individuais na listagem geral de Transações. Em Transações aparecem as faturas depois de fechadas, incluindo as que já estejam pagas, para preservar o histórico das obrigações e dos respetivos efeitos financeiros. A Rota Financeira projeta as faturas abertas e futuras na data de vencimento, considerando a composição e os valores conhecidos em cada momento.

## Categorias

- A V1 inclui duas áreas independentes de categorias: **Despesas** e **Receitas**. Todas as categorias são independentes e planas; não existem categorias principais, subcategorias ou relações hierárquicas.
- A primeira utilização disponibiliza uma estrutura inicial predefinida, criada uma única vez por utilizador e editável pelo utilizador.
- Todo o registo de despesa ou receita exige uma categoria ativa compatível com o respetivo tipo; não existe registo sem categoria nem categoria de sistema «Sem categoria». Transferências não recebem categoria.
- Cada categoria tem obrigatoriamente uma natureza: **Fixa** ou **Variável**. A natureza é independente do tipo da categoria (Despesa ou Receita) e classifica analiticamente os registos associados.
- A classificação fixa/variável é analítica. Não cria recorrências, não prevê automaticamente valores e não altera datas, saldos ou efeitos financeiros.
- A estrutura inicial inclui:

    **Despesas:** Alimentação (Variável), Supermercado (Variável), Restaurantes (Variável), Cafés (Variável), Habitação (Fixa), Renda (Fixa), Eletricidade (Variável) e Água (Variável).

    **Receitas:** Rendimentos (Fixa), Salário (Fixa), Comissões (Variável), Outras receitas (Variável), Presentes (Variável) e Reembolsos (Variável).

- Tags permanecem excluídas.

## Relatórios

A V1 inclui três relatórios predefinidos: **Despesas**, **Receitas** e **Receitas versus Despesas**. Permitem selecionar o período, analisar os valores por categoria independente e natureza Fixa/Variável e consultar os movimentos que compõem cada resultado. Não existe hierarquia de categorias. Não existe construtor livre de relatórios nem relatórios de património líquido, investimentos ou previsões estatísticas na primeira versão. A evolução temporal dos relatórios de Despesas e Receitas é apresentada por mês. Ao abrir qualquer relatório, o período selecionado por predefinição é o mês civil atual. O utilizador pode alterar livremente o período de análise.

## Perfil e dados de acesso

A V1 mantém um perfil mínimo, limitado a **nome de apresentação** e **e-mail de acesso**. Não recolhe outros dados pessoais sem necessidade funcional aprovada. Para iniciar uma alteração de e-mail, o utilizador confirma a palavra-passe atual. O novo endereço fica pendente e o endereço atual continua a ser o endereço de acesso principal. A confirmação é feita através de um link enviado para o novo endereço, válido durante 24 horas e de utilização única. O reenvio invalida o link anterior. A disponibilidade do endereço é novamente validada no momento da confirmação; só então o novo endereço substitui o atual e fica verificado. O pedido pendente pode ser cancelado ou expirar sem alterar o endereço principal.

## Segurança da conta

A V1 disponibiliza autenticação de dois fatores (2FA) como opção voluntária do utilizador, sem a tornar obrigatória para todas as contas. A funcionalidade reutiliza Laravel Fortify, integrado no Laravel React Starter Kit; não será criada uma implementação própria nem adotada uma biblioteca de autenticação adicional para 2FA.

## Aparência e tema

A V1 oferece três modos de apresentação para a mesma identidade visual do Orbe: **Claro**, **Escuro** e **Automático**. O modo Automático acompanha a preferência de aparência do sistema operativo/navegador e atualiza-se quando essa preferência muda. Para novos utilizadores, Automático é o modo inicial. A seleção manual de Claro ou Escuro prevalece sobre a preferência do sistema. A escolha persiste por utilizador entre sessões e dispositivos. Não existem temas ou identidades visuais alternativos na V1.

## Privacidade de apresentação

A V1 apresenta os valores monetários **visíveis por predefinição**. O utilizador pode ocultar ou revelar valores através de um **ícone de olho no Dashboard**. Este é o único controlo de interface para alternar a visibilidade; não existe uma opção de ocultação em Preferências. A escolha é global, guardada por utilizador e mantida entre sessões e dispositivos. Quando os valores estão ocultos, a regra aplica-se às áreas da aplicação. A ocultação altera apenas a apresentação: não modifica montantes armazenados, cálculos, saldos ou operações.

## Notificações

Notificações e lembretes estão descontinuados e excluídos do âmbito funcional da V1. Não existe página, entrada de navegação, preferência, canal de entrega, push, agendamento ou infraestrutura de notificações nesta versão. Esta decisão não altera vencimentos, estados pendentes/atrasados, saldos em aberto nem qualquer regra financeira das operações e faturas. Uma eventual inclusão numa versão futura exige nova decisão explícita.

## Fuso horário

- O fuso horário é detetado automaticamente no primeiro acesso e guardado no perfil do utilizador.
- Em Mais → Configurações → Preferências, o utilizador pode consultar e alterar manualmente o fuso horário através de uma lista pesquisável de fusos IANA (ex.: `Europe/Lisbon`).
- A deteção automática define o valor inicial; depois de guardado, o fuso horário permanece estável entre sessões e dispositivos. Não o alterar silenciosamente quando o utilizador acede a partir de outro dispositivo ou rede.
- A alteração manual passa a ser a preferência persistente do utilizador e aplica-se às datas civis e à apresentação dos instantes, sem modificar timestamps ou datas históricas já registados.
- Deve existir uma ação explícita para voltar a detetar o fuso horário do dispositivo e substituir a preferência atual, com confirmação clara do novo valor.

## Moeda e valores

- Moeda global escolhida no onboarding; não existe moeda individual por conta.
- Alterar moeda muda símbolo/apresentação, sem conversão cambial ou recálculo de montantes armazenados.
- Valores armazenados numericamente, nunca como texto formatado.
- Apresentação sempre com duas casas decimais.
- Entrada por dígitos contínuos com vírgula decimal automática: 1 = 0,01; 12 = 0,12; 123 = 1,23; 1234 = 12,34.
- Aceitar colagem de montantes formatados, como 1.250,75, normalizando a entrada.
- Calculadora integrada com soma, subtração, multiplicação e divisão, apagar, cancelar e concluir.

Os montantes financeiros registados usam duas casas decimais (DECIMAL(19,2)), independentemente da moeda global selecionada. Cálculos intermediários podem usar até quatro casas decimais quando necessário, sem expor nem persistir essa precisão como montante financeiro final. O arredondamento monetário é **HALF UP (metade afastada de zero)**: arredondar para o cêntimo mais próximo e, em caso de empate exato, afastar o resultado de zero. Arredondar apenas uma vez, quando o cálculo se transforma num montante financeiro a registar. A interface e a API expõem sempre duas casas decimais. Divisões periódicas e distribuição de parcelas devem preservar o total exato, sem depender de arredondamentos independentes que criem ou eliminem cêntimos. O catálogo suportado inclui todas as moedas correntes constantes da lista ISO 4217, identificadas pelo respetivo código alfabético de três letras. Exclui códigos de fundos, metais preciosos, unidades de conta e códigos de teste. O catálogo é mantido internamente e versionado com a aplicação, sem dependência de API externa. A apresentação monetária mantém duas casas decimais para todas as moedas, conforme a regra financeira do Orbe. A localização e formatação dos nomes e símbolos são responsabilidade da camada de apresentação.

## Flexibilidade e integridade

O utilizador deve conseguir corrigir a sua vida financeira sem bloqueios artificiais. Uma alteração não pode fazer desaparecer dinheiro efetivamente pago ou recebido, nem produzir saldos incoerentes. A solução deve preservar esses efeitos de forma proporcional, sem expor mecanismos de auditoria contabilística.

## Estado das decisões

As decisões aprovadas são requisitos. Recomendações, inferências e comportamentos apenas observados em capturas não são automaticamente requisitos. Consultar [05 — Estado e plano](05-estado-e-plano.md) para pendências.
