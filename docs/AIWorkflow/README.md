# Workflow de IA do Projeto

Este documento descreve como usar IA (Claude Code) para desenvolver features neste projeto, do primeiro rascunho de ideia até o código implementado e testado.

O pipeline tem quatro etapas sequenciais:

```
brainstorm  →  grill-me      →  to-spec        →  implementação
(conversa)     (entrevista)     (docs/specs/)     (código + testes)
```

Cada etapa tem um propósito específico e um artefato de saída próprio. Pular etapas é permitido para tarefas pequenas (ver [Quando pular etapas](#quando-pular-etapas)), mas o caminho completo é o recomendado para qualquer feature de tamanho médio ou maior.

---

## Visão geral das etapas

| Etapa               | Tipo         | Entrada                              | Saída                                      | Onde fica                  |
| -------------------- | ------------ | ------------------------------------- | ------------------------------------------- | --------------------------- |
| `brainstorm`         | Skill        | Ideia crua, item do `notes.txt`       | Clareza sobre o problema (geralmente nada escrito) | conversa, opcionalmente `docs/brainstorms/` |
| `grill-me`           | Skill        | Ideia com direção, decisões em aberto | Decisões fechadas (nada escrito)            | conversa                    |
| `to-spec`            | Skill        | Conversa com as decisões fechadas     | Spec da feature                             | `docs/specs/{index}-{title}.md` |
| Implementação        | Conversa     | Caminho da spec                       | Feature implementada e testada              | código-fonte em `src/`      |

---

## 1. Brainstorm — pensar antes de formalizar

**Skill:** `.claude/skills/brainstorm/SKILL.md`

Use quando a ideia ainda é rasa: uma frase, um "e se a gente...", um bullet vago do `notes.txt`. O agente age como um colega pensando em voz alta, não como um consultor entregando relatório — respostas curtas (3-6 frases), uma pergunta afiada por vez, opinião própria sobre tradeoffs.

**Não faz:** convocar subagentes, produzir checklists ou "análises completas". Isso é papel das etapas seguintes.

**`notes.txt`** (raiz do repo) funciona como memória viva da sessão — backlog informal com seções como "Em desenvolvimento", "Débitos", "Feat". O brainstorm pode puxar um tópico de lá e, se a ideia amadurecer, pergunta antes de atualizar o arquivo.

**Para onde a conversa vai ao convergir** (decisão do usuário, nunca automática):

- Só anotar e continuar depois → atualiza `notes.txt`
- Já está claro o suficiente pra implementar direto → pula a spec se a feature for pequena
- Vira spec formal → segue para `/grill-me` e depois `/to-spec`
- Registrar a discussão em detalhe (só se pedido explicitamente) → salva em `docs/brainstorms/{index}-{nome-em-ingles-kebab-case}.md`

---

## 2. Grill Me — fechar as decisões

**Skill:** `.claude/skills/grill-me/SKILL.md` (as regras da entrevista ficam em `.claude/skills/grilling/SKILL.md`)

**Como invocar:** só o usuário, digitando `/grill-me`. O agente não aciona essa skill sozinho.

Recebe uma ideia que já tem direção e entrevista o usuário até não restar decisão implícita:

- **Rodadas** — cada rodada traz todas as perguntas que já podem ser respondidas. O que depende de uma resposta pendente fica para a próxima.
- **Resposta recomendada** — toda pergunta vem com uma sugestão, e um "sim" basta para aceitá-la.
- **Fatos e decisões** — o que está no código o agente procura sozinho. Ao usuário ele só pergunta decisões.
- **Fim** — termina quando não há mais perguntas e o usuário confirma o entendimento.

A entrevista não segue um roteiro fixo. Antes de encerrar, confira se estes pontos foram cobertos quando fizerem sentido para a feature: estados da UI (loading, empty, error), validação e mensagens de erro, edge cases (offline, double-tap, duplicidade) e impacto em Domain, Infra e UI.

**Saída:** nenhuma em arquivo. As decisões ficam só na conversa, por isso a próxima etapa deve rodar **na mesma sessão**.

---

## 3. To Spec — da conversa à spec

**Skill:** `.claude/skills/to-spec/SKILL.md`

**Como invocar:** só o usuário, digitando `/to-spec` na mesma conversa da `grill-me`.

Transforma o que já foi decidido em uma spec. Não faz nova entrevista: a única confirmação que pede é sobre os pontos em que a feature será testada. O documento cobre problema, solução, user stories, decisões de implementação, decisões de teste e o que fica fora de escopo.

**Saída:** documento markdown salvo em `docs/specs/{index}-{title}.md`. Por padrão a skill publicaria a spec em um issue tracker. Aqui o destino é essa pasta, conforme a seção "Issue tracker" do [`AGENTS.md`](../../AGENTS.md#issue-tracker), que também define o que incluir para a implementação.

A spec é uma **instrução que outros agentes vão executar sem contexto além do próprio documento**. Revise-a antes de seguir, principalmente as decisões de teste e o que ficou fora de escopo.

As specs `01` a `03` em `docs/specs/` usam um formato anterior, por isso têm seções diferentes.

---

## 4. Implementação — da spec ao código

Peça a implementação passando o caminho da spec. O trabalho segue esta ordem:

1. **Domain → Infra → UI**, sem pular camada, usando a skill de cada uma (ver abaixo).
2. **Testes de integração da tela**, com a skill [`create-integration-tests`](../../.claude/skills/create-integration-tests/SKILL.md), cobrindo os comportamentos descritos na spec.
3. **Conferência:** a suíte completa da tela (`yarn test <dir-da-tela>/ --no-coverage`), o type-check (`yarn push-check`) e o verificador do protótipo (`node design-system/check.mjs`).

---

## Skills de apoio usadas durante a implementação

Cada camada tem a sua skill — vale conhecê-las mesmo fora do fluxo principal:

| Skill                         | Quando entra em jogo                                                          |
| ------------------------------ | ------------------------------------------------------------------------------ |
| `create-watermelon-migration` | Spec exige nova coluna/tabela — roda **antes** de `create-repos`                |
| `create-repos`                | Camada Infra — repositório InMemory + Watermelon                               |
| `create-use-cases`            | Camada Domain — hooks de use case com React Query                              |
| `create-core-components`      | Componente novo reutilizável em `src/ui/components/` (Compound Pattern)        |
| `create-common-components`    | Sub-componente específico de uma tela                                          |
| `create-form`                 | Feature envolve formulário (RHF + Zod ou estado local)                         |
| `create-integration-tests`    | Testes de integração da tela, depois da implementação                          |

---

## Quando pular etapas

O pipeline completo (`brainstorm → grill-me → to-spec → implementação`) é o caminho recomendado para features de tamanho médio ou maior — qualquer coisa que toque múltiplas camadas ou tenha mais de 2-3 estados de UI.

Pular é aceitável quando:

- **A ideia já nasce clara** (bug pontual, ajuste de estilo, comportamento óbvio de 1 tela) → vai direto para implementação, sem forçar spec.
- **A spec já está completa** (ex: escrita manualmente, já revisada) → pula `grill-me` e `to-spec` e vai direto para a implementação.
- **As decisões já foram fechadas na conversa** (ex: em um brainstorm longo) → pula `grill-me` e roda `/to-spec` direto.

O que **não** deve ser pulado: os testes de integração e a conferência final, independente do tamanho da feature.

---

## Onde cada artefato fica

```
notes.txt                         # backlog informal, memória viva de brainstorms
docs/
├── brainstorms/{i}-{nome}.md     # discussões de brainstorm registradas (só se pedido)
├── specs/{i}-{titulo}.md         # specs geradas pela to-spec, prontas para implementar
└── AIWorkflow/README.md          # este documento
.claude/
└── skills/                       # brainstorm, grill-me, grilling, to-spec, create-*
```
