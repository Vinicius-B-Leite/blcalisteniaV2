# blcalisteniaV2 — Project Guidelines

App de calistenia em React Native (Expo) com Clean Architecture + DDD, WatermelonDB e React Query.

## Comandos

```bash
yarn test                        # roda todos os testes (jest-expo)
yarn test <path> --no-coverage   # roda um arquivo de teste específico
yarn test <dir>/ --no-coverage   # roda a suite completa de uma tela
yarn push-check                  # type-check TypeScript (sem emit)
yarn start                       # servidor de desenvolvimento Expo
```

## Arquitetura

Separação estrita em 3 camadas — nunca pule camadas:

| Camada         | Caminho                      | Responsabilidade                                                             |
| -------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| Domain         | `src/domain/{Feature}/`      | Tipos (`Model`), interface do repositório (`IRepo`), use cases e regras      |
| Infrastructure | `src/infra/repos/{Feature}/` | Implementações do repositório (inMemory + Watermelon), query keys, provider  |
| UI             | `src/ui/screens/{Screen}/`   | Componente da tela, sub-componentes, `constants.ts` (test IDs), `__tests__/` |

Em `src/domain/{Feature}/`, a lógica se divide em duas pastas:

- `useCases/` — hooks que buscam ou gravam dados com React Query
- `rules/` — regras de negócio em funções puras, sem React nem repositório (ex: `getHistoryDay`). Crie uma quando a regra é usada em mais de um lugar ou é complexa o bastante para merecer um nome. Textos e formatos ficam na tela ou em `src/utils`

Detalhes da camada Domain: [docs/arch/domain/README.md](docs/arch/domain/README.md)

Cada Feature em `src/infra/repos/{Feature}/` contém:

- `EntityRepo.ts` — Seleciona InMemory ou Watermelon por ambiente
- `EntityAdapters.ts` — `toDomain()` e `toDTO()` para conversão DB ↔ Domain
- `EntityQueryKeys.ts` — Chaves React Query centralizadas
- `EntityRepoProvider.tsx` — Context + `useEntityRepo()` hook

Detalhes da camada Infra: [.agent/docs/infra.md](.agent/docs/infra.md)

## Estrutura de Tela

```
ScreenName/
├── ScreenName.tsx           # Componente fino — apenas JSX
├── useScreenName.ts         # Hook principal, com a lógica e o estado da tela
├── hooks/                   # Hooks auxiliares usados pelo hook principal (com index.ts)
├── constants.ts             # TEST_IDS (prefixo kebab-case da tela)
├── styles.ts                # stylesTheme(theme) → StyleSheet
├── components/              # Sub-componentes específicos da tela
├── __tests__/               # Testes de integração
└── __mocks__/               # Fixtures correspondendo ao domain model
```

## Path Aliases

```
@/domains/*    → src/domain/*
@/repos/*      → src/infra/repos/*
@/screens/*    → src/ui/screens/*
@/components/* → src/ui/components/*
@/themes/*     → src/ui/theme/*
@/hooks        → src/hooks
@/utils        → src/utils
@/tests        → src/tests
@/infra/*      → src/infra/*
@/constants    → src/constants
```

## Regras Gerais

- **Nunca use `any`** — sempre tipar explicitamente
- Nunca pule camadas da arquitetura (UI não acessa repo diretamente, etc.)
- **Ordem de implementação de features: Domain → Infra → UI** — nunca comece pela UI
- **Evite criar `useState` sem necessidade** — cada estado novo gera re-renders. Antes de criar, veja se o valor já existe ou pode ser calculado no render: erro e carregamento vêm da mutation/query, campos e validação vêm do formulário. Se o valor não aparece na tela, use `useRef`
- **Listas usam a `List` do core**, nunca `FlatList` nem `@shopify/flash-list` direto. Ela recicla os itens: o mesmo componente passa a mostrar outro dado, então o estado do item precisa sobreviver a isso. Sem `useState` no item (ou guardado junto do id), animação criada por id e `key` na `Image`. Passe o `extraData` quando o item depende de algo fora do `data`
- Estilos são sempre factories temáticas: `export const stylesTheme = (theme: ThemeType) => StyleSheet.create({...})`
- **O app tem tema claro e escuro**: confira os dois. A cor padrão do `Text` e do `Icon` muda com o tema, então sobre a cor da marca use `text-on-brand` (no `Icon`, `variant="onBrand"`), e sobre uma foto, `always-white`. Nunca escreva uma cor direto no estilo
- Tokens de espaçamento: `spacings.gap[N]`, `spacings.padding[N]`, `spacings.margin[N]`, `radius[N]`

