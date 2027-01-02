// Monta status bar, tab bar, ícones e estados. Sem dependências.
(function () {
  const params = new URLSearchParams(location.search);
  const state = params.get('state') || 'default';

  // A escolha fica salva, para valer nas telas seguintes. ?theme=light vale só para a tela aberta
  document.documentElement.dataset.theme = params.get('theme') || localStorage.getItem('theme') || 'dark';
  window.setTheme = theme => {
    localStorage.setItem('theme', theme);
    document.documentElement.dataset.theme = theme;
    if (window.parent !== window) window.parent.postMessage({ theme }, '*');
  };

  // Avisa o índice qual tela está aberta, para marcar na barra lateral.
  if (window.parent !== window) {
    window.parent.postMessage({ screen: location.pathname.split('/').pop().replace('.html', ''), state }, '*');
  }

  // Modo Inspecionar: só dentro do index.html, que mostra o painel
  if (window.parent !== window) {
    const base = document.currentScript.src;
    ['components.js', 'inspector.js'].forEach(file => {
      const script = document.createElement('script');
      script.src = new URL(file, base).href;
      script.async = false;
      document.body.appendChild(script);
    });
  }

  // Elementos com data-state="a b" só aparecem nesses estados.
  document.querySelectorAll('[data-state]').forEach(el => {
    el.hidden = !el.dataset.state.split(' ').includes(state);
  });

  // Desktop (<body data-platform="desktop">): sem status bar; o menu lateral substitui a tab bar
  const desktop = document.body.dataset.platform === 'desktop';
  if (!desktop) document.body.insertAdjacentHTML('afterbegin', '<div class="statusbar"><span>9:41</span><span>●●● 100%</span></div>');
  const nav = document.body.dataset.nav;
  if (nav) {
    const items = [['home', 'home', 'Início', 'desktop-home.html'], ['workout', 'dumbbells', 'Treinos', 'desktop-workout-list.html'], ['profile', 'user', 'Perfil', 'desktop-profile.html']];
    document.body.insertAdjacentHTML('afterbegin', '<aside class="sidenav"><p class="title-large-bold">BL Calistenia</p><nav>' + items.map(([id, icon, label, href]) =>
      `<a href="${href}" class="body-large-bold${id === nav ? ' active' : ''}"><i data-icon="${icon}" data-size="20"></i>${label}</a>`).join('') + '</nav></aside>');
  }

  const tab = document.body.dataset.tab;
  if (tab) {
    const tabs = [['home', 'home', 'home.html'], ['workout', 'dumbbells', 'workout-list.html'], ['history', 'calendar', 'history.html'], ['profile', 'user', 'profile.html']];
    document.body.insertAdjacentHTML('beforeend', '<div class="tabbar"><nav>' + tabs.map(([id, icon, href]) =>
      `<a href="${href}" class="${id === tab ? 'active' : ''}"><i data-icon="${icon}" data-size="27.5"></i></a>`).join('') + '</nav></div>');
  }

  document.querySelectorAll('i[data-icon]').forEach(el => {
    el.innerHTML = window.ICONS[el.dataset.icon] || '';
    el.style.width = el.style.height = (el.dataset.size || 24) + 'px';
  });
})();
