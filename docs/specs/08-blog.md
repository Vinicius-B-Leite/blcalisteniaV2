# Blog com artigos dentro do app

**Card:** [#30 — Blog](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/30)

## Problem Statement

A seção Blog da Home é só um desenho. Os três cards repetem o mesmo texto de exemplo, a foto é a palavra "Thumb", e as curtidas e visualizações são números inventados. Tocar em um card ou em "Ver mais" não faz nada. Quem abre o app encontra uma área que promete conteúdo e não entrega.

## Solution

A Home passa a mostrar três artigos de verdade, cada um com título, resumo e ilustração. Tocar em um card abre uma tela com o texto completo.

| Situação | O que a pessoa vê |
| --- | --- |
| Home | Três artigos diferentes, sempre na mesma ordem |
| Tocou em um card | O texto completo daquele artigo, com um botão de voltar |
| Abriu um link para um artigo que não existe | "Artigo não encontrado" e um botão para a Home |

Os textos e as ilustrações vão dentro do app. Tudo funciona sem internet, e um artigo novo depende de uma atualização.

## User Stories

### Artigos na Home

1. Como praticante, quero ver três artigos diferentes na Home, para escolher um assunto que me interessa.
2. Como praticante, quero ver o título e um resumo de cada artigo, para saber do que ele trata antes de abrir.
3. Como praticante, quero ver uma ilustração em cada card, para reconhecer o artigo rapidamente.
4. Como praticante, quero que os artigos apareçam sempre na mesma ordem, para reencontrar o que eu já vi.
5. Como praticante, quero que o card inteiro reaja ao toque, para não precisar acertar uma área pequena.
6. Como praticante, quero não ver curtidas e visualizações inventadas, para confiar no que o app mostra.
7. Como praticante, quero não ver "Ver mais" enquanto todos os artigos já estão na tela, para não tocar em algo que não leva a lugar nenhum.
8. Como praticante, quero que os artigos apareçam junto com a Home, sem carregamento, para não esperar por eles.

### Ler um artigo

9. Como praticante, quero tocar em um card e abrir o texto completo daquele artigo, para ler o conteúdo.
10. Como praticante, quero ver a ilustração e o título no topo do artigo, para confirmar que abri o certo.
11. Como praticante, quero que o texto venha separado em subtítulos, listas e destaques em negrito, para achar o que procuro.
12. Como praticante, quero um texto maior do que o do resto do app, para ler com conforto.
13. Como praticante, quero que o cabeçalho fique fixo enquanto o texto rola, para voltar de qualquer ponto da leitura.
14. Como praticante, quero ler sem a barra de abas, para ter mais espaço para o texto.
15. Como praticante sem internet, quero abrir os artigos do mesmo jeito, para ler na academia ou no parque.
16. Como praticante novo, quero aprender a montar um treino, para começar com os exercícios certos para o meu nível.
17. Como praticante, quero saber quanto descansar entre as séries, para render mais no treino.
18. Como praticante que leu o artigo de descanso, quero saber que o app conta o descanso em segundos, para não digitar "2" achando que são 2 minutos.
19. Como praticante, quero entender como evoluir nos exercícios que já faço, para não trocar de treino sem necessidade.

### Voltar

20. Como praticante que abriu um artigo pela Home, quero voltar para a Home, para continuar de onde parei.
21. Como praticante que voltou, quero encontrar a Home na mesma posição, para abrir o próximo artigo sem rolar tudo de novo.
22. Como pessoa que abriu o artigo por um link, com o app fechado, quero que o voltar me leve para a Home, para não ficar presa na tela.

### Artigo que não existe

23. Como pessoa que abriu um link errado, quero ver que o artigo não foi encontrado, para entender que o problema é o link.
24. Como pessoa que abriu um link errado, quero um botão para ir para a Home, para continuar usando o app.
25. Como pessoa que foi para a Home por esse botão, quero que voltar não reabra a tela de erro, para não cair nela de novo.

### Manutenção

26. Como pessoa que desenvolve o app, quero escrever os artigos em markdown, para corrigir ou criar um texto sem mexer na tela.
27. Como pessoa que desenvolve o app, quero trocar a biblioteca de markdown mudando um componente só, para não depender dela no resto do app.

## Implementation Decisions

### Conteúdo

- Os três artigos ficam em uma **constante do app**, como os exercícios padrão e as categorias. O tipo do artigo fica no domínio.
- **Não há repositório, caso de uso nem React Query.** É uma exceção consciente à ordem Domain → Infra → UI: sem servidor, essas camadas só trariam um carregamento e um erro que não existem. Se os artigos passarem a vir de um servidor, elas entram nessa hora.
- Não há mudança de schema.
- Cada artigo tem identificador, título, resumo, ilustração e conteúdo em markdown.
- O identificador é um texto legível e **não muda depois de publicado**, porque faz parte do endereço da tela.
- A ordem na Home é a ordem da constante.

| Ordem | Identificador | Título |
| --- | --- | --- |
| 1 | `como-montar-seu-treino` | Como montar seu treino de calistenia |
| 2 | `quanto-descansar` | Quanto descansar entre as séries |
| 3 | `como-evoluir` | Como evoluir sem trocar de treino |

- Os textos e os resumos são os do card #30, sem alteração. O título não se repete dentro do conteúdo.
- O artigo de descanso termina a seção "Comece com 2 a 4 minutos" com a frase "No app, o descanso é em segundos: para 2 minutos, digite 120." Se o [#50](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/50) sair antes, a frase não entra.

### Ilustrações

- São as do protótipo, exportadas de SVG para WebP sem perda, em 1200×675. A mesma imagem serve para o card e para o artigo.
- No card, a imagem aparece em pé, cortada pelo centro. No artigo, aparece inteira, na largura da tela.
- A tela de não encontrado tem a sua própria, uma barra fixa vazia.

### Componente de markdown

- O app ganha um componente core `Markdown`, que recebe só o texto. Ele é simples, como o `Skeleton`, sem partes para compor.
- **É o único lugar que conhece a biblioteca.** Tipos, estilos e opções dela não aparecem em nenhum outro arquivo. Para trocá-la, basta mudar esse componente.
- A biblioteca é a `react-native-markdown-renderer`, versão 4.1.1. Ela não tem código nativo, então não exige recompilar o app.
- Todo texto passa pelo componente `Text` do app. O negrito usa a família da fonte em negrito, porque no app o peso vem da família.
- As trocas automáticas de tipografia da biblioteca (aspas, reticências) ficam desligadas: o texto aparece como foi escrito.
- Ele garante só os formatos que os artigos usam:

| Formato | Aparência |
| --- | --- |
| Parágrafo | `title-small-reg` (16px) |
| Subtítulo | `title-large-bold`, com mais espaço acima |
| Lista | Marcador em laranja, com o texto alinhado depois dele |
| Lista numerada | Número em laranja e negrito |
| Negrito | Mesmo tamanho do texto em volta |

- Existe um só nível de subtítulo. Links, imagens, tabelas e código dentro do texto não são tratados.

### Home

- O card mostra título, resumo e ilustração, e inteiro abre o artigo.
- Saem "Ver mais", curtidas, visualizações e a ação vazia que "Ver mais" chamava.
- O título do card passa de 12px para 14px, no espaço que as curtidas ocupavam.
- A seção não tem carregamento nem erro.

### Tela do artigo

- O endereço é `/article/[articleId]`, na área logada e fora das abas.
- O cabeçalho mostra "Blog" e o botão de voltar, e fica fixo. A ilustração, o título e o texto rolam juntos.
- A tela termina no texto, sem link para outro artigo e sem botão.
- Quem abre um link sem ter entrado no app continua indo para a tela de entrada, como nas outras rotas.
- Com o app fechado, um link hoje se perde e abre a Home, em qualquer rota: por um instante, o app já terminou de carregar a conta, mas ainda não tem o usuário, e descarta o endereço. O usuário salvo passa a ser lido junto com o fim do carregamento.

### Artigo não encontrado

- É um estado da própria tela do artigo, e só dela. Outros endereços errados do app continuam como hoje.
- Mantém o cabeçalho e mostra:
  - **Título:** "Artigo não encontrado"
  - **Texto:** "O link pode estar errado ou o artigo saiu do app."
  - **Botão:** "Ir para a Home"
- O botão tira a tela de não encontrado do caminho: voltar, a partir da Home, não a reabre.

### Voltar

- Com uma tela anterior, volta para ela.
- Sem tela anterior, vai para a Home. Hoje o botão de voltar do cabeçalho só tenta voltar e, sem histórico, não faz nada.
- A regra vale para o artigo e para o não encontrado. O componente `Header` não muda: a tela passa o próprio botão, como a sessão de treino já faz.

### Protótipo

As telas mobile da Home e do artigo estão aprovadas no protótipo. Ao terminar a implementação:

- As duas passam para `implementada`, a do artigo com o caminho no app.
- O catálogo de componentes ganha o `Markdown`, e a lista de componentes core do `AGENTS.md` também.
- O verificador do design system precisa passar sem diferenças.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste, interagir como a pessoa faria e conferir o que aparece e para onde o app navega. É o ponto que o projeto já usa. Nada de testar o componente `Markdown` ou a constante isoladamente.
- **Um bom teste aqui** verifica o que a pessoa lê e para onde ela vai, não como o markdown é interpretado. Assim, os testes continuam valendo se a biblioteca mudar.
- Os artigos usados nos testes são os do app. Não há nada para semear nem repositório para limpar nas telas do Blog.
- A referência é a suíte da Home, que já troca o roteador e confere a navegação.
- Os cards, o conteúdo do artigo, o botão de voltar, o estado de não encontrado e o botão dele recebem test IDs.

**Home (suíte existente)**

- Mostra os três artigos, na ordem, cada um com o seu título e o seu resumo.
- Tocar em cada card abre o endereço do artigo certo.

**Artigo (suíte nova)**

- Cada um dos três identificadores mostra o título e o conteúdo daquele artigo.
- O conteúdo aparece sem símbolos de markdown sobrando, como `**` e `#`.
- Voltar retorna para a tela anterior.
- Voltar sem tela anterior vai para a Home.
- Um identificador que não existe mostra o estado de não encontrado, sem conteúdo de artigo.
- No não encontrado, o botão vai para a Home.

**Fora dos testes automatizados:** conferir no app, em iOS e Android:

- A aparência do texto: negrito, listas com mais de uma linha e espaços entre os blocos.
- O corte das ilustrações no card e a nitidez no artigo.
- Um link para um artigo e outro para um artigo que não existe, com o app fechado e com ele aberto.
- Depois de "Ir para a Home", voltar não reabre a tela de não encontrado.

## Out of Scope

- Buscar artigos de um servidor.
- Ligar e desligar o Blog por feature flag.
- "Ver mais" e uma lista com todos os artigos.
- Curtidas e visualizações.
- Compartilhar o link de um artigo.
- Versão desktop da tela do artigo. No protótipo desktop, só a Home foi atualizada.
- Ajustes para leitor de tela e fonte grande ([#35](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/35)).
- Informar o descanso em minutos ([#50](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/50)).
- Mudar os exercícios padrão. Os artigos citam nomes em português e exercícios que não estão na lista do app.
- Tirar as "Sugestões" ([#47](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/47)) e o sino ([#42](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/42)) da Home. Os dois mexem nos mesmos arquivos da Home que esta spec.

## Further Notes

Dados para a implementação:

- **Feature:** `Article` (Blog)
- **Telas:**
  - `src/ui/screens/Home/`, com a seção em `components/Blog/`
  - `src/ui/screens/Article/` (nova)
- **Rota:** `src/app/(application)/article/[articleId].tsx` (nova)
- **Componente core:** `src/ui/components/core/Markdown/` (novo)
- **Usuário salvo ao abrir o app:** `src/domain/Auth/AuthContext.tsx`
- **Entidade de domínio:** `ArticleModel`, em `src/domain/Article/` (nova). A ilustração usa o tipo de imagem do React Native, importado só como tipo. É o primeiro caso no domínio
- **Conteúdo:** `src/constants/articles.ts` (novo)
- **Imagens:** `src/assets/imgs/`, a partir de `design-system/assets/img/blog-build-workout.svg`, `blog-rest.svg`, `blog-progress.svg` e `blog-not-found.svg`
- **Referência para o botão de voltar:** `src/ui/screens/WorkoutSession/WorkoutSession.tsx`
- **Arquivos de teste:** `src/ui/screens/Home/__tests__/Home.tsx` (existente) e `src/ui/screens/Article/__tests__/Article.tsx` (novo)
- **Protótipo:**
  - `design-system/screens/home.html`, seção Blog
  - `design-system/screens/article.html`, estados `default`, `rest`, `progress` e `not-found`

**Sobre a biblioteca:** antes da spec, ela foi testada fora do projeto. Os três artigos renderizaram certo no Jest, com o `jest-expo` do app, e o interpretador de markdown dela compila no Hermes do app. Ainda não foi vista em um aparelho.

Ordem sugerida: `ArticleModel`, constante com os artigos, imagens, `Markdown` (skill `create-core-components`), tela e rota do artigo, seção Blog da Home (skill `create-common-components`) e, por fim, os testes de integração (skill `create-integration-tests`).
