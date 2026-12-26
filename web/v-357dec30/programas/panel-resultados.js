import {delPrograma} from './rutas.js';
import {conIdioma} from './idioma.js';
import {t} from './idioma.js';
// Pestaña «Results»: la lista de resultados y, al elegir uno, su explicación, enunciado y prueba.
import {pieza, hueco} from './plantilla.js';
import {nombre, resultadosDe, partes} from './resultado.js';

function lista({paper, signos, mostrar}) {
  const nodo = pieza('panel-lista').firstElementChild;
  for (const r of resultadosDe(paper)) {
    nodo.append(pieza('panel-entrada', {id: r.id, tipo: r.tipo, signo: signos.resultados[r.tipo].signo, nombre: nombre(r), titulo: r.titulo}));
  }
  nodo.addEventListener('click', e => {
    const b = e.target.closest('[data-abrir]');
    if (b) mostrar('resultados', b.dataset.abrir);
  });
  return {nodo};
}

/** «Show in the text»: lo mismo que un enlace «#id» del texto: abre los plegables y, en Complete, la sección que lo contiene. */
function alTexto(id) {
  const ya = location.hash.slice(1) === decodeURIComponent(id);
  if (ya) history.replaceState(null, '', location.pathname + location.search);      // el mismo ancla no se repetiría
  location.hash = id;
}

const SE_DEMUESTRAN = new Set(['theorem', 'lemma', 'proposition', 'corollary']);

/** El botón «Proof» de un resultado cuya página no trae texto de prueba pegado a su enunciado (la demuestran otros, o el
 *  paper no la escribe): dice eso y lleva a los resultados de los que depende, tomados del grafo de dependencias. */
function pruebaSinTexto(paper, r) {
  if (!SE_DEMUESTRAN.has(r.tipo)) return null;
  const e = pieza('parte-prueba'), cuerpo = hueco(e, 'cuerpo'), por = new Map(resultadosDe(paper).map(x => [x.id, x]));
  const usa = (r.usa || []).map(i => por.get(i)).filter(Boolean);
  cuerpo.append(Object.assign(document.createElement('p'), {textContent: usa.length
    ? t('This result has no proof text of its own on the page. The paper proves it through the results it uses:')
    : t('The paper gives no separate proof text for this result.')}));
  for (const u of usa) {
    const b = Object.assign(document.createElement('button'), {type: 'button', className: 'boton-casa', textContent: `${nombre(u)}${u.titulo ? ' · ' + u.titulo : ''}`});
    b.dataset.abrir = u.id;
    cuerpo.append(b, ' ');
  }
  return e;
}

async function uno({paper, dato, mostrar, signos}) {
  const r = resultadosDe(paper).find(x => x.id === dato);
  if (!r) throw new Error(`there is no result “${dato}”`);
  const nodo = pieza('panel-resultado', {tipo: r.tipo}).firstElementChild;
  const herramientas = pieza('panel-herramientas', {lab: conIdioma(delPrograma(r.lab)), id: r.id, pagina: paper.pdf && r.pagina, y: r.y}).firstElementChild;
  const donde = hueco(nodo, 'partes');
  donde.append(await partes(paper.slug, r.id));
  if (!donde.querySelector('[data-parte=prueba]')) {
    const sin = pruebaSinTexto(paper, r);
    if (sin) donde.querySelector('[data-parte=mas]') ? donde.querySelector('[data-parte=mas]').before(sin) : donde.append(sin);
  }
  donde.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));      // los ids son del texto, no de la copia
  for (const zona of [nodo, herramientas]) zona.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.abrir) mostrar('resultados', b.dataset.abrir);
    else if (b.dataset.ir) mostrar('resultados');
    else if (b.dataset.pagina) mostrar('paper', {pagina: +b.dataset.pagina, y: +b.dataset.y || 0});
    else if (b.dataset.textoDe) alTexto(b.dataset.textoDe);
  });
  return {nodo, herramientas, titulo: `${nombre(r)}${r.titulo ? ' · ' + r.titulo : ''}`, guardar: true};
}

export const resultados = {
  clave: 'resultados', titulo: t('What do you want to see?'),
  hay: paper => resultadosDe(paper).length > 0,
  pintar: contexto => contexto.dato ? uno(contexto) : lista(contexto),
};
