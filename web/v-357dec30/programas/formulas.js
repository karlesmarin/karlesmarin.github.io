// Compone el TeX de la página con MathJax. Solo se carga si hay fórmulas a la vista; se puede llamar cada vez que cambia el texto.
let cola, macros = {};
// las que MathJax no trae y usan varios papers (la prueba tests/probar_formulas.py lee esta línea)
const COMUNES = {"allowbreak": "", "mathds": ["\\mathbb{#1}", 1]};
/** Las macros del paper; hay que darlas antes de la primera fórmula. */
export const usarMacros = m => { macros = {...COMUNES, ...m}; };
/** Una fórmula del texto más ancha que su párrafo (en el móvil) se desliza, en vez de salirse de la pantalla. */
function deslizar(raiz) {
  for (const f of raiz.querySelectorAll('.formula-ancha')) f.classList.remove('formula-ancha');
  const anchas = [...raiz.querySelectorAll('mjx-container:not([display])')].filter(f => {
    const caja = f.parentElement.closest('p, li, td, figcaption, div');
    return caja?.clientWidth && f.offsetWidth > caja.clientWidth;
  });
  for (const f of anchas) f.classList.add('formula-ancha');
}

// al girar el móvil o cambiar la ventana, otra vez
let espera;
addEventListener('resize', () => { cancelAnimationFrame(espera); espera = requestAnimationFrame(() => deslizar(document)); });
// lo que estaba plegado mide cero al componer: se mira al abrirlo
addEventListener('toggle', e => { if (e.target.open && e.target.querySelector?.('mjx-container')) deslizar(e.target); }, true);

export function componer(raiz) {
  if (!/\\\(|\\\[|\\begin\{|\$[^$]+\$/.test(raiz.textContent)) return;
  if (!cola) {
    window.MathJax = {startup: {typeset: false}, tex: {macros, inlineMath: [['\\(', '\\)'], ['$', '$']]}, options: {enableMenu: false}};
    cola = new Promise((bien, mal) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js';
      s.onload = () => MathJax.startup.promise.then(bien);
      s.onerror = mal;
      document.head.append(s);
    });
  }
  // de una en una; lo que ya no está en la página se olvida
  cola = cola.then(() => { MathJax.typesetClear(); return MathJax.typesetPromise([raiz]); }).then(() => deslizar(raiz));
  cola.catch(() => console.warn('fórmulas: no se pudo cargar MathJax'));
  return cola.catch(() => {});
}
