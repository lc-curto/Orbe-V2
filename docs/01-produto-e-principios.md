# 01 — Produto e princípios

## Objetivo
O Orbe V2 é uma aplicação de gestão de finanças pessoais, não um sistema de contabilidade empresarial. Deve ser simples, flexível e compreensível, mantendo coerência nos saldos e nos efeitos financeiros.

## Referência de experiência
Mobills é a principal referência visual e funcional, sobretudo mobile/tablet. Desktop deve ser desenhado de forma coerente, sem reproduzir limitações observadas na versão desktop da referência. Reproduzir padrões observáveis com MUI e identidade própria; não copiar código, marca ou elementos proprietários.

A aplicação anterior (https://github.com/lc-curto/Orbe) é fonte de consulta para regras financeiras, contratos e comportamentos já desenvolvidos. Não transportar código indiscriminadamente.

## Princípios aprovados
1. Mobile-first.
2. Uma única realidade financeira para Movimentos, Cartões, Faturas, Dashboard e Rota.
3. Simplicidade de utilização; não importar automaticamente funcionalidades do Mobills.
4. Flexibilidade para corrigir operações sem bloqueios artificiais.
5. Preservar pagamentos, recebimentos e coerência dos saldos.
6. Evitar duplicação de efeitos financeiros.
7. Evitar excesso de informação, ações rápidas e menus na listagem.
8. Histórico e controlo proporcionais a uma aplicação pessoal; não expor auditoria contabilística.

## Exclusões explícitas da primeira versão
- Área/separador Planejamento mensal.
- Tags.
- Despesas fixas/recorrentes associadas a compras no cartão.
- Geração automática de compras recorrentes no cartão.
- Upload de imagens para personalização, salvo decisão futura.
- Funcionalidades da referência Mobills não aprovadas expressamente.

Recorrências comuns de despesas e receitas permanecem no escopo.

## Moeda e valores
- Moeda global escolhida no onboarding.
- Não existe moeda individual por conta.
- Alterar moeda muda símbolo/apresentação, sem conversão cambial ou recálculo de montantes armazenados.
- Valores armazenados numericamente, nunca como texto formatado.
- Apresentação sempre com duas casas decimais.
- Entrada por dígitos contínuos com vírgula decimal automática: 1 representa 0,01; 12 representa 0,12; 123 representa 1,23; 1234 representa 12,34.
- Aceitar colagem de montantes formatados, como 1.250,75, normalizando a entrada.
- Calculadora integrada com soma, subtração, multiplicação e divisão, apagar, cancelar e concluir.

A lista de moedas suportadas, localização, conversão e tratamento de dados legados ainda não estão definidos.

## Flexibilidade e integridade
O utilizador deve conseguir corrigir a sua vida financeira sem contornar bloqueios artificiais. Isso não permite fazer desaparecer dinheiro efetivamente pago ou recebido, nem produzir saldos incoerentes. A solução técnica deve ser proporcional, sem construir uma interface de auditoria detalhada.