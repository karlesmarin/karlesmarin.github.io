import {conIdioma} from './idioma.js';
import {t} from './idioma.js';
// Vista Blueprint: título del paper, «At a glance», el catálogo y, por secciones, sus resultados plegables.
import {pieza, hueco} from './plantilla.js';
import {enlazar, pintar} from './bloques.js';
import {nombre, etiquetas, resultadosDe, partes} from './resultado.js';
import {componer} from './formulas.js';
import {direccion} from './cabecera.js';
import {mapaPlegable} from './mapa-plegable.js';
import * as datos from './datos.js';

export function portada(paper) {
  const p = pieza('titulo', paper), temas = hueco(p, 'temas');
  if (temas) temas.append(...paper.temas.map(t => pieza('tema', {texto: t})));
  return p;
}

function catalogo(paper, signos) {
  const todos = resultadosDe(paper), c = pieza('catalogo', {cuantos: String(todos.length)});
  const leyenda = hueco(c, 'leyenda'), tipos = hueco(c, 'tipos');
  for (const [tipo, s] of Object.entries(signos.resultados)) {      // cuenta y, a la vez, enseña qué es cada signo
    const n = todos.filter(r => r.tipo === tipo).length;
    if (!n) continue;
    leyenda.append(pieza('leyenda-tipo', {tipo, texto: `${s.signo} ${n} ${n === 1 ? t(tipo) : s.plural}`}));
    tipos.add(new Option(`${s.signo} ${s.plural.replace(/^./, c => c.toUpperCase())}`, tipo));
  }
  const pruebas = hueco(c, 'pruebas'), quedanEn = hueco(c, 'quedan');
  for (const s of new Set(todos.flatMap(r => r.comprobado.map(x => x.sistema))))
    pruebas.add(new Option(`${signos.comprobado[s].emoji} ${signos.comprobado[s].texto}`, s));
  if (todos.some(r => !r.comprobado.length)) pruebas.add(new Option(t('✍️ Written proof only'), 'ninguna'));
  quedanEn.textContent = `${todos.length} / ${todos.length}`;
  const tarjeta = c.firstElementChild;
  const filtrar = () => {
    const p = tarjeta.querySelector('[data-filtro=prueba]').value;
    let total = 0;
    const q = tarjeta.querySelector('[data-filtro=texto]').value.trim().toLowerCase(), t = tarjeta.querySelector('[data-filtro=tipo]').value;
    for (const s of tarjeta.parentElement.querySelectorAll('.seccion')) {
      let quedan = 0;
      for (const d of s.querySelectorAll('.resultado')) {
        d.hidden = (t && d.dataset.tipo !== t) || (p === 'ninguna' ? d.dataset.prueba !== '' : p && !d.dataset.prueba.split(' ').includes(p)) || !d.querySelector('summary').textContent.toLowerCase().includes(q);
        quedan += !d.hidden;
      }
      s.hidden = (q || t || p) && !quedan;
      total += quedan;
    }
    quedanEn.textContent = `${total} / ${todos.length}`;
  };
  tarjeta.addEventListener('input', filtrar);
  tarjeta.querySelector('[data-filtro=nada]').addEventListener('click', () => {
    for (const e of tarjeta.querySelectorAll('input, select')) e.value = '';
    filtrar();
  });
  return tarjeta;
}

