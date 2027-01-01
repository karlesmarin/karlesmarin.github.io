// encaje: web de blueprints (no investigación): el juicio de una fórmula contra lo que se sabe, en el navegador. Miré excovery.variaciones (su `juzga` es el mismo juicio en Python: con él se coteja en
// tests/probar_taller_formulas.py), excovery.formulario (calcula el cuadro: de ahí vienen los datos), excovery.vpd (se cumple) y la prueba de lector de los labs: ninguno juzga en la página mientras se mueve un mando.
// Recorre los objetos de un dominio (dominio.js); no sabe qué son, ni cómo se enseñan.
import {conNumeros, leer} from './expresion.js';

/** «si»: se deduce de lo que se sabe; «no»: lo contradice; «?»: no se decide. `inf` y `sup`, null si no hay cota. La fórmula vale entre v y w (lo mismo, si solo lleva parámetros). */
export function juzga(rel, v, inf, sup, w = v) {
  if (Number.isNaN(v) || (v === w && !Number.isFinite(v))) return 'no';
  if (rel === '=') return (inf !== null && inf > w) || (sup !== null && sup < v) ? 'no' : inf === v && sup === v && v === w ? 'si' : '?';
  if (rel === '>=') return inf !== null && inf >= w ? 'si' : sup !== null && sup < v ? 'no' : '?';
  return sup !== null && sup <= v ? 'si' : inf !== null && inf > w ? 'no' : '?';
}

const NADA = [-Infinity, Infinity], TOPE_CASOS = 400;
/** Entre qué valores está la fórmula en un objeto. Si lleva otras magnitudes, se calcula con todos los valores (enteros) que pueden tener allí: es exacto, sin suponer que la fórmula crece.
 *  Los toma por separado, sin las relaciones que haya entre ellas: puede decir «no se decide» de algo que esas relaciones deciden, pero nunca al revés. */
export function rango(f, d, i, q) {
  f.otras ??= [...f.usa].filter(k => !(k in d));
  if (!f.otras.length) { const v = f.vale(d); return [v, v]; }
  let ds = [{...d}];
  for (const k of f.otras) {
    const {inf, sup} = q.de(k), a = inf[i], b = sup[i];
    if (a === null || b === null || (a !== b && !(Number.isInteger(a) && Number.isInteger(b))) || ds.length * (b - a + 1) > TOPE_CASOS) return NADA;
    ds = ds.flatMap(x => a === b ? [{...x, [k]: a}] : Array.from({length: b - a + 1}, (_, j) => ({...x, [k]: a + j})));
  }
  const vs = ds.map(f.vale);
  return vs.every(Number.isFinite) ? [Math.min(...vs), Math.max(...vs)] : NADA;
}

/** Lo que se sabe de una magnitud: {inf, sup}, una cota por objeto; sin una obra, si se pide. `pierde`: cuántas cotas cambian al quitarla. */
export function cotasDe(datos, mag, sin) {
  const q = {inf: [...datos.cotas[mag].inf], sup: [...datos.cotas[mag].sup]};
  let pierde = 0;
  for (const [g, l, i, v] of datos.sin?.[sin]?.cambios || []) if (g === mag) { q[l][i] = v; pierde++; }
  const mas = {[mag]: q};
  return {...q, pierde, de: k => mas[k] ||= cotasDe(datos, k, sin)};           // `de`: lo que se sabe de otra magnitud, sin la misma obra
}

/** Los objetos en que la condición se cumple, con el valor de la fórmula, lo que se sabe y el juicio: {i, d, v, entre, inf, sup, r}. `v` es NaN si la fórmula no tiene un valor único; `entre`, de cuál a cuál. */
export function juicios(f, cond, rel, q, objetos) {
  const sale = [];
  for (const {i, d, peso} of objetos) {
    if (!cond.vale(d)) continue;
    const [v, w] = rango(f, d, i, q), inf = q.inf[i], sup = q.sup[i];
    sale.push({i, d, peso, v: v === w ? v : NaN, entre: [v, w], inf, sup, r: juzga(rel, v, inf, sup, w)});
  }
  return sale;
}

export const LADO = 25;          // el mapa: 25 valores de cada número
/** Desde qué valor va el eje de un número: centrado en el publicado. */
export const desde = v => v - (LADO - 1) / 2;

/** La fórmula de un cuadro (a, b) del mapa, o de un cubo (a, b, c), como texto. Si dos ejes son el mismo número, manda el primero. */
export function enCuadro(f, ejes, base, ...pos) {
  const cambios = {};
  for (let k = pos.length - 1; k >= 0; k--) cambios[ejes[k]] = desde(base[ejes[k]]) + pos[k];
  return conNumeros(f, cambios);
}

/** Como el mapa, con tres números: {vivos, sabidos}, cada fórmula [a, b, c]. Va por capas y deja respirar a la página; null si `sigue()` dice que ya no hace falta. */
export async function cubo(f, cond, rel, q, objetos, ejes, base, nombres, sigue) {
  const donde = juicios(f, cond, rel, q, objetos), vivos = [], sabidos = [];
  for (let c = 0; c < LADO; c++) {
    for (let b = 0; b < LADO; b++) for (let a = 0; a < LADO; a++) {
      const g = leer(enCuadro(f, ejes, base, a, b, c), nombres);
      let duda = false;
      if (donde.every(x => { const [v, w] = rango(g, x.d, x.i, q), r = juzga(rel, v, x.inf, x.sup, w); duda ||= r === '?'; return r !== 'no'; })) (duda ? vivos : sabidos).push([a, b, c]);
    }
    await new Promise(si => setTimeout(si));
    if (!sigue()) return null;
  }
  return {vivos, sabidos};
}

