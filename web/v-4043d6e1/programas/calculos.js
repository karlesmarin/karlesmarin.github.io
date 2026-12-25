// encaje: web de blueprints (no investigación). Miré labweb, lab3d y Lemmario: prueban o construyen labs, ninguno traduce su salida; idioma.js solo conoce frases fijas.
// Lo que ESCRIBE el Python de un lab, en el idioma puesto. Las frases son datos (contenido/<slug>/calculos.<idioma>.json): plantillas con {}
// para los valores. El original en inglés se guarda por función: de él se leen los veredictos, nunca de la traducción.

const NO_SE_LEEN = new Set(['kind', 'type', 'marker', 'color']);
const literal = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patron = en => en.split('{}').map(literal).join('(.+?)');

const ENTIDADES = {'&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&amp;': '&'};
const abrir = s => s.replace(/&(?:lt|gt|quot|#39|amp);/g, e => ENTIDADES[e]);
const cerrar = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Devuelve {resultado(objeto, funcion), original(funcion)}; sin frases, los textos quedan como están. */
export function traductorDeCalculos(frases) {
  // las frases largas primero: una corta o con hueco no puede adelantarse a la que la contiene
  const largas = lista => [...(lista || [])].sort((a, b) => b[0].length - a[0].length);
  const enteros = largas(frases?.enteros).map(([en, es]) => [new RegExp(`^${patron(en)}$`), es]);
  const trozos = largas(frases?.trozos).map(([en, es]) => [new RegExp(patron(en), 'g'), es]);
  const originales = new Map();

  const montar = (es, valores) => es.replace(/\{(\d)\}/g, (_, n) => entero(valores[n - 1]));
  function entero(s) {
    for (const [re, es] of enteros) {
      const m = re.exec(s);
      if (m) return montar(es, m.slice(1));
    }
    return s;
  }
  const corrido = s => trozos.reduce((a, [re, es]) => a.replace(re, (...m) => montar(es, m.slice(1))), s);

  function andar(x, clave) {
    if (Array.isArray(x)) return x.map(v => andar(v, clave));
    if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, andar(v, k)]));
    if (typeof x !== 'string' || NO_SE_LEEN.has(clave)) return x;
    if (clave === 'text' || clave === 'error') return corrido(x);
    if (clave === 'svg') return x.replace(/(<text[^>]*>)([^<]+)(?=<\/text>)/g, (_, a, s) => a + cerrar(entero(abrir(s))));
    return entero(x);
  }
  return {
    resultado(r, funcion) {
      originales.set(funcion, r.error ? '' : r.text || '');
      return enteros.length || trozos.length ? andar(r, '') : r;
    },
    original: funcion => originales.get(funcion),
  };
}
