import {t} from './idioma.js';
// Las partes de un resultado (en llano, enunciado, prueba, lo demás). Las usan la vista Blueprint y el panel.
import {pieza, hueco} from './plantilla.js';
import {pintar} from './bloques.js';
import * as datos from './datos.js';

export const nombre = r => `${t(r.tipo).replace(/^./, c => c.toUpperCase())} ${r.num}`.trim();

export const resultadosDe = paper => paper.secciones.flatMap(s => s.resultados);

export function etiquetas(r, signos) {
  const v = r.comprobado.map(c => {
    const s = signos.comprobado[c.sistema], a = signos.alcance[c.alcance];
    return {signo: a.signo, texto: s.texto + a.sufijo, color: s.color, alcance: c.alcance, ayuda: `${s.texto}: ${a.ayuda}`};
  });
  if (r.escrito && !v.length) v.push(signos.escrito);
  if (r.explicacion) v.push(signos.explicacion);
  return v.map(e => pieza('etiqueta', e));
}

export async function partes(slug, id) {
  const de = (await datos.textos(slug))[id] || [], f = document.createDocumentFragment();
  if (!de.some(p => p.parte === 'enunciado')) f.append(pieza('parte-falta'));
  for (const p of de) {
    const e = pieza(`parte-${p.parte}`);
    if (p.nota) hueco(e, 'nota').textContent = `(${p.nota})`;
    hueco(e, 'cuerpo').append(pintar(p.bloques));
    f.append(e);
  }
  return f;
}
