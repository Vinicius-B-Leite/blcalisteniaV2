// Modo Inspecionar: roda dentro da tela e manda os dados para o painel do index.html.
// Componentes são reconhecidos pelo campo "match" de components.js.
(function () {
  // variável do CSS → nome no tema do app (src/ui/theme/tokens/colors)
  const COLORS = {
    'surface-background': 'surface.background', 'surface-container': 'surface.container', 'surface-container2': 'surface.container2',
    'surface-brand': 'surface.brand', 'surface-brand-10': 'surface["brand-opacity-10"]', 'surface-brand-20': 'surface["brand-opacity-20"]',
    'text-default': 'content["text-default"]', 'text-variant': 'content["text-variant"]', 'text-brand': 'content["text-brand"]', 'text-error': 'content["text-error"]',
    'always-white': 'content["always-white"]', 'border-default': 'border.default', 'border-dim': 'border["default-dim"]',
    'brand-background': 'action["brand-background"]', 'disabled-background': 'action["disabled-background"]',
    error: 'accent.error', success: 'accent.success', caution: 'accent.caution',
  };
  const TYPES = ['heading', 'title', 'title-large-bold', 'title-small-bold', 'title-small-reg', 'body-large-bold', 'body-large-regular', 'body-small-bold', 'body-small-reg', 'caption-reg', 'display-large-bold', 'display-small-bold'];
  const SIDES = ['Top', 'Right', 'Bottom', 'Left'];
  const SCALE = window.COMPONENTS.find(c => c.id === 'espacamentos').groups;
  const root = document.documentElement;

  // ícone e moléculas vêm antes do Core; Text é o mais genérico e fica por último
  const rank = c => c.id === 'icon' ? 0 : c.group === 'Molecules' ? 1 : c.id === 'text' ? 3 : 2;
  const catalog = window.COMPONENTS.filter(c => c.match).sort((a, b) => rank(a) - rank(b));

  // Estes envolvem o próprio conteúdo; os demais (Screen, Modal, Header...) só valem no elemento deles
  const WRAPS = ['button', 'pressable', 'toast', 'tabbar'];

  // self: o componente do elemento; inside: os componentes em volta
  function components(el) {
    let self = null;
    const inside = [];
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const c = catalog.find(x => node.matches(x.match));
      if (!c) continue;
      const found = { id: c.id, name: c.name, detail: c.detail ? c.detail(node) : '' };
      if (!self && !inside.length && (node === el || WRAPS.includes(c.id))) self = found;
      else if (found.id !== self?.id && !inside.some(f => f.id === found.id)) inside.push(found);
    }
    return { self, inside };
  }

  // Descobre qual token cada propriedade usa: muda a variável por um instante e vê o que mudou
  function tokensUsed(el, props) {
    const read = () => { const s = getComputedStyle(el); return props.map(p => s[p]); };
    const freeze = document.createElement('style');
    freeze.textContent = '* { transition: none !important; }';
    document.head.appendChild(freeze);
    const before = read(), used = {};
    const probe = (name, value) => {
      root.style.setProperty('--' + name, value);
      read().forEach((v, i) => { if (v !== before[i]) used[props[i]] = name; });
      root.style.removeProperty('--' + name);
    };
    Object.keys(COLORS).forEach(name => probe(name, 'rgb(1, 2, 3)'));
    ['safe-top', 'safe-bottom'].forEach(name => probe(name, '1234px'));
    read(); // recalcula sem a sonda antes de religar as transições
    freeze.remove();
    return used;
  }

  function hex(color) {
    const [r, g, b, a = 1] = color.match(/[\d.]+/g).map(Number);
    const h = '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('');
    return a === 1 ? h : `${h} · ${Math.round(a * 100)}%`;
  }
  const transparent = color => /rgba\(.*, 0\)$/.test(color) || color === 'transparent';
  const colorRow = (label, value, token, extra = '') => token
    ? { label, token: '--' + token, sub: [COLORS[token], extra].filter(Boolean).join(' · '), swatch: value }
    : { label, value: [hex(value), extra].filter(Boolean).join(' · '), swatch: value, off: true };

  function spaceRow(label, group, value, used) {
    const px = Math.round(value * 10) / 10;
    if (used && used.startsWith('safe-')) return { label, token: 'safe area', sub: px + 'px' };
    return SCALE[group].includes(Math.abs(px))
      ? { label, token: `${px < 0 ? '-' : ''}spacings.${group}[${Math.abs(px)}]`, sub: px + 'px' }
      : { label, value: px + 'px', off: true };
  }

  function box(label, group, prop, style, used) {
    const v = SIDES.map(s => parseFloat(style[prop + s]) || 0);
    if (v.every(x => !x)) return [];
    const row = (name, i) => spaceRow(name, group, v[i], used[prop + SIDES[i]]);
    const same = (a, b) => v[a] === v[b] && used[prop + SIDES[a]] === used[prop + SIDES[b]];
    if (same(0, 1) && same(0, 2) && same(0, 3)) return [row(label, 0)];
    if (same(0, 2) && same(1, 3)) return [v[0] && row(label + ' vertical', 0), v[1] && row(label + ' horizontal', 1)].filter(Boolean);
    return ['topo', 'direita', 'base', 'esquerda'].map((name, i) => v[i] && row(`${label} ${name}`, i)).filter(Boolean);
  }

  function typeRow(el, style) {
    const key = s => `${s.fontSize}|${s.lineHeight}|${s.fontWeight}`;
    const spec = `${parseFloat(style.fontSize)}/${parseFloat(style.lineHeight) || 'auto'} · ${style.fontWeight >= 700 ? 'bold' : 'regular'}`;
    let name = TYPES.find(t => el.classList.contains(t) && !el.style.font && !el.style.fontSize);
    if (!name) {
      name = TYPES.find(t => {
        const sample = document.body.appendChild(Object.assign(document.createElement('i'), { className: t }));
        const same = key(getComputedStyle(sample)) === key(style);
        sample.remove();
        return same;
      });
    }
    return name ? { label: 'Texto', token: name, sub: spec } : { label: 'Texto', value: spec, off: true };
  }

  function describe(el) {
    const props = ['color', 'backgroundColor', ...SIDES.flatMap(s => ['border' + s + 'Color', 'padding' + s, 'margin' + s])];
    const used = tokensUsed(el, props);
    const s = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const rows = [{ label: 'Tamanho', value: `${Math.round(rect.width)} × ${Math.round(rect.height)}` }];
    const isField = el.matches('input, textarea');
    const hasText = isField || [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const isIcon = el.matches('i[data-icon]');
    if (hasText) rows.push(typeRow(el, s));
    if (hasText || isIcon) rows.push(colorRow(isIcon ? 'Cor do ícone' : 'Cor do texto', s.color, used.color));
    if (!transparent(s.backgroundColor)) rows.push(colorRow('Fundo', s.backgroundColor, used.backgroundColor));
    if (s.backgroundImage !== 'none') rows.push({ label: 'Fundo', value: s.backgroundImage.startsWith('url') ? 'imagem' : 'gradiente' });
    const borders = SIDES.filter(x => parseFloat(s['border' + x + 'Width']) && s['border' + x + 'Style'] !== 'none');
    if (borders.length) {
      const x = borders[0];
      const where = borders.length === 4 ? '' : ` (${borders.map(b => ({ Top: 'topo', Right: 'direita', Bottom: 'base', Left: 'esquerda' })[b]).join(', ')})`;
      rows.push(colorRow('Borda' + where, s['border' + x + 'Color'], used['border' + x + 'Color'], `${parseFloat(s['border' + x + 'Width'])}px ${s['border' + x + 'Style']}`));
    }
    const radius = parseFloat(s.borderTopLeftRadius);
    if (radius) {
      const unit = s.borderTopLeftRadius.endsWith('%') ? '%' : 'px';
      const token = unit === 'px' && (radius >= 99 ? 'radius.full' : [8, 12, 16, 24].includes(radius) && `radius[${radius}]`);
      rows.push(token ? { label: 'Raio', token, sub: radius >= 99 ? '' : radius + 'px' } : { label: 'Raio', value: radius + unit, off: true });
    }
    rows.push(...box('Padding', 'padding', 'padding', s, used), ...box('Margin', 'margin', 'margin', s, used));
    if (/flex|grid/.test(s.display) && el.children.length && !isIcon) {
      if (s.display.includes('flex')) rows.push({ label: 'Layout', value: s.flexDirection.startsWith('column') ? 'coluna' : 'linha' });
      const gap = parseFloat(s.columnGap) || parseFloat(s.rowGap);
      if (gap) rows.push(spaceRow('Gap', 'gap', gap));
    }
    if (s.opacity < 1) rows.push({ label: 'Opacidade', value: s.opacity });
    const { self, inside } = components(el);
    return { tag: el.tagName.toLowerCase(), text: hasText && !isField ? el.textContent.trim().slice(0, 40) : '', component: self, inside, rows };
  }

  // Camada por cima da tela: captura o mouse e impede que cliques naveguem ou marquem coisas
  const make = css => Object.assign(document.createElement('div'), { hidden: true, style: css });
  const shield = make('position:fixed;inset:0;z-index:2147483000;cursor:crosshair');
  const mark = make('position:fixed;z-index:2147483001;pointer-events:none;border:2px solid;border-radius:2px');
  const tag = make('position:fixed;z-index:2147483002;pointer-events:none;padding:2px 8px;border-radius:var(--radius-8);color:var(--always-white);font:700 11px/16px Inter;white-space:nowrap');
  const reach = document.createElement('style'); // alguns textos ignoram o mouse; no modo inspecionar não
  reach.textContent = '.header-title, .toast-wrap { pointer-events: auto !important; }';
  document.body.append(shield, mark, tag);
  let point = null, current = null;

  function pick({ x, y }) {
    let el = document.elementsFromPoint(x, y).find(e => e !== shield);
    if (el && el.ownerSVGElement !== undefined) el = el.closest('i[data-icon]') || el.parentElement;
    return el && el !== root ? el : null;
  }

  function highlight() {
    const el = point && pick(point);
    mark.hidden = tag.hidden = !el;
    current = el;
    if (!el) return;
    const data = describe(el);
    const r = el.getBoundingClientRect();
    const color = data.component ? 'var(--success)' : 'var(--surface-brand)';
    Object.assign(mark.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderColor: color });
    tag.textContent = data.component ? `Componente ${data.component.name}` : data.tag;
    tag.style.background = data.component ? 'var(--surface-container2)' : color;
    tag.style.border = `1px solid ${color}`;
    shield.style.cursor = data.component ? 'pointer' : 'crosshair';
    tag.style.left = Math.max(0, Math.min(r.left, innerWidth - tag.offsetWidth)) + 'px';
    tag.style.top = (r.top >= 22 ? r.top - 22 : Math.min(r.bottom + 2, innerHeight - 22)) + 'px';
    window.parent.postMessage({ inspect: data }, '*');
  }

  shield.addEventListener('mousemove', e => {
    point = { x: e.clientX, y: e.clientY };
    if (pick(point) !== current) highlight();
  });
  shield.addEventListener('click', e => {
    const el = pick({ x: e.clientX, y: e.clientY });
    const component = el && components(el).self;
    if (component) window.parent.postMessage({ openComponent: component.id }, '*');
  });
  shield.addEventListener('wheel', e => {
    e.preventDefault();
    for (const [axis, delta, size, view] of [['overflowY', e.deltaY, 'scrollHeight', 'clientHeight'], ['overflowX', e.deltaX, 'scrollWidth', 'clientWidth']]) {
      let node = delta && pick({ x: e.clientX, y: e.clientY });
      while (node && !(node[size] > node[view] && /auto|scroll/.test(getComputedStyle(node)[axis]))) node = node.parentElement;
      if (node) node.scrollBy(axis === 'overflowX' ? delta : 0, axis === 'overflowY' ? delta : 0);
    }
    current = null;
    highlight();
  }, { passive: false });
  // o clique não pode chegar aos scripts da própria tela
  ['click', 'pointerdown', 'pointerup', 'mousedown'].forEach(type => shield.addEventListener(type, e => { e.preventDefault(); e.stopPropagation(); }));

  addEventListener('message', ({ source, data }) => {
    if (source !== window.parent || !data || typeof data.inspecting !== 'boolean') return;
    shield.hidden = !data.inspecting;
    if (data.inspecting) document.head.appendChild(reach);
    else { reach.remove(); mark.hidden = tag.hidden = true; point = current = null; }
  });
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'i' || e.key === 'I' || e.key === 'Escape') window.parent.postMessage({ inspectKey: e.key }, '*');
  });
  window.parent.postMessage({ inspectorReady: true }, '*');
})();
