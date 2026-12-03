// encaje: la comprobación numérica propia de R0098 para comun/pieza.js: ambos lados de la criba de Legendre con
//   Motor.calcular (motor.js, contrastado con SymPy en 606 valores de x) y el conjunto cribado S. Lo que sugiere el
//   catálogo (traductor de fuentes, embudo SOS) no trata esto; es un adaptador de 15 líneas sobre motor.js.
window.Calc = function (x, R) {
  'use strict';
  const r = Motor.calcular(x);
  const P = r.primorial.toString();
  const S = r.sobreviven;
  return {
    filas: [['z = ⌊√x⌋ =', r.z], ['P = z# =', P.length > 14 ? `${P.slice(0, 6)}…(${P.length} ${R.cifras})` : P],
      ['π(x) − π(z) + 1 =', `${r.piX} − ${r.piZ} + 1 = ${r.lhs}`], ['Σ μ(d)⌊x/d⌋ =', r.suma]],
    ok: r.lhs === r.suma,
    detalle: `S = {${S.slice(0, 24).join(', ')}${S.length > 24 ? ', …' : ''}}, |S| = ${S.length}`,
  };
};
