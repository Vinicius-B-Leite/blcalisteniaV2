// Máscara do Input. Uso: <input data-mask="mm:ss" data-max="600">, dentro de .field.
// Digitando, só formata, da direita para a esquerda (90 → 00:90). Ao sair do campo, converte (00:90 → 01:30).
// data-max é o limite em segundos: acima dele, mostra o .field-error do campo.
(function () {
  const SELECTOR = 'input[data-mask="mm:ss"]';
  const toSeconds = text => { const [minutes, seconds] = text.split(':').map(Number); return minutes * 60 + seconds; };
  const toText = total => [Math.floor(total / 60), total % 60].map(n => String(n).padStart(2, '0')).join(':');

  function format(text) {
    const typed = text.replace(/\D/g, '');
    // "00" e "000" só aparecem ao apagar o último número: volta ao vazio. Um "0" sozinho foi digitado
    if (/^(|00|000)$/.test(typed)) return '';
    const digits = typed.replace(/^0+/, '').slice(0, 4).padStart(4, '0');
    return `${digits.slice(0, 2)}:${digits.slice(2)}`;
  }

  function validate(input) {
    if (!input.dataset.max) return;
    const field = input.closest('.field');
    const isOver = !!input.value && toSeconds(input.value) > Number(input.dataset.max);
    field.classList.toggle('has-error', isOver);
    field.querySelector('.field-error').hidden = !isOver;
  }

  document.addEventListener('input', ev => {
    if (!ev.target.matches(SELECTOR)) return;
    ev.target.value = format(ev.target.value);
    validate(ev.target);
  }, true); // na captura: quem escuta o campo na tela já recebe o valor formatado
  document.addEventListener('focusout', ev => {
    if (!ev.target.matches(SELECTOR) || !ev.target.value) return;
    ev.target.value = toText(toSeconds(ev.target.value));
  });
  document.querySelectorAll(SELECTOR).forEach(validate);
})();
