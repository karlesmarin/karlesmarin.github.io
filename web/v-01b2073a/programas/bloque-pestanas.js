// encaje: web de blueprints (no investigación): el bloque con pestañas estilo fichas. Plantilla y estilo en vistas/bloque-pestanas.{html,css}.
// Miré panel.js (sus pestañas son las del panel lateral: abren, cierran e imprimen el panel), el sistema de diseño de Excovery y lemmario
// (hojas y páginas de la web estática, sin pestañas): ninguno cambia de hoja dentro de una página de esta aplicación.
import {pieza, hueco} from './plantilla.js';

/**
 * El bloque, ya montado. fichas: [{clave, signo, texto, ayuda, n, nodos}]; `nodos` es lo que va en su hoja.
 * La ficha abierta queda en la dirección (&parte=clave): se puede enlazar.
 */
export function bloquePestanas(fichas) {
  const bloque = pieza('bloque-pestanas').firstElementChild, barra = bloque.querySelector('.bloque-lenguetas');
  const datos = fichas.map(f => ({...f, lengueta: `ficha-${f.clave}`, hoja: `hoja-${f.clave}`}));
  barra.append(...datos.map(f => pieza('bloque-lengueta', f)));
  const hojas = datos.map(f => {
    const hoja = pieza('bloque-hoja', f).firstElementChild;
    hoja.append(...f.nodos);
    return hoja;
  });
  hueco(bloque, 'hojas').append(...hojas);
  const lenguetas = [...barra.children];
  const abrir = (i, apuntar = true) => {
    lenguetas.forEach((l, j) => { l.setAttribute('aria-selected', String(i === j)); l.tabIndex = i === j ? 0 : -1; });
    hojas.forEach((h, j) => { h.hidden = i !== j; });
    if (!apuntar) return;
    const u = new URL(location.href);
    u.searchParams.set('parte', fichas[i].clave);
    history.replaceState(history.state, '', u);
  };
  lenguetas.forEach((l, i) => {
    l.addEventListener('click', () => abrir(i));
    l.addEventListener('keydown', e => {
      const paso = {ArrowRight: 1, ArrowLeft: -1}[e.key];
      if (!paso) return;
      const j = (i + paso + fichas.length) % fichas.length;
      abrir(j);
      lenguetas[j].focus();
    });
  });
  // un enlace (el índice de la izquierda) o una dirección que lleva a otra hoja: se abre la suya antes de ir
  const hojaDe = id => id ? hojas.findIndex(h => h.querySelector(`#${CSS.escape(id)}`)) : -1;
  document.addEventListener('click', function alIr(e) {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    if (!bloque.isConnected) return document.removeEventListener('click', alIr, true);
    const i = hojaDe(a.getAttribute('href').slice(1));
    if (i >= 0) abrir(i);
  }, true);
  const pedida = fichas.findIndex(f => f.clave === new URLSearchParams(location.search).get('parte'));
  abrir([hojaDe(location.hash.slice(1)), pedida, 0].find(i => i >= 0), false);
  return bloque;
}
