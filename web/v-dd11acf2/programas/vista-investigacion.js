// encaje: web de blueprints (no investigación): la vista «Investigación». Plantilla y estilo en vistas/investigacion.{html,css}; los estados y las pestañas, en signos.json.
// Miré excovery.lemmario (genera la web estática) y lab3d (laboratorios): ninguno pinta una vista en esta aplicación.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {citados} from './portada.js';
import {citas} from './citas.js';
import {filtroEstados} from './filtro-estados.js';
import {bloquePestanas} from './bloque-pestanas.js';
import {ramasSiHay, conexionesSiHay, formulasSiHay} from './ramas-paper.js';
import {grafoDeCitas} from './citas-obras.js';
import {bloqueVistas} from './bloque-vistas.js';
import {grafoFormulas} from './grafo-formulas.js';

/** Una pestaña por entrada de signos.pestanas que tenga fichas en este paper: el estado de cada ficha dice en cuál va. */
export async function pintarInvestigacion(zona, {paper, signos, abrir}) {
  const d = await datos.investigacion(paper.slug), indice = [], partes = [];
  const caja = pieza('investigacion', {titulo: paper.titulo, entrada: d.entrada}).firstElementChild;
  for (const p of signos.pestanas.filter(x => x.estados)) {
    const estados = signos[p.estados], panel = pieza('investigacion-parte').firstElementChild, filtro = pieza('investigacion-parte').firstElementChild;
    let n = 0;
    for (const a of d.apartados) {
      const fichas = a.fichas.filter(f => f.estado in estados);
      if (!fichas.length) continue;
      const id = `inv-${indice.length + 1}`, apartado = pieza('investigacion-apartado', {id, titulo: a.titulo, ayuda: signos.apartados.find(x => x.texto === a.titulo)?.ayuda}).firstElementChild;
      const hijos = fichas.map((f, j) => {
        const suyo = `${id}-${j + 1}`, ficha = pieza('investigacion-ficha', {...f, id: suyo, resultados: citados(paper, f.resultados)}).firstElementChild;
        hueco(ficha, 'estado').append(pieza('investigacion-estado', {clave: f.estado, ...estados[f.estado]}));
        hueco(apartado, 'fichas').append(ficha);
        return {enlace: `#${suyo}`, texto: `${estados[f.estado].signo} ${f.titulo}`};
      });
      n += fichas.length;
      panel.append(apartado);
      indice.push({num: '', titulo: a.titulo, enlace: `#${id}`, hijos});
    }
    if (!n) continue;
    filtro.append(...filtroEstados(panel, estados, {ficha: '.investigacion-ficha', parte: ':scope > .tarjeta'}));
    partes.push({...p, n, nodos: [filtro, panel]});
  }
  // Lean y los programas del suplemento: una pestaña cada uno, solo si el paper tiene algo que poner
  const v = await datos.verificacion(paper.slug).catch(e => { console.warn('verificacion:', e.message); return {lean: [], programas: []}; });
  const resultado = id => { try { return citados(paper, [{id}])[0]; } catch { return {enlace: '', nombre: id, titulo: []}; } };
  if (v.lean.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'lean');
    const lean = v.lean.map((x, i) => ({...x, ...resultado(x.resultado), ancla: `inv-lean-${i + 1}`,
      decl: x.decl.map(d => ({...d, sinAtlas: !d.atlas, corto: d.commit.slice(0, 7), axiomas: d.axiomas.join(', '), otros: d.estandar ? '' : d.axiomas.join(', ')}))}));
    const sin = v.sin_formalizar.map(x => ({...x, ...resultado(x.resultado)}));
    partes.push({...ficha, n: lean.length, nodos: [pieza('investigacion-lean', {lean, sin}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${lean[0].ancla}`, hijos: lean.map(x => ({enlace: `#${x.ancla}`, texto: x.nombre}))});
  }
  if (v.programas.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'programas');
    const programas = v.programas.map((x, i) => ({...x, ancla: `inv-programa-${i + 1}`}));
    partes.push({...ficha, n: programas.length,
      nodos: [pieza('investigacion-programas', {...v.suplemento, sinZenodo: !v.suplemento.zenodo, programas}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${programas[0].ancla}`, hijos: programas.map(x => ({enlace: `#${x.ancla}`, texto: x.fichero}))});
  }
  // los nexos: todos, los mismos que en el panel y en la Historia, también los que ningún otro paper comparte todavía
  const cruces = (await ramasSiHay(paper.slug)).map(r => ({...r, ancla: `inv-rama-${r.n}`}));
  if (cruces.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'cruces');
    partes.push({...ficha, n: cruces.length,
      nodos: [pieza('investigacion-cruces', {suyas: cruces}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${cruces[0].ancla}`, hijos: cruces.map(r => ({enlace: `#${r.ancla}`, texto: r.nombre}))});
  }
  // las fórmulas del paper que se unen con otra fórmula, y cómo se comprobó cada unión
  const dicen = x => ({...x, origen: `(${signos.origenes[x.origen].texto})`});
  // dos apartados (Carles, 29-dic): las uniones con fórmulas nuestras y las uniones con fórmulas de otros autores (referencias y clásicas)
  const formulas = (await formulasSiHay(paper.slug)).map((f, i) => {
    const uniones = f.uniones.map(u => ({...dicen(u), ...signos.formulas[u.tipo], suya: u.origen === 'nuestro'}));
    return {...dicen(f), ancla: `inv-formula-${i + 1}`, uniones, nuestras: uniones.filter(u => u.suya), ajenas: uniones.filter(u => !u.suya)};
  });
  // las principales, de todos los papers; debajo, las que se unen con otra. Si no se pueden leer, la vista sigue sin ellas
  const principales = ((await datos.formulasPrincipales().catch(e => { console.warn('formulas-principales:', e.message); return {}; }))[paper.slug] || [])
    .map((f, i) => ({...f, ancla: `inv-principal-${i + 1}`, latex: f.latex.map(x => ({x})), de: citados(paper, f.resultados)}));
  const delante = principales.length ? [pieza('investigacion-principales', {principales, sinUniones: !formulas.length}).firstElementChild] : [];
  const suIndice = principales.map(f => ({enlace: `#${f.ancla}`, texto: f.titulo || f.de.map(r => r.nombre).join(' · ')}));
  if (principales.length && !formulas.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'formulas');
    partes.push({...ficha, n: principales.length, nodos: delante});
    indice.push({num: '', titulo: ficha.texto, enlace: suIndice[0].enlace, hijos: suIndice});
  }
  if (formulas.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'formulas'), {recuento, coincidencias = [], cadenas = []} = await datos.redFormulas().catch(() => ({}));
    // todas las coincidencias en que entra una fórmula del paper, también las que son casualidad; y lo que sale de encadenar desigualdades con alguna suya
    const suyas = coincidencias.filter(c => [c.a.slug, c.b.slug].includes(paper.slug)).map(c => ({...c, ...signos.coincidencias[c.veredicto], medida: c.forma, sinMedir: !c.forma,
      unaNombre: c.a.nombre, unaLatex: c.a.latex, otraNombre: c.b.nombre, otraLatex: c.b.latex}));
    const encadenadas = cadenas.filter(c => c.de.includes(paper.slug)).map(c => ({...c, abajo: c.fuentes[0], arriba: c.fuentes[1], sinBuscar: !c.publicada}));
    // lo mismo en fichas o en grafo (Carles, 29-dic)
    partes.push({...ficha, n: principales.length + formulas.length, nodos: [bloqueVistas({principales: delante[0] ?? null, cuentas: {principales: principales.length, fichas: formulas.length}, fichas: pieza('investigacion-formulas', {formulas, ...recuento, suyas, encadenadas}).firstElementChild,
      grafo: ({verFicha}) => grafoFormulas({formulas, signos, slug: paper.slug, verFicha})})]});
    indice.push({num: '', titulo: ficha.texto, enlace: (suIndice[0] ?? {enlace: `#${formulas[0].ancla}`}).enlace, hijos: [...suIndice, ...formulas.map(f => ({enlace: `#${f.ancla}`, texto: f.nombre}))]});
  }
  // los papers nuestros con los que conecta: porque se citan o porque comparten un nexo
  const papers = (await conexionesSiHay(paper.slug)).map((x, i) => ({...x, ancla: `inv-paper-${i + 1}`}));
  if (papers.length) {
    const ficha = signos.pestanas.find(x => x.clave === 'papers');
    partes.push({...ficha, n: papers.length, nodos: [pieza('investigacion-papers', {papers}).firstElementChild]});
    indice.push({num: '', titulo: ficha.texto, enlace: `#${papers[0].ancla}`, hijos: papers.map(x => ({enlace: `#${x.ancla}`, texto: x.titulo}))});
  }
  // la bibliografía, unida a los resultados y al texto que la citan; si no se puede leer, la vista sigue sin ella
  const grafo = await grafoDeCitas(paper, signos.citas).catch(e => { console.warn('citas:', e.message); return null; });
  if (grafo) {
    const hoja = pieza('investigacion-citas').firstElementChild;
    hueco(hoja, 'grafo').append(grafo.nodo);
    partes.push({...signos.pestanas.find(x => x.clave === 'citas'), n: grafo.n, nodos: [hoja]});
  }
  if (partes.length > 1) hueco(caja, 'apartados').append(bloquePestanas(partes));
  else for (const {nodos: [filtro, panel]} of partes) {               // con una sola parte no hay nada que elegir
    if (!panel) { hueco(caja, 'apartados').append(filtro); continue; }  // una hoja sin filtro (Lean, programas, nexos…)
    hueco(caja, 'filtro').append(filtro);
    hueco(caja, 'apartados').append(panel);
  }
  citas(caja, paper, abrir);
  zona.append(caja);
  return indice;
}
