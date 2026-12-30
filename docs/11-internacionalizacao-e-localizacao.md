# Internacionalização e localização

## 1. Objetivo

Estabelecer uma arquitetura única de internacionalização (i18n) e localização (l10n) para que a interface React, as mensagens Laravel e os dados formatados respeitem o idioma e a região escolhidos pelo utilizador. Toda a interface nova deve nascer preparada para tradução; locale não determina moeda, fuso horário, residência ou país fiscal.

## 2. Idiomas disponíveis

| Locale | Idioma | Estado |
|---|---|---|
| `pt-PT` | Português (Portugal) | Único locale disponibilizado |
| `en-GB` | Inglês (Reino Unido) | Planeado; indisponível até tradução integral validada |

Backend e frontend devem disponibilizar apenas idiomas com cobertura integral. Não apresentar idiomas incompletos no seletor nem aceitar a sua persistência como locale ativo. O registo central é a fonte de verdade de disponibilidade. A arquitetura deve permitir adicionar novos locales sem alterar a estrutura dos componentes.

## 3. Registo e catálogos

- Backend: `config/locales.php` regista os locales disponíveis e o fallback.
- Frontend: `resources/js/lib/locales.ts` mantém os metadados/tipos e regras de resolução do locale.
- Catálogos frontend: organizar traduções por domínio e locale, com estrutura de chaves equivalente entre todos os idiomas disponibilizados. A localização definitiva dos catálogos deve ser consolidada na implementação, sem duplicar strings nem lógica.
- Backend: utilizar catálogos Laravel em `lang/{locale}/` para validações, autenticação, notificações e mensagens produzidas pelo servidor.
- A CI deve detetar chaves ausentes, excedentes e duplicadas nos catálogos habilitados.
- Texto visível não deve ficar hardcoded em páginas/componentes, salvo conteúdo técnico e nomes próprios aprovados.

**Estado auditado em 30/12/2026:** existe registo central com apenas `pt-PT` no backend e frontend. Ainda não existem catálogos completos integrados; alguns textos hardcoded continuam na interface. Portanto, a existência do registo/middleware não equivale a i18n concluída.

## 4. Convenções e formatação

- Utilizar tags BCP 47 no frontend e na persistência (ex.: `pt-PT`); converter para o formato interno Laravel apenas na fronteira de integração quando necessário.
- Não concatenar frases traduzidas; usar parâmetros/interpolação e mecanismos explícitos de pluralização.
- Datas: `DD/MM/YYYY`; horas: 24 horas; semana inicia à segunda-feira.
- Números e moeda respeitam locale e preferências configuradas, com `Intl.DateTimeFormat`, `Intl.NumberFormat` e APIs equivalentes com locale explícito.
- Não persistir valores monetários formatados; persistir montantes exatos e códigos de moeda. Cálculos monetários nunca usam `float`.
- Moeda e fuso horário são preferências independentes do idioma.

## 5. Resolução, persistência e interface

Ordem de resolução:
1. Locale válido persistido nas preferências do utilizador autenticado.
2. Para utilizador sem preferência persistida/primeiro acesso, melhor correspondência suportada em `Accept-Language`.
3. Fallback `pt-PT`.

A preferência manual prevalece sobre o navegador. O middleware `SetLocale` deve executar antes das respostas e mensagens Laravel; o locale BCP 47 deve ser partilhado pelo Inertia.

O locale é persistido em `user_preferences.locale`, independente de moeda e timezone. O backend valida novamente o valor contra o registo central. A preferência só é considerada guardada após confirmação do servidor. O seletor fica em Mais → Geral → Preferências e lista apenas locales completos. Com um único idioma disponível, não apresentar um seletor que não permita escolha efetiva.

Timezone é detetado automaticamente no primeiro acesso, editável pelo utilizador e persistido por utilizador; deteção noutro dispositivo não deve substituir silenciosamente a escolha existente. O formato de data/hora/números e moeda deve seguir preferências regionais aplicáveis.

## 6. Testes e qualidade

- Paridade exata das chaves dos catálogos ativos; CI falha em chaves ausentes/excedentes/duplicadas.
- Registo central e descoberta dos idiomas completos; inclusão futura de locale sem reestruturar componentes.
- Locale inválido, `Accept-Language`, fallback e precedência da preferência guardada.
- Persistência entre sessões/dispositivos e isolamento por utilizador.
- Mensagens de validação/autenticação traduzidas em cada idioma ativo.
- Formatação de datas, horas, números e moedas; acentos, caracteres especiais e textos longos.
- Interface com navegação por teclado, nomes acessíveis e layouts responsivos.

## 7. Critérios de aceitação

- [x] Registo central backend/frontend com apenas `pt-PT` disponível.
- [x] Middleware backend resolve preferência, navegador e fallback.
- [x] Locale é persistido por utilizador e validado no backend.
- [ ] Registo alimentado apenas por catálogos completos, extensível sem lista paralela no seletor.
- [ ] Catálogos frontend e backend completos e integrados.
- [ ] Seletor de idioma efetivo em Preferências quando houver mais de um locale completo; oculto com apenas um.
- [ ] Autenticação, onboarding, navegação, preferências e mensagens integralmente traduzidos.
- [ ] Formatação regional aplicada de forma consistente.
- [ ] Testes automáticos de paridade, fallback, precedência, persistência e mensagens; CI aprovada.
- [ ] `en-GB` só disponibilizado após cobertura integral verificada.

## 8. Regra de desenvolvimento

Toda a nova interface inclui traduções de conteúdo, labels, placeholders, estados, validações, acessibilidade e feedback. Não declarar um locale suportado com base apenas na existência de ficheiro ou tradução parcial.
