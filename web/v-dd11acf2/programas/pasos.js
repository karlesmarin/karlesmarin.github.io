// encaje: web de blueprints (no investigación). Miré el catálogo: no hay nada para subir y bajar valores de un formulario; es solo de esta web.
// Subir y bajar números con el ratón: ▲▼ y la rueda. Entiende fracciones (1/2) y listas (mueve el número donde está el cursor).
// Las condiciones salen del rótulo del campo («> 0», «≠ 0», «[0, 1]»): un paso nunca deja un valor que se vaya a rechazar.

const NUMERO = /-?\d+(?:\.\d+)?(?:\/\d+)?/g;
const LISTA = /^\s*-?\d+(?:\.\d+)?(?:\/\d+)?(?:\s*,\s*-?\d+(?:\.\d+)?(?:\/\d+)?)*\s*$/;

const mcd = (a, b) => b ? mcd(b, a % b) : a < 0n ? -a : a;

function fraccion(s) {
  const [arriba, abajo = '1'] = s.split('/'), [ent, dec = ''] = arriba.split('.');
  return [BigInt(ent + dec), BigInt(abajo) * 10n ** BigInt(dec.length)];
}

function escribir(n, d) {
  const g = mcd(n, d) || 1n;
  [n, d] = [n / g, d / g];
  return d === 1n ? `${n}` : `${n}/${d}`;
}

export function condiciones(rotulo) {
  return {positivo: /> ?0/.test(rotulo), noCero: /≠ ?0/.test(rotulo), unidad: /\[0, ?1\]/.test(rotulo)};
}

/** El valor tras un paso. `grande` = paso diez veces mayor (Mayús). Devuelve null si no hay número o el paso no cabe. */
export function mover(texto, cursor, signo, grande, regla) {
  if (!LISTA.test(texto)) return null;
  const hallados = [...texto.matchAll(NUMERO)];
  const m = hallados.find(x => cursor <= x.index + x[0].length) || hallados.at(-1);
  const [n, d] = fraccion(m[0]);
  // el paso: una décima en [0, 1]; si es una fracción, su denominador (1/100 sube de centésima en centésima); si no, 1
  const q = regla.unidad ? 10n : d;
  const [sn, sd] = [(grande ? 10n : 1n) * BigInt(signo), q];
  let [rn, rd] = [n * sd + sn * d, d * sd];
  if (regla.unidad) {
    if (rn < 0n) rn = 0n;
    if (rn > rd) rn = rd;
  }
  if (regla.positivo && rn <= 0n) [rn, rd] = [n, d * 2n];       // bajando cerca de cero se parte por la mitad
  if (regla.noCero && rn === 0n) [rn, rd] = [sn, sd];           // λ salta el cero
  const nuevo = escribir(rn, rd);
  return {texto: texto.slice(0, m.index) + nuevo + texto.slice(m.index + m[0].length), ini: m.index, fin: m.index + nuevo.length};
}

/** Pone los pasos a los campos numéricos de una caja de mandos; `calcular` se llama cuando el ratón se para. */
export function ponerPasos(caja, calcular, {t}) {
  let espera = 0;
  for (const campo of caja.querySelectorAll('.lm-form input[type=text]')) {
    if (!LISTA.test(campo.value)) continue;
    const regla = condiciones(campo.closest('label')?.textContent || '');
    let cursor = 0;
    for (const e of ['click', 'keyup']) campo.addEventListener(e, () => { cursor = campo.selectionStart; });
    const paso = (signo, grande) => {
      const r = mover(campo.value, cursor, signo, grande, regla);
      if (!r) return;
      campo.value = r.texto;
      cursor = r.ini;
      if (r.texto.includes(',')) campo.setSelectionRange(r.ini, r.fin);   // en una lista, que se vea cuál se mueve
      clearTimeout(espera);
      espera = setTimeout(calcular, 350);
    };
    const flechas = Object.assign(document.createElement('span'), {className: 'lab-pasos'});
    for (const [signo, dibujo, nombre] of [[1, '▲', 'Raise'], [-1, '▼', 'Lower']]) {
      const b = Object.assign(document.createElement('button'), {type: 'button', className: 'lab-paso', textContent: dibujo,
        title: `${t(nombre)} (Shift: ×10)`});
      b.addEventListener('mousedown', e => e.preventDefault());          // el cursor se queda en el campo
      b.addEventListener('click', e => { e.preventDefault(); paso(signo, e.shiftKey); });
      flechas.append(b);
    }
    const junto = Object.assign(document.createElement('span'), {className: 'lab-campo'});   // campo y flechas no se separan
    campo.replaceWith(junto);
    junto.append(campo, flechas);
    // la rueda solo actúa en el campo pulsado: si no, robaría el desplazamiento del panel
    campo.addEventListener('wheel', e => {
      if (document.activeElement !== campo) return;
      e.preventDefault();
      paso((e.deltaY || e.deltaX) < 0 ? 1 : -1, e.shiftKey);
    }, {passive: false});
  }
}