## Componentes Core Disponíveis

Antes de criar um componente, verifique se ele já existe em `src/ui/components/`:

| Componente  | Padrão de uso                                                    | Notas                                       |
| ----------- | ---------------------------------------------------------------- | ------------------------------------------- |
| `Button`    | `<Button.Root> <Button.Content /></Button.Root>`                 | Compound Pattern                            |
| `Icon`      | `<Icon name="edit" size={20} variant="default" />`               | Ver nomes válidos abaixo; com `onPress`, passe `accessibilityLabel` |
| `Input`     | `<Input.Root> <Input.Label /> <Input.Field /></Input.Root>`      | Compound Pattern; `Input.Error` para erros; `mask={INPUT_MASKS.MINUTES_SECONDS}` no `Input.Field` para `mm:ss`, e `PERSON_NAME` para nome de pessoa; `Input.Base` é o campo puro, para onde não há React Hook Form |
| `List`      | `<List data={...} keyExtractor={...} estimatedItemSize={78} gap={spacings.gap[8]} renderItem={...} />` | Vertical ou `horizontal`. `estimatedItemSize` é a altura (ou largura) média do item, sem o `gap`. Já cuida do teclado; `onRefresh` e `isRefreshing` ligam o puxar para atualizar |
| `Markdown`  | `<Markdown>{texto}</Markdown>`                                   | Só `##`, listas e negrito                   |
| `Modal`     | `<Modal.Root> <Modal.Header /> <Modal.Content /></Modal.Root>`   | Compound Pattern; sobe com o teclado e rola até o campo em uso |
| `Pressable` | `<Pressable.Root onPress={...}> ... </Pressable.Root>`           | Use no lugar de `TouchableOpacity`          |
| `Screen`    | `<Screen> ... </Screen>`                                         | Wrapper de tela com SafeArea e scroll; já deixa o espaço do fim da tela até a tab bar e a barra do sistema (`bottomSpace.ts`), então a tela não soma nada; sobe com o teclado. Não use `KeyboardAvoidingView` dentro dele: subiria duas vezes. Sem `scrollable`, o conteúdo precisa poder encolher (flex ou lista) |
| `Text`      | `<Text variant="..."> ... </Text>`                               | Nunca use `<Text>` nativo do RN diretamente |
| `Header`    | `<Header.Root> <Header.GoBack /> <Header.Title /></Header.Root>` | Compound Pattern                            |
| `Skeleton`  | `<Skeleton width={...} height={...} />`                          | Estado de carregamento                      |
| `Switch`    | `<Switch value={...} onValueChange={...} accessibilityLabel="Modo escuro" />` | Com `disabled`, mostra o valor apagado e não reage ao toque |

### Fonte do sistema

O celular pode deixar a fonte cerca de 3 vezes maior. O limite do app é um só, em `font.maxScale` (`src/ui/theme/tokens/font.ts`), e o `Text` e o `Input` do core já o aplicam. **Nenhuma tela precisa passar nada.**

- Nunca use `Text`, `TextInput` ou `Button` do `react-native`, nem `Animated.Text`: eles crescem sem limite. Importar só o tipo pode
- O `Text` e o `Input` não aceitam `maxFontSizeMultiplier`: para mudar o limite, mude o valor no tema, e ele vale para o app inteiro
- Em volta de um texto, use `minHeight` no lugar de `height` e deixe o texto encolher (`flex: 1` ou `flexShrink: 1`)
- Quando uma medida depende do tamanho do texto, o `useStyles` passa a escala como segundo parâmetro: `stylesTheme(theme, fontScale)`. Ela vai de 1 (fonte normal) a 1,3. Com `numberOfLines` em uma lista ou card, use `growLines(1, fontScale)`, que dá uma linha a mais com a fonte aumentada

