// encaje: web de blueprints (no investigación). Miré sitecheck y el lemmario de Excovery: revisan y construyen las páginas
// publicadas; esto cuenta en el navegador los resultados que ya trae paper.json, iguales para todos. Forma en vistas/cuentas.html.
import {pieza} from './plantilla.js';
import {resultadosDe} from './resultado.js';

export function cuentas(paper, signos) {
  const todos = resultadosDe(paper);
  const con = (sistema, alcance) => todos.filter(r => r.comprobado.some(c => c.sistema === sistema && c.alcance === alcance)).length;
  // «solo escrito» se cuenta entre lo que se demuestra: una definición o una pregunta no esperan comprobación
  const escrito = todos.filter(r => signos.resultados[r.tipo]?.familia === 'demostrado' && !r.comprobado.length).length;
  const n = {resultados: todos.length, lean: con('lean', 'total'), lean_parte: con('lean', 'parcial'), mathlib: con('lean', 'ajeno'),
    isabelle: con('isabelle', 'total'), isabelle_parte: con('isabelle', 'parcial'), agda: con('agda', 'total'),
    programa: todos.filter(r => r.comprobado.some(c => c.sistema === 'program')).length, escrito};
  const caja = pieza('cuentas').firstElementChild;
  caja.append(...signos.cuentas.filter(c => n[c.clave]).map(c => pieza('cuenta', {tono: c.tono, n: String(n[c.clave]), texto: c.texto})));
  return caja;
}
