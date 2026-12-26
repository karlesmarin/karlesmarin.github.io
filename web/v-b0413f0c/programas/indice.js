// El índice de la izquierda: secciones, sus resultados y dónde está el lector. Cada vista le da su lista.
import {pieza} from './plantilla.js';

/** `secciones`: [{num, titulo, enlace, actual, hijos: [{enlace, texto, tipo}]}]. Forma: vistas/panel-izquierdo.html */
export function pintarIndice(nav, secciones) {
  nav.replaceChildren(pieza('panel-izquierdo', {secciones: secciones.map(s => ({...s, clase: s.actual && 'actual',
    hijos: s.hijos.map(h => ({titulo: h.texto, enlace: h.enlace, tipo: h.tipo}))}))}));
}

/** Se pone una vez: abre y cierra las ramas y marca la sección que se está leyendo. */
export function cuidarIndice(nav, zona) {
  nav.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const lista = b.closest('li').querySelector('ul');
    lista.hidden = !lista.hidden;
    b.setAttribute('aria-expanded', String(!lista.hidden));
  });
  zona.addEventListener('scroll', () => {
    const secciones = [...zona.querySelectorAll('.seccion')], filas = [...nav.querySelectorAll(':scope > ul > li')];
    if (secciones.length < 2 || secciones.length !== filas.length) return;      // en Complete manda la sección abierta
    const linea = zona.getBoundingClientRect().top + 60;
    const fin = zona.scrollTop > 0 && zona.scrollTop + zona.clientHeight >= zona.scrollHeight - 2;
    const n = fin ? secciones.length - 1 : secciones.findLastIndex(s => !s.hidden && s.getBoundingClientRect().top <= linea);
    filas.forEach((f, i) => f.classList.toggle('actual', i === n));
  }, {passive: true});
}