O teste `src/ui/components/core/__tests__/fontScaleGuard.ts` lê o código do app e falha, com o arquivo e a linha, quando um texto escapa do limite.

### Ícones disponíveis

Nomes válidos para `<Icon name="..." />` — **não invente nomes fora desta lista**:

```
notification  clock        dumbbells  play       return
notes         arrowRightTop heart      eye        home
calendar      user          leftArrow  x          trash
search        edit          plus       attach     check
help          logout        theme
```

## Testes

Os testes são de **integração vertical** (UI → use cases → InMemory repo → React Query). Leia o skill antes de criar testes.

### Utilitários principais

- `customRender()` de `@/tests` — envolve automaticamente todos os providers (QueryCache, Theme, SafeArea, Repos, Image, Auth). **Sempre atualizar `customRender` ao adicionar um novo provider ao app.**
- `asTestableRepository(Repo).seed([...])` / `.clear()` — pre-popula ou limpa stores
- `queryClient` de `@/tests` — limpar entre testes com `queryClient.clear()`

### Teardown padrão

```typescript
beforeEach(async () => {
	await asTestableRepository(EntityRepo).clear() // limpa o repo da feature sendo testada
	await AuthRepo.logout() // só incluir se a feature depende de auth
	queryClient.clear()
	jest.clearAllMocks()
})
```

### Convenção de Test IDs

```typescript
// constants.ts
const prefix = "workout-list-screen"
export const WORKOUT_LIST_SCREEN_TEST_IDS = {
	ITEM: `${prefix}-item`,
	DELETE_BUTTON: ({ id }: { id: string }) => `${prefix}-delete-button-${id}`, // IDs dinâmicos são funções
}
```

### Assertions

- ✅ `queryAllByTestId(ID).length` para contagem de elementos
- ✅ `.props.accessibilityState?.disabled` para estado desabilitado
- ❌ Nunca use `getByText()` para verificar comportamento

## Pitfalls Comuns

- **`customRender` desatualizado** — Se adicionar provider ao app sem atualizar `customRender`, os testes falharão com erros de contexto
- **Violação de camadas** — Use cases acessam repos via `useEntityRepo()` hooks; telas só acessam domain hooks
- **Fixture shape** — Fixtures de mock devem corresponder ao shape do domain model; use `Omit<...>` para campos dinâmicos como `userId`

## Workflow de features

> Se a spec ainda não existe ou não está clara, rode `/grill-me` e depois `/to-spec` na mesma conversa antes de iniciar.

```
1. Gere a spec da feature com /grill-me e /to-spec (salva em docs/specs/)
      ↓
2. Implemente a partir da spec, na ordem Domain → Infra → UI
   → use a skill de cada camada (ver Skills)
      ↓
3. Escreva os testes de integração da tela (skill create-integration-tests)
   → cubra os comportamentos descritos na spec
      ↓
4. Confira antes de concluir
   → yarn test <dir-da-tela>/ --no-coverage
   → yarn push-check
   → node design-system/check.mjs
```

## Git flow e deploy

Branches, versão e workflows de deploy: [docs/git-flow.md](docs/git-flow.md). O essencial:

- Toda tarefa nasce da `main` e volta para ela por PR. A `develop` serve só para validar: nunca puxe a `develop` para dentro de uma tarefa
- A `main` nunca é revertida: a correção entra em um PR novo
- **Mudou a parte nativa** (biblioteca nativa, permissão, plugin, ícone, splash): suba a `VERSION` e o `BUILD_NUMBER` no `app.config.ts`. Só JavaScript não sobe nenhum dos dois
- **A versão do banco nunca diminui** e sempre tem a migration correspondente, ou o WatermelonDB apaga os dados do celular. Uma `release/v*` não muda o banco
- A `release/v1.0.0` nasce no Deploy to Prod da versão seguinte e só recebe correções da 1.0.0

