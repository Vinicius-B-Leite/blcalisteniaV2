// Catálogo dos componentes, espelhando src/ui/components. Componente novo entra aqui.
// Cada demo mostra o próprio HTML: o que aparece é o que você copia.
// "match" é o seletor que o modo Inspecionar usa para reconhecer o componente numa tela.
(function () {
  const BASE = 'src/ui/components/';
  const i = (name, size, cls) => `<i data-icon="${name}" data-size="${size}"${cls ? ` class="${cls}"` : ''}></i>`;
  const btn = (label, cls = '', attr = '') => `<button class="btn${cls}"${attr}>${label}</button>`;
  const field = (cls, value, error) => `<div class="field${cls}">
  <label class="body-large-bold">Nome do treino</label>
  <div class="field-box"><input placeholder="Treino X"${value ? ` value="${value}"` : ''}></div>${error ? `
  <span class="field-error body-small-reg">${error}</span>` : ''}
</div>`;
  const types = `<div class="col g8">
  <span class="body-small-bold">Tipo de treino</span>
  <div class="hscroll g4" data-select="one">
    <span class="type-option selected">Força</span>
    <span class="type-option">Mobilidade</span>
    <span class="type-option">Resistência</span>
    <span class="type-option">Flexibilidade</span>
  </div>
</div>`;
  const days = `<div class="col g8">
  <span class="body-small-bold">Dias da semana</span>
  <div class="hscroll g4" data-select="many">
    <span class="day-option">D</span>
    <span class="day-option selected">S</span>
    <span class="day-option">T</span>
    <span class="day-option selected">Q</span>
    <span class="day-option">Q</span>
    <span class="day-option selected">S</span>
    <span class="day-option">S</span>
  </div>
</div>`;
  const banner = (fab, days = ['Seg']) => `<div class="banner" style="background-image:url(assets/img/banner-1.jpg)">
  <div class="banner-overlay">
    <div class="col g8">
      <div class="col g4">
        <p class="body-large-bold">Treino de costas</p>
        <p class="caption-reg">5 exercícios</p>
      </div>
      <div class="row g8">
        <span class="tag caption-reg">Força</span>
${days.map(day => `        <span class="tag caption-reg">${day}</span>`).join('\n')}
      </div>
    </div>${fab ? `
    <span class="fab-edit pressable" role="button" aria-label="Editar treino">${i('edit', 24)}</span>` : ''}
  </div>
</div>`;
  const overlay = body => `<div class="overlay" hidden>
  <div class="sheet">
    <div class="sheet-header"><span class="pressable" data-close>${i('x', 20)}</span></div>
${body}
  </div>
</div>`;
  const toast = (variant, message) => `<div class="toast toast-${variant}"><span>${message}</span></div>`;

  window.COMPONENTS = [
    { id: 'cores', group: 'Fundamentos', name: 'Cores', path: 'src/ui/theme/tokens/colors', desc: 'Variáveis de tokens.css, nos temas escuro (padrão) e claro. Sobre a cor da marca ou uma foto, o texto e o ícone são sempre brancos: text-on-brand ou always-white, nunca a cor padrão.', kind: 'colors' },
    { id: 'icones', group: 'Fundamentos', name: 'Ícones', path: BASE + 'core/Icon/components', desc: 'Nomes aceitos pelo Icon no app (e o equivalente em data-icon).', kind: 'icons' },

    { id: 'espacamentos', group: 'Fundamentos', name: 'Espaçamentos', path: 'src/ui/theme/tokens/spacings.ts', desc: 'Use só estes valores. Cada grupo do código aceita um conjunto próprio.', kind: 'spacing',
      groups: { padding: [4, 6, 8, 12, 16, 20, 24], gap: [2, 4, 8, 12, 16, 20, 24, 32], margin: [4, 8, 12, 16, 20, 24] },
      rn: `padding: spacings.padding[16],
gap: spacings.gap[8],
marginTop: spacings.margin[8],` },
    { id: 'raios', group: 'Fundamentos', name: 'Raios', path: 'src/ui/theme/tokens/sizes.ts', desc: 'Arredondamento de cantos.', kind: 'radius',
      rn: `borderRadius: radius[16],
borderRadius: radius.full,` },

    { id: 'button', group: 'Core', name: 'Button', path: BASE + 'core/Button', match: '.btn', detail: el => el.disabled ? (el.classList.contains('btn-ghost') ? 'ghostDisabled' : 'disabled') : ['ghost', 'danger', 'link'].find(v => el.classList.contains('btn-' + v)) || 'primary', desc: 'Botão composto: Button.Root e Button.Content. Com disabled ou isLoading, não aceita toque e a variante vira "disabled"; a ghost vira "ghostDisabled", sem fundo.',
      demos: [
        { title: 'primary', html: btn('Confirmar') },
        { title: 'ghost', html: btn('Cancelar', ' btn-ghost') },
        { title: 'danger', html: btn('Excluir', ' btn-danger') },
        { title: 'link', html: btn('Ver todos', ' btn-link') },
        { title: 'disabled', html: btn('Confirmar', '', ' disabled') },
        { title: 'ghostDisabled', html: btn('Cancelar', ' btn-ghost', ' disabled') },
        { title: 'isLoading', html: btn('<span class="spinner"></span>', '', ' disabled') },
      ],
      props: [['variant', '"primary" | "ghost" | "disabled" | "ghostDisabled" | "danger" | "link"', '"primary"'], ['isLoading', 'boolean', '—'], ['...TouchableOpacityProps', 'onPress, disabled, style…', 'activeOpacity 0.8'], ['Content', 'Text.Props', 'title-small-bold']],
      rn: `<Button.Root variant="primary" isLoading={isPending} onPress={onConfirm}>
  <Button.Content>Confirmar</Button.Content>
</Button.Root>` },

    { id: 'header', group: 'Core', name: 'Header', path: BASE + 'core/Header', match: '.header, .header-title, .header > a, .header > .pressable', detail: el => el.matches('.header') ? 'Header.Root' : el.matches('.header-title') ? 'Header.HorizontalCenterTitle' : 'ação ou Header.GoBack', desc: 'Header.Root, Header.GoBack e Header.HorizontalCenterTitle. O título fica centralizado na tela, entre os botões: longo, quebra a linha e o header cresce.',
      demos: [
        { title: 'voltar + título', html: `<div class="header">
  <span class="pressable">${i('left-arrow', 24)}</span>
  <h1 class="header-title title-large-bold">Meus treinos</h1>
</div>` },
        { title: 'voltar + título + ação', html: `<div class="header">
  <span class="pressable">${i('left-arrow', 24)}</span>
  <h1 class="header-title title-large-bold">Detalhes</h1>
  <span class="pressable">${i('edit', 20)}</span>
</div>` },
      ],
      props: [['Root', 'ViewProps', 'row, space-between, padding vertical 16'], ['GoBack children', 'ReactNode (substitui a seta)', 'leftArrow 24 + router.back()'], ['HorizontalCenterTitle', 'Text.Props', 'title-large-bold']],
      rn: `<Header.Root>
  <Header.GoBack />
  <Header.HorizontalCenterTitle>Meus treinos</Header.HorizontalCenterTitle>
</Header.Root>`,
      notes: ['O AGENTS.md cita Header.Title, mas no código o nome é Header.HorizontalCenterTitle.'] },

    { id: 'icon', group: 'Core', name: 'Icon', path: BASE + 'core/Icon', match: 'i[data-icon]', detail: el => `${el.dataset.icon} · ${el.dataset.size || 24}`, desc: 'Ícone SVG com 5 variantes de cor. Com onPress vira tocável (hitSlop 12).',
      demos: ['default', 'secondary', 'error', 'brand', 'onBrand'].map(v => ({
        title: v,
        html: v === 'onBrand'
          ? `<span class="fab-edit" style="width:max-content">${i('edit', 24)}</span>`
          : i('edit', 24, { secondary: 'c-variant', error: 'c-error', brand: 'c-brand' }[v]),
      })),
      props: [['name', 'Icon.Names (veja Ícones)', 'obrigatório'], ['size', 'number', 'obrigatório'], ['variant', '"default" | "secondary" | "error" | "brand" | "onBrand"', '"default"'], ['onPress', '() => void', '—'], ['accessibilityLabel', 'string (nome do botão no leitor de tela)', '—'], ['pressableStyle', 'ViewStyle', '—'], ['testID', 'string', '—']],
      rn: `<Icon name="edit" size={24} variant="brand" onPress={onEdit} />` },

    { id: 'input', group: 'Core', name: 'Input', path: BASE + 'core/Input', match: '.field, .field label, .field-error, .field-box, .field-box input', detail: el => el.closest('.has-error') ? 'error' : '', desc: 'Input.Root, Label, FieldWrapper, Field e Error, integrado ao React Hook Form. Tocar em qualquer parte foca o campo.',
      demos: [
        { title: 'default', html: field('') },
        { title: 'preenchido', html: field('', 'Treino de costas') },
        { title: 'error', html: field(' has-error', '', 'O nome do treino é obrigatório') },
        { title: 'focus (definida, não aplicada)', html: field(' is-focus', 'Treino') },
        { title: 'máscara mm:ss', html: `<div class="field">
  <label class="body-large-bold">Descanso</label>
  <div class="field-box"><input inputmode="numeric" data-mask="mm:ss" data-max="600" placeholder="00:00" value="01:30"></div>
  <span class="field-error body-small-reg" hidden>Máximo de 10:00</span>
</div>` },
        { title: 'máscara de nome', html: `<div class="field">
  <label class="body-large-bold">Nome completo</label>
  <div class="field-box"><input data-mask="name" placeholder="Seu nome" value="Joana D'Ávila"></div>
</div>` },
      ],
      props: [['name', 'Path<T>', 'obrigatório'], ['control', 'Control<T>', '—'], ['disabled', 'boolean', 'false'], ['variant', '"default" | "focus" | "error"', '"default"'], ['Field', 'TextInputProps', '—'], ['Field.mask', '"mm:ss" | "name" (de INPUT_MASKS)', '—'], ['Base', 'TextInputProps (sem visual nem formulário)', '—']],
      rn: `<Input.Root control={control} name="name">
  <Input.Label>Nome do treino</Input.Label>
  <Input.FieldWrapper>
    <Input.Field placeholder="Treino X" />
  </Input.FieldWrapper>
  <Input.Error />
</Input.Root>`,
      notes: ['A variante "focus" está em InputVariants.ts, mas o InputRoot só alterna entre a padrão e "error". No app o campo não muda ao focar.', 'A máscara mm:ss formata da direita para a esquerda enquanto a pessoa digita (90 → 00:90) e converte ao sair do campo (01:30). Sem mask, o campo não muda.', 'A máscara name só deixa entrar letras, espaço, hífen e apóstrofo, até 50, e tira os espaços das pontas ao sair do campo.', 'Input.Base é o campo puro, só para onde não há React Hook Form, como as repetições da sessão de treino.'] },

    { id: 'list', group: 'Core', name: 'List', path: BASE + 'core/List', desc: 'Lista que reaproveita os itens que saem da tela. Sem visual próprio. É o único lugar do app que conhece a biblioteca de listas (FlashList).',
      props: [['data', 'TItem[]', 'obrigatório'], ['renderItem', '({ item }) => ReactElement', 'obrigatório'], ['keyExtractor', '(item) => string', 'obrigatório'], ['estimatedItemSize', 'number (altura ou largura média do item, sem o gap)', 'obrigatório'], ['gap', 'number', '0'], ['horizontal', 'boolean', 'false'], ['extraData', 'unknown', '—'], ['onRefresh', '() => void', '—'], ['isRefreshing', 'boolean', 'false'], ['onEndReached', '() => void', '—'], ['ListHeaderComponent, ListFooterComponent, ListEmptyComponent', 'ReactElement', '—']],
      rn: `<List
  data={workouts}
  keyExtractor={(item) => item.id}
  estimatedItemSize={78}
  gap={spacings.gap[12]}
  renderItem={({ item }) => <WorkoutCard {...item} />}
/>`,
      notes: ['O item é reaproveitado para mostrar outro dado: não guarde useState nele. Passe em extraData tudo que muda o item e não está no data, como a seleção.', 'O primeiro toque vale mesmo com o teclado aberto, e rolar na vertical fecha o teclado.'] },

    { id: 'markdown', group: 'Core', name: 'Markdown', path: BASE + 'core/Markdown', match: '.markdown, .markdown h2, .markdown p, .markdown ul, .markdown ol, .markdown li', desc: 'Texto longo escrito em markdown, como o dos artigos do Blog. É o único lugar do app que conhece a biblioteca de markdown.',
      notes: ['Só trata um nível de subtítulo (##), parágrafo, lista, lista numerada e negrito.'],
      demos: [{ title: 'todos os formatos', html: `<div class="markdown title-small-reg">
  <p>Aumente da <strong>última série</strong> para a primeira.</p>
  <h2 class="title-large-bold">Some uma repetição por vez</h2>
  <ul>
    <li><strong>Treino 1:</strong> 5, 5 e 5</li>
    <li><strong>Treino 2:</strong> 5, 5 e 6</li>
  </ul>
  <ol>
    <li>Faça uma série com uma repetição a menos que o seu máximo.</li>
    <li>Descanse 2 minutos e repita.</li>
  </ol>
</div>` }],
      props: [['children', 'string', 'obrigatório']],
      rn: `<Markdown>{article.content}</Markdown>` },

    { id: 'modal', group: 'Core', name: 'Modal', path: BASE + 'core/Modal', match: '.overlay, .sheet, .sheet-header, .sheet-content, .sheet > h2', desc: 'Bottom sheet: Modal.Root, Header, Title e Content. Fecha no X ou tocando fora.',
      demos: [
        { title: 'confirmação (clique para abrir)', box: 560, html: `<div class="col" style="padding:20px">${btn('Abrir modal', '', ' data-open')}</div>
` + overlay(`    <h2 class="title-large-bold center">Excluir treino</h2>
    <div class="sheet-content">
      <p class="body-large-regular center">Tem certeza que deseja excluir este treino?</p>
      ${btn('Excluir', ' btn-danger')}
      ${btn('Cancelar', ' btn-ghost', ' data-close')}
    </div>`) },
      ],
      props: [['visible', 'boolean', 'obrigatório'], ['onClose', '() => void', 'obrigatório'], ['isCloseDisabled', 'boolean', 'false'], ['animationType', 'ModalProps["animationType"]', '—']],
      rn: `<Modal.Root visible={visible} onClose={onClose}>
  <Modal.Header />
  <Modal.Title>Excluir treino</Modal.Title>
  <Modal.Content>
    {/* conteúdo */}
  </Modal.Content>
</Modal.Root>`,
      notes: ['Animação no app: fundo em fade de 300 ms, folha sobe com spring (damping 20, stiffness 90) e fecha em 250 ms. No HTML é uma aproximação.', 'A folha sobe com o teclado, e o que não couber rola até o campo em uso. Vale para todos os modais, sem ligar nada. Abrir um modal fecha o teclado da tela de trás.', 'Para ir do modal para outra tela, use o closeThen do useModalContext: o modal desce, e só então a tela nova entra.'] },

    { id: 'keyboard-aware', group: 'Core', name: 'KeyboardAware', path: BASE + 'core/KeyboardAware', desc: 'Mantém o campo em uso visível com o teclado aberto. Sem visual próprio: já vem no Screen e no Modal, então tela, modal ou campo novo não precisa ligar nada.',
      props: [['Root bottomSpace', 'number (espaço já vazio embaixo, que o teclado pode cobrir)', '0'], ['Root style', 'ViewStyle', '—'], ['Scroll ...ScrollViewProps', 'contentContainerStyle…', '—']],
      rn: `<KeyboardAware.Root bottomSpace={insets.bottom}>
  <KeyboardAware.Scroll>
    {children}
  </KeyboardAware.Scroll>
</KeyboardAware.Root>`,
      notes: ['Root encolhe o conteúdo para caber acima do teclado, só se o campo em uso estiver dentro dele. Scroll rola até o campo, inclusive ao trocar de campo com o teclado aberto.', 'Ao fechar o teclado, o conteúdo volta ao tamanho original, sem espaço sobrando embaixo.', 'Em um Screen sem scrollable, o conteúdo precisa poder encolher (flex ou lista). Se for fixo e alto, use scrollable.'] },

    { id: 'pressable', group: 'Core', name: 'Pressable', path: BASE + 'core/Pressable', match: '.pressable', desc: 'Toque com animação de escala e opacidade. Clique e segure para ver.',
      demos: [{ title: 'Pressable.Root', html: `<div class="card pressable">
  <p class="body-small-bold grow">Segure para ver o efeito</p>
  ${i('arrow-right-top', 20)}
</div>` }],
      props: [['scaleOnPress', 'number', '0.96'], ['opacityOnPress', 'number', '0.85'], ['...PressableProps', 'onPress, style…', '—']],
      rn: `<Pressable.Root onPress={onPress}>
  {children}
</Pressable.Root>` },

    { id: 'screen', group: 'Core', name: 'Screen', path: BASE + 'core/Screen', match: '.screen', desc: 'Contêiner de tela: cuida das safe areas e das margens laterais. A área tracejada é o conteúdo.',
      demos: [{ title: 'margens', box: 420, html: `<div class="screen" style="height:420px">
  <div class="grow center c-variant" style="border:1px dashed var(--text-brand);padding-top:24px">conteúdo</div>
</div>` }],
      props: [['scrollable', 'boolean', '—'], ['...ScrollViewProps', 'style, nestedScrollEnabled…', '—'], ['padding lateral', 'fixo', '20'], ['padding topo', 'fixo', 'max(safe area, 20) + 4'], ['padding base', 'fixo', 'safe area + 20; com tab bar, 24 acima dela']],
      rn: `<Screen scrollable>
  {children}
</Screen>`,
      notes: ['O fim da tela já vem com espaço até a barra do sistema e até a tab bar (bottomSpace.ts). A tela não soma nada.', 'O conteúdo sobe com o teclado quando o campo em uso está na tela, descontando a tab bar e a área segura, que o teclado cobre.'] },

    { id: 'skeleton', group: 'Core', name: 'Skeleton', path: BASE + 'core/Skeleton', match: '.skeleton', desc: 'Placeholder de carregamento com pulso de 800 ms.',
      demos: [
        { title: 'padrão', html: `<div class="skeleton" style="height:64px"></div>` },
        { title: 'rounded', html: `<div class="skeleton" style="width:64px;height:64px;border-radius:99px"></div>` },
      ],
      props: [['rounded', 'boolean', '—'], ['width', 'number | string', '"100%"'], ['height', 'number | string', '"100%"'], ['style', 'ViewStyle', '—']],
      rn: `<Skeleton height={64} />` },

    { id: 'switch', group: 'Core', name: 'Switch', path: BASE + 'core/Switch', match: '.toggle', detail: el => [el.getAttribute('aria-checked') === 'true' ? 'ligado' : 'desligado', el.disabled && 'desabilitado'].filter(Boolean).join(' · '), desc: 'Chave de liga e desliga. Desabilitada, mantém o valor à vista, mas apagada, e não reage ao toque.',
      demos: [[true, false], [false, false], [true, true], [false, true]].map(([value, disabled]) => ({
        title: (value ? 'ligado' : 'desligado') + (disabled ? ' · desabilitado' : ''),
        html: `<button class="toggle" role="switch" aria-checked="${value}" aria-label="Modo escuro"${disabled ? ' disabled' : ''}></button>`,
      })),
      props: [['value', 'boolean', 'obrigatório'], ['onValueChange', '(value: boolean) => void', '—'], ['disabled', 'boolean', 'false'], ['accessibilityLabel', 'string (nome da opção no leitor de tela)', 'obrigatório'], ['testID', 'string', '—']],
      rn: `<Switch value={isDarkMode} onValueChange={handleDarkModeChange} accessibilityLabel="Modo escuro" />` },

    { id: 'text', group: 'Core', name: 'Text', path: BASE + 'core/Text', match: '.heading, .title, .title-large-bold, .title-small-bold, .title-small-reg, .body-large-bold, .body-large-regular, .body-small-bold, .body-small-reg, .caption-reg, .display-large-bold, .display-small-bold', detail: el => [...el.classList].find(c => /^(heading|title|body|caption|display)/.test(c)), desc: 'Todo texto do app usa uma destas variantes. A cor padrão é text-default.',
      demos: [['heading', '24/32 bold'], ['title', '22/28 bold'], ['title-large-bold', '18/24 bold'], ['title-small-bold', '14/24 bold'], ['title-small-reg', '16/24'], ['body-large-bold', '14/20 bold'], ['body-large-regular', '14/20'], ['body-small-bold', '12/16 bold'], ['body-small-reg', '12/16'], ['caption-reg', '10/14'], ['display-large-bold', '72/80 bold'], ['display-small-bold', '48/56 bold']]
        .map(([v, spec]) => ({ title: `${v} · ${spec}`, html: `<p class="${v}">${v.startsWith('display') ? '00:42' : 'Treine com o peso do corpo'}</p>` })),
      props: [['variant', 'Text.VariantsKeys', 'obrigatório'], ['...RNTextProps', 'style, numberOfLines… (sem maxFontSizeMultiplier)', '—']],
      rn: `<Text variant="title-large-bold">Meus treinos</Text>`,
      notes: ['A fonte do sistema aumenta os textos até 1,3, no app inteiro. O valor fica em font.maxScale, no tema, e nenhuma tela pode passar outro.'] },

    { id: 'toast', group: 'Core', name: 'Toast', path: BASE + 'core/Toast', match: '.toast-wrap, .toast, .toast span', detail: el => (el.className.match(/toast-(success|error|warning)/) || [])[1] || '', desc: 'Aviso temporário que sobe do rodapé. É chamado por código: Toast.show() e Toast.hide(). Toast.Root fica na raiz do app.',
      demos: [
        { title: 'success', html: toast('success', 'Treino criado com sucesso') },
        { title: 'error', html: toast('error', 'Não foi possível salvar') },
        { title: 'warning', html: toast('warning', 'Selecione um dia da semana') },
        { title: 'animação (clique)', box: 220, html: `<div class="col" style="padding:20px">${btn('Mostrar toast', '', ' data-toast')}</div>
<div class="toast-wrap" hidden>
  ${toast('success', 'Treino criado com sucesso')}
</div>` },
      ],
      props: [['message', 'string', 'obrigatório'], ['variant', '"success" | "error" | "warning"', 'obrigatório'], ['left / right', 'ReactNode', '—'], ['duration', 'number (ms)', '3000']],
      rn: `// uma vez, na raiz do app
<Toast.Root />

Toast.show({ variant: "error", message: "Não foi possível salvar" })`,
      notes: ['Fica 20 acima da barra do sistema, como o fim das telas.', 'No tema escuro, o texto branco sobre amarelo (warning) e verde (success) tem contraste baixo. Vale revisar no app.'] },

    { id: 'animated-splash', group: 'Molecules', name: 'AnimatedSplash', path: BASE + 'molecules/AnimatedSplash', match: '.animated-splash', desc: 'Abertura animada do app. Continua a splash nativa, que só aceita imagem parada: o BL dá lugar a uma pessoa na barra, que faz duas pull ups, vira o BL de novo e abre o app. Leva 2,5 segundos.',
      demos: [{ title: 'quatro momentos da animação', box: 200, html: `<div class="animated-splash row" data-theme="dark" style="gap:12px;padding:20px;justify-content:center;background:var(--surface-background)">
` + [
        '<use href="#splash-bl"/>',
        '<rect x="-46" y="-36" width="92" height="5" rx="2.5" fill="var(--always-white)"/><g stroke="var(--surface-brand)" fill="var(--surface-brand)" stroke-linejoin="round" stroke-linecap="round"><circle cy="-22" r="7" stroke="none"/><path stroke-width="6.5" d="M-9.500 -1H9.500L6 22H-6Z"/><path stroke-width="6" d="M-3.300 23V46M3.300 23V46"/><path fill="none" stroke-width="5.300" d="M-11 -1L-18 -16L-21.500 -33M11 -1L18 -16L21.500 -33"/></g>',
        '<rect x="-46" y="-36" width="92" height="5" rx="2.5" fill="var(--always-white)"/><g stroke="var(--surface-brand)" fill="var(--surface-brand)" stroke-linejoin="round" stroke-linecap="round"><circle cy="-51" r="7" stroke="none"/><path stroke-width="6.5" d="M-9.500 -30H9.500L6 -7H-6Z"/><path stroke-width="6" d="M-3.300 -6V17M3.300 -6V17"/><path fill="none" stroke-width="5.300" d="M-11 -31L-18.500 -17L-21.500 -33M11 -31L18.500 -17L21.500 -33"/></g>',
        '<use href="#splash-bl"/>',
      ].map((frame, n) => `  <svg width="68" height="140" viewBox="-50 -72 100 144" aria-hidden="true">${n ? '' : '<defs><text id="splash-bl" text-anchor="middle" y="12" font-weight="900" font-size="44" letter-spacing="-2" fill="var(--surface-brand)">BL</text></defs>'}${frame}</svg>`).join('\n') + `
</div>` }],
      props: [['isAppReady', 'boolean', '— (com false, o BL espera na tela no fim da animação)']],
      rn: `<AnimatedSplash isAppReady={!isLoading && loaded} />`,
      notes: ['Fica só no _layout do app, por cima de todas as telas. É ela que esconde a splash nativa, depois de já estar desenhada.', 'O BL tem o mesmo tamanho da imagem nativa (imageWidth no app.config.ts). Se mudar um, mude o outro.', 'Com "reduzir movimento" ligado no celular, não há pull up: o BL só some.', 'É sempre escura, também no tema claro: continua a splash nativa, que tem uma cor só.'] },

    { id: 'tabbar', group: 'Molecules', name: 'TabBar', path: BASE + 'molecules/TabBar', match: '.tabbar, .tabbar nav, .tabbar a', desc: 'Barra flutuante com indicador animado sobre a aba ativa. Clique nas abas.',
      demos: [{ title: '4 abas registradas no app', box: 140, html: `<div class="tabbar animated" style="bottom:24px">
  <nav>
    <span class="indicator"></span>
    <a class="active">${i('home', 27.5)}</a>
    <a>${i('dumbbells', 27.5)}</a>
    <a>${i('calendar', 27.5)}</a>
    <a>${i('user', 27.5)}</a>
  </nav>
</div>` }],
      props: [['state, descriptors, navigation', 'BottomTabBarProps', 'vêm do expo-router'], ['home', 'ícone home', 'Home'], ['workout', 'ícone dumbbells', 'Treino'], ['history', 'ícone calendar', 'Histórico'], ['profile', 'ícone user', 'Perfil']],
      rn: `<Tabs tabBar={(props) => <TabBar {...props} />}>
  <Tabs.Screen name="home" />
  <Tabs.Screen name="workout" />
  <Tabs.Screen name="history" />
  <Tabs.Screen name="profile" />
</Tabs>`,
      notes: ['A barra flutua sobre a tela. O Screen já deixa 24 entre ela e o conteúdo. Só quem rola por baixo dela, como o Histórico, usa getTabBarSpace(insets) no fim do conteúdo.'] },

    { id: 'workout-banner-card', group: 'Molecules', name: 'WorkoutBannerCard', path: BASE + 'molecules/WorkoutBannerCard', match: '.banner, .banner-overlay, .banner p, .banner .tag, .banner .fab-edit', detail: el => el.matches('.fab-edit') ? 'EditButton' : el.matches('.tag') ? 'Tag' : el.matches('p') ? 'Title / Subtitle' : '', desc: 'Card com imagem de fundo: Root, Content, TextContainer, Title, Subtitle, Tags, Tag e EditButton. Altura mínima de 30% da tela: cresce quando o conteúdo não cabe. Título e descrição vão até 2 linhas, e as etiquetas quebram de linha sem empurrar o botão.',
      demos: [{ title: 'com botão de editar', html: banner(true) }, { title: 'todos os dias da semana', html: banner(true, ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']) }, { title: 'sem botão', html: banner(false) }],
      props: [['variant', '"default"', '"default"'], ['imageUrl', 'ImageSourcePropType', 'workout-banner-1.webp'], ['onPress', '() => void', '— (com ele vira tocável)'], ['EditButton onPress', '() => void', '—']],
      rn: `<WorkoutBannerCard.Root imageUrl={image} onPress={onOpen}>
  <WorkoutBannerCard.Content>
    <WorkoutBannerCard.TextContainer>
      <WorkoutBannerCard.Title>Treino de costas</WorkoutBannerCard.Title>
      <WorkoutBannerCard.Subtitle>5 exercícios</WorkoutBannerCard.Subtitle>
    </WorkoutBannerCard.TextContainer>
    <WorkoutBannerCard.Tags>
      <WorkoutBannerCard.Tag>Força</WorkoutBannerCard.Tag>
    </WorkoutBannerCard.Tags>
  </WorkoutBannerCard.Content>
  <WorkoutBannerCard.EditButton onPress={onEdit} />
</WorkoutBannerCard.Root>` },

    { id: 'workout-form-modal', group: 'Molecules', name: 'WorkoutFormModal', path: BASE + 'molecules/WorkoutFormModal', match: '.overlay:has(.type-option), .overlay:has(.type-option) :is(.sheet, .sheet-header, .sheet-content, h2)', desc: 'Modal de criar e editar treino. Junta Modal, Input, os dois seletores e Button.',
      demos: [{ title: 'criar treino (clique para abrir)', box: 700, html: `<div class="col" style="padding:20px">${btn('Abrir formulário', '', ' data-open')}</div>
` + overlay(`    <h2 class="title-large-bold center">Criar treino</h2>
    <div class="sheet-content">
      <div class="field">
        <label class="body-large-bold">Nome do treino</label>
        <div class="field-box"><input placeholder="Treino X"></div>
      </div>
      <div class="field">
        <label class="body-large-bold">Descrição do treino</label>
        <div class="field-box"><input placeholder="Treino de costas"></div>
      </div>
      ${types}
      ${days}
      ${btn('Criar', '', ' disabled')}
      ${btn('Cancelar', ' btn-ghost', ' data-close')}
    </div>`) }],
      props: [['visible', 'boolean', 'obrigatório'], ['onClose', '() => void', 'obrigatório'], ['title', 'string', '—'], ['confirmButtonText', 'string', '—'], ['initialValues', 'valores do formulário', '— (edição)'], ['onConfirm', '(dados) => void', '—'], ['renderHeaderExtra', 'conteúdo extra no topo', '—']],
      rn: `<WorkoutFormModal
  visible={visible}
  onClose={onClose}
  title="Criar treino"
  confirmButtonText="Criar"
  onConfirm={onConfirm}
/>`,
      notes: ['O botão de confirmar fica desabilitado até nome, descrição, tipo e ao menos um dia serem válidos (schema Zod).'] },

    { id: 'workout-type-selector', group: 'Molecules', name: 'WorkoutTypeSelector', path: BASE + 'molecules/WorkoutFormModal', match: '.type-option, :has(> .type-option), :has(> * > .type-option):not(.sheet-content)', desc: 'Escolha única do tipo de treino.',
      demos: [{ title: 'clique para selecionar', html: types }],
      props: [['opções', 'CATEGORIES', 'Força, Mobilidade, Resistência, Flexibilidade']] },

    { id: 'week-day-selector', group: 'Molecules', name: 'WeekDaySelector', path: BASE + 'molecules/WorkoutFormModal', match: '.day-option, :has(> .day-option), :has(> * > .day-option):not(.sheet-content)', desc: 'Escolha múltipla dos dias da semana (0 = domingo).',
      notes: ['Pelo código, os 7 dias não cabem na largura do modal em um iPhone de 390 pt e a lista rola na horizontal. Vale conferir no aparelho.'],
      demos: [{ title: 'clique para marcar', html: days }],
      props: [['valor', '(0 | 1 | 2 | 3 | 4 | 5 | 6)[]', 'ao menos um dia']] },
  ];
})();
