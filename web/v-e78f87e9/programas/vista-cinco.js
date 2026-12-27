// encaje: web de blueprints (no investigación): la vista «In 5 screens». Plantilla y estilo en vistas/cinco.{html,css}.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {citados} from './portada.js';
import {direccion} from './cabecera.js';
import {citas} from './citas.js';

export async function pintarCinco(zona, {paper, abrir}, {seccion}) {
  const pantallas = await datos.cinco(paper.slug);
  const n = Math.max(0, pantallas.findIndex(p => p.id === seccion));
  const enlace = i => `${direccion(paper, 'pantallas')}&s=${pantallas[i].id}`;
  const p = pantallas[n];
  const caja = pieza('cinco', {titulo: paper.titulo, cuenta: `${n + 1} / ${pantallas.length}`, pantalla: p.titulo,
    vacia: !p.cuerpo.length, cuerpo: p.cuerpo, resultados: citados(paper, p.resultados), enlaces: p.enlaces || [],
    anterior: n > 0 && enlace(n - 1), siguiente: n < pantallas.length - 1 && enlace(n + 1)}).firstElementChild;
  hueco(caja, 'pasos').append(...pantallas.map((p, i) => pieza('cinco-paso', {n: String(i + 1), titulo: p.titulo, enlace: enlace(i), actual: i === n && 'page'})));
  citas(caja, paper, abrir);
  zona.append(caja);
  return pantallas.map((p, i) => ({num: String(i + 1), titulo: p.titulo, enlace: enlace(i), actual: i === n, hijos: []}));
}

// flechas del teclado, salvo escribiendo, sobre un dibujo o con la ventana de ficheros abierta
addEventListener('keydown', e => {
  const rumbo = {ArrowLeft: 'anterior', ArrowRight: 'siguiente'}[e.key];
  if (!rumbo || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea, .lienzo') || document.querySelector('.ventana')) return;
  document.querySelector(`.cinco-mandos [data-rumbo=${rumbo}]`)?.click();
});
