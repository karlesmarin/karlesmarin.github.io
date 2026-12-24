// Compone el TeX de la página con MathJax. Solo se carga si hay fórmulas a la vista; se puede llamar cada vez que cambia el texto.
let cola, macros = {};
/** Las macros del paper; hay que darlas antes de la primera fórmula. */
export const usarMacros = m => { macros = m || {}; };
export function componer(raiz) {
  if (!/\\\(|\\\[|\$[^$]+\$/.test(raiz.textContent)) return;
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
  cola = cola.then(() => { MathJax.typesetClear(); return MathJax.typesetPromise([raiz]); });
  cola.catch(() => console.warn('fórmulas: no se pudo cargar MathJax'));
  return cola.catch(() => {});
}
