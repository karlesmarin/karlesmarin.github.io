import {t} from './idioma.js';
// encaje: web de blueprints (no investigación): las vistas «Map» y «Graph» del panel central.
// El dibujo ocupa el centro y el resultado pulsado se abre a la derecha.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {visorDibujo} from './visor-dibujo.js';
import {resultadosDe} from './resultado.js';
import {indiceDe} from './contenido.js';
import {direccion} from './cabecera.js';

const LEYENDA = {
  formal: t('Boxes: definitions · ellipses: results · arrow: «is used by» · border: the statement · fill: the proof (green: formalised)'),
  relaciones: t('Boxes: definitions · ellipses: results · arrow: «is used by» · colour: the type of result'),
};

let graphviz;
export const cargarGraphviz = () => graphviz ??= import('https://cdn.jsdelivr.net/npm/@hpcc-js/wasm-graphviz@1/+esm')
  .then(m => m.Graphviz.load()).catch(e => { graphviz = undefined; throw e; });

const svgDelGrafo = async paper => (await cargarGraphviz()).dot(await datos.grafo(paper.slug));

function vista(zona, {paper, signos, abrir}, titulo, cargar, {leyenda, tipos, nombre}) {
  const caja = pieza('vista-dibujo', {titulo, ...signos.titulos[nombre]}).firstElementChild, donde = hueco(caja, 'dibujo');
  zona.append(caja);
  const ids = new Set(resultadosDe(paper).map(r => r.id));
  const alElegir = id => ids.has(id) && abrir?.('resultados', id);
  cargar().then(svg => {
    const visor = visorDibujo(svg, {alElegir, leyenda, tipos, nombre: `${paper.slug}-${nombre}`, que: titulo});
    donde.replaceChildren(visor.nodo);
    const listo = () => visor.nodo.isConnected ? visor.ajustar() : requestAnimationFrame(listo);   // la vista entra después
    requestAnimationFrame(listo);
  }).catch(e => {
    console.error(e);
    donde.replaceChildren(Object.assign(document.createElement('p'), {className: 'aviso', textContent: `It could not be drawn (${e.message}).`}));
  });
  return indiceDe(paper, signos, direccion(paper, 'blueprint'));
}

export const pintarMapa = (zona, contexto) => vista(zona, contexto, t('Map of the results'), () => datos.mapa(contexto.paper.slug), {nombre: 'map'});

export function pintarGrafo(zona, contexto) {
  const {paper} = contexto;
  // en el grafo formal el color dice qué está formalizado; en el de relaciones, el tipo de resultado
  const tipos = paper.grafo === 'relaciones' ? Object.fromEntries(resultadosDe(paper).map(r => [r.id, r.tipo])) : {};
  return vista(zona, contexto, t('Dependency graph'), () => svgDelGrafo(paper), {leyenda: LEYENDA[paper.grafo], tipos, nombre: 'graph'});
}