function ficha(paper, signos, r) {
  const tipo = signos.resultados[r.tipo], entero = paper.vistas.includes('completo');
  const f = pieza('resultado', {lab: conIdioma(r.lab), revisar: paper.vistas.includes('referee') && `${direccion(paper, 'referee')}#ref-${r.id}`, id: r.id, tipo: r.tipo, familia: tipo.familia, signo: tipo.signo, nombre: nombre(r), titulo: r.titulo,
    pagina: paper.pdf && r.pagina ? String(r.pagina) : '', y: r.y ? String(r.y) : '', mapa: paper.vistas.includes('mapa'),
    contexto: entero && `${direccion(paper, 'completo')}#${r.id}`}).firstElementChild;
  f.dataset.prueba = r.comprobado.map(x => x.sistema).join(' ');
  hueco(f, 'etiquetas').append(...etiquetas(r, signos));
  let puesto = false;
  f.addEventListener('toggle', async () => {                       // el texto se pide al abrirlo
    if (!f.open || puesto) return;
    puesto = true;
    const donde = hueco(f, 'partes');
    try { donde.append(await partes(paper.slug, r.id)); componer(donde); }
    catch (e) { puesto = false; console.error(e); donde.textContent = t('The text could not be loaded. Close and open again to retry.'); }
  });
  hueco(f, 'deps').append(...dependencias(paper, signos, r));
  hueco(f, 'mandos').append(...propios(r));
  return f;
}

export async function pintarContenido(zona, {paper, signos}) {
  const vistazo = await datos.vista(paper.slug), entero = paper.vistas.includes('completo');
  zona.append(portada(paper));
  if (vistazo.length) {
    const v = pieza('vistazo', {mapa: paper.vistas.includes('mapa')});
    hueco(v, 'cuerpo').append(pintar(vistazo));
    const plegable = v.querySelector('.mapa-plegable');
    if (plegable) mapaPlegable(plegable, paper);
    zona.append(v);
  }
  if (resultadosDe(paper).length) zona.append(catalogo(paper, signos));
  for (const s of paper.secciones) {
    const pagina = s.pagina || s.resultados.find(r => r.pagina)?.pagina;
    const caja = pieza('seccion', {...s, mapa: paper.vistas.includes('mapa'), contexto: entero && `${direccion(paper, 'completo')}#${s.id}`, pagina: paper.pdf && pagina ? String(pagina) : ''});
    hueco(caja, 'cuerpo').append(pintar(s.cuerpo || []));
    hueco(caja, 'resultados').append(...s.resultados.map(r => ficha(paper, signos, r)));
    zona.append(caja);
  }
  return indiceDe(paper, signos);
}

/** Las líneas «Uses» y «Used in» de un resultado, si las tiene. */
function dependencias(paper, signos, r) {
  const todos = new Map(resultadosDe(paper).map(x => [x.id, x]));
  const lineas = [[t('Uses'), r.usa], [t('Used in'), r.usado]].filter(([, ids]) => ids?.length).map(([rotulo, ids]) => {
    const linea = pieza('deps-linea', {rotulo});
    hueco(linea, 'enlaces').append(...ids.map(i => todos.get(i)).filter(Boolean).map(x =>
      pieza('deps-enlace', {enlace: `#${x.id}`, texto: `${signos.resultados[x.tipo].signo} ${nombre(x)}`})));
    return linea;
  });
  return !lineas.length && r.enlaces ? [pieza('deps-nada')] : lineas;      // las páginas a mano lo dicen
}

/** Los botones propios de un resultado: sus figuras, su laboratorio, sus dependencias. */
function propios(r) {
  return (r.enlaces || []).map(e => {
    const signo = e.texto.startsWith('Lab') ? '🧪' : e.texto.startsWith('Fig') ? '🖼️' : '🕸️';
    const a = pieza('deps-enlace', {enlace: '#', texto: `${signo} ${e.texto}`}).firstElementChild;
    enlazar(a, e.destino);
    return a;
  });
}

/** El índice de las secciones y resultados del paper; `base` lleva de vuelta a la vista Blueprint desde otra. */
export function indiceDe(paper, signos, base = '') {
  return paper.secciones.map(s => ({num: s.num, titulo: s.titulo, enlace: `${base}#${s.id}`,
    hijos: s.resultados.map(r => ({enlace: `${base}#${r.id}`, tipo: r.tipo, texto: `${signos.resultados[r.tipo].signo} ${nombre(r)}`}))}));
}
