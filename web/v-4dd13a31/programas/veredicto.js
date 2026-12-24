// encaje: web de blueprints (no investigación). Miré socrates.falsifier y claim-triage: juzgan afirmaciones; esto solo lee lo que ya dijo el programa del lab.
// Qué dice el cálculo de cada afirmación. Las reglas vienen con los datos del lab; aquí no se sabe nada de ningún paper.
// Lo que no se reconoce en el texto queda en «?»: nunca se da por bueno.

/** Devuelve 'si', 'no' o 'sin' (no reconocido) para una regla y el texto del resultado. */
export function fallo(regla, texto) {
  const m = new RegExp(regla.patron).exec(texto);
  if (!m) return 'sin';
  if (regla.minimo !== undefined || regla.maximo !== undefined) {
    const v = Number(m[1]);
    return Number.isNaN(v) ? 'sin' : v >= (regla.minimo ?? -Infinity) && v <= (regla.maximo ?? Infinity) ? 'si' : 'no';
  }
  if (regla.segun) return m[2] === (regla.segun[m[1].trim()] ?? regla.segun['*']) ? 'si' : 'no';
  return m[1] === (regla.vale ?? 'yes') ? 'si' : 'no';
}

const SIGNO = {si: ['✓', '≈'], no: ['✗', '✗'], sin: ['?', '?']};

/** La tira de veredictos; vacía y escondida si no hay resultado (entradas rechazadas). */
export function pintarVeredicto(caja, veredictos, texto, {idioma, t, intentar, cargar}) {
  caja.hidden = !veredictos || !texto;
  if (caja.hidden) return;
  const punto = veredictos.punto && new RegExp(veredictos.punto).exec(texto);
  const titulo = Object.assign(document.createElement('b'), {textContent: punto ? `${t('Checked at')} θ = ${punto[1]}` : t('Checked')});
  const fuera = veredictos.fuera && new RegExp(veredictos.fuera.patron).test(texto);
  // una comprobación «opcional» solo existe cuando el cálculo la hace (fuera de su alcance no se pinta)
  const reglas = fuera ? [] : veredictos.reglas.filter(r => !r.opcional || new RegExp(r.patron).test(texto));
  caja.replaceChildren(titulo, ...reglas.map(r => {
    const f = fallo(r, texto), chip = document.createElement('span');
    chip.className = 'lab-chip';
    chip.dataset.fallo = f;
    chip.dataset.clase = r.exacto ? 'exacto' : 'numerico';
    chip.title = r.exacto ? t('Exact: computed with fractions') : t('Numerical: floating point, an illustration and not a proof');
    chip.textContent = `${SIGNO[f][r.exacto ? 0 : 1]} ${r[idioma] || r.en}`;
    return chip;
  }), Object.assign(document.createElement('small'), {textContent: `✓ ${t('exact')} · ≈ ${t('numerical')}`}));
  if (fuera) titulo.after(Object.assign(document.createElement('span'), {className: 'lab-chip', textContent: veredictos.fuera[idioma] || veredictos.fuera.en}));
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
  const m = /Random trials \((exact fractions|floating point)\): (\d+) cases, seed (\d+), (\d+) within scope, failures by claim: ([\d, -]+)\. First failing case: (.+?)\./.exec(texto);
  if (!m) return null;
  const caso = m[6] === 'none' ? null : Object.fromEntries(m[6].split('; ').map(x => x.split('=')));
  return {exacto: m[1] === 'exact fractions', casos: +m[2], semilla: +m[3], dentro: +m[4], fallos: m[5] === '-' ? [] : m[5].split(', ').map(Number), caso};
}

function pintarPruebas(informe, veredictos, {idioma, t, cargar}) {
  const caja = Object.assign(document.createElement('p'), {className: 'lab-pruebas'});
  const rotas = veredictos.reglas.flatMap((r, i) => informe.fallos[i] ? [`${r[idioma] || r.en}: ${informe.fallos[i]}`] : []);
  caja.dataset.fallo = rotas.length ? 'no' : informe.dentro ? 'si' : 'sin';
  const cuantos = informe.dentro === informe.casos ? '' : `, ${informe.dentro} ${t('within the regions of the paper')}`;
  caja.textContent = `${informe.casos} ${t(informe.exacto ? 'random cases in exact fractions' : 'random cases in floating point')}${cuantos} (${t('seed')} ${informe.semilla}): `
    + (rotas.length ? `✗ ${rotas.join(' · ')}` : informe.dentro ? `${t('none of the claims failed')}. ${t('Evidence, not a proof')}.` : t('nothing to check'));
  if (informe.caso) caja.append(' ', boton(t('Load the first failing case'), () => cargar(informe.caso)));
  return caja;
}
