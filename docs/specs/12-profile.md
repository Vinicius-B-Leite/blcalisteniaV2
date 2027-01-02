# Perfil: editar nome e sair da conta

**Card:** [#29 — Editar perfil](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/29)

**Inclui:** [#28 — Logout](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/28) e [#42 — Sino da Home apaga todos os dados](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/42). Os três saem em um PR só: sem o sino e sem a saída nova, ninguém conseguiria sair da conta.

## Problem Statement

A aba Perfil mostra só a palavra "Perfil". A pessoa não tem onde dizer o próprio nome, e a Home cumprimenta todo mundo com "Olá!".

A única forma de sair da conta é o sino da Home. Quem toca nele espera ver notificações, mas o app apaga na hora todos os treinos, os exercícios criados e o histórico, sem perguntar. Não existe cópia desses dados fora do celular.

Depois de sair, a busca de exercícios fica vazia até o app ser fechado e aberto de novo, porque os exercícios padrão só são criados na abertura.

## Solution

A aba **Perfil** mostra um avatar, o nome da pessoa, o botão "Editar perfil" e um card com "Modo escuro" e "Sair da conta".

Em **Editar perfil**, a pessoa informa o nome completo. Ao salvar, ela volta ao Perfil com o nome novo, e a Home passa a mostrar "Olá, Matheus!", só com o primeiro nome, ao lado de um avatar com as iniciais dele.

**Sair da conta** abre um modal que avisa o que será apagado e que não há como recuperar. Só depois de confirmar o app apaga tudo, recria os exercícios padrão e volta ao Onboarding.

O sino sai da Home.

## User Stories

### Ver o perfil

1. Como praticante, quero ver meu nome na aba Perfil, para saber que o app está no meu usuário.
2. Como praticante que ainda não informou o nome, quero ver "Visitante", para entender como entrei.
3. Como praticante com nome comprido, quero que ele quebre em duas linhas, para conseguir lê-lo.
4. Como praticante, quero um botão claro para editar o perfil, para não ter que procurar.
5. Como praticante, quero ver que o modo escuro está ligado, para saber qual tema o app usa.
6. Como praticante, quero perceber que o modo escuro ainda não pode ser mudado, para não achar que a chave está quebrada.

### Informar o nome

7. Como praticante, quero informar meu nome completo, para que o app me trate por ele.
8. Como praticante que já tem nome, quero abrir o campo preenchido, para corrigir só o que mudou.
9. Como praticante sem nome informado, quero abrir o campo vazio, para não ter que apagar "Visitante".
10. Como praticante com acento, hífen ou apóstrofo no nome, quero escrevê-lo certo, para que ele apareça como é.
11. Como praticante que digita no iPhone, quero que o apóstrofo curvo do teclado seja aceito, para não perder uma letra do nome.
12. Como praticante, quero que números, símbolos e emoji não entrem no campo, para não salvar um nome errado sem querer.
13. Como praticante que cola um texto, quero que só as partes válidas entrem, para não precisar limpar antes.
14. Como praticante, quero que o campo pare em 50 letras, para não salvar um nome que não cabe no app.
15. Como praticante, quero que espaços sobrando no começo e no fim sejam ignorados, para não me preocupar com eles.

### Salvar

16. Como praticante que não mudou nada, quero o botão desabilitado, para saber que não há o que salvar.
17. Como praticante que apagou o nome, quero o botão desabilitado, para não ficar sem nome.
18. Como praticante, quero ver que o app está salvando, para não tocar duas vezes.
19. Como praticante, quero voltar ao Perfil ao salvar e ver o nome novo, para ter certeza de que deu certo.
20. Como praticante, quero que a Home mostre o nome novo sem reabrir o app, para não achar que a mudança se perdeu.
21. Como praticante, quero que o nome continue lá ao fechar e abrir o app, para informá-lo uma vez só.
22. Como praticante, quero ver um erro quando salvar falhar, sem perder o que digitei, para tentar de novo.
23. Como praticante que desistiu, quero voltar e descartar a edição sem responder a uma pergunta, para sair rápido.

### Saudação da Home

24. Como praticante, quero ser cumprimentado pelo primeiro nome, para a Home ficar mais próxima.
25. Como praticante sem nome informado, quero ver só "Olá!", para não ser chamado de "Visitante".
26. Como praticante com primeiro nome muito longo, quero que a saudação não empurre o resto da tela, para a Home continuar organizada.
27. Como praticante, quero que nenhum toque na Home apague meus dados, para não perder tudo por engano.

### Sair da conta

28. Como praticante, quero sair da conta pelo Perfil, para encontrar a opção onde espero.
29. Como praticante, quero confirmar antes de sair, para não apagar tudo por engano.
30. Como praticante, quero saber exatamente o que será apagado e que não há volta, para decidir com segurança.
31. Como praticante que desistiu, quero fechar no "Cancelar", no X ou tocando fora, para manter meus dados.
32. Como praticante, quero ver que a saída está em andamento e não conseguir fechar o modal no meio, para não achar que cancelei.
33. Como praticante, quero um erro dentro do modal quando a saída falhar, para tentar de novo ou cancelar.
34. Como praticante, quero que as cópias das minhas fotos dentro do app também sejam apagadas, para não deixar nada meu para trás.
35. Como praticante, quero que as fotos da minha galeria não sejam tocadas, para não perder nada fora do app.
36. Como praticante que saiu, quero voltar ao Onboarding, para poder entrar de novo.
37. Como praticante que entra de novo sem fechar o app, quero encontrar os exercícios padrão na busca, para montar um treino na hora.
38. Como praticante que entra de novo, quero começar sem treinos, histórico ou nome antigos, para ser mesmo um recomeço.

### Abrir o app sem usuário

39. Como pessoa que acabou de instalar o app, quero que ele abra sem uma espera extra, para começar logo.
40. Como praticante que saiu da conta e fechou o app, quero que ele abra direto no Onboarding, sem demora.

### Acessibilidade

41. Como praticante que usa leitor de tela, quero que o modo escuro seja anunciado como ligado e desabilitado, para não tentar mudá-lo.
42. Como praticante que usa leitor de tela, quero que os erros sejam anunciados quando aparecem, para saber que algo falhou.
43. Como praticante que aumentou a fonte do celular, quero que as telas continuem legíveis e sem cortes, para usar o Perfil normalmente.

### Avatar da Home

44. Como praticante, quero ver minhas iniciais ao lado da saudação, para reconhecer a minha conta enquanto não há foto.
45. Como praticante sem nome informado, quero ver um ícone de pessoa no lugar das iniciais, para não achar que a conta é de outra pessoa.

## Implementation Decisions

### Nome do usuário

- O banco continua guardando "Visitante" para quem entra como visitante. Esse texto passa a significar **sem nome informado**. Quem já tem a v1.0.0 fica igual, sem migration.
- Quem digitar "Visitante" de propósito também é tratado como sem nome.
- Uma regra do domínio de autenticação responde se há nome informado e qual é o primeiro nome. Home, Perfil e Editar perfil usam essa regra, e nenhuma tela compara o texto por conta própria.
- O primeiro nome é tudo até o primeiro espaço: "Ana-Clara Souza" vira "Olá, Ana-Clara!".

| Nome guardado | Home | Avatar da Home | Perfil | Campo ao editar |
| --- | --- | --- | --- | --- |
| Visitante | Olá! | ícone de pessoa | Visitante | vazio |
| Matheus | Olá, Matheus! | MA | Matheus | Matheus |
| Matheus Nascimento | Olá, Matheus! | MN | Matheus Nascimento | Matheus Nascimento |

### Avatar da Home

- Enquanto não há foto, mostra **duas iniciais**: a do primeiro e a do último nome. "Maria da Silva" vira "MS". Com um nome só, são as duas primeiras letras dele.
- As iniciais são sempre maiúsculas e mantêm o acento. Hífen e apóstrofo não contam como letra.
- Quem não informou o nome vê um ícone de pessoa: "VI", de "Visitante", pareceria a inicial de alguém.
- É desenhado no próprio app. O avatar antigo vinha de um site externo, que recebia o nome da pessoa e não aparecia sem internet.
- Não reage ao toque, e o leitor de tela o ignora, porque a saudação já diz o nome.

### Campo do nome

- Aceita letras, inclusive com acento, espaço, hífen e apóstrofo, reto (`'`) ou curvo (`’`). O resto não entra, sem mensagem de erro.
- Até 50 caracteres, contados depois de tirar o que não é aceito.
- Os espaços das pontas saem antes de comparar e de salvar.
- O `Input` do core já tem máscaras, com uma formatação a cada letra e outra ao sair do campo. O nome vira **uma máscara nova**, e não um tratamento dentro da tela.
- Do protótipo, a expressão que define o que fica: `/\p{L}\p{M}*|[ '’-]/gu`. O compilador do Hermes desta versão do React Native aceita `\p{L}` e `\p{M}`. O `\p{M}` existe porque um acento pode chegar como um caractere separado, e só vale depois de uma letra: alguns emojis, como ❤️, deixam para trás um caractere invisível desse mesmo tipo, e o nome pareceria vazio.

### Salvar

- O contrato de autenticação ganha uma operação: **alterar o nome do usuário**. O modelo do usuário não muda.
- O botão fica desabilitado com o nome vazio ou igual ao atual, e durante o salvamento. O campo também trava enquanto salva.
- O usuário logado fica no contexto de autenticação, em um estado próprio que vence o que está no banco. Por isso **salvar precisa atualizar o contexto**. Gravar só no banco deixaria a Home e o Perfil com o nome antigo até reabrir o app.
- Sucesso volta ao Perfil, sem mensagem: o nome novo já é a confirmação.
- A falha mostra "Erro ao salvar. Tente de novo." acima do botão, com o texto digitado no lugar. Não usa toast, que apareceria por cima do botão.
- Voltar descarta a edição, sem perguntar.

### Sair da conta

- O modal tem o título "Deseja realmente sair da conta?" e o texto "Seus treinos, exercícios criados e histórico serão apagados e não poderão ser recuperados."
- A saída segue esta ordem, e só o primeiro passo pode impedi-la:

| Passo | Se falhar |
| --- | --- |
| 1. Apagar o banco | Nada mais acontece. O modal continua aberto com "Erro ao sair. Tente de novo." |
| 2. Apagar as cópias das fotos | A saída continua |
| 3. Recriar os exercícios padrão | A saída continua, e o app tenta de novo na próxima abertura |
| 4. Tirar o usuário do contexto | — |

- As fotos vêm depois do banco. Na ordem contrária, uma falha no banco deixaria os treinos sem imagem.
- O armazenamento de imagens ganha uma operação: **apagar todas as cópias do app**. Sem nenhuma foto salva, ela não é um erro. A galeria nunca é tocada.
- São duas cópias de cada foto: a da pasta de imagens do app e a que o seletor de imagens deixa no cache, mesmo quando a foto não é salva. As duas saem.
- O banco passa a ser apagado pela operação do próprio WatermelonDB, que também limpa os registros guardados em memória. Hoje o repositório chama o adaptador direto, e essa parte é pulada.
- A criação dos exercícios padrão passa a ser a mesma na abertura do app e na saída. Ela continua criando só quando não há nenhum. Uma falha no meio deixaria a lista incompleta, como já pode acontecer hoje na primeira abertura; isso não muda aqui.
- O usuário só sai do contexto no fim, para o Onboarding não aparecer antes de os exercícios existirem.
- O cache das buscas não precisa ser limpo: as chaves levam o id do usuário ou do treino, e os ids novos são outros. A única sem id é a do usuário atual, e o estado do contexto vence o que está nela.
- Enquanto sai, o modal não fecha por nenhum caminho, e os dois botões ficam desabilitados.
- Não há como sair no meio de um treino, porque a sessão cobre as abas.

### Abrir o app sem usuário

- Não ter usuário deixa de ser um erro na busca do usuário atual: o repositório devolve vazio, como o contrato já permite e o repositório em memória já faz.
- Hoje ele lança um erro, e a biblioteca de queries tenta mais 3 vezes, com esperas de 1, 2 e 4 segundos. Pelo código, são cerca de 7 segundos a mais de splash. Isso não foi medido em um aparelho.
- Uma falha de verdade no banco continua sendo erro, com as novas tentativas.

### Telas e navegação

- Perfil continua sendo uma aba. Editar perfil é uma tela nova, fora das abas, então a tab bar não aparece nela.
- O card de opções do Perfil existe mesmo com só duas linhas. As próximas opções entram nele.
- O avatar do Perfil é um desenho fixo, igual para todos. Editar perfil não tem avatar nem "Alterar foto".
- A saudação da Home fica em uma linha, e o nome do Perfil em até duas. Com a fonte do celular aumentada, cada um ganha uma linha, como no resto do app. O que não couber termina em "…".
- O sino sai da Home. O ícone de notificação continua disponível no app.

### Modo escuro

- O app usa sempre o tema escuro, qualquer que seja o do celular. A linha mostra isso: a chave aparece ligada, apagada e sem reagir ao toque.
- A chave é um componente core novo, `Switch`, com os estados ligado, desligado e desabilitado. A troca de tema ([#27](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/27)) vai usá-la.

### Protótipo

- Home, Perfil e Editar perfil estão aprovadas no protótipo mobile, com todos os estados. Ao terminar a implementação, elas passam para `implementada`, com o caminho no app.
- O protótipo já tem os ícones `logout` e `theme` e o `Switch`, que ainda não existem no app. O verificador acusa essas 3 diferenças, e o CI o executa. Elas precisam zerar neste mesmo PR, com os ícones desenhados igual ao protótipo.

### Versão

- Só muda JavaScript. A versão do app, o número da build e a versão do banco ficam iguais, e a mudança chega como update.

## Testing Decisions

- **Um único ponto de teste:** renderizar a tela com os providers de teste e os repositórios em memória, interagir como a pessoa faria e conferir o que aparece e para onde o app navega. É o ponto que o projeto já usa. Nada de testar a regra do nome, a máscara, o contexto ou os casos de uso isoladamente.
- **Um bom teste aqui** verifica o nome que a pessoa lê, o que ela consegue tocar e o que sobra depois de sair, não como o app chega nisso.
- Para provar que o nome chega à Home, o teste renderiza a Home junto com a edição, com os mesmos providers, e não confere o contexto.
- As falhas são simuladas espionando o repositório e o armazenamento de imagens, e as esperas, segurando a resposta deles. A suíte da busca de exercícios já faz as duas coisas.
- O nome, o botão de editar, a chave, a opção de sair, o modal, os dois erros, o campo e o botão de salvar recebem test IDs.
- O teardown limpa a autenticação, os repositórios usados e o cache.

**Perfil (suíte nova)**

- Mostra o nome informado e mostra "Visitante" para quem não informou.
- "Editar perfil" abre a tela de edição.
- A chave do modo escuro está ligada e desabilitada.
- "Sair da conta" abre o modal com o aviso. "Cancelar" e o X fecham sem apagar nada, e o usuário continua logado.
- Confirmar tira o usuário do app.
- Durante a saída, os botões ficam desabilitados e o modal não fecha.
- Se apagar os dados falhar, o erro aparece no modal, o usuário continua logado, as fotos não são apagadas, e tentar de novo funciona.
- Se apagar as fotos falhar, a saída termina.
- Se recriar os exercícios falhar, a saída termina.
- Depois de sair, os exercícios padrão existem para quem entrar.

**Editar perfil (suíte nova)**

- Abre com o nome atual, ou vazio para quem não informou.
- O botão fica desabilitado com o nome igual, vazio ou só com espaços, e habilita com um nome novo.
- Números, símbolos e emoji não entram. Acento, hífen e os dois apóstrofos entram.
- O campo para em 50 caracteres, inclusive com um texto colado.
- Salvar guarda o nome sem os espaços das pontas e volta ao Perfil.
- O Perfil e a Home mostram o nome novo sem recarregar.
- Durante o salvamento, o botão e o campo ficam desabilitados.
- Se falhar, mostra o erro, mantém o texto e permite tentar de novo.
- Voltar não salva.

**Home (suíte existente)**

- Cumprimenta pelo primeiro nome. O teste que garante a saudação sem nome passa a valer só para quem não informou.
- O sino não existe mais.
- O avatar mostra as duas iniciais, com um ou mais nomes, e o ícone para quem não informou.

**Fora dos testes automatizados:** o WatermelonDB e os arquivos de verdade. Conferir em um iPhone e em um Android:

- **Saída completa:** com um treino com foto da galeria, um exercício criado e um treino feito, sair e entrar de novo sem fechar o app. Não há treino, histórico nem nome antigos, a busca mostra os exercícios padrão e a foto continua na galeria.
- **Fotos:** a pasta de imagens do app e a do seletor, no cache, somem depois de sair.
- **Nome:** salvar, fechar e abrir o app, e ver o nome na Home e no Perfil.
- **Atualização:** instalar a v1.0.0, entrar como visitante e atualizar. A Home continua em "Olá!" e os treinos continuam lá.
- **Abertura sem usuário:** medir a splash em uma instalação nova e depois de sair e fechar o app.
- **Teclado:** em Editar perfil, o botão sobe com o teclado, e o apóstrofo do teclado do iPhone entra no campo.
- **Fonte aumentada:** Home, Perfil, Editar perfil e o modal com a maior fonte do sistema.

## Out of Scope

- Foto do perfil.
- Email, senha e login de verdade.
- Notificações e exportar dados, que estão no design original.
- Trocar o tema ([#27](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/27)).
- Perguntar o nome no Onboarding.
- Recuperar os dados depois de sair, ou sair sem apagar.
- Versão desktop do protótipo.
- Remover o resto do que não tem ação no MVP ([#47](https://github.com/Vinicius-B-Leite/blcalisteniaV2/issues/47)). O item de lá que tira a aba Perfil deixa de valer com este card.

## Further Notes

Dados para a implementação:

- **Feature:** `Auth`
- **Telas novas:** `src/ui/screens/Profile/`, na rota existente `src/app/(application)/(tabs)/profile.tsx`, e `src/ui/screens/EditProfile/`, com a rota `src/app/(application)/editProfile.tsx`
- **Tela afetada:** `src/ui/screens/Home/`, com a saudação em `components/Header/` e o sino em `useHome.ts`
- **Entidade de domínio:** `AuthModel`, sem mudança de formato
- **Contrato e contexto:** `src/domain/Auth/IAuthRepo.ts` e `AuthContext.tsx`. A regra do nome fica em `src/domain/Auth/rules/`, pasta nova
- **Casos de uso:** `useLogout` passa a cuidar dos passos da saída, e um novo altera o nome
- **Repositório:** `src/infra/repos/Auth/`, nas duas implementações
- **Exercícios padrão:** `src/infra/database/useDatabaseSeed.ts`
- **Fotos:** `src/infra/services/imageStorage/`, nas duas implementações
- **Componentes core:** `src/ui/components/core/Switch/` (novo), os ícones em `src/ui/components/core/Icon/` e a máscara em `src/ui/components/core/Input/InputMasks.ts`
- **Referência para o modal:** `src/ui/screens/WorkoutSession/components/FinishSessionModal/`, que já mostra o erro dentro dele e trava o fechamento
- **Arquivos de teste:** `src/ui/screens/Profile/__tests__/Profile.tsx` e `src/ui/screens/EditProfile/__tests__/EditProfile.tsx` (novos) e `src/ui/screens/Home/__tests__/Home.tsx` (existente)
- **Documentação:** as listas de componentes core e de ícones do `AGENTS.md` ganham o `Switch`, a máscara, `logout` e `theme`
- **Protótipo:** `design-system/screens/profile.html` (`default`, `no-name`, `long-name`, `exit`, `exiting`, `exit-error`), `edit-profile.html` (`default`, `no-name`, `changed`, `saving`, `save-error`) e `home.html` (`no-name` e `long-name`, além dos que já existiam). O catálogo do `Input` ganha a máscara nova

Ordem sugerida, seguindo Domain → Infra → UI: regra do nome, contrato e casos de uso (skill `create-use-cases`), repositório, fotos e exercícios padrão (skill `create-repos`), `Switch`, ícones e máscara (skill `create-core-components`), as duas telas e a Home (skills `create-common-components` e `create-form`) e, por fim, os testes de integração (skill `create-integration-tests`).
