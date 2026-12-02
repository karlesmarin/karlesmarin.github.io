(function () {
  'use strict';
  const url = new URLSearchParams(location.search).get('lang');
  let L = url || localStorage.getItem('hrv-lab-lang') || ((navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en');
  if (L !== 'es') L = 'en';
  window.LANG = L;
  window.T = (en, es) => (L === 'es' && es !== undefined ? es : en);
  document.documentElement.setAttribute('data-lang', L);
  document.documentElement.lang = L;
  function aviso(msg, donde) {
    let a = document.getElementById('aviso-error');
    if (!a) { a = document.createElement('div'); a.id = 'aviso-error'; (document.body || document.documentElement).appendChild(a); }
    a.innerHTML = `<b>⚠ ${window.T('Something failed', 'Algo ha fallado')}</b> <button onclick="this.parentNode.remove()">✕</button><br>${window.T('Why', 'Por qué')}: ${msg}` +
      (donde ? `<br>${window.T('Where', 'Dónde')}: ${donde}` : '') + `<br><small>${window.T('The rest of the lab keeps working. Reloading the page usually fixes a half-loaded file.', 'El resto del lab sigue funcionando. Recargar la página suele arreglar un fichero cargado a medias.')}</small>`;
  }
  window.addEventListener('error', e => { if (e.message) aviso(e.message, (e.filename || '').split('/').pop().split('?')[0] + (e.lineno ? ':' + e.lineno : '')); else if (e.target && e.target.src) aviso(window.T('a file did not load', 'un fichero no ha cargado'), e.target.src.split('/').pop()); }, true);
  window.addEventListener('unhandledrejection', e => aviso(String(e.reason && e.reason.message || e.reason), ''));
  window.cambiarIdioma = nuevo => {
    localStorage.setItem('hrv-lab-lang', nuevo);
    const q = new URLSearchParams(location.search); q.set('lang', nuevo);
    location.href = location.pathname + '?' + q.toString() + location.hash;
  };
  window.addEventListener('DOMContentLoaded', () => {
    if (L === 'es') {  // <option> y atributos no admiten spans: llevan data-es, data-es-title, data-es-placeholder
      document.querySelectorAll('[data-es]').forEach(e => { e.textContent = e.dataset.es; });
      document.querySelectorAll('[data-es-title]').forEach(e => { e.title = e.dataset.esTitle; });
      document.querySelectorAll('[data-es-placeholder]').forEach(e => { e.placeholder = e.dataset.esPlaceholder; });
    }
    document.title = T('Character varieties in the complex q-plane — a lab', 'Variedades de caracteres en el plano complejo q — un laboratorio');
    document.querySelectorAll('[data-idioma]').forEach(b => {
      b.classList.toggle('activo', b.dataset.idioma === L);
      b.onclick = () => { if (b.dataset.idioma !== L) cambiarIdioma(b.dataset.idioma); };
    });
  });
})();
