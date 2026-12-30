# Internacionalização e localização

## 1. Objetivo

Estabelecer uma arquitetura única de internacionalização (i18n) e localização (l10n) para que a interface, as mensagens do backend e os dados formatados respeitem o idioma e a região escolhidos pelo utilizador.

A internacionalização é transversal: novas páginas e componentes devem nascer preparados para tradução. Não é uma tarefa de tradução visual isolada.

## 2. Idiomas suportados

| Locale  | Idioma               | Estado                     |
| ------- | -------------------- | -------------------------- |
| `pt-PT` | Português (Portugal) | Idioma inicial recomendado |
| `pt-BR` | Português (Brasil)   | Suportado                  |
| `es`    | Espanhol             | Suportado                  |
| `en`    | Inglês               | Fallback obrigatório       |
| `fr`    | Francês              | Expansão inicial           |
| `de`    | Alemão               | Expansão inicial           |
| `it`    | Italiano             | Expansão inicial           |

O locale é uma preferência de apresentação e não determina residência, moeda, fuso horário ou país fiscal. A moeda e o fuso horário permanecem preferências independentes.

## 3. Organização dos catálogos

### Frontend

Manter um ficheiro por locale, com a mesma estrutura de chaves:

```text
resources/js/locales/
  en.json
  pt-PT.json
  pt-BR.json
  es.json
  fr.json
  de.json
  it.json
```

As chaves são estáveis e organizadas por domínio funcional (common, auth, navigation, preferences, validation, dashboard, transactions, accounts, cards, reports). Os ficheiros contêm apenas texto traduzido; não duplicar lógica nem componentes.

O catálogo inglês é a referência estrutural. Todas as chaves devem existir em todos os catálogos. O fallback em runtime é `en`, mas a CI deve detetar chaves ausentes e excedentes.

### Backend

Usar os catálogos nativos do Laravel em `lang/{locale}/` para validações, autenticação, notificações e mensagens produzidas no servidor. Não duplicar traduções de UI React no backend.

## 4. Identificadores e convenções

- Usar tags BCP 47: `pt-PT`, `pt-BR`, `es`, `en`, `fr`, `de`, `it`.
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
3. Locale do navegador, apenas para primeira visita sem preferência persistida.
4. Fallback `en`.

A escolha manual prevalece sobre o idioma do navegador. O locale deve ser partilhado pelo Laravel e Inertia e aplicado antes de gerar validações, notificações ou respostas.

O seletor de idioma deve estar em Preferências e mostrar nomes nativos: Português (Portugal), Português (Brasil), Español, English, Français, Deutsch e Italiano.

## 6. Testes e qualidade

- Validar que todos os catálogos têm o mesmo conjunto de chaves.
- Validar locale inválido e fallback.
- Validar persistência da preferência entre sessões.
- Validar que o locale do utilizador autenticado prevalece sobre o cabeçalho do navegador.
- Validar mensagens de validação e autenticação em cada idioma.
- Verificar acentos, caracteres especiais, textos longos e layouts responsivos.
- A CI deve falhar perante chaves ausentes ou duplicadas.

## 7. Critérios de aceitação

- [ ] Catálogos frontend e backend estruturados.
- [ ] Locale persistido por utilizador, independente de moeda e fuso horário.
- [ ] Resolução de idioma e fallback implementados.
- [ ] Seletor de idioma funcional em Preferências.
- [ ] Autenticação, onboarding, navegação e preferências integralmente traduzidos.
- [ ] Todas as páginas financeiras traduzidas antes da respetiva entrega.
- [ ] Testes automatizados e CI aprovados.

## 8. Regra para desenvolvimento futuro

Cada tarefa de interface deve incluir tradução de todos os textos, estados, validações, acessibilidade e mensagens de feedback. Uma página não pode ser considerada concluída se apenas o idioma principal estiver traduzido.
