// encaje: web de blueprints (no investigación): bloque general, lo mismo en fichas o en grafo. Plantilla y estilo en vistas/bloque-vistas.{html,css}.
// Miré bloque-pestanas.js (hojas distintas de una página, cada una con su contenido; aquí es el MISMO contenido de dos formas, dentro de una hoja), filtro-estados.js
// (esconde fichas, no cambia de vista) y, en Excovery, excovery.vpd (se cumple), Lemmario y el sistema de diseño (páginas fijas): ninguno alterna dos vistas.
import {pieza, hueco} from './plantilla.js';

/** fichas: el nodo que ya hay; grafo(): lo monta la primera vez que se pide y devuelve su nodo; principales (opcional): otro nodo, que entonces va primero y es el que se ve.
 *  Los botones van arriba y solo se ve una vista (Carles, 30-dic). cuentas: {principales, fichas}. Lo elegido queda en la dirección (&modo=…): se puede enlazar. */
export function bloqueVistas({fichas, grafo, principales = null, cuentas = {}}) {
  const bloque = pieza('bloque-vistas').firstElementChild;
  const huecos = {principales: hueco(bloque, 'principales'), fichas: hueco(bloque, 'fichas'), grafo: hueco(bloque, 'grafo')};
  const botones = [...bloque.querySelectorAll('[data-modo]')];
  const inicial = principales ? 'principales' : 'fichas';
  huecos.fichas.append(fichas);
  if (principales) huecos.principales.append(principales);
  for (const b of botones) {
    if (b.dataset.modo === 'principales') b.hidden = !principales;
    const c = b.querySelector('[data-cuenta]');
    if (c) c.textContent = cuentas[b.dataset.modo] ?? '';
  }
  const poner = (modo, apuntar = true) => {
    if (modo === 'grafo' && !huecos.grafo.firstChild) huecos.grafo.append(grafo({verFicha: ancla => { poner('fichas'); document.getElementById(ancla)?.scrollIntoView(); }}));
    for (const [m, h] of Object.entries(huecos)) h.hidden = m !== modo;
    for (const b of botones) b.setAttribute('aria-pressed', String(b.dataset.modo === modo));
    if (!apuntar) return;
    const u = new URL(location.href);
    if (modo !== inicial) u.searchParams.set('modo', modo); else u.searchParams.delete('modo');
    history.replaceState(history.state, '', u);
  };
  bloque.addEventListener('click', e => { const b = e.target.closest('[data-modo]'); if (b) poner(b.dataset.modo); });
  // un enlace del índice va a una ficha: se enseña la vista que la tiene antes de ir
  document.addEventListener('click', function alIr(e) {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    if (!bloque.isConnected) return document.removeEventListener('click', alIr, true);
    const id = a.getAttribute('href').slice(1);
    const vista = id && Object.keys(huecos).find(m => m !== 'grafo' && huecos[m].querySelector(`#${CSS.escape(id)}`));
    if (vista) poner(vista);
  }, true);
  const pedido = new URLSearchParams(location.search).get('modo');
  poner(pedido && huecos[pedido] && (pedido !== 'principales' || principales) ? pedido : inicial, false);
  return bloque;
}
