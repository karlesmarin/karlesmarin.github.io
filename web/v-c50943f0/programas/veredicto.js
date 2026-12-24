// encaje: web de blueprints (no investigación). Miré socrates.falsifier y claim-triage: juzgan afirmaciones; esto solo lee lo que ya dijo el programa del lab.
// Qué dice el cálculo de cada afirmación. Las reglas vienen con los datos del lab; aquí no se sabe nada de ningún paper.
// Lo que no se reconoce en el texto queda en «?»: nunca se da por bueno.

/** Devuelve 'si', 'no' o 'sin' (no reconocido) para una regla y el texto del resultado. */
export function fallo(regla, texto) {
  const m = new RegExp(regla.patron).exec(texto);
  if (!m) return 'sin';
  if (regla.minimo !== undefined) {
    const v = Number(m[1]);
    return Number.isNaN(v) ? 'sin' : v >= regla.minimo ? 'si' : 'no';
  }
  if (regla.segun) return m[2] === (regla.segun[m[1].trim()] ?? regla.segun['*']) ? 'si' : 'no';
  return m[1] === 'yes' ? 'si' : 'no';
}

const SIGNO = {si: ['✓', '≈'], no: ['✗', '✗'], sin: ['?', '?']};

/** La tira de veredictos; vacía y escondida si no hay resultado (entradas rechazadas). */
export function pintarVeredicto(caja, veredictos, texto, {idioma, t, intentar, cargar}) {
  caja.hidden = !veredictos || !texto;
  if (caja.hidden) return;
  const punto = veredictos.punto && new RegExp(veredictos.punto).exec(texto);
  const titulo = Object.assign(document.createElement('b'), {textContent: punto ? `${t('Checked at')} θ = ${punto[1]}` : t('Checked')});
  caja.replaceChildren(titulo, ...veredictos.reglas.map(r => {
    const f = fallo(r, texto), chip = document.createElement('span');
    chip.className = 'lab-chip';
    chip.dataset.fallo = f;
    chip.dataset.clase = r.exacto ? 'exacto' : 'numerico';
    chip.title = r.exacto ? t('Exact: computed with fractions') : t('Numerical: floating point, an illustration and not a proof');
    chip.textContent = `${SIGNO[f][r.exacto ? 0 : 1]} ${r[idioma] || r.en}`;
    return chip;
  }), Object.assign(document.createElement('small'), {textContent: `✓ ${t('exact')} · ≈ ${t('numerical')}`}));
  if (intentar) caja.append(boton(`🎲 ${t('Try to break it')} (${veredictos.prueba.casos})`, intentar));
  const informe = leerPruebas(texto);
  if (informe) caja.append(pintarPruebas(informe, veredictos, {idioma, t, cargar}));
}

const boton = (rotulo, al) => {
  const b = Object.assign(document.createElement('button'), {type: 'button', className: 'boton-casa lab-romper', textContent: rotulo});
  b.addEventListener('click', al);
  return b;
};

/** El informe de las pruebas al azar tal como lo escribe el programa, o null si no se ha pedido. */
export function leerPruebas(texto) {
  const m = /Random trials \(exact fractions\): (\d+) cases, seed (\d+), failures by claim: ([\d, ]+)\. First failing case: (.+?)\./.exec(texto);
  if (!m) return null;
  const caso = m[4] === 'none' ? null : Object.fromEntries(m[4].split(', ').map(x => x.split('=')));
  return {casos: +m[1], semilla: +m[2], fallos: m[3].split(', ').map(Number), caso};
}

function pintarPruebas(informe, veredictos, {idioma, t, cargar}) {
  const caja = Object.assign(document.createElement('p'), {className: 'lab-pruebas'});
  const rotas = veredictos.reglas.flatMap((r, i) => informe.fallos[i] ? [`${r[idioma] || r.en}: ${informe.fallos[i]}`] : []);
  caja.dataset.fallo = rotas.length ? 'no' : 'si';
  caja.textContent = `${informe.casos} ${t('random cases in exact fractions')} (${t('seed')} ${informe.semilla}): `
    + (rotas.length ? `✗ ${rotas.join(' · ')}` : `${t('none of the claims failed')}. ${t('Evidence, not a proof')}.`);
  if (informe.caso) caja.append(' ', boton(t('Load the first failing case'), () => cargar(informe.caso)));
  return caja;
}
