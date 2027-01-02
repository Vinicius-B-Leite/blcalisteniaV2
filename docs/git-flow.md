# Git flow e deploy

## Branches

| Branch | Para que serve | Como o código entra |
| --- | --- | --- |
| `main` | Versão mais atual do app. Toda tarefa nasce dela e ela **nunca é revertida** | PR com o CI verde |
| `develop` | Validar em um celular de verdade, ou mandar para alguém validar | Merge direto da branch da tarefa |
| `release/v*` | Corrigir uma versão antiga que ainda está com usuários. Criada pelo Deploy to Prod | Só correções, por PR |

A `develop` é descartável: nunca vai para a `main` e nunca é puxada para dentro de uma tarefa, porque levaria junto o que ainda não foi aprovado. Depois de cada merge na `main`, traga a `main` para ela:

```bash
git switch develop && git pull && git merge origin/main && git push
```

## Os três apps

Cada ambiente é um app diferente. Os três ficam instalados lado a lado no celular, cada um com os seus dados.

| App | Profile | Id | De onde vem |
| --- | --- | --- | --- |
| BL Calistenia | `production` | `com.viniciusbl21.blcalistenia` | Deploy to Prod |
| DEV - BL Calistenia | `preview` | `com.viniciusbl21.blcalistenia.preview` | Deploy to Dev |
| Local - BL Calistenia | `development` | `com.viniciusbl21.blcalistenia.dev` | Build Dev Client, `yarn ios` e `yarn android` |

Não mude um id depois de publicar: para o celular e para a loja, seria outro app.

## Uma tarefa, do início ao fim

1. Crie a branch a partir da `main`.
2. Faça o merge dela na `develop` e rode o **Deploy to Dev**.
3. Validou? Abra o PR da branch da tarefa para a `main`.
4. Com o CI verde, faça o merge. Nada é publicado ainda: as tarefas vão se juntando na `main`.
5. Quando quiser publicar, rode o **Deploy to Prod** na `main`.

## Versão

Fica no topo do `app.config.ts`, e quem muda é você, no PR.

| O que mudou | `VERSION` | `BUILD_NUMBER` | O que o Deploy to Prod faz |
| --- | --- | --- | --- |
| Só JavaScript, estilos ou imagens | igual | igual | Update, sem passar pela loja |
| Parte nativa (biblioteca nativa, permissão, ícone, nome, splash) | sobe | sobe | Build nova |
| Build nova da mesma versão, como um teste no TestFlight | igual | sobe | Build nova |

- Suba a versão já na branch da tarefa, para o Deploy to Dev gerar a build com a parte nativa nova. Se a `develop` já tem uma build com esse número, some mais 1 no `BUILD_NUMBER`.
- O `BUILD_NUMBER` nunca volta nem se repete, mesmo quando a `VERSION` muda.
- Um update chega em todas as builds com a mesma `VERSION`. Se a parte nativa mudou e só o `BUILD_NUMBER` subiu, o deploy avisa: isso só é seguro se a build anterior não chegou aos usuários.

## Workflows

Os quatro são manuais: aba **Actions** do GitHub → escolha o workflow → **Run workflow** → escolha a branch.

