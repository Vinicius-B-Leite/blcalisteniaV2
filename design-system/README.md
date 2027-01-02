# Design System (protótipo em HTML)

Abra `index.html` no navegador (dois cliques). A barra lateral tem as abas **Telas** e **Componentes**; o item selecionado abre à direita. Não há build nem dependências.

## Desktop
No `index.html`, a alternância **Mobile | Desktop** troca a versão. As telas desktop são `screens/desktop-*.html` (1440×900), usam `desktop.css` e `<body class="desktop" data-platform="desktop" data-nav="home|workout|profile">`. Os tokens e componentes são os mesmos do mobile. As ações que confirmam ou enviam algo ficam sempre no rodapé (`.page-foot`); as que só abrem algo (adicionar, criar) vão no cabeçalho como `+ rótulo` (`.btn.add`), nunca em painel lateral, e não há rolagem horizontal. Telas internas usam caminho (`.crumbs`, ex.: Início / Treinos / Treino A) em vez de botão de voltar.

## Desktop
No `index.html`, a alternância **Mobile | Desktop** troca a versão. As telas desktop são `screens/desktop-*.html` (1440×900), usam `desktop.css` e `<body class="desktop" data-platform="desktop" data-nav="home|workout|profile">`. Os tokens e componentes são os mesmos do mobile.

## Tema
O botão **Tema: escuro / claro** do `index.html` troca o tema das telas e dos componentes, e a chave "Modo escuro" da tela Perfil faz o mesmo. A escolha fica salva no navegador. Para abrir uma tela em um tema sem mudar a escolha, use `?theme=light` no endereço dela.

## Inspecionar
No `index.html`, o botão **Inspecionar** (ou a tecla `I`) funciona como o "inspecionar elemento" do navegador: passe o mouse na tela e o painel à direita mostra os estilos pelos nomes dos tokens. Valor que não vem de um token aparece como "fora dos tokens". Componentes têm contorno verde e o clique abre a página deles. `Esc` desliga.

## Arquivos
- `inspector.js`: modo Inspecionar
- `tokens.css`: espelho de `src/ui/theme/tokens` (cores, tipografia, raios, espaçamentos)
- `desktop.css`: layout da versão desktop
- `components.css`: Button, Input, Chip, Card, Modal, TabBar, Skeleton etc.
- `components.js`: catálogo que espelha `src/ui/components` (variantes, props, HTML e uso no app)
- `components.html`: mostra um componente do catálogo (`?c=button`)
- `screens/`: uma tela por arquivo; estados via `?state=nome`
- `screens.js`: registro das telas, com status e caminho no app
- `screens/_modelo.html`: ponto de partida para tela nova
- `check.mjs`: verificador de diferenças entre o app e o protótipo
- `sync.lock.json`: código do app já revisado (gerado pelo verificador)
- `mask.js`: máscaras do Input (`data-mask`): `mm:ss`, usada no descanso, e `name`, no nome do perfil
- `icons.js`, `app.js`: ícones, status bar, tab bar e troca de estado

## Fluxo para uma tela nova
1. Copiar `screens/_modelo.html` para `screens/minha-tela.html`.
2. Usar só tokens (`var(--...)`) e classes de `components.css`.
3. Componente novo: estilo em `components.css` e entrada em `components.js`, com `match` (seletor que o Inspecionar usa).
4. Registrar em `screens.js` com status `rascunho` e revisar no `index.html`.
5. Aprovada, mudar para `aprovada` e implementar no app (React Native).
6. Implementada, mudar para `implementada`, informar o caminho no app e rodar o verificador.

## Verificador
Na raiz do projeto: `node design-system/check.mjs`

- Compara cores, tipografia, raios, espaçamentos, ícones, componentes, variantes e telas.
- Avisa quando o código de um componente ou tela mudou desde a última revisão. Isso cobre ajustes de estilo que a comparação automática não enxerga.
- Depois de conferir e atualizar o protótipo: `node design-system/check.mjs --aceitar Nome` (sem nome, aceita tudo; nomes com espaço vão entre aspas).

Se mudar um token ou componente no app, atualize aqui também (e vice-versa).
