// encaje: web de blueprints (no investigación): dónde se cita cada obra de la bibliografía. Lo usa la pestaña «References» de Investigación, con el bloque general bloque-cruces.js.
// Miré panel-refs.js (la lista del panel, que sigue abriendo cada obra), blueprints_web.conexiones (citas entre papers NUESTROS) y, en Excovery, lemmario.puntos (halla el punto exacto
// de cada cita al construir: sus puntos son los que aquí se enseñan) y Lemmario: ninguno une las citas con los resultados en el navegador.
import * as datos from './datos.js';
import {direccion} from './cabecera.js';
import {montarCruces} from './bloque-cruces.js';
import {nombre, resultadosDe} from './resultado.js';

const LARGO = 110;
/** Las letras de unos tramos, sin marcas. */
const letras = x => (x || []).map(t => typeof t === 'string' ? t : t[1]).join('').replace(/\s+/g, ' ').trim();
const enFormula = s => s.split('\\(').length !== s.split('\\)').length;
/** Los finales de frase de un texto: ni la inicial de un nombre («M. Lewis») ni un punto dentro de una fórmula. */
const finales = s => [...s.matchAll(/[.?!]\s+(?=[\p{Lu}¿¡\\([])/gu)].filter(m => !/(^|[\s(])\p{Lu}$/u.test(s.slice(0, m.index)) && !enFormula(s.slice(0, m.index))).map(m => m.index + m[0].length);

/** La frase que contiene el tramo `i`: lo que hay entre el punto anterior y el siguiente. */
export function frase(tramos, i) {
  const sale = [tramos[i]];
  for (let j = i - 1; j >= 0; j--) {
    const t = tramos[j], corte = typeof t === 'string' ? finales(t).at(-1) : undefined;
    sale.unshift(corte === undefined ? t : t.slice(corte));
    if (corte !== undefined) break;
  }
  for (let j = i + 1; j < tramos.length; j++) {
    const t = tramos[j], corte = typeof t === 'string' ? finales(t)[0] : undefined;
    sale.push(corte === undefined ? t : t.slice(0, corte));
    if (corte !== undefined) break;
  }
  return sale;
}

/** [{seccion, resultado, obra, punto, frase}], en el orden del texto. Una prueba es de su resultado; lo que no está en ninguno queda con resultado ''. */
export function citasDe(capitulos, obras, resultados) {
  const sale = [];
  function mirar(bloques, seccion, resultado) {
    let ultimo = resultado;
    for (const b of bloques || []) {
      let suyo = resultado;
      if (b.t === 'resultado') suyo = ultimo = resultados.has(b.id) ? b.id : resultado;
      else if (b.t === 'plegable') {
        const de = (b.id || '').replace(/^proof-/, '');
        suyo = resultados.has(de) ? de : ultimo;
      }
      (b.x || []).forEach((t, i) => {
        if (!Array.isArray(t) || t[0] !== 'a' || !t[2]?.startsWith('#')) return;
        const obra = decodeURIComponent(t[2].slice(1));
        if (obras.has(obra)) sale.push({seccion, resultado: suyo, obra, punto: t[3] || '', frase: frase(b.x, i)});
      });
      mirar(b.c, seccion, suyo);
    }
  }
  for (const c of capitulos) mirar(c.bloques, c, '');
  return sale;
}

/** El grafo ya montado, {nodo, n: obras citadas}, o null si el texto no cita ninguna. */
export async function grafoDeCitas(paper, frases) {
  if (!paper.referencias?.length || !paper.vistas.includes('completo')) return null;
  const [texto, referencias] = await Promise.all([datos.completo(paper.slug), datos.referencias(paper.slug)]);
  const resultados = new Map(resultadosDe(paper).map(r => [r.id, r])), obras = new Map(referencias.map(r => [r.id, r]));
  const citas = citasDe(texto.capitulos, obras, resultados);
  if (!citas.length) return null;
  const base = direccion(paper, 'completo'), grupos = new Map(), cruces = new Map();
  for (const c of citas) {
    const {seccion: s} = c, nodo = c.resultado ? `resultado:${c.resultado}` : `texto:${s.id}`;
    if (!grupos.has(s.id)) grupos.set(s.id, {id: `citas-${s.id}`, nombre: `${s.num || ''} ${s.titulo}`.trim(), nodos: new Map()});
    const r = resultados.get(c.resultado), nodos = grupos.get(s.id).nodos;
    if (!nodos.has(nodo)) nodos.set(nodo, {id: nodo, nombre: r ? `${nombre(r)}. ${r.titulo || ''}`.replace(/\. $/, '') : `${s.num ? `§${s.num} · ` : ''}${frases.texto.texto}`});
    const clave = `${nodo} ${c.obra}`;
    if (!cruces.has(clave)) cruces.set(clave, {nodo, otro: `obra:${c.obra}`, enlace: r ? `${base}#${c.resultado}` : `${base}&s=${encodeURIComponent(s.id)}`, citas: [], puntos: new Set()});
    const x = cruces.get(clave);
    x.citas.push({texto: c.frase});
    if (c.punto) x.puntos.add(c.punto);
  }
  const citadas = new Set(citas.map(c => c.obra)), f = Object.fromEntries(Object.entries(frases).map(([k, v]) => [k, v.texto || v.ayuda]));
  const {caja} = montarCruces({
    grupos: [...grupos.values()].map(g => ({...g, nodos: [...g.nodos.values()]})),
    otros: referencias.filter(r => citadas.has(r.id)).map(r => {
      const todo = letras(r.bloques[0]?.x);
      return {id: `obra:${r.id}`, nombre: `[${r.num}] ${todo.length > LARGO && !enFormula(todo.slice(0, LARGO)) ? `${todo.slice(0, LARGO)}…` : todo}`, enlace: `#${r.id}`};
    }),
    cruces: [...cruces.values()].map(c => ({...c, apoyos: c.puntos.size ? [{titulo: f.puntos, filas: [...c.puntos].map(texto => ({texto}))}] : []})),
    frases: f, titulo: f.titulo, enteras: true,
  });
  return {nodo: caja, n: citadas.size};
}
