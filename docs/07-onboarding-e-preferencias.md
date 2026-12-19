# 07 — Onboarding e preferências

## Onboarding
Fluxo curto aprovado:
1. Criar conta: nome, email e palavra-passe.
2. Escolher moeda global.
3. Configurar primeira conta: nome, instituição, tipo e saldo inicial.
4. Disponibilizar categorias/subcategorias predefinidas.
5. Concluir e entrar no Dashboard.

Pode concluir com apenas uma conta. Não obrigar cadastro de cartões, receitas, despesas ou outras contas no primeiro acesso.

## Moeda
Escolhida no onboarding; global para o utilizador; não individual por conta. Alterar moeda muda apenas apresentação, sem conversão ou recálculo. Duas casas decimais. Lista de moedas suportadas e localização pendentes.

## Aparência
Em Mais → Configurações → Aparência:
- Claro;
- Escuro;
- Automático, acompanhando o dispositivo.

Persistente por utilizador. Usar tema MUI nativo, sem criar design system independente.

## Preferência de Transações
Em Mais → Configurações → Preferências, interruptor Visualização padrão de Transações:
- desligado: Movimentos;
- ligado: Rota Financeira.

Persistir na conta. Não altera dados.

## Perfil
Nome, email, alteração de palavra-passe, foto opcional e terminar sessão.

## Segurança
Direção aprovada:
- sessões Laravel na web;
- recuperação por email;
- verificação de email;
- encerrar outras sessões;
- 2FA não obrigatório na primeira versão;
- futura API mobile com tokens Sanctum.

Detalhes de políticas e gestão de dispositivos pendentes.

## Notificações financeiras
Tipos previstos:
- despesas próximas do vencimento;
- despesas em atraso;
- faturas próximas do vencimento;
- faturas vencidas.

Sem notificações promocionais/genéricas. Canais, antecedência e preferências ainda pendentes.