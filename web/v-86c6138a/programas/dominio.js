// encaje: web de blueprints (no investigación): los objetos de un dominio del taller. Miré excovery.formulario y excovery.variaciones (saben de filas y columnas, en Python), blueprints_web.mapas (cruces entre
// listas y grafos de un artículo), excovery.vpd (se cumple: esto es solo leer datos) y excovery.lemmario.lab3d (modelos fijos de un lab): ninguno lee de un fichero qué objetos hay ni cómo se llaman.
// Un dominio es un fichero (formato 2; lo comprueba blueprints_web/taller_dominio.py). Sus objetos son una rejilla de parámetros o una lista con nombre. Todo lo demás habla de ellos por su número de orden, `i`.
export const FORMATO = 2;

/** {forma, parametros, nombres, objetos, rotulo(i), indice(d)}. `forma`: «lista», o cuántos parámetros tiene la rejilla. `nombres`: {id: TeX}, las letras que admite una fórmula. */
export function dominio(D) {
  if (D.formato !== FORMATO) throw new Error(`formato ${D.formato}: ${FORMATO}`);
  const {tipo, parametros, lista, rotulo} = D.objetos, ids = parametros.map(p => p.id), objetos = [];
  if (tipo === 'lista') lista.forEach((x, i) => objetos.push({i, nombre: x.nombre, d: Object.fromEntries(ids.map((k, j) => [k, x.d[j]])), peso: i}));
  else (function anda(j, d) {
    if (j === ids.length) return void objetos.push({i: objetos.length, d, peso: ids.reduce((s, k) => s * d[k], 1)});
    for (let v = parametros[j].desde; v <= parametros[j].hasta; v++) anda(j + 1, {...d, [ids[j]]: v});
  })(0, {});
  const de = o => o.nombre ?? (rotulo ? rotulo.replace(/\{(\w+)\}/g, (_, k) => o.d[k]) : ids.map(k => `${k} = ${o.d[k]}`).join(', '));
  return {
    forma: tipo === 'lista' ? 'lista' : String(ids.length), parametros, objetos,
    nombres: Object.fromEntries(parametros.map(p => [p.id, p.tex || p.id])),
    rotulo: i => de(objetos[i]),
    /** El número de orden del objeto con esos valores; −1 si no está. Solo en una rejilla. */
    indice(d) {
      let i = 0;
      for (const p of parametros) { const v = d[p.id]; if (!(v >= p.desde && v <= p.hasta)) return -1; i = i * (p.hasta - p.desde + 1) + v - p.desde; }
      return i;
    },
  };
}
