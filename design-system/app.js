// Monta status bar, tab bar, ícones e estados. Sem dependências.
(function () {
  const params = new URLSearchParams(location.search);
  if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
  const state = params.get('state') || 'default';

  // Avisa o índice qual tela está aberta, para marcar na barra lateral.
  if (window.parent !== window) {
    window.parent.postMessage({ screen: location.pathname.split('/').pop().replace('.html', ''), state }, '*');
  }

  // Elementos com data-state="a b" só aparecem nesses estados.
  document.querySelectorAll('[data-state]').forEach(el => {
    el.hidden = !el.dataset.state.split(' ').includes(state);
  });

  document.body.insertAdjacentHTML('afterbegin', '<div class="statusbar"><span>9:41</span><span>●●● 100%</span></div>');

  const tab = document.body.dataset.tab;
  if (tab) {
    const tabs = [['home', 'home', 'home.html'], ['workout', 'dumbbells', 'workout-list.html'], ['profile', 'user', 'profile.html']];
    document.body.insertAdjacentHTML('beforeend', '<div class="tabbar"><nav>' + tabs.map(([id, icon, href]) =>
      `<a href="${href}" class="${id === tab ? 'active' : ''}"><i data-icon="${icon}" data-size="27.5"></i></a>`).join('') + '</nav></div>');
  }

  document.querySelectorAll('i[data-icon]').forEach(el => {
    el.innerHTML = window.ICONS[el.dataset.icon] || '';
    el.style.width = el.style.height = (el.dataset.size || 24) + 'px';
  });
})();
