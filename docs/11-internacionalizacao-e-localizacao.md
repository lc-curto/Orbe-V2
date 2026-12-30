# Internacionalização e localização

## 1. Objetivo

Estabelecer uma arquitetura única de internacionalização (i18n) e localização (l10n) para que a interface, as mensagens do backend e os dados formatados respeitem o idioma e a região escolhidos pelo utilizador.

A internacionalização é transversal: novas páginas e componentes devem nascer preparados para tradução. Não é uma tarefa de tradução visual isolada.

## 2. Idiomas suportados

| Locale  | Idioma               | Estado                                      |
| ------- | -------------------- | ------------------------------------------- |
| `pt-PT` | Português (Portugal) | Idioma inicial; único locale atualmente disponível |
| `pt-BR` | Português (Brasil) | Planeado — indisponível até tradução integral |
| `en-GB` | Inglês (Reino Unido) | Planeado — indisponível até tradução integral |
| `es-ES` | Espanhol (Espanha) | Planeado — indisponível até tradução integral |
| `fr-FR` | Francês (França) | Planeado — indisponível até tradução integral |

A arquitetura deve contemplar desde já os cinco locales. Até existir cobertura integral e verificável, apenas `pt-PT` é disponibilizado no backend e no frontend. Os outros quatro permanecem registados como planeados, mas não podem ser selecionados nem persistidos como idioma ativo. Português europeu e brasileiro são variantes distintas, com catálogos e convenções regionais próprios.

O locale é uma preferência de apresentação e não determina residência, moeda, fuso horário ou país fiscal. A moeda e o fuso horário permanecem preferências independentes.

## 3. Organização dos catálogos

### Frontend

Usar os catálogos nativos de localização do Laravel como fonte única de tradução, organizados por domínio e locale:

```text
lang/
  pt_PT/
    common.php
    navigation.php
    preferences.php
    validation.php
    ...
  pt_BR/   # planeado
  en_GB/   # planeado
  es_ES/   # planeado
  fr_FR/   # planeado
```

Os identificadores públicos e persistidos seguem BCP 47 (`pt-PT`, `pt-BR`, `en-GB`, `es-ES`, `fr-FR`). A conversão para o identificador de diretório do Laravel ocorre apenas na fronteira de integração. O React recebe os catálogos necessários através das props partilhadas do Inertia e usa um helper tipado `t()`; não manter uma segunda fonte de traduções em JSON no frontend.

As chaves são estáveis e organizadas por domínio funcional (common, auth, navigation, preferences, validation, dashboard, transactions, accounts, cards, reports). Não duplicar lógica nem componentes. `pt-PT` é o fallback atual. Todas as chaves devem existir em cada locale disponibilizado; a CI deve detetar chaves ausentes, excedentes e duplicadas. Um locale só pode ser exposto no seletor após cobertura integral de frontend, backend, validações, acessibilidade e feedback.

## 4. Identificadores e convenções

- Usar tags BCP 47: `pt-PT`, `pt-BR`, `en-GB`, `es-ES` e `fr-FR`.
- Converter para o formato esperado pelo Laravel apenas na fronteira de integração, se necessário.
- Chaves semânticas, não frases como identificadores.
- Não concatenar frases traduzidas; usar parâmetros/interpolação.
- Plurais e género devem usar mecanismos explícitos, não condicionais espalhados pelos componentes.
- Datas, números e moedas devem usar `Intl.DateTimeFormat`, `Intl.NumberFormat` e APIs equivalentes com locale explícito.
- Não guardar valores monetários formatados; guardar valores e códigos de moeda.
- Não usar texto visível hardcoded em páginas/componentes, exceto conteúdo técnico ou nomes próprios aprovados.

## 5. Persistência e resolução do idioma

Ordem de resolução:

1. Locale guardado nas preferências do utilizador autenticado.
2. Locale escolhido durante o onboarding/preferências.
3. Locale do navegador, apenas para primeira visita sem preferência persistida, aceitando apenas os idiomas suportados.
4. Fallback `pt-PT`.

A escolha manual prevalece sobre o idioma do navegador. O locale deve ser partilhado pelo Laravel e Inertia e aplicado antes de gerar validações, notificações ou respostas.

A secção Idioma deve estar em Mais → Geral → Preferências e mostrar o nome nativo do locale atual. Quando existir mais de um locale completo, apresenta o seletor; enquanto só existir um, mantém a secção visível e explica que a alteração ainda não está disponível. Deve listar apenas locales efetivamente implementados e completos; não apresentar opções futuras como se já funcionassem. A seleção deve atualizar a interface sem exigir que o utilizador navegue manualmente para outra página, e a preferência só é considerada guardada após confirmação do servidor.

## 6. Testes e qualidade

- Validar que todos os catálogos têm o mesmo conjunto de chaves.
- Validar a descoberta de locales a partir do registo central e a inclusão de um locale adicional sem alterações estruturais aos componentes.
- Validar locale inválido e fallback.
- Validar persistência da preferência entre sessões.
- Validar que o locale do utilizador autenticado prevalece sobre o cabeçalho do navegador.
- Validar mensagens de validação e autenticação em cada idioma.
- Verificar acentos, caracteres especiais, textos longos e layouts responsivos.
- A CI deve falhar perante chaves ausentes ou duplicadas.

## 7. Critérios de aceitação

- [~] Registo central preparado para cinco locales; apenas `pt-PT` está atualmente disponível.
- [ ] Registo extensível alimentado pelos catálogos completos, sem lista fixa codificada no seletor.
- [ ] Catálogos frontend e backend estruturados.
- [x] Locale persistido por utilizador, independente de moeda e fuso horário.
- [x] Resolução de idioma e fallback implementados.
- [ ] Seletor de idioma funcional quando existir mais de um locale completo; atualmente oculto porque apenas `pt-PT` está disponível.
- [ ] Autenticação, onboarding, navegação e preferências integralmente traduzidos.
- [ ] Todas as páginas financeiras traduzidas antes da respetiva entrega.
- [~] Arquitetura preparada para cinco locales e variantes regionais, sem exigir reescrita do mecanismo de i18n; catálogos e ativação dos quatro adicionais pendentes.
- [ ] Testes automatizados e CI aprovados.

## 8. Regra para desenvolvimento futuro

Cada tarefa de interface deve incluir tradução de todos os textos, estados, validações, acessibilidade e mensagens de feedback. Uma página não pode ser considerada concluída se apenas o idioma principal estiver traduzido.