| Workflow | Branches | O que faz |
| --- | --- | --- |
| **Deploy to Prod** | `main` e `release/v*` | Roda o CI. Se ainda não existe build com essa `VERSION` e esse `BUILD_NUMBER`, gera uma. Se já existe, publica um update |
| **Deploy to Dev** | `develop` | A mesma regra do de produção, sem rodar o CI |
| **Build Dev Client** | qualquer uma | Sempre gera uma build nova de desenvolvimento |
| **Rollback Prod** | `main` e `release/v*` | Desfaz o último update de produção. Veja [Rollback](#rollback) |

Por enquanto todos geram só Android.

**Nenhum workflow espera a build terminar.** Ele fica verde quando o EAS recebe a build, o que não quer dizer que ela deu certo. Acompanhe na [lista de builds do EAS](https://expo.dev/accounts/viniciusbl21/projects/blcalistenia/builds).

Os dois deploys param antes de publicar quando:

- a parte nativa mudou e a versão não subiu, porque o update quebraria o app instalado;
- a build dessa versão ainda está rodando.

O de produção também para se a `release/v*` escolhida ainda é a versão da `main`, se o commit é mais antigo que o último deploy, ou se a versão do banco voltou (veja [Banco de dados](#banco-de-dados)).

### A branch de release

Enquanto a 1.0.0 é a única versão, não existe release: os updates saem da `main`. Quando o Deploy to Prod vai gerar a build da 1.1.0, ele cria a `release/v1.0.0`, porque dali em diante a `main` só atende a 1.1.0.

Ela nasce no último commit publicado da 1.0.0, e não no último commit da `main`. Assim, tarefas que entraram na `main` e nunca foram publicadas ficam só na 1.1.0. Esse commit é o mais novo entre a tag `production`, que anda a cada update publicado pela `main`, e a tag da última build que o EAS concluiu.

Cada build também ganha uma tag fixa, como `v1.0.0-build.1`.

## Como um update funciona

Um update **não é como um commit**. O commit guarda só a mudança; o update leva o JavaScript inteiro do app, como uma foto da branch no momento da publicação.

| | Commit | Update |
| --- | --- | --- |
| Tarefa A | só a A | o app com a A |
| Tarefa B, depois da A | só a B | o app com a A e a B |

- **O update B leva o A junto?** Sim, se o A está na branch de onde o B foi publicado. Publicado de uma branch sem o A, o B tira o A do app dos usuários. Por isso só a `main` e a `release/v*` publicam em produção.
- **Quem não baixou o A fica atualizado com o B?** Sim, 100%. O celular baixa só o último update, não importa quantos pulou.
- **O app aplica só a diferença?** Não. Ele troca o JavaScript inteiro pelo novo. Só as imagens e fontes que o celular já tem não são baixadas de novo.
- **Chega para todo mundo?** Só para quem tem a mesma `VERSION`. Quem está na 1.0.0 não recebe updates da 1.1.0, porque a parte nativa só muda com uma build nova.
- **Aparece na hora?** Não. O app baixa o update quando é aberto e só mostra a novidade na próxima vez que for aberto do zero.

## Rollback

Rode o **Rollback Prod** na `main` para desfazer o último update da versão atual, ou na `release/v*` para desfazer o de uma versão antiga.

Ele não apaga o update com bug nem republica esse update. Ele publica de novo o **último que funcionava**, por cima:

| Ordem | Update | O que o celular recebe |
| --- | --- | --- |
| 1 | funciona | update 1 |
| 2 | com bug | update 2 |
| 3 | cópia do 1, feita pelo rollback | update 1 de novo |

- **Rodar de novo volta mais um.** Ele pula o que já foi desfeito, então nunca cai de volta no update com bug. Sem update anterior, volta para o JavaScript que veio na build.
- **A `main` continua com o bug.** O rollback não mexe no código. Corrija em um PR novo antes do próximo Deploy to Prod, ou o bug volta.
- **O usuário também precisa abrir o app duas vezes:** uma para baixar e outra para ver corrigido.
- **Ele espera o Deploy to Prod que estiver rodando**, mas não a build. Com a build da 1.1.0 ainda no EAS, o rollback pela `main` desfaz o último update da 1.0.0.

Ele para, e a saída é publicar uma correção, quando:

- o último update mudou a versão do banco, porque voltar apagaria os treinos salvos no celular;
- a última publicação foi uma build, ou o update anterior é de antes dela. Uma build não pode ser desfeita.

## Banco de dados

Os treinos ficam salvos no celular, no WatermelonDB. Ele **apaga tudo** em dois casos: quando a versão do banco no app é menor que a do celular, e quando falta a migration para chegar na versão nova.

O check `Versão do app e do banco`, nos PRs, e o Deploy to Prod barram:

- `version` do `schema.ts` menor que a atual. Para desfazer uma mudança no banco, crie uma migration nova;
- `version` diferente da última migration;
- qualquer mudança na versão do banco em uma `release/v*`. A `main` pode não ter essa migration, e quem passasse para a próxima versão do app perderia os treinos.

O Deploy to Dev não tem essa trava: quem valida pode perder os dados de teste.

## Situações do dia a dia

**Bug urgente, e a `main` ainda está na versão dos usuários.** Siga o caminho normal: tarefa, `main`, Deploy to Prod.

**Bug em uma versão antiga.**

1. Crie a branch a partir da `release/v1.0.0` e abra o PR para ela.
2. Rode o Deploy to Prod escolhendo a `release/v1.0.0`.
3. Leve a correção para a `main` em outro PR, com `git cherry-pick`. Sem isso, o bug volta na próxima versão.

**O deploy parou dizendo que a parte nativa mudou.** Suba a versão na branch da tarefa e rode de novo.

**Bug urgente na 1.0.0, com a 1.1.0 na `main` mas ainda sem deploy.** A `release/v1.0.0` ainda não existe. Crie a partir do último commit publicado e siga os passos acima. O deploy da 1.1.0 vai manter a sua branch:

```bash
git fetch --force --tags origin && COMMIT=$(node scripts/deploy/showLastDeploy.mjs) && git push origin "$COMMIT:refs/heads/release/v1.0.0"
```

**Update ruim em produção.** Rode o Rollback Prod e mande a correção em um PR novo. Não reverta a `main`.

**Build ruim em produção.** Não dá para voltar a versão. Lance outra maior, como a 1.1.1.

**Conflito na `develop`.** O mesmo conflito pode aparecer de novo no PR para a `main`. Com esta opção, o git guarda a sua solução e repete sozinho:

```bash
git config rerere.enabled true
```

**Uma tarefa depende de outra que ainda não está na `main`.** Crie a segunda a partir da branch da primeira.

**A `develop` acumulou tarefas reprovadas.** Recrie a partir da `main`, avisando quem estiver usando.

**A build falhou no EAS.** O workflow continua verde no GitHub, mas ela não conta como publicada. Corrija e rode o workflow de novo: ele tenta outra vez com a mesma versão.

## Configuração, uma vez só

1. Crie a chave de assinatura (keystore) do Android de cada app, com a `main` atualizada. O EAS guarda uma por id, e os workflows não conseguem criar:
   - **development:** rode `eas build --profile development --platform android` e aceite gerar uma keystore nova. Isso já gera o dev client.
   - **preview e production:** rode `eas credentials --platform android`, escolha o profile, depois **Keystore** e **Set up a new keystore**. Isso não gera build. Se já aparecer uma keystore, não crie outra.
2. Crie um token em [expo.dev/settings/access-tokens](https://expo.dev/settings/access-tokens) e salve no GitHub como o secret `EXPO_TOKEN` (Settings → Secrets and variables → Actions → New repository secret).
3. Leve os workflows para a `main`. O botão **Run workflow** só aparece quando o arquivo está nela.
4. Nas regras da `main`, exija os checks `Tipos e design system`, `Testes`, `Bundle` e `Versão do app e do banco`.

Depois disso, gere as builds de `preview` e de `production` sempre pelos workflows. O deploy compara a parte nativa com a da última build, e uma build feita no seu computador pode dar diferença sem nada ter mudado.
