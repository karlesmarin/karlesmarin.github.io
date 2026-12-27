import {t} from './idioma.js';
// encaje: web de blueprints (no investigación): la vista «Referee». Plantilla y estilo en vistas/referee.{html,css}.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {cuentas} from './cuentas.js';
import {direccion} from './cabecera.js';
import {nombre, resultadosDe, etiquetas} from './resultado.js';
import {citas} from './citas.js';

function filtros(fichas, signos) {
  const barra = pieza('referee-filtros').firstElementChild, salida = barra.querySelector('output');
  const [texto, tipo, prueba] = barra.querySelectorAll('[data-filtro]');
  for (const t of new Set(fichas.map(f => f.r.tipo))) tipo.add(new Option(`${signos.resultados[t].signo} ${signos.resultados[t].plural.replace(/^./, c => c.toUpperCase())}`, t));
  for (const s of new Set(fichas.flatMap(f => f.r.comprobado.map(c => c.sistema)))) prueba.add(new Option(`${signos.comprobado[s].emoji} ${signos.comprobado[s].texto}`, s));
  const filtrar = () => {
    const q = texto.value.trim().toLowerCase();
    let quedan = 0;
    for (const {r, nodo} of fichas) {
      const de = r.comprobado.map(c => c.sistema);
      nodo.hidden = (tipo.value && r.tipo !== tipo.value) || (prueba.value === 'ninguna' ? de.length > 0 : prueba.value && !de.includes(prueba.value))
        || !nodo.querySelector('summary').textContent.toLowerCase().includes(q);
      quedan += !nodo.hidden;
    }
    salida.textContent = `${quedan} / ${fichas.length}`;
  };
  barra.addEventListener('input', filtrar);
  filtrar();
  return barra;
}

export async function pintarReferee(zona, {paper, signos, abrir}) {
  const d = await datos.referee(paper.slug), porId = new Map(resultadosDe(paper).map(r => [r.id, r]));
  const caja = pieza('referee', {titulo: paper.titulo, ...d, enlaces: d.enlaces || []}).firstElementChild, donde = hueco(caja, 'fichas'), fichas = [];
  hueco(caja, 'cuentas').append(cuentas(paper, signos));
  // la mesa del revisor (muestra/): solo está en el PC, no se publica; en la web publicada ni se pide su índice (daba 404), y el botón no sale
  const mesa = new URL('../muestra/', import.meta.url), enElPC = ['127.0.0.1', 'localhost'].includes(location.hostname);
  const bancos = (enElPC ? await fetch(new URL('datos/indice.json', mesa)).then(r => r.ok ? r.json() : {}, () => ({})) : {})[paper.slug] || {};
  for (const f of d.fichas) {
    const r = porId.get(f.id);
    if (!r) continue;
    const nodo = pieza('referee-ficha', {id: `ref-${r.id}`, tipo: r.tipo, signo: signos.resultados[r.tipo].signo, nombre: nombre(r), tema: r.titulo,
      cuerpo: f.cuerpo, prueba: f.prueba, enlaces: f.enlaces || [], pagina: paper.pdf && (f.pagina || r.pagina), grafo: paper.vistas.includes('grafo') && direccion(paper, 'grafo'),
      banco: bancos[r.id] && `${new URL('ficha.html', mesa)}?r=${paper.slug}/${bancos[r.id]}`,
      enlace: `${direccion(paper, 'blueprint')}#${r.id}`}).firstElementChild;
    hueco(nodo, 'etiquetas').append(...etiquetas(r, signos));
    fichas.push({r, nodo});
  }
  if (fichas.length) donde.append(filtros(fichas, signos), ...fichas.map(f => f.nodo));
  citas(caja, paper, abrir);
  zona.append(caja);
  const tarjetas = [[t('Overview'), '#ref-1'], ...(d.orden?.length ? [[t('To check by hand, in order'), '#ref-2']] : [])];
  return tarjetas.map(([titulo, enlace]) => ({num: '', titulo, enlace, hijos: []})).concat(
    fichas.length ? [{num: '', titulo: t('Every statement'), enlace: `#ref-${fichas[0].r.id}`, hijos: fichas.map(({r}) =>
      ({enlace: `#ref-${r.id}`, tipo: r.tipo, texto: `${signos.resultados[r.tipo].signo} ${nombre(r)}`}))}] : []);
}
