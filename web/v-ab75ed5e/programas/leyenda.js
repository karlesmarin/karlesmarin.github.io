// encaje: web de blueprints (no investigación): la leyenda flotante de los botones. Plantilla y estilo en vistas/leyenda.{html,css}; textos en botones.json y leyendas.json.
// Miré barra.js (pone el title de los botones de las barras), el sistema de diseño de Excovery y lemmario (páginas fijas): ninguno enseña leyendas.
import {t} from './idioma.js';
import {traer} from './traer.js';
import {cargarPlantillas, pieza} from './plantilla.js';
import {componer} from './formulas.js';

export const PULSABLES = 'a.boton, a.boton-casa, .etiqueta-casa a, button, summary, [role=tab], [title]:not(iframe), [data-ayuda], [data-leyenda]';
const TITULO = 'h1, h2, h3, h4, strong, .panel-titulo';
let respaldo = [], caja, dueno, reloj, cursor = {x: 0, y: 0};

/** Una leyenda con contenido: `hacer(texto)` da su nodo al enseñarla (texto: la explicación corta que ya tenía), y `lado: 'izquierda'` la pone ahí si cabe. */
export function leyendaRica(e, hacer, {lado = ''} = {}) {
  e.leyenda = {hacer, lado};
  e.dataset.leyenda = '';
}

/** Lo que explica un botón: su title o, si no lleva, la primera línea de leyendas.json que le toque. */
export const explica = e => t(e.getAttribute('title') || '') || e.dataset.ayuda || t(respaldo.find(([selector]) => e.matches(selector))?.[1] || '');

function esconder() {
  clearTimeout(reloj);
  caja?.remove();
  dueno = caja = null;
}

function ensenar(e) {
  const texto = explica(e);
  if (!(texto || e.leyenda) || !e.isConnected) return;
  // el title pasa a otro sitio para que el navegador no enseñe además el suyo; quien lee con un lector de pantalla lo sigue teniendo
  if (e.hasAttribute('title')) { e.dataset.ayuda = texto; e.removeAttribute('title'); }
  if (texto && e.getAttribute('aria-label') !== texto) e.setAttribute('aria-description', texto);
  const suya = caja = e.leyenda ? e.leyenda.hacer(texto) : pieza('leyenda', {texto}).firstElementChild;
  (document.fullscreenElement || document.body).append(caja);
  colocar(e);
  if (e.leyenda) Promise.resolve(componer(caja)).then(() => { if (caja === suya) colocar(e); });      // con sus fórmulas cambia de alto
}

function colocar(e) {
  // una línea ocupa medio dibujo: su leyenda sale junto al cursor
  const b = e instanceof SVGElement ? new DOMRect(cursor.x, cursor.y, 0, 0) : e.getBoundingClientRect(), c = caja.getBoundingClientRect(), hueco = 9;
  if (e.leyenda?.lado === 'izquierda' && b.left - hueco - c.width >= 4) {
    caja.style.left = `${b.left - hueco - c.width}px`;
    caja.style.top = `${Math.max(8, Math.min(innerHeight - c.height - 8, b.top - 12))}px`;
    return;
  }
  const debajo = b.bottom + hueco + c.height <= innerHeight;
  caja.style.left = `${Math.max(8, Math.min(innerWidth - c.width - 8, b.left + b.width / 2 - c.width / 2))}px`;
  caja.style.top = `${debajo ? b.bottom + hueco : Math.max(8, b.top - hueco - c.height)}px`;
}

function pedir(e, espera) {
  if (e === dueno) return;
  esconder();
  if (!e) return;
  dueno = e;
  reloj = setTimeout(() => ensenar(e), espera);
}

/** ¿Está el cursor sobre las letras? Un título ocupa toda la línea: en lo vacío de la derecha no tiene que salir nada. */
function sobreTexto(titulo, {clientX: x, clientY: y}) {
  const r = document.createRange();
  r.selectNodeContents(titulo);
  return [...r.getClientRects()].some(c => x >= c.left && x <= c.right && y >= c.top && y <= c.bottom);
}

/** Lo que hay que explicar bajo el cursor: el botón o, en un título, su ⓘ. */
function de(e) {
  const boton = e.target.closest?.(PULSABLES);
  if (boton) return boton;
  const titulo = e.target.closest?.(TITULO), info = titulo?.querySelector('.info');
  return info && sobreTexto(titulo, e) ? info : null;
}

/** Se pone una vez, en el documento: vale para los botones que haya y para los que lleguen después. */
export async function montarLeyendas() {
  const [r] = await Promise.all([traer('vistas/leyendas.json'), cargarPlantillas('vistas/leyenda.html')]);
  if (!r.ok) throw new Error('vistas/leyendas.json not found');
  respaldo = Object.entries(await r.json());
  document.addEventListener('pointermove', e => { cursor = {x: e.clientX, y: e.clientY}; }, true);
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') pedir(de(e), 350); });      // al tocar, el botón actúa: no estorba
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && e.target.closest?.(TITULO)) pedir(de(e), 350); });
  document.addEventListener('click', e => { const i = e.target.closest?.('.info'); if (i) { e.preventDefault(); pedir(i, 0); } });      // la ⓘ no hace otra cosa: al tocarla, se explica
  document.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) pedir(de(e), 350); });
  document.addEventListener('focusout', esconder);
  document.addEventListener('pointerdown', esconder, true);
  document.addEventListener('scroll', esconder, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') esconder(); }, true);
  document.documentElement.addEventListener('pointerleave', esconder);
}
