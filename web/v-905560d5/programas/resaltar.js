// encaje: web de blueprints (no investigación, fuera de Excovery). Miré lemmario y la lista de trabajo: ninguno colorea en el navegador.
// Colorea un fichero línea a línea según las reglas de vistas/lenguajes.json. Sin HTML: devuelve tramos [clase, texto].
const escapa = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function lenguaje(lenguajes, ruta) {
  const ext = ruta.split('.').pop().toLowerCase();
  return Object.values(lenguajes).find(l => l.extensiones.includes(ext)) || lenguajes.texto;
}

/** texto -> [[[clase, trozo], …] por línea]. Los comentarios de bloque pueden cruzar líneas y anidarse. */
export function resaltar(texto, l) {
  const [abre, cierra] = l.bloque, palabras = new Set(l.palabras.split(' ')), avisos = new Set(l.aviso.split(' '));
  const piezas = [abre && escapa(abre), cierra && escapa(cierra), l.linea && `${escapa(l.linea)}[^\\n]*`,
    ...l.cadenas.map(c => `${c}(?:\\\\.|[^${c}\\\\\\n])*${c}`), `[\\p{L}_][\\p{L}\\p{N}_'.]*`, '\\d+'].filter(Boolean);
  const re = new RegExp(piezas.join('|'), 'gu');
  const lineas = [[]];
  let hondo = 0, desde = 0;
  const pon = (clase, trozo) => trozo.split('\n').forEach((x, i) => {
    if (i) lineas.push([]);
    if (x) lineas.at(-1).push([clase, x]);
  });
  for (const m of texto.matchAll(re)) {
    const t = m[0], antes = texto.slice(desde, m.index);
    pon(hondo ? 'com' : '', antes);
    desde = m.index + t.length;
    let clase = '';
    if (abre && t === abre && (abre !== cierra || !hondo)) { hondo++; clase = 'com'; }
    else if (cierra && t === cierra && hondo) { hondo--; clase = 'com'; }
    else if (hondo) clase = 'com';
    else if (l.linea && t.startsWith(l.linea)) clase = 'com';
    else if (l.cadenas.includes(t[0])) clase = 'cad';
    else if (avisos.has(t)) clase = 'ojo';
    else if (palabras.has(t)) clase = 'cla';
    else if (/^\d/.test(t)) clase = 'num';
    pon(clase, t);
  }
  pon(hondo ? 'com' : '', texto.slice(desde));
  return lineas;
}
