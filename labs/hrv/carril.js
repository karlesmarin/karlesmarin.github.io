(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  function ajustar() {
    const abierto = ['#demo', '#tour'].map($).filter(e => e && e.classList.contains('on'));
    const mini = abierto.length && abierto.every(e => e.classList.contains('mini'));
    const antes = document.body.className;
    document.body.classList.toggle('carril', abierto.length > 0 && !mini);
    document.body.classList.toggle('carril-mini', abierto.length > 0 && mini);
    const t = $('#caja-herr'); if (t) t.style.display = abierto.length ? 'none' : '';
    if (document.body.className !== antes && window.HRVLAB) HRVLAB.calcular();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.plegar');
    if (b) { const p = b.closest('#demo, #tour'); p.classList.add('mini'); ajustar(); e.stopPropagation(); return; }
    const m = e.target.closest('#demo.mini, #tour.mini');
    if (m) { m.classList.remove('mini'); ajustar(); }
  }, true);
  new MutationObserver(ajustar).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'] });
  window.addEventListener('DOMContentLoaded', () => {
    if (location.search.includes('nostart')) return;
    const t = document.createElement('button'); t.id = 'caja-herr'; t.innerHTML = '🧰 Tools';
    t.title = 'Demos, guided tour and user guide';
    t.onclick = () => window.HRVDEMO && HRVDEMO.abrirMenu();
    document.body.appendChild(t);
  });
  window.HRVCARRIL = { ajustar };
})();