/** Todas las fórmulas de la misma forma, moviendo dos de sus números: {no, duda, si} de cada una, y qué objeto convendría calcular.
 *  Dos fórmulas que dicen lo mismo en todos los objetos cuentan una sola vez al buscarlo: `distintas`. */
export function mapa(f, cond, rel, q, objetos, ejes, base, nombres) {
  const donde = juicios(f, cond, rel, q, objetos), sale = [], distintas = new Map();
  let vivas = 0;
  for (let b = 0; b < LADO; b++) for (let a = 0; a < LADO; a++) {
    const g = leer(enCuadro(f, ejes, base, a, b), nombres), x = {a, b, no: 0, duda: 0, si: 0}, vs = [];
    for (const c of donde) {
      const v = rango(g, c.d, c.i, q), r = juzga(rel, v[0], c.inf, c.sup, v[1]);
      x[r === '?' ? 'duda' : r]++;
      vs.push(v);
    }
    sale.push(x);
    if (!x.no && x.duda) { vivas++; distintas.set(vs.join(';'), vs); }
  }
  // el objeto que más descarta de las que siguen vivas: la media entre los valores que aún puede tener, y entre cuántas y cuántas
  const unas = [...distintas.values()], caen = (j, inf, sup) => unas.reduce((s, vs) => s + (juzga(rel, vs[j][0], inf, sup, vs[j][1]) === 'no'), 0);
  let mejor = null, bit = null;
  donde.forEach((c, j) => {
    if (c.inf === null || c.sup === null || c.inf === c.sup || c.sup - c.inf > 60) return;
    const ks = [];
    for (let w = c.inf; w <= c.sup; w++) ks.push(caen(j, w, w));
    const media = ks.reduce((s, k) => s + k, 0) / ks.length;
    if (media > (mejor?.media || 0) || (mejor && media === mejor.media && c.peso < mejor.peso)) mejor = {i: c.i, peso: c.peso, media, k0: Math.min(...ks), k1: Math.max(...ks)};
    // y sin llegar al valor: ¿es como mucho t? La pregunta de sí o no que más descarta en el peor de los casos
    if (c.sup - c.inf > 1 && c.sup - c.inf <= 12) for (let t = c.inf; t < c.sup; t++) {
      const si = caen(j, c.inf, t), no = caen(j, t + 1, c.sup), peor = Math.min(si, no);
      if (peor > (bit?.peor || 0) || (bit && peor === bit.peor && c.peso < bit.peso)) bit = {i: c.i, peso: c.peso, t, si, no, peor};
    }
  });
  return {puntos: sale, mejor, bit, vivas, distintas: unas.length, sabidas: sale.filter(x => !x.no && !x.duda).length, muertas: sale.filter(x => x.no).length, tamanos: donde.length};
}

/** ¿Es raro que esta fórmula aguante? Entre todas las (a·x + b) // c igual de sencillas o más (a + |b| + c; dos que dan los mismos valores cuentan una vez), cuántas dicen al menos lo mismo
 *  sin que nada las contradiga. `casos`: [{x, v, inf, sup}] de una sola línea de objetos. null: menos de cinco, o no es de esa forma. La cuenta de sencillas es la de excovery.rareza, y con ella se coteja. */
export function rareza(casos, rel, tope = 60) {
  if (casos.length < 5 || casos.some(c => !Number.isInteger(c.v) || !Number.isFinite(c.x))) return null;
  const vistas = new Set(), alMenos = rel === '>=' ? (w, v) => w >= v : rel === '<=' ? (w, v) => w <= v : () => true;
  let aguantan = 0, forma = null;
  for (let k = 2; k <= tope && !forma; k++) for (let a = 1; a < k; a++) for (let c = 1; c <= k - a; c++) {
    const r = k - a - c;
    for (const b of r ? [r, -r] : [0]) {
      const vs = casos.map(y => Math.floor((a * y.x + b) / c)), clave = vs.join();
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      if (casos.every((y, i) => alMenos(vs[i], y.v) && juzga(rel, vs[i], y.inf, y.sup) !== 'no')) aguantan++;
      if (!forma && casos.every((y, i) => vs[i] === y.v)) forma = [a, b, c];
    }
  }
  return forma && {forma, iguales: vistas.size, aguantan};
}

/** Cada magnitud contra cada otra: en cuántos objetos son iguales (si), distintas (no) o no se sabe (duda), y el primer objeto en que se ve que difieren. */
export function cruces(datos, sin, objetos) {
  const ids = datos.magnitudes.map(m => m.id), q = Object.fromEntries(ids.map(k => [k, cotasDe(datos, k, sin)])), sale = [];
  ids.forEach((a, x) => ids.slice(x + 1).forEach(b => {
    const n = {a, b, si: 0, no: 0, duda: 0, primero: null};
    for (const {i, peso} of objetos) {
      const r = q[a].inf[i] === null || q[a].sup[i] === null ? '?' : juzga('=', q[a].inf[i], q[b].inf[i], q[b].sup[i], q[a].sup[i]);
      n[r === '?' ? 'duda' : r]++;
      if (r === 'no' && !(n.primero?.peso <= peso)) n.primero = {i, peso};
    }
    sale.push(n);
  }));
  return sale;
}
