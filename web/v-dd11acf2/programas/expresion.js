// encaje: web de blueprints (no investigación). Miré excovery.formulario y excovery.variaciones (evalúan las fichas en Python: con ellas se coteja), cruces.query (busca por huella, en Python),
// la prueba de lector de los labs y formulas.js (solo compone TeX): ninguno calcula en el navegador una fórmula que se escribe a mano.
// Lee una fórmula escrita como en las fichas (el subconjunto de Python que usan) y la calcula. No usa eval: lo que no conoce, no lo acepta.
//   const f = leer('(8*m+1)//3', {m: 'm'});  f.vale({m: 6}) → 16   ·   f.numeros → los enteros que se pueden mover   ·   f.usa → las letras que lleva   ·   f.tex → la fórmula en TeX
// El segundo dato dice qué letras hay y cómo se escriben. Con `entera: false`, las divisiones no se redondean: es la recta que hay debajo de los escalones.
// Lo coteja con Python, ficha a ficha, tests/probar_taller_formulas.py.
const T = a => a > 0 ? a * (a + 1) / 2 : 0;
const comb = (a, b) => { if (b < 0 || b > a) return 0; let r = 1; for (let i = 0; i < b; i++) r = r * (a - i) / (i + 1); return Math.round(r); };
const raiz = x => { let r = Math.floor(Math.sqrt(x)); while (r * r > x) r--; while ((r + 1) * (r + 1) <= x) r++; return r; };
const techo = (m, n) => Math.floor((raiz(8 * T(m) * T(n) + 1) - 1) / 2);
const kmin = (m, n) => { let k = 0; while (comb(m, 2) * comb(n, 2) + comb(k, 2) > k * (m - 1) * (n - 1)) k++; return k; };
// nombre: [cuántos valores lleva (0: los que sean), función, TeX]
const FUNCIONES = {
  T: [1, T, 'T'], comb: [2, comb, ''], techo: [2, techo, '\\mathrm{ceil}'], kmin: [2, kmin, 'k_{\\min}'], min: [0, Math.min, '\\min'], max: [0, Math.max, '\\max'], abs: [1, Math.abs, ''], sqrt: [1, Math.sqrt, ''],
  techo_estricto: [2, (m, n) => { const s = techo(m, n); return T(s) === T(m) * T(n) ? s - 1 : s; }, '\\mathrm{ceil}^{*}'],
};
export const NOMBRES = Object.keys(FUNCIONES);
const resto = (a, b) => a - b * Math.floor(a / b);
const COMPARA = {'>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b, '<': (a, b) => a < b};
const SIGNO = {'>=': '\\ge ', '<=': '\\le ', '==': '=', '!=': '\\ne ', '>': '>', '<': '<'};
const PIEZA = /\s*(?:(\d+)|([A-Za-z_]\w*)|(\*\*|\/\/|[<>=!]=|[-+*/%()[\],<>]))/y;

function piezas(texto) {
  const sale = [];
  PIEZA.lastIndex = 0;
  while (texto.slice(PIEZA.lastIndex).trim()) {
    const desde = PIEZA.lastIndex, m = PIEZA.exec(texto);
    if (!m) throw new SyntaxError(texto.slice(desde).trim()[0]);
    const v = m[1] || m[2] || m[3];
    sale.push({t: m[1] ? 'n' : m[2] ? 'x' : 's', v, a: PIEZA.lastIndex - v.length, b: PIEZA.lastIndex});
  }
  return sale;
}

const caja = (x, minima) => x.p < minima ? `(${x.tex})` : x.tex;       // p: fuerza con que se une; se ponen paréntesis solo si hacen falta

export function leer(texto, nombres, {entera = true} = {}) {
  const p = piezas(texto), numeros = [], usa = new Set();
  let i = 0, lista = 0;
  const es = v => p[i]?.v === v && p[i].t !== 'n';
  const come = v => { if (!es(v)) throw new SyntaxError(p[i]?.v ?? '…'); i++; };
  const si = v => es(v) && Boolean(++i);

  function atomo() {
    const x = p[i++];
    if (!x) throw new SyntaxError('…');
    if (x.t === 'n') {
      const v = Number(x.v);
      if (!lista) numeros.push({v, a: x.a, b: x.b});
      return {f: () => v, tex: x.v, p: 9, numero: v};
    }
    if (x.t === 'x') {
      if (x.v === 'True') return {f: () => true, tex: '', p: 9};
      if (Object.hasOwn(nombres, x.v)) usa.add(x.v);
      if (usa.has(x.v)) return {f: d => d[x.v], tex: nombres[x.v], p: 9};
      const g = Object.hasOwn(FUNCIONES, x.v) && FUNCIONES[x.v];
      if (!g) throw new SyntaxError(x.v);
      come('(');
      const xs = tira(')');
      if (!xs.length || (g[0] && xs.length !== g[0])) throw new SyntaxError(x.v);
      const t = xs.map(y => y.tex);
      return {f: d => g[1](...xs.map(y => y.f(d))), p: 9, tex: x.v === 'comb' ? `\\binom{${t[0]}}{${t[1]}}` : x.v === 'sqrt' ? `\\sqrt{${t[0]}}` : x.v === 'abs' ? `|${t[0]}|` : `${g[2]}(${t.join(',')})`};
    }
    if (x.v === '(' && es('-') && p[i + 1]?.t === 'n' && p[i + 2]?.v === ')') {          // (-2) es un número, no una resta: así se puede mover a los dos lados del cero
      const v = -Number(p[i + 1].v), b = p[i + 2].b;
      i += 3;
      if (!lista) numeros.push({v, a: x.a, b});
      return {f: () => v, tex: String(v), p: 5.5, numero: v};
    }
    if (x.v === '(') {
      const xs = tira(')');
      return xs.length === 1 && !xs.coma ? xs[0] : {varios: xs, tex: `\\{${xs.map(y => y.tex).join(',')}\\}`, p: 9};
    }
    if (x.v === '[') {
      lista++;
      const xs = tira(']');
      lista--;
      return {varios: xs, tex: `[${(xs.length > 6 ? [...xs.slice(0, 3).map(y => y.tex), '\\dots', xs.at(-1).tex] : xs.map(y => y.tex)).join(',')}]`, p: 9};
    }
    throw new SyntaxError(x.v);
  }
  function tira(fin) {
    const xs = [];
    while (!es(fin)) { xs.push(condicional()); if (!si(',')) break; xs.coma = true; }
    come(fin);
    return xs;
  }
  function posfijo() {
    let x = atomo();
    while (si('[')) {
      const de = x, k = condicional();
      come(']');
      if (!de.varios) throw new SyntaxError('[');
      x = {f: d => de.varios[k.f(d)].f(d), tex: `${de.tex}_{${k.tex}}`, p: 9};
    }
    return x;
  }
  function potencia() {
    const x = posfijo();
    if (!si('**')) return x;
    const y = unario();
    return {f: d => x.f(d) ** y.f(d), tex: `{${caja(x, 9)}}^{${y.tex}}`, p: 8};
  }
  function unario() {
    if (!si('-')) return potencia();
    const x = unario();
    if (x.techo) return {f: d => -x.f(d), tex: x.techo, p: 9};
    return {f: d => -x.f(d), tex: `-${caja(x, 6)}`, p: 5.5, opuesto: caja(x, 6), numero: x.numero === undefined ? undefined : -x.numero};
  }
  function producto() {
    let x = unario();
    for (let op; (op = ['*', '//', '/', '%'].find(si));) {
      const a = x, b = unario();
      if (op === '*') {
        const punto = b.numero !== undefined ? '\\cdot ' : a.numero !== undefined ? '' : '\\,';
        x = {f: d => a.f(d) * b.f(d), tex: caja(a, 5.5) + punto + caja(b, 7), p: 6, opuesto: a.opuesto && (a.opuesto === '1' ? b.tex : a.opuesto + punto + caja(b, 7))};
      } else if (op === '//') {
        x = {f: d => (entera ? Math.floor(a.f(d) / b.f(d)) : a.f(d) / b.f(d)), tex: `\\left\\lfloor \\frac{${a.tex}}{${b.tex}}\\right\\rfloor`, p: 9,
          techo: a.opuesto && `\\left\\lceil \\frac{${a.opuesto}}{${b.tex}}\\right\\rceil`};
      } else if (op === '/') x = {f: d => a.f(d) / b.f(d), tex: `\\frac{${a.tex}}{${b.tex}}`, p: 9};
      else x = {f: d => resto(a.f(d), b.f(d)), tex: `${caja(a, 6)} \\bmod ${caja(b, 7)}`, p: 6};
    }
    return x;
  }
  function suma() {
    let x = producto();
    for (let op; (op = ['+', '-'].find(si));) {
      const a = x, b = producto();
      x = op === '+' ? {f: d => a.f(d) + b.f(d), tex: `${a.tex}+${caja(b, 5.6)}`, p: 5} : {f: d => a.f(d) - b.f(d), tex: `${a.tex}-${caja(b, 5.6)}`, p: 5};
    }
    return x;
  }
  function compara() {
    const x = suma();
    if (si('in')) {
      const b = suma();
      if (!b.varios) throw new SyntaxError('in');
      return {f: d => { const v = x.f(d); return b.varios.some(y => y.f(d) === v); }, tex: `${x.tex}\\in ${b.tex}`, p: 4};
    }
    const xs = [x], ops = [];
    for (let op; (op = Object.keys(COMPARA).find(si));) { ops.push(op); xs.push(suma()); }
    if (!ops.length) return x;
    return {f: d => ops.every((op, k) => COMPARA[op](xs[k].f(d), xs[k + 1].f(d))), tex: xs.map((y, k) => y.tex + (ops[k] ? SIGNO[ops[k]] : '')).join(''), p: 4};
  }
  function junta(palabra, abajo, tex, fuerza, une) {
    let x = abajo();
    while (si(palabra)) { const a = x, b = abajo(); x = {f: d => une(a.f(d), () => b.f(d)), tex: `${caja(a, fuerza)}${tex}${caja(b, fuerza)}`, p: fuerza}; }
    return x;
  }
  const y = () => junta('and', compara, ',\\ ', 3, (a, b) => a && b());
  const o = () => junta('or', y, '\\ \\vee\\ ', 2, (a, b) => a || b());
  function condicional() {
    const x = o();
    if (!si('if')) return x;
    const c = o();
    come('else');
    const z = condicional();
    return {f: d => (c.f(d) ? x.f(d) : z.f(d)), tex: x.numero === 1 && z.numero === 0 ? `[${c.tex}]` : `(${x.tex}\\ [${c.tex}],\\ ${z.tex})`, p: 9};
  }

  const x = condicional();
  if (i < p.length || x.varios) throw new SyntaxError(p[i]?.v ?? '(');
  return {vale: x.f, tex: x.tex, numeros, texto, usa};
}

/** La fórmula con otros valores en sus números: `cambios` es {posición en f.numeros: valor}. */
export function conNumeros(f, cambios) {
  let t = f.texto;
  for (let k = f.numeros.length - 1; k >= 0; k--) if (k in cambios) t = t.slice(0, f.numeros[k].a) + (cambios[k] < 0 ? `(${cambios[k]})` : cambios[k]) + t.slice(f.numeros[k].b);
  return t;
}
