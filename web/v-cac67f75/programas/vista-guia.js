// encaje: web de blueprints (no investigación): la vista «How to use». Texto en vistas/guia.json, forma en guia.{html,css}.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {direccion} from './cabecera.js';

export async function pintarGuia(zona, {paper}) {
  const d = await datos.guia();
  const caja = pieza('guia', {titulo: d.titulo, entradilla: d.entradilla,
    propias: (paper.paginas || []).map(p => ({enlace: `${direccion(paper, 'paginas')}&s=${p.id}`, texto: `📄 ${p.titulo}`}))}).firstElementChild;
  d.tarjetas.forEach((t, i) => {
    const nodo = pieza('guia-tarjeta', {id: `guia-${i + 1}`, signo: t.signo, titulo: t.titulo}).firstElementChild;
    // solo se ofrece «Open» si este paper tiene esa vista
    hueco(nodo, 'puntos').append(...t.puntos.map(p => pieza('guia-punto', {que: p.que, como: p.como,
      enlace: p.vista && (p.vista === 'blueprint' || paper.vistas.includes(p.vista)) ? direccion(paper, p.vista) : ''})));
    hueco(caja, 'rejilla').append(nodo);
  });
  // el manual de cada vista con ayuda: el mismo texto que sale en su botón «?» (vistas/ayuda.json)
  const propias = Object.values(await datos.ayuda()).filter(v => v.vista === 'lab' ? paper.laboratorio : paper.vistas.includes(v.vista));
  const extra = propias.map((v, i) => {
    const titulo = `${v.titulo}: ${v.para}`, id = `manual-${i + 1}`;
    const nodo = pieza('guia-tarjeta', {id, signo: v.signo, titulo: v.titulo}).firstElementChild;
    hueco(nodo, 'puntos').append(...v.mandos.map(m => pieza('guia-punto', {que: m.que, como: m.como, enlace: ''})));
    nodo.querySelector('dl').before(Object.assign(document.createElement('p'), {textContent: v.para}));
    hueco(caja, 'rejilla').append(nodo);
    return {num: '', titulo: `${v.signo} ${v.titulo}`, enlace: `#${id}`, hijos: []};
  });
  // buscar en todo el manual: queda cada punto que tenga todas las palabras
  const llano = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  caja.querySelector('.ayuda-buscar').addEventListener('input', e => {
    const palabras = llano(e.target.value).split(/\s+/).filter(Boolean);
    for (const tarjeta of caja.querySelectorAll('.guia-tarjeta')) {
      let quedan = 0;
      for (const dt of tarjeta.querySelectorAll('dt')) {
        const dd = dt.nextElementSibling, texto = llano(`${tarjeta.querySelector('h2').textContent} ${dt.textContent} ${dd.textContent}`);
        dt.hidden = dd.hidden = !palabras.every(p => texto.includes(p));
        quedan += !dt.hidden;
      }
      tarjeta.hidden = !quedan;
    }
  });
  caja.querySelector('[data-imprimir]').addEventListener('click', () => print());
  zona.append(caja);
  return d.tarjetas.map((t, i) => ({num: '', titulo: `${t.signo} ${t.titulo}`, enlace: `#guia-${i + 1}`, hijos: []})).concat(extra);
}
