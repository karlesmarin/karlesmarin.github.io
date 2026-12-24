// Vista Complete: el texto entero del paper, una sección cada vez; la primera página es el resumen y el índice.
import {conIdioma, t} from './idioma.js';
import {pieza, hueco} from './plantilla.js';
import {pintar, tramos} from './bloques.js';
import {nombre, etiquetas, resultadosDe} from './resultado.js';
import {portada} from './contenido.js';
import {direccion} from './cabecera.js';
import * as datos from './datos.js';

const tiene = (bloques, id) => bloques.some(b => b.id === id || (b.c && tiene(b.c, id)));
const enunciados = bloques => bloques.flatMap(b => b.t === 'resultado' ? [b] : b.c ? enunciados(b.c) : []);

export async function pintarCompleto(zona, {paper, signos}, {seccion, ancla}) {
  const {portada: resumen, capitulos} = await datos.completo(paper.slug);
  const base = direccion(paper, 'completo'), enlace = c => `${base}&s=${encodeURIComponent(c.id)}`;
  const por = new Map(resultadosDe(paper).map(r => [r.id, r]));
  // un ancla manda: se abre la sección que la contiene
  const i = ancla ? capitulos.findIndex(c => c.id === ancla || tiene(c.bloques, ancla)) : capitulos.findIndex(c => c.id === seccion);

  // el tipo, del resultado; un enunciado que no está en la lista lo dice en su primera palabra («Definition 2»)
  const tipoDe = b => {
    const t = por.get(b.id)?.tipo ?? b.x.filter(x => typeof x === 'string').join(' ').trim().split(/[\s.]+/)[0].toLowerCase();
    return t in signos.resultados ? t : '';
  };
  const cabeza = (donde, b) => {
    const r = por.get(b.id), tipo = tipoDe(b);
    if (tipo) donde.parentElement.dataset.tipo = tipo;      // el color del enunciado entero
    if (!r) { tramos(donde, b.x); return; }
    const f = pieza('cabeza-enunciado', {lab: conIdioma(r.lab), id: r.id, nombre: nombre(r), titulo: r.titulo});
    hueco(f, 'etiquetas').append(...etiquetas(r, signos));
    donde.append(f);
  };

  zona.append(portada(paper));
  if (i < 0) {
    if (resumen.length) {
      const t = pieza('resumen');
      hueco(t, 'cuerpo').append(pintar(resumen));
      zona.append(t);
    }
    const c = pieza('contenidos');
    hueco(c, 'lista').append(...capitulos.map(x => pieza('capitulo-enlace', {...x, enlace: enlace(x)})));
    zona.append(c);
  } else {
    const c = capitulos[i], hoja = pieza('capitulo', c);
    hueco(hoja, 'cuerpo').append(pintar(c.bloques, cabeza));
    for (const donde of [hueco(hoja, 'mandos'), hueco(hoja, 'pie')]) {
      donde.append(pieza('paso', {enlace: base, texto: t('Contents')}));
      if (c.pagina) donde.append(pieza('paso-pdf', {pagina: c.pagina}));
      if (i > 0) donde.append(pieza('paso', {enlace: enlace(capitulos[i - 1]), texto: t('← Previous')}));
      if (i < capitulos.length - 1) donde.append(pieza('paso', {enlace: enlace(capitulos[i + 1]), texto: t('Next →')}));
    }
    zona.append(hoja);
  }
  const inicio = {num: '', titulo: t('At a glance'), enlace: base, actual: i < 0, hijos: []};
  return [inicio].concat(capitulos.map((c, n) => ({num: c.num, titulo: c.titulo, enlace: enlace(c), actual: n === i,
    hijos: enunciados(c.bloques).map(b => {
      const r = por.get(b.id);
      return {enlace: `${base}#${b.id}`, tipo: tipoDe(b), texto: r ? `${signos.resultados[r.tipo].signo} ${nombre(r)}` : b.x.filter(t => typeof t === 'string').join(' ')};
    })})));
}
