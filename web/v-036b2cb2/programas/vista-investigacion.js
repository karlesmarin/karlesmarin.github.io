// encaje: web de blueprints (no investigación): la vista «Investigación». Plantilla y estilo en vistas/investigacion.{html,css}; los estados, en signos.json.
// Miré excovery.lemmario (genera la web estática) y lab3d (laboratorios): ninguno pinta una vista en esta aplicación.
import {pieza, hueco} from './plantilla.js';
import * as datos from './datos.js';
import {citados} from './portada.js';
import {citas} from './citas.js';

export async function pintarInvestigacion(zona, {paper, signos, abrir}) {
  const d = await datos.investigacion(paper.slug), estados = signos.investigacion;
  const estado = clave => pieza('investigacion-estado', {clave, ...estados[clave]});
  const caja = pieza('investigacion', {titulo: paper.titulo, entrada: d.entrada}).firstElementChild;
  hueco(caja, 'leyenda').append(...Object.keys(estados).map(estado));
  const indice = d.apartados.map((a, i) => {
    const id = `inv-${i + 1}`, parte = pieza('investigacion-apartado', {id, titulo: a.titulo}).firstElementChild;
    const hijos = a.fichas.map((f, j) => {
      const suyo = `${id}-${j + 1}`, ficha = pieza('investigacion-ficha', {...f, id: suyo, resultados: citados(paper, f.resultados)}).firstElementChild;
      hueco(ficha, 'estado').append(estado(f.estado));
      hueco(parte, 'fichas').append(ficha);
      return {enlace: `#${suyo}`, texto: `${estados[f.estado].signo} ${f.titulo}`};
    });
    hueco(caja, 'apartados').append(parte);
    return {num: '', titulo: a.titulo, enlace: `#${id}`, hijos};
  });
  citas(caja, paper, abrir);
  zona.append(caja);
  return indice;
}
