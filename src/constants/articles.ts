import { ArticleModel } from "@/domains/Article"

// O id faz parte do endereço do artigo: não muda depois de publicado
export const articles: ArticleModel[] = [
	{
		id: "como-montar-seu-treino",
		title: "Como montar seu treino de calistenia",
		summary: "Escolha a divisão da semana e os exercícios certos para o seu nível.",
		image: require("@/assets/imgs/blog-build-workout.webp"),
		content: `Um bom treino de calistenia não precisa de muitos exercícios. Precisa de poucos, escolhidos para o seu nível e repetidos por tempo suficiente para você evoluir neles.

## 1. Escolha a divisão da semana

- **Corpo todo:** 3 treinos por semana, com todos os grupos musculares em cada um.
- **Empurrar e puxar:** 4 treinos por semana, 2 de cada tipo.
- **Superiores e inferiores:** 4 treinos por semana, 2 de cada parte do corpo.

As três funcionam. Fique com a que cabe na sua rotina.

## 2. Escolha dois exercícios por grupo

São quatro grupos, e dois exercícios bastam para cada um:

- **Empurrar:** um horizontal, como a flexão, e um vertical, como a flexão pike.
- **Puxar:** um horizontal, como a remada na barra baixa, e um vertical, como a barra fixa.
- **Pernas:** um para a parte da frente, como o agachamento, e um para a parte de trás, como a ponte de glúteos.
- **Core:** dois à sua escolha, como a elevação de pernas.

Misturar as direções evita que uma parte do corpo fique mais forte do que a outra.

## 3. Teste antes de decidir

Para saber se um exercício serve para você agora, faça dois testes:

1. Conte quantas repetições você consegue fazer com a forma correta. O ideal é ficar entre 6 e 14.
2. Tente fazer 3 séries com uma repetição a menos que esse máximo.

Por exemplo: se o seu máximo na flexão é 10, você precisa conseguir 3 séries de 9. Conseguiu? A flexão entra no treino.

Se você faz menos de 6, comece por uma versão mais fácil. Se passa de 14, procure uma mais difícil.

## Pare quando a forma falhar

Existem dois limites em uma série:

- **Falha da forma:** você ainda consegue subir, mas só entortando o corpo ou roubando no movimento.
- **Falha total:** você insiste mesmo assim, até não sair mais nenhuma repetição.

Pare no primeiro. Repetição torta aumenta o risco de lesão e faz um lado trabalhar mais do que o outro. Por isso, ela também não conta nos testes.

Se sentir dor durante um exercício, pare e procure um profissional.`,
	},
	{
		id: "quanto-descansar",
		title: "Quanto descansar entre as séries",
		summary: "Descubra o seu tempo ideal e um jeito de treinar em menos tempo.",
		image: require("@/assets/imgs/blog-rest.webp"),
		content: `O descanso faz parte do treino. Se ele for curto demais, a próxima série sai com menos repetições ou com a forma pior.

## Comece com 2 a 4 minutos

Esse intervalo funciona para a maioria dos casos, mas o tempo certo depende de você e do exercício. Para descobrir o seu:

1. Faça uma série com uma repetição a menos que o seu máximo.
2. Descanse 2 minutos e repita.
3. Se a forma piorar ou faltar repetição, aumente o descanso na próxima vez.

O tempo ideal é o menor que ainda deixa você fazer todas as séries com a forma correta.

Às vezes ele vai ser de 1 minuto, às vezes de 5. Tudo bem: o descanso também serve para ajustar a intensidade. Com menos tempo, o mesmo treino fica mais difícil.

No app, o descanso é em segundos: para 2 minutos, digite 120.

## Pouco tempo? Treine em pares

Nesta técnica, conhecida como paired sets, você intercala dois exercícios de grupos musculares diferentes. Enquanto um grupo trabalha, o outro descansa.

Entre uma série e outra, use metade do seu descanso normal. Veja com flexão e agachamento, para quem descansa 4 minutos:

1. Flexão, primeira série
2. Descanso de 2 minutos
3. Agachamento, primeira série
4. Descanso de 2 minutos
5. Flexão, segunda série
6. Continue assim até acabar as séries dos dois

Entre duas séries de flexão, você continua tendo os 4 minutos. Só que, no meio deles, já fez uma de agachamento. O treino fica com quase metade do tempo.

## Escolha um jeito e mantenha

Treinar em pares muda o esforço do treino. Se você alternar entre fazer em pares e fazer do jeito normal, fica difícil para o corpo se adaptar e para você saber se evoluiu.

Decida qual dos dois combina com a sua rotina e siga com ele.`,
	},
	{
		id: "como-evoluir",
		title: "Como evoluir sem trocar de treino",
		summary: "Some repetições aos poucos, use negativas e saiba a hora de pegar leve.",
		image: require("@/assets/imgs/blog-progress.webp"),
		content: `Trocar de treino toda semana parece produtivo, mas atrapalha. O corpo precisa repetir o mesmo estímulo para se adaptar e ficar mais forte. A evolução vem de melhorar nos exercícios que você já escolheu.

## Some uma repetição por vez

Aumente da última série para a primeira. Se hoje você faz 3 séries de 5, os próximos treinos ficam assim:

- Treino 1: 5, 5 e 5
- Treino 2: 5, 5 e 6
- Treino 3: 5, 6 e 6
- Treino 4: 6, 6 e 6

Continue até chegar a algo entre 12 e 15 repetições em todas as séries. Aí é hora de passar para uma versão mais difícil do exercício.

Só some a repetição se a forma continuar correta. Se ela for sair torta, repita os números de hoje e tente de novo no próximo treino.

## Ainda não consegue? Use negativas

A negativa é só a parte da descida, feita devagar. Na barra fixa, por exemplo, você começa com o queixo acima da barra e desce controlando.

1. Comece com 3 séries de 3 descidas, com 3 segundos cada uma e 4 minutos de descanso entre as séries.
2. Aumente o tempo aos poucos, até cada descida durar 7 segundos.
3. Depois, diminua o descanso de 30 em 30 segundos, sem perder os 7 segundos.

Quando você fizer todas as séries sem descanso entre elas, tente o exercício completo.

## Tire uma semana leve

Mesmo com dias de folga, o cansaço se acumula e o rendimento cai. Para evitar isso, faça uma semana mais leve a cada 4 a 8 semanas:

- Treine 1 ou 2 dias, sem ser em dias seguidos.
- Faça 1 ou 2 séries de cada exercício.
- Pare bem antes do seu limite.

Não é uma semana parada. É um treino mais fácil, para você voltar rendendo mais.`,
	},
]
