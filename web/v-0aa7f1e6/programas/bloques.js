// Pinta PIEZAS (datos) con las plantillas de vistas/bloques.html. Sirve a Blueprint, Complete y el panel.
import {pieza} from './plantilla.js';

const copia = nombre => pieza(nombre).firstElementChild;

/** Los tramos de un texto: cadenas y marcas [marca, texto, destino]. */
export function tramos(donde, x = []) {
  for (const t of x) {
    if (typeof t === 'string') { donde.append(t); continue; }
    const [marca, texto, destino, punto] = t, e = copia(`m-${marca}`);
    e.textContent = texto;
    if (marca === 'a') { enlazar(e, destino); if (punto) e.dataset.punto = punto; }       // el punto exacto de una cita: «Proposition 5.9»
    donde.append(e);
  }
  return donde;
}

let deLaAplicacion = null;
export const usarPaginas = f => { deLaAplicacion = f; };

export function enlazar(a, destino) {
  if (destino.startsWith('pagina:')) a.href = deLaAplicacion(destino.slice(7));
  else if (destino.startsWith('pdf:')) { a.href = '#'; a.dataset.pdf = destino.slice(4); }        // los abre el panel
  else if (destino === 'mapa') { a.href = '#'; a.dataset.mapa = '1'; }
  else {
    a.href = destino;
    if (!destino.startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; }
  }
}

let hazCuentas = null;
export const usarCuentas = f => { hazCuentas = f; };

/** `resultado(nodo, b)`, si se da, pone la cabecera de un enunciado (nombre y signos del paper). */
export function pintar(bloques, resultado) {
  const f = document.createDocumentFragment();
  for (const b of bloques) {
    if (b.t === 'cuentas') { if (hazCuentas) f.append(hazCuentas()); continue; }
    const e = b.tono && b.tono !== 'nota' ? pieza('pastilla').firstElementChild
      : b.num ? pieza('ecuacion').firstElementChild : copia(`b-${b.t}`);
    if (b.id) e.id = b.id;
    if (b.clase) e.dataset.clase = b.clase;
    if (b.tono) e.dataset.tono = b.tono;
    if (b.ancho) e.colSpan = b.ancho;
    if (b.num) {
      tramos(e.querySelector('.formula'), b.x);
      const n = e.querySelector('.eq-num');
      n.textContent = b.num;
      if (b.id) n.href = `#${b.id}`;
    } else if (b.t === 'img') { e.src = b.src; e.alt = b.alt; }
    else if (b.t === 'video') { e.src = b.src; if (b.poster) e.poster = b.poster; }
    else if (b.t === 'svg') e.append(new DOMParser().parseFromString(b.x, 'text/html').querySelector('svg'));
    else if (b.t === 'plegable') { tramos(e.querySelector('summary'), b.x); e.querySelector('.dentro').append(pintar(b.c, resultado)); }
    else if (b.t === 'resultado') {
      if (resultado) resultado(e.querySelector('h4'), b);
      else tramos(e.querySelector('h4'), b.x);
      e.querySelector('.dentro').append(pintar(b.c, resultado));
    } else if (b.t === 'tabla') e.querySelector('tbody').append(pintar(b.c, resultado));
    else if (b.c) e.append(pintar(b.c, resultado));
    else tramos(e, b.x);
    let puesto = e;
    if (b.zoom) {
      puesto = pieza('ampliar').firstElementChild;
      puesto.href = b.zoom;
      puesto.append(e);
    }
    f.append(puesto);
  }
  return f;
}