## Design System (protótipo HTML)

A pasta `design-system/` espelha o visual do app. Leia `design-system/README.md` antes de mexer.

- **Tela nova:** desenhar primeiro no protótipo (copiar `design-system/screens/_modelo.html`, registrar em `screens.js` como `rascunho`). Só implementar em `src/` quando estiver `aprovada`. Depois, mudar para `implementada`.
- **Mudou token, ícone, componente ou tela em `src/`:** atualizar o protótipo na mesma tarefa.
- **Antes de concluir:** rodar `node design-system/check.mjs`. Usar `--aceitar <Nome>` apenas depois de conferir o código alterado e atualizar o protótipo.

---

## Skills

Skills disponíveis em `.claude/skills/`. **Leia o `SKILL.md` correspondente antes de executar a tarefa.**

| Skill                      | Arquivo                                                     | Quando usar                                                                                                |
| -------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `create-core-components`   | [SKILL.md](.claude/skills/create-core-components/SKILL.md)   | Criar componentes core (Compound Pattern, Context API, variantes)                                          |
| `create-common-components` | [SKILL.md](.claude/skills/create-common-components/SKILL.md) | Criar componentes comuns de tela (hook, styles, types)                                                     |
| `create-integration-tests` | [SKILL.md](.claude/skills/create-integration-tests/SKILL.md) | Criar testes de integração para telas                                                                      |
| `create-repos`             | [SKILL.md](.claude/skills/create-repos/SKILL.md)             | Criar repositório (inMemory + Watermelon)                                                                  |
| `create-watermelon-migration` | [SKILL.md](.claude/skills/create-watermelon-migration/SKILL.md) | Alterar schema do WatermelonDB (coluna/tabela nova) e migration — usar antes de `create-repos`             |
| `create-use-cases`         | [SKILL.md](.claude/skills/create-use-cases/SKILL.md)         | Criar use cases com React Query                                                                            |
| `create-form`              | [SKILL.md](.claude/skills/create-form/SKILL.md)              | Criar formulários (React Hook Form + Zod ou estado local)                                                  |
| `grill-me`                 | [SKILL.md](.claude/skills/grill-me/SKILL.md)                 | Entrevista em rodadas para fechar as decisões de uma ideia — só o usuário invoca, com `/grill-me`          |
| `grilling`                 | [SKILL.md](.claude/skills/grilling/SKILL.md)                 | Regras da entrevista, chamadas pela `grill-me`                                                             |
| `to-spec`                  | [SKILL.md](.claude/skills/to-spec/SKILL.md)                  | Transformar a conversa atual em spec, sem nova entrevista — só o usuário invoca, com `/to-spec`            |
| `brainstorm`               | [SKILL.md](.claude/skills/brainstorm/SKILL.md)               | Debater ideias ainda cruas como um colega, antes de virar spec — puxa contexto de `notes.txt`              |

`grill-me`, `grilling` e `to-spec` são externas, do repositório [mattpocock/skills](https://github.com/mattpocock/skills). Não edite os arquivos delas: ajustes para este projeto ficam na seção abaixo.

## Agent skills

### Issue tracker

Neste projeto, o "issue tracker" da `to-spec` é a pasta `docs/specs/`. Publicar uma spec significa criar o arquivo `docs/specs/{index}-{title}.md`, sem abrir issue no GitHub e sem aplicar label de triagem.

- `{index}`: dois dígitos, sequencial. Verificar o maior índice já existente na pasta antes de escrever.
- `{title}`: kebab-case, curto, identificando a feature (ex: `workout-session-dynamic`).
- Em `Further Notes`, incluir os dados que a implementação precisa: caminho da tela ou componente, entidades de domínio e caminho do arquivo de teste. É uma exceção à regra do template de não citar caminhos de arquivo.
