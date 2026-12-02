(function () {
  'use strict';
  const T = window.T || ((e) => e);
  const TH = `<span class="b th">${T('THEOREM', 'TEOREMA')}</span>`, CE = `<span class="b ce">${T('CERTIFIED', 'CERTIFICADO')}</span>`, OB = `<span class="b ob">${T('OBSERVED', 'OBSERVADO')}</span>`;
  const $ = id => document.getElementById(id);
  const ceros = (n, g) => HRV.raicesE(n, g);
  const enC = zs => zs.filter(([a, b]) => Math.abs(Math.hypot(a, b) - 1) < 1e-8);
  const reales = zs => zs.filter(([, b]) => Math.abs(b) < 1e-9);
  const f3 = v => { const s = (Math.round(v * 1000) / 1000).toString(); return window.LANG === 'es' ? s.replace('.', ',') : s; };
  const ang = ([a, b]) => { let f = Math.atan2(b, a); if (f < 0) f += 2 * Math.PI; return f; };
  const enArcos = z => { const f = ang(z), e = 1e-9; return (f >= Math.PI / 3 - e && f <= 2 * Math.PI / 3 + e) || (f >= 4 * Math.PI / 3 - e && f <= 5 * Math.PI / 3 + e); };
  function logB(a, b) {
    const m2 = Math.hypot(a * a - b * b - 1, 2 * a * b), mq = Math.hypot(a, b);
    return [Math.log(m2), Math.log(mq * m2), Math.log(mq * Math.hypot(a - 1, b)), Math.log(mq * Math.hypot(a + 1, b))];
  }
  function peorHueco(zs, g) { let m = 0, cual = 0; for (const [a, b] of zs) { const o = logB(a, b).map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]); if (o[0][0] - o[1][0] > m) { m = o[0][0] - o[1][0]; cual = o[0][1]; } } return [(2 * g - 2) * m, cual]; }
  const NOM = [T('Steinberg, q²−1', 'Steinberg, q²−1'), T('1-dim. characters, q(q²−1)', 'caracteres de dimensión 1, q(q²−1)'), T('principal series, q(q−1)', 'serie principal, q(q−1)'), T('cuspidal, q(q+1)', 'cuspidal, q(q+1)')];
  const li = xs => '<ul>' + xs.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  const circPred = g => g % 3 === 1 ? (2 * g + 10) / 3 : g % 3 === 2 ? (2 * g + 2) / 3 : (2 * g - 6) / 3;

  function paisaje(P) {
    const n = P.n, g = P.g, zs = ceros(n, g), D = zs.length, r = 2 * g - 2, Cz = enC(zs), C = Cz.length, Rr = reales(zs), O = D - C - Rr.length;
    const x = [];
    if (n === 2) {
      const rho = Math.max(...Rr.map(([a]) => Math.abs(a))), fuera = Cz.filter(z => !enArcos(z)).length;
      x.push(T(`<b>Degree ${D} = 6(g − 1) = dim M̃₂</b>, so there are ${D} zeros: <b>${Rr.length}</b> real, <b>${C}</b> on |q| = 1 and <b>${O}</b> elsewhere.`,
        `<b>Grado ${D} = 6(g − 1) = dim M̃₂</b>, así que hay ${D} ceros: <b>${Rr.length}</b> reales, <b>${C}</b> en |q| = 1 y <b>${O}</b> en el resto.`));
      x.push(T(`<b>Symmetry.</b> Ẽ₂ is even (every term of (1.1.3) is, since r = ${r} is even), palindromic (curious Poincaré duality, HRV (3.5.12)) and has real coefficients. So the zeros come in orbits of 8: z, −z, z̄, 1/z, … ${TH}`,
        `<b>Simetría.</b> Ẽ₂ es par (lo es cada término de (1.1.3), porque r = ${r} es par), palindrómico (dualidad de Poincaré curiosa, HRV (3.5.12)) y de coeficientes reales. Así que los ceros van en órbitas de 8: z, −z, z̄, 1/z, … ${TH}`));
      x.push(T(`<b>Why the zeros lie on the white borders.</b>
        <ul>
          <li>Ẽ₂ = A<sup>r</sup> + B<sup>r</sup> − ½C<sup>r</sup> − ½D<sup>r</sup>, with r = ${r}.</li>
          <li>At a zero, the largest term cannot exceed the sum of the other three. The coefficients are 1, 1, ½, ½, so (second/largest)<sup>r</sup> ≥ 1/5.</li>
          <li>Hence the gap between the two largest log|terms| is at most log 5 / r = <b>${f3(Math.log(5) / r)}</b>. ${TH}</li>
          <li>As g grows the zeros are squeezed onto the curves where two character types tie: the white borders.</li>
        </ul>`,
        `<b>Por qué los ceros están en las fronteras blancas.</b>
        <ul>
          <li>Ẽ₂ = A<sup>r</sup> + B<sup>r</sup> − ½C<sup>r</sup> − ½D<sup>r</sup>, con r = ${r}.</li>
          <li>En un cero, el término mayor no puede superar la suma de los otros tres. Los coeficientes son 1, 1, ½, ½, así que (segundo/mayor)<sup>r</sup> ≥ 1/5.</li>
          <li>Por tanto, el hueco entre los dos mayores log|términos| es como mucho log 5 / r = <b>${f3(Math.log(5) / r)}</b>. ${TH}</li>
          <li>Al crecer g, los ceros quedan apretados contra las curvas donde empatan dos tipos de carácter: las fronteras blancas.</li>
        </ul>`));
      x.push(T(`<b>Real zeros: always exactly 4</b>, ±ρ and ±1/ρ, here with ρ = <b>${f3(rho)}</b>.
        <ul>
          <li>For real q > 1, Ẽ = 0 can be rewritten as one strictly monotone equation, so it has exactly one root. ${TH}</li>
          <li>ρ → 2 because on the real axis the border is |q(q²−1)| = |q(q+1)|, that is, q − 1 = 1. The smallest field, 𝔽₂, sits exactly at the limit point.</li>
        </ul>`,
        `<b>Ceros reales: siempre exactamente 4</b>, ±ρ y ±1/ρ, aquí con ρ = <b>${f3(rho)}</b>.
        <ul>
          <li>Para q real > 1, Ẽ = 0 se reescribe como una sola ecuación estrictamente monótona, así que tiene exactamente una raíz. ${TH}</li>
          <li>ρ → 2 porque en el eje real la frontera es |q(q²−1)| = |q(q+1)|, es decir, q − 1 = 1. El cuerpo más pequeño, 𝔽₂, cae justo en el punto límite.</li>
        </ul>`));
      x.push(T(`<b>±i are zeros if and only if g is even.</b> Here g = ${g} is ${g % 2 ? 'odd, so they are not' : 'even, so q² + 1 divides Ẽ'}.
        <ul>
          <li>At q = i: i<sup>r</sup> = (−1)<sup>g−1</sup>, so (1 + q<sup>r</sup>)(q²−1)<sup>r</sup> vanishes exactly when g is even.</li>
          <li>The other part, (i−1)<sup>r</sup> + (i+1)<sup>r</sup> = (−2i)<sup>g−1</sup> + (2i)<sup>g−1</sup>, also vanishes exactly when g is even. ${TH}</li>
        </ul>`,
        `<b>±i son ceros si y solo si g es par.</b> Aquí g = ${g} es ${g % 2 ? 'impar, así que no lo son' : 'par, así que q² + 1 divide a Ẽ'}.
        <ul>
          <li>En q = i: i<sup>r</sup> = (−1)<sup>g−1</sup>, así que (1 + q<sup>r</sup>)(q²−1)<sup>r</sup> se anula exactamente cuando g es par.</li>
          <li>La otra parte, (i−1)<sup>r</sup> + (i+1)<sup>r</sup> = (−2i)<sup>g−1</sup> + (2i)<sup>g−1</sup>, también se anula exactamente cuando g es par. ${TH}</li>
        </ul>`));
      x.push(T(`<b>The ${C} zeros on the circle</b> lie on the predicted arcs from e<sup>iπ/3</sup> to e<sup>2iπ/3</sup> (and their mirror images)` + (fuera ? `, except <b>${fuera}</b> just outside them. These exist only when g ≡ 1 (mod 3) and move towards the junctions ζ₆, ζ₃ as g grows (zoom in view 2).` : '.') + ` ${OB} (g ≤ 30)`,
        `<b>Los ${C} ceros del círculo</b> están en los arcos predichos de e<sup>iπ/3</sup> a e<sup>2iπ/3</sup> (y sus reflejos)` + (fuera ? `, salvo <b>${fuera}</b> justo fuera de ellos. Solo aparecen cuando g ≡ 1 (mod 3) y se acercan a los cruces ζ₆, ζ₃ al crecer g (zoom en la vista 2).` : '.') + ` ${OB} (g ≤ 30)`));
      x.push(T(`<b>Connections.</b> The ${Rr.length} real zeros are the green points of the x-plane in view 3, and the ${C} circle zeros are its red points. View 2 shows them converging.`,
        `<b>Conexiones.</b> Los ${Rr.length} ceros reales son los puntos verdes del plano x en la vista 3, y los ${C} del círculo son sus puntos rojos. La vista 2 los muestra convergiendo.`));
    } else {
      const ch = BigInt(HRV.mobius(n)) * BigInt(n) ** BigInt(2 * g - 3), par = HRV.Etilde(n, g).every((v, k) => k % 2 === 0 || v === 0n);
      x.push(T(`<b>Degree ${D} = 2(g − 1)(n² − 1) = dim M̃<sub>${n}</sub></b>: <b>${Rr.length}</b> real zeros, <b>${C}</b> on |q| = 1, <b>${O}</b> elsewhere.`,
        `<b>Grado ${D} = 2(g − 1)(n² − 1) = dim M̃<sub>${n}</sub></b>: <b>${Rr.length}</b> ceros reales, <b>${C}</b> en |q| = 1, <b>${O}</b> en el resto.`));
      x.push(T(`<b>Symmetry.</b> Ẽ<sub>${n}</sub>(1/q) = q<sup>−${D}</sup>Ẽ<sub>${n}</sub>(q), the curious Poincaré duality (HRV (3.5.12)): the zeros are symmetric under q ↦ 1/q. ${TH} Unlike n = 2, Ẽ<sub>${n}</sub> is ${par ? '' : '<b>not</b> '}even here, so the picture need not be left–right symmetric.`,
        `<b>Simetría.</b> Ẽ<sub>${n}</sub>(1/q) = q<sup>−${D}</sup>Ẽ<sub>${n}</sub>(q), la dualidad de Poincaré curiosa (HRV (3.5.12)): los ceros son simétricos por q ↦ 1/q. ${TH} A diferencia de n = 2, aquí Ẽ<sub>${n}</sub> ${par ? 'es' : '<b>no</b> es'} par, así que la figura no tiene por qué ser simétrica izquierda–derecha.`));
      x.push(T(`<b>Ẽ(1) = μ(${n})·${n}<sup>${2 * g - 3}</sup> = ${ch}</b>, the Euler characteristic (HRV Cor. 1.1.1). ${TH}` + (n === 4 ? ` For n = 4, μ(4) = 0 and the zero at q = 1 has order <b>${HRV.multCiclo(HRV.Etilde(n, g), 1)}</b> = 2(g − 1). ${OB} for g ≤ 5, not proved here.` : ''),
        `<b>Ẽ(1) = μ(${n})·${n}<sup>${2 * g - 3}</sup> = ${ch}</b>, la característica de Euler (HRV Cor. 1.1.1). ${TH}` + (n === 4 ? ` Para n = 4, μ(4) = 0 y el cero en q = 1 tiene orden <b>${HRV.multCiclo(HRV.Etilde(n, g), 1)}</b> = 2(g − 1). ${OB} para g ≤ 5, no probado aquí.` : '')));
      x.push(n === 3 ? (() => { const e = window.HRVPRUEBAS ? HRVPRUEBAS.obtener(3, g) : null, id = e && e.pruebas.find(q => q.id === 'identidad3'), hu = e && e.pruebas.find(q => q.id === 'hueco3');
        return T(`<b>Seven character types compete.</b> Ẽ<sub>3</sub> = Σ c<sub>τ</sub> b<sub>τ</sub><sup>2g−2</sup> over the character types τ of GL<sub>3</sub>(F<sub>q</sub>), with b<sub>τ</sub> = |GL<sub>3</sub>|/((q−1)χ<sub>τ</sub>(1)) and c = 1, 1, 1, −1, −1, ⅓, −⅓ (the eighth type, cuspidal of GL<sub>2</sub> × GL<sub>1</sub>, has c = 0). This is HRV (3.2.4), with c<sub>τ</sub> = C<sub>τ</sub>/(q − 1) from HRV (3.4.2). ${TH} The lab recomputes it exactly for this g: ${id && id.ok ? '✅' : '❌'} With «colour: character type» each region shows which type has the largest |b<sub>τ</sub>|.
          <ul><li>At a zero the largest term cannot exceed the sum of the others, so <b>r·gap ≤ log 16</b> (log(14/3) where a type with |c| = 1 leads). ${TH} (given the identity). Largest r·gap at these zeros: <b>${hu ? hu.valor : '?'}</b>.</li>
          <li><b>Why one type has c = 0.</b> By HRV (3.4.2), C<sub>τ</sub> vanishes unless all points of the support of τ have the same degree d; the cuspidal-of-GL<sub>2</sub> × GL<sub>1</sub> type mixes degrees 2 and 1. The other values follow from the same formula, e.g. μ(3) = −1 gives −⅓ for the cuspidal of GL<sub>3</sub>.</li></ul>`,
          `<b>Compiten siete tipos de carácter.</b> Ẽ<sub>3</sub> = Σ c<sub>τ</sub> b<sub>τ</sub><sup>2g−2</sup> sobre los tipos de carácter τ de GL<sub>3</sub>(F<sub>q</sub>), con b<sub>τ</sub> = |GL<sub>3</sub>|/((q−1)χ<sub>τ</sub>(1)) y c = 1, 1, 1, −1, −1, ⅓, −⅓ (el octavo tipo, cuspidal de GL<sub>2</sub> × GL<sub>1</sub>, tiene c = 0). Es HRV (3.2.4), con c<sub>τ</sub> = C<sub>τ</sub>/(q − 1) de HRV (3.4.2). ${TH} El lab lo recalcula exactamente para este g: ${id && id.ok ? '✅' : '❌'} Con «color: tipo de carácter» cada región muestra qué tipo tiene el |b<sub>τ</sub>| mayor.
          <ul><li>En un cero el término mayor no puede superar la suma de los demás, así que <b>r·hueco ≤ log 16</b> (log(14/3) donde manda un tipo con |c| = 1). ${TH} (dada la identidad). Mayor r·hueco en estos ceros: <b>${hu ? hu.valor : '?'}</b>.</li>
          <li><b>Por qué un tipo tiene c = 0.</b> Por HRV (3.4.2), C<sub>τ</sub> se anula salvo que todos los puntos del soporte de τ tengan el mismo grado d; el tipo cuspidal de GL<sub>2</sub> × GL<sub>1</sub> mezcla grados 2 y 1. Los demás valores salen de la misma fórmula; por ejemplo, μ(3) = −1 da −⅓ para la cuspidal de GL<sub>3</sub>.</li></ul>`); })() :
      T(`<b>No border picture yet.</b> For rank ${n}, HRV (3.5.8)–(3.5.11) is a sum over partitions, not four terms. Which terms dominate where, and whether the zeros have limit curves, is an <b>open question</b> that this lab lets you explore.`,
        `<b>Aún no hay dibujo de fronteras.</b> Para rango ${n}, HRV (3.5.8)–(3.5.11) es una suma sobre particiones, no cuatro términos. Qué términos dominan dónde, y si los ceros tienen curvas límite, es una <b>pregunta abierta</b> que este lab permite explorar.`));
    }
    if (n === 2 || n === 3) x.push(T(`<b>The shading and the black diamonds ◆.</b>
        <ul>
          <li>The light and dark bands are level curves of log|Ẽ<sub>${n}</sub>(q)|. Inside the region of a character type τ, Ẽ ≈ c<sub>τ</sub>b<sub>τ</sub><sup>r</sup>, so they are the level curves of |b<sub>τ</sub>|: rings far out (the trivial type, nearly a power of q), arcs elsewhere.</li>
          <li>Where the bands cross in an X there is a <b>saddle</b>, a point with b<sub>τ</sub>′ = 0. A saddle can be seen only if it lies in its own type's region. Of all the saddles of the ${n === 2 ? 4 : 7} terms, only those of the <b>Steinberg</b> term do: ${n === 2 ? 'b = q² − 1, saddle at <b>q = 0</b>' : 'b = (q³ − 1)(q² − 1), b′ = q(q − 1)(5q² + 5q + 2), saddles at <b>q = 0</b> and <b>q = −½ ± i√15/10</b>'}. ${TH}</li>
          <li>In the electrostatic picture (zeros as charges, log|Ẽ| as potential) these are the points where the field vanishes.</li>` +
        (n === 3 ? `<li><b>How many zeros each border gets.</b> For large g, the number of zeros on the border between types i and j is close to (r/2π) × the flux of ∇log|b<sub>i</sub>/b<sub>j</sub>| across it (Beraha–Kahane–Weiss). With roots certified by interval arithmetic (Sage), the counts match for every border at g = 8, 12, 16, e.g. 30 against 30.0. ${OB}</li>` : '') + `</ul>`,
      `<b>El sombreado y los rombos negros ◆.</b>
        <ul>
          <li>Las bandas claras y oscuras son curvas de nivel de log|Ẽ<sub>${n}</sub>(q)|. Dentro de la región de un tipo de carácter τ, Ẽ ≈ c<sub>τ</sub>b<sub>τ</sub><sup>r</sup>, así que son las curvas de nivel de |b<sub>τ</sub>|: anillos lejos (el tipo trivial, casi una potencia de q) y arcos en el resto.</li>
          <li>Donde las bandas se cruzan en X hay una <b>silla</b>, un punto con b<sub>τ</sub>′ = 0. Una silla solo se ve si cae en la región de su propio tipo. De todas las sillas de los ${n === 2 ? 4 : 7} términos, solo se ven las del término de <b>Steinberg</b>: ${n === 2 ? 'b = q² − 1, silla en <b>q = 0</b>' : 'b = (q³ − 1)(q² − 1), b′ = q(q − 1)(5q² + 5q + 2), sillas en <b>q = 0</b> y <b>q = −½ ± i√15/10</b>'}. ${TH}</li>
          <li>En la imagen electrostática (los ceros como cargas y log|Ẽ| como potencial) son los puntos donde el campo se anula.</li>` +
        (n === 3 ? `<li><b>Cuántos ceros lleva cada frontera.</b> Para g grande, el número de ceros en la frontera entre los tipos i y j se acerca a (r/2π) × el flujo de ∇log|b<sub>i</sub>/b<sub>j</sub>| a través de ella (Beraha–Kahane–Weiss). Con raíces certificadas por aritmética de intervalos (Sage), los recuentos cuadran en todas las fronteras en g = 8, 12 y 16; por ejemplo, 30 frente a 30,0. ${OB}</li>` : '') + `</ul>`));
    $('ex-paisaje').innerHTML = li(x);
  }
  function torre(P) {
    const n = P.n, G = Math.min(P.G, { 2: 30, 3: 8, 4: 5, 5: 3 }[n]), x = [];
    if (n === 2) {
      let peor = 0, gp = 2, cual = 0, ok = 0, tot = 0;
      const serie = [];
      for (let g = 2; g <= G; g++) { const zs = ceros(2, g), [h, c] = peorHueco(zs, g); if (h > peor) { peor = h; gp = g; cual = c; } const cc = enC(zs).length; serie.push(cc); tot++; if (cc === circPred(g)) ok++; }
      x.push(T(`<b>Every layer obeys r·gap ≤ log 5 ≈ 1.609</b> (the argument is in view 1). ${TH} The worst case for g ≤ ${G} is <b>${f3(peor)}</b>, at g = ${gp}, with the leading term ${NOM[cual]}.`,
        `<b>Cada capa cumple r·hueco ≤ log 5 ≈ 1,609</b> (el argumento está en la vista 1). ${TH} El peor caso para g ≤ ${G} es <b>${f3(peor)}</b>, en g = ${gp}, con término dominante ${NOM[cual]}.`));
      x.push(T(`When the leading term has coefficient 1 (A or B), the same argument gives r·gap ≤ log 2 ≈ 0.693. ${TH} Larger values can only occur where a ½-term leads.`,
        `Cuando el término dominante tiene coeficiente 1 (A o B), el mismo argumento da r·hueco ≤ log 2 ≈ 0,693. ${TH} Valores mayores solo pueden darse donde domina un término con ½.`));
      x.push(T(`<b>Zeros on |q| = 1</b> for g = 2…${G}: ${serie.join(', ')}. ${CE} (Sturm, in the Python reference)
        <ul>
          <li>Period-3 rule: (2g − 6)/3, (2g + 10)/3, (2g + 2)/3 for g ≡ 0, 1, 2 (mod 3). It matches in <b>${ok}/${tot}</b> genera here, and it is ${CE} for every g ≤ 200 by an exact Sturm count in Sage (experiment A, registered with its prediction fixed beforehand). A proof for all g is open.</li>
          <li>The jump at g ≡ 1 is the 4 extra zeros near ζ₃ and ζ₆: see the zoom below.</li>
          <li>In the limit, about 1/9 of the zeros lie on the circle.</li>
        </ul>`,
        `<b>Ceros en |q| = 1</b> para g = 2…${G}: ${serie.join(', ')}. ${CE} (Sturm, en la referencia de Python)
        <ul>
          <li>Regla de período 3: (2g − 6)/3, (2g + 10)/3, (2g + 2)/3 para g ≡ 0, 1, 2 (mod 3). Aquí se cumple en <b>${ok}/${tot}</b> géneros, y está ${CE} para todo g ≤ 200 con un recuento exacto de Sturm en Sage (experimento A, registrado con la predicción fijada de antemano). La prueba para todo g está abierta.</li>
          <li>El salto en g ≡ 1 son los 4 ceros extra junto a ζ₃ y ζ₆: mira el zoom de abajo.</li>
          <li>En el límite, alrededor de 1/9 de los ceros está en el círculo.</li>
        </ul>`));
      const an = []; for (let g = 4; g <= G; g += 3) { const z = HRVZOOM.anomalos(g); if (z.length) an.push(g); }
      x.push(T(`<b>The ζ₃ zoom.</b> Zeros on |q| = 1 just past the arc appear for g = ${an.join(', ') || '—'}, all ≡ 1 (mod 3). ${OB}
        <ul>
          <li>Exact: B = q·A, so A<sup>r</sup> + B<sup>r</sup> = A<sup>r</sup>(1 + q<sup>r</sup>). At ζ₃ the three terms A, B, C tie in size (all √3), and 1 + ζ₃<sup>r</sup> has modulus <b>2</b> when 3 | r, that is g ≡ 1 (mod 3), and <b>1</b> otherwise. ${TH}</li>
          <li>So only for g ≡ 1 (mod 3) do A and B add fully in phase at the triple point. That this extra weight is what pushes 4 zeros past the arc is a <b>plausible cause, not checked</b>.</li>
          <li><b>The circle equation.</b> On |q| = 1, with q = e<sup>iθ</sup> and k = g − 1, the four terms factor as A<sup>r</sup> + B<sup>r</sup> = q<sup>3k</sup>(−1)<sup>k</sup>(2 sin θ)<sup>2k</sup>·2cos kθ, C<sup>r</sup> = q<sup>3k</sup>(−1)<sup>k</sup>(2 sin θ/2)<sup>2k</sup> and D<sup>r</sup> = q<sup>3k</sup>(2 cos θ/2)<sup>2k</sup>. Since 2 sin θ = (2 sin θ/2)(2 cos θ/2), the zeros on the circle are exactly the solutions of <b>4 cos kθ = (2 cos θ/2)<sup>−2k</sup> + (−1)<sup>k</sup>(2 sin θ/2)<sup>−2k</sup></b>. ${TH} Residual at the lab's zeros ≤ 1.3·10<sup>−11</sup> for g ≤ 30.</li>
          <li><b>The constant κ.</b> Put θ = 2π/3 + s/k with 3 | k (g ≡ 1 mod 3). Then (2 cos θ/2)<sup>−2k</sup> → e<sup>√3 s</sup>, the sin term → 0 (its base is √3 > 1) and 4 cos kθ = 4 cos s. The limit equation is <b>4 cos s = e<sup>√3 s</sup></b>, with a simple root s* = 0.66295; by the intermediate value theorem there is a zero at θ = 2π/3 + s*/(g − 1) + o(1/g). ${TH} (sketch: the convergence is uniform on compact s). So (g − 1)·offset/π → <b>κ = s*/π = 0.2110</b>.</li>
          <li>Right-hand plot: (g − 1) × offset / π against κ (dashed). The points follow κ − 0.0555/(g − 1) to five digits for g = 7 … 28. ${OB} The 1/g correction is fitted, not derived.</li>
        </ul>`,
        `<b>El zoom de ζ₃.</b> Hay ceros en |q| = 1 justo pasado el arco para g = ${an.join(', ') || '—'}, todos ≡ 1 (mod 3). ${OB}
        <ul>
          <li>Exacto: B = q·A, así que A<sup>r</sup> + B<sup>r</sup> = A<sup>r</sup>(1 + q<sup>r</sup>). En ζ₃ los tres términos A, B, C empatan en tamaño (todos √3), y 1 + ζ₃<sup>r</sup> tiene módulo <b>2</b> cuando 3 | r, es decir g ≡ 1 (mod 3), y <b>1</b> en otro caso. ${TH}</li>
          <li>Así que solo para g ≡ 1 (mod 3) A y B se suman del todo en fase en el punto triple. Que ese peso extra sea lo que empuja 4 ceros fuera del arco es una <b>causa plausible, sin comprobar</b>.</li>
          <li><b>La ecuación del círculo.</b> En |q| = 1, con q = e<sup>iθ</sup> y k = g − 1, los cuatro términos se factorizan como A<sup>r</sup> + B<sup>r</sup> = q<sup>3k</sup>(−1)<sup>k</sup>(2 sen θ)<sup>2k</sup>·2cos kθ, C<sup>r</sup> = q<sup>3k</sup>(−1)<sup>k</sup>(2 sen θ/2)<sup>2k</sup> y D<sup>r</sup> = q<sup>3k</sup>(2 cos θ/2)<sup>2k</sup>. Como 2 sen θ = (2 sen θ/2)(2 cos θ/2), los ceros del círculo son exactamente las soluciones de <b>4 cos kθ = (2 cos θ/2)<sup>−2k</sup> + (−1)<sup>k</sup>(2 sen θ/2)<sup>−2k</sup></b>. ${TH} Residuo en los ceros del lab ≤ 1,3·10<sup>−11</sup> para g ≤ 30.</li>
          <li><b>La constante κ.</b> Con θ = 2π/3 + s/k y 3 | k (g ≡ 1 mód 3): (2 cos θ/2)<sup>−2k</sup> → e<sup>√3 s</sup>, el término del seno → 0 (su base es √3 > 1) y 4 cos kθ = 4 cos s. La ecuación límite es <b>4 cos s = e<sup>√3 s</sup></b>, con una raíz simple s* = 0,66295; por el teorema del valor intermedio hay un cero en θ = 2π/3 + s*/(g − 1) + o(1/g). ${TH} (esbozo: la convergencia es uniforme en s acotado). Así que (g − 1)·desfase/π → <b>κ = s*/π = 0,2110</b>.</li>
          <li>Gráfica de la derecha: (g − 1) × desfase / π frente a κ (discontinua). Los puntos siguen κ − 0,0555/(g − 1) con cinco cifras para g = 7 … 28. ${OB} La corrección 1/g está ajustada, no deducida.</li>
        </ul>`));
      x.push(T(`<b>Connections.</b> The black curves at the top are the white borders of view 1. Their junctions on the circle, e<sup>±iπ/3</sup> and e<sup>±2iπ/3</sup>, are the roots of unity of order 6 and 3.`,
        `<b>Conexiones.</b> Las curvas negras de arriba son las fronteras blancas de la vista 1. Sus cruces con el círculo, e<sup>±iπ/3</sup> y e<sup>±2iπ/3</sup>, son las raíces de la unidad de orden 6 y 3.`));
    } else if (n === 3) {
      const hs = []; for (let g = 2; g <= G; g++) { const e = window.HRVPRUEBAS ? HRVPRUEBAS.obtener(3, g) : null, h = e && e.pruebas.find(q => q.id === 'hueco3'); if (h) hs.push(`g = ${g}: ${h.valor}`); }
      x.push(T(`<b>Every layer obeys r·gap ≤ log 16 ≈ 2.773</b> (seven types instead of four; view 1). ${TH} (HRV (3.2.4) and (3.4.2)). Values seen: ${hs.join(' · ')}.`,
        `<b>Cada capa cumple r·hueco ≤ log 16 ≈ 2,773</b> (siete tipos en vez de cuatro; vista 1). ${TH} (HRV (3.2.4) y (3.4.2)). Valores vistos: ${hs.join(' · ')}.`));
      x.push(T(`Because the margin is a constant divided by r = 2g − 2, the layers must close in on the borders between GL₃ types as g grows. Whether they converge to definite limit curves, and which ones, is not settled here: g ≤ ${G} is too short to tell. ${OB}`,
        `Como el margen es una constante dividida por r = 2g − 2, las capas tienen que cerrarse sobre las fronteras entre tipos de GL₃ al crecer g. Si convergen a curvas límite concretas, y a cuáles, no queda resuelto aquí: g ≤ ${G} es poco para decirlo. ${OB}`));
    } else x.push(T(`For n = ${n} the tower shows g = 2…${G}. There is no type decomposition in the lab for this rank yet, so no proved border picture: compare the layers by eye with n = 2 and n = 3.`,
      `Para n = ${n} la torre muestra g = 2…${G}. Aún no hay en el lab descomposición por tipos para este rango, así que no hay dibujo de fronteras probado: compara las capas a ojo con n = 2 y n = 3.`));
    $('ex-torre').innerHTML = li(x);
  }
  function esfera(P) {
    const zs = ceros(P.n, P.g), C = enC(zs).length, Rr = reales(zs).length, D = zs.length;
    $('ex-esfera').innerHTML = li([
      T(`<b>Why a sphere?</b> Under stereographic projection, q ↦ 1/q becomes a rigid half-turn about the axis through ±1. HRV's curious Poincaré duality becomes a visible symmetry of the zeros. ${TH}`,
        `<b>¿Por qué una esfera?</b> Con la proyección estereográfica, q ↦ 1/q se vuelve un medio giro rígido alrededor del eje que pasa por ±1. La dualidad de Poincaré curiosa de HRV se convierte en una simetría visible de los ceros. ${TH}`),
      T(`<b>Why x = q + 1/q?</b>
        <ul>
          <li>Because Ẽ is palindromic, Ẽ(q) = q<sup>${D / 2}</sup>·R(x) with deg R = ${D / 2}.</li>
          <li>|q| = 1 exactly when x ∈ [−2, 2]; real q ≠ ±1 exactly when x is real with |x| > 2.</li>
          <li>Here R has ${C / 2} roots in [−2, 2], giving <b>${C}</b> zeros on the circle, and ${Rr / 2} real roots with |x| > 2, giving <b>${Rr}</b> real zeros.</li>
          <li>A Sturm sequence counts real roots in an interval exactly, which is why the circle counts are ${CE}.</li>
        </ul>`,
        `<b>¿Por qué x = q + 1/q?</b>
        <ul>
          <li>Como Ẽ es palindrómico, Ẽ(q) = q<sup>${D / 2}</sup>·R(x) con grad R = ${D / 2}.</li>
          <li>|q| = 1 exactamente cuando x ∈ [−2, 2]; q real ≠ ±1 exactamente cuando x es real con |x| > 2.</li>
          <li>Aquí R tiene ${C / 2} raíces en [−2, 2], que dan <b>${C}</b> ceros en el círculo, y ${Rr / 2} raíces reales con |x| > 2, que dan <b>${Rr}</b> ceros reales.</li>
          <li>Una sucesión de Sturm cuenta exactamente las raíces reales en un intervalo: por eso los recuentos del círculo están ${CE}.</li>
        </ul>`),
      T(`<b>Connections.</b> The white curves are the borders of view 1. On the sphere, lines and circles both become circles: the segments Re q = ±½ and the circles |q ∓ 1| = 1 are images of each other under q ↦ 1/q.`,
        `<b>Conexiones.</b> Las curvas blancas son las fronteras de la vista 1. En la esfera, rectas y circunferencias se vuelven circunferencias: los segmentos Re q = ±½ y las circunferencias |q ∓ 1| = 1 son imagen unos de otros por q ↦ 1/q.`)]);
  }
  function trenzas(P) {
    $('ex-trenzas').innerHTML = li([
      T(`<b>What moves.</b> H̃(M̃₂; q, t), HRV (1.1.4), is the mixed Hodge polynomial. At t = −1 it equals Ẽ₂ (checked exactly for g ≤ 8). ${TH} The threads are its zeros as t leaves −1.`,
        `<b>Qué se mueve.</b> H̃(M̃₂; q, t), HRV (1.1.4), es el polinomio de Hodge mixto. En t = −1 es igual a Ẽ₂ (comprobado de forma exacta para g ≤ 8). ${TH} Los hilos son sus ceros cuando t se aleja de −1.`),
      T(`<b>Why u = qt.</b> The curious duality of H̃ is q ↦ 1/(qt²) (HRV Cor. 1.1.4). In u = qt it becomes u ↦ 1/u for <i>every</i> t, so the unit circle stays the symmetry circle and the motion you see is genuine, not a rescaling.`,
        `<b>Por qué u = qt.</b> La dualidad curiosa de H̃ es q ↦ 1/(qt²) (HRV Cor. 1.1.4). En u = qt se vuelve u ↦ 1/u para <i>todo</i> t, así que el círculo unidad sigue siendo el de simetría y el movimiento que ves es real, no un cambio de escala.`),
      T(`<b>Why grey threads.</b> If the cohomology were pure, H̃ would only contain powers of qt², so H̃ = G(qt²), and its zeros would move rigidly: u = −u₀/t. The gap between colour and grey, given in the read-out under the slice, measures the <b>mixed weights</b>.`,
        `<b>Por qué hilos grises.</b> Si la cohomología fuera pura, H̃ solo tendría potencias de qt², así que H̃ = G(qt²), y sus ceros se moverían rígidamente: u = −u₀/t. La distancia entre color y gris, que da la lectura bajo el corte, mide los <b>pesos mixtos</b>.`),
      T(`<b>Connections.</b> The weight–degree diagram shows the same impurity in the coefficients (mass off the diagonal); the braid shows it in the zeros. For g = ${P.bg} the threads start at the zeros of Ẽ₂ from view 1, reflected by u = −q.`,
        `<b>Conexiones.</b> El diagrama peso–grado muestra la misma impureza en los coeficientes (masa fuera de la diagonal); la trenza la muestra en los ceros. Para g = ${P.bg} los hilos salen de los ceros de Ẽ₂ de la vista 1, reflejados por u = −q.`)]);
  }
  function arit(P) {
    const n = P.n, g = P.g, c = HRV.Etilde(n, g);
    const x = [T(`<b>Ẽ(1) is an Euler characteristic</b>, μ(n)·n<sup>2g−3</sup>. ${TH} For n = 2 it is negative, so Ẽ₂ cannot count a cyclic sieving triple, which would need Ẽ(1) = |X| ≥ 0. ${TH} That is why the orbit test fails.`,
        `<b>Ẽ(1) es una característica de Euler</b>, μ(n)·n<sup>2g−3</sup>. ${TH} Para n = 2 es negativa, así que Ẽ₂ no puede contar una terna de criba cíclica, que necesitaría Ẽ(1) = |X| ≥ 0. ${TH} Por eso falla el test de órbitas.`),
      T(`<b>The residues b<sub>r</sub></b> (Ẽ mod q<sup>m</sup> − 1) are what survives at q = ζ<sub>m</sub>.
        <ul>
          <li>In the formal zeta function Π(1 − q<sup>k</sup>T)<sup>−a<sub>k</sub></sup>, b<sub>r</sub> > 0 gives a pole and b<sub>r</sub> < 0 a zero at T = ζ<sub>m</sub><sup>−r</sup>.</li>
          <li>All of them lie on |T| = 1 automatically, so a «Riemann hypothesis» at roots of unity says nothing. ${TH}</li>
        </ul>`,
        `<b>Los restos b<sub>r</sub></b> (Ẽ mod q<sup>m</sup> − 1) son lo que sobrevive en q = ζ<sub>m</sub>.
        <ul>
          <li>En la función zeta formal Π(1 − q<sup>k</sup>T)<sup>−a<sub>k</sub></sup>, b<sub>r</sub> > 0 da un polo y b<sub>r</sub> < 0 un cero en T = ζ<sub>m</sub><sup>−r</sup>.</li>
          <li>Todos están en |T| = 1 de forma automática, así que una «hipótesis de Riemann» en raíces de la unidad no dice nada. ${TH}</li>
        </ul>`),
      T(`<b>q = −1.</b>
        <ul>
          <li>For prime n the exact values fit ((n+1)·4<sup>(n−1)(g−1)</sup> − 1)/n. For <b>composite</b> odd n this fails (n = 9, g = 2: 94 656, not 72 817); the general formula is (1/n) Σ<sub>d|n</sub> μ(d) σ₁(n/d) 4<sup>(n/d−1)(g−1)</sup>, checked exactly for n = 3, 5, 7, 9. ${OB} A proof via 2-core (staircase) partitions and Gauss's triangular-number identity has been proposed and read, not yet written up here.</li>
          <li><b>n = 3 is proved:</b> in HRV (3.2.4) every base with a factor q + 1 vanishes at q = −1, and the three survivors give Ẽ₃(−1) = 4<sup>r</sup> + ⅓(−4)<sup>r</sup> − ⅓(−1)<sup>r</sup> = (4<sup>2g−1</sup> − 1)/3. ${TH} The same route, with 2-cores, gives the general formula above.</li>
          <li><b>Literature (searched 2-Dec-2026):</b> no evaluation of these E-polynomials at q = −1 was found (HRV, HLRV, Baird–Wong, Letellier–Rodriguez-Villegas, Mereb). The closest relative is HLRV, <i>Duke Math. J.</i> 160 (2011), Thm 5.3.3: the same μ·σ shape, but for g = 1 at q = 1, coming from Euler's partition identity. Here it comes from Gauss's triangular-number identity at q = −1, in every genus.</li>
          <li>A guess, unchecked: Ẽ(−1) counts an Euler characteristic of a real form of M̃<sub>n</sub> (the Kisin–Lehrer principle). M̃<sub>n</sub> is not pure, so that principle does not apply as stated. Baird–Wong (arXiv:2006.01288, Cor. 11.4) compute real character varieties, a different object (χ = μ(n)n<sup>g−2</sup> for odd n).</li>
          <li>This is an <b>open question</b>, not a claim.</li>
        </ul>`,
        `<b>q = −1.</b>
        <ul>
          <li>Para n primo los valores exactos encajan en ((n+1)·4<sup>(n−1)(g−1)</sup> − 1)/n. Para n impar <b>compuesto</b> falla (n = 9, g = 2: 94 656, no 72 817); la fórmula general es (1/n) Σ<sub>d|n</sub> μ(d) σ₁(n/d) 4<sup>(n/d−1)(g−1)</sup>, comprobada exactamente en n = 3, 5, 7, 9. ${OB} Hay una prueba propuesta por 2-núcleos (particiones escalera) y la identidad de números triangulares de Gauss, leída y aún no redactada aquí.</li>
          <li><b>n = 3 está probado:</b> en HRV (3.2.4) toda base con un factor q + 1 se anula en q = −1, y las tres que quedan dan Ẽ₃(−1) = 4<sup>r</sup> + ⅓(−4)<sup>r</sup> − ⅓(−1)<sup>r</sup> = (4<sup>2g−1</sup> − 1)/3. ${TH} El mismo camino, con 2-núcleos, da la fórmula general de arriba.</li>
          <li><b>Literatura (búsqueda del 2-dic-2026):</b> no se ha encontrado ninguna evaluación de estos polinomios E en q = −1 (HRV, HLRV, Baird–Wong, Letellier–Rodriguez-Villegas, Mereb). El pariente más cercano es HLRV, <i>Duke Math. J.</i> 160 (2011), Teor. 5.3.3: la misma forma μ·σ, pero para g = 1 en q = 1, y sale de la identidad de particiones de Euler. Aquí sale de la identidad de números triangulares de Gauss, en q = −1 y en todo género.</li>
          <li>Una conjetura, sin comprobar: Ẽ(−1) cuenta una característica de Euler de una forma real de M̃<sub>n</sub> (principio de Kisin–Lehrer). M̃<sub>n</sub> no es pura, así que ese principio no se aplica tal cual. Baird–Wong (arXiv:2006.01288, Cor. 11.4) calculan variedades de caracteres reales, que son otro objeto (χ = μ(n)n<sup>g−2</sup> para n impar).</li>
          <li>Es una <b>pregunta abierta</b>, no una afirmación.</li>
        </ul>`)];
    if (n === 4) x.push(T(`<b>n = 4:</b> column m = 1 of the cyclotomic map has multiplicity ${HRV.multCiclo(c, 1)} = 2(g − 1). Ẽ₄ vanishes to high order at q = 1, which accounts for its Euler characteristic 0 (μ(4) = 0). ${TH} In general ord<sub>q=1</sub> Ẽ<sub>n</sub> = (2g − 2)(n/rad n − 1), and the leading coefficient is μ(rad n)·rad(n)<sup>r·n/rad n</sup>·s<sub>n/rad n</sub>(Γ<sub>g</sub>)/n, where s<sub>N</sub>(Γ<sub>g</sub>) is the number of subgroups of index N of the genus-g surface group. For n = 4: −2<sup>2r</sup>(2<sup>2g</sup> − 1)/4. Proof: the q = 1 argument of HRV §3.7 taken one step further, plus Mednykh's count of subgroups (Müller–Puchta 2002). Checked against the exact polynomials for n = 4, 8, 9, 12.`,
      `<b>n = 4:</b> la columna m = 1 del mapa ciclotómico tiene multiplicidad ${HRV.multCiclo(c, 1)} = 2(g − 1). Ẽ₄ se anula con orden alto en q = 1, lo que explica su característica de Euler 0 (μ(4) = 0). ${TH} En general ord<sub>q=1</sub> Ẽ<sub>n</sub> = (2g − 2)(n/rad n − 1), y el coeficiente dominante es μ(rad n)·rad(n)<sup>r·n/rad n</sup>·s<sub>n/rad n</sub>(Γ<sub>g</sub>)/n, donde s<sub>N</sub>(Γ<sub>g</sub>) es el número de subgrupos de índice N del grupo de superficie de género g. Para n = 4: −2<sup>2r</sup>(2<sup>2g</sup> − 1)/4. Prueba: el argumento de HRV §3.7 en q = 1 llevado un paso más, junto con el recuento de subgrupos de Mednykh (Müller–Puchta 2002). Comprobado contra los polinomios exactos en n = 4, 8, 9 y 12.`));
    $('ex-arit').innerHTML = li(x);
  }
  function resumen(P) {
    const n = P.n, g = P.g, zs = ceros(n, g), D = zs.length, C = enC(zs).length, R = reales(zs).length, prueba = [];
    const PRO = `<span class="b th">${T('proved', 'probado')}</span>`, EXA = `<span class="b ce">${T('exact', 'exacto')}</span>`, VIS = `<span class="b ob">${T('seen, not proved', 'visto, no probado')}</span>`;
    const btn = (txt, e) => prueba.push(`<button class="prueba" data-e='${JSON.stringify(e)}'>${txt}</button>`);
    const V = [T('Landscape', 'Paisaje'), T('Genus tower', 'Torre de géneros'), T('Riemann sphere', 'Esfera de Riemann'), T('Hodge braids', 'Trenzas de Hodge'), T('Roots of unity', 'Raíces de la unidad')];
    const v = [];  // [vista, número, nombre, frase]
    let titular, hilo;
    if (n === 2) {
      const [h] = peorHueco(zs, g), cerca = Math.round(100 * h / Math.log(5)), Gm = Math.min(P.G, 30);
      let enCirc = 0, tot = 0; for (let k = 2; k <= Gm; k++) { const z = ceros(2, k); enCirc += enC(z).length; tot += z.length; }
      titular = T(`Rank 2, genus ${g}: <b>${D} zeros</b>, and every one of them is pinned close to a border between two kinds of characters of GL₂, closer as g grows.`,
        `Rango 2, género ${g}: <b>${D} ceros</b>, y cada uno está sujeto cerca de una frontera entre dos clases de caracteres de GL₂, más cerca cuanto mayor es g.`);
      v.push(['paisaje', 1, V[0], T(`The plane splits into four regions, one per kind of character, by which one weighs most. Zeros are forced onto the borders ${PRO}; here the worst zero uses ${cerca} % of the allowed margin, and the margin shrinks like 1/g.`,
        `El plano se reparte en cuatro regiones, una por clase de carácter, según cuál pesa más. Los ceros quedan obligados a estar en las fronteras ${PRO}; aquí el peor cero usa el ${cerca} % del margen permitido, y el margen se encoge como 1/g.`)]);
      v.push(['torre', 2, V[1], T(`From g = 2 to ${Gm} the zeros flow onto those borders. ${enCirc} of their ${tot} zeros land exactly on the unit circle ${EXA}, following a period-3 rule in g whose share tends to 1/9 ${VIS}.`,
        `De g = 2 a ${Gm} los ceros fluyen hacia esas fronteras. ${enCirc} de sus ${tot} ceros caen exactamente en el círculo unidad ${EXA}, con una regla de período 3 en g cuya proporción tiende a 1/9 ${VIS}.`)]);
      v.push(['esfera', 3, V[2], T(`Every zero has a mirror twin under q ↦ 1/q ${PRO}. Here: ${R} real zeros, ${C} on the circle, the rest in groups of 8. Folding by this symmetry turns the circle count into a real-root count, which is why it is exact.`,
        `Cada cero tiene un gemelo reflejado por q ↦ 1/q ${PRO}. Aquí: ${R} ceros reales, ${C} en el círculo, el resto en grupos de 8. Plegar por esta simetría convierte el recuento del círculo en un recuento de raíces reales: por eso es exacto.`)]);
      v.push(['trenzas', 4, V[3], T(`Refine the count by a second variable t: the zeros drift away from where a “pure” space would put them. The weights are mixed ${PRO} (HRV); the drift is how that looks in the zeros.`,
        `Refina el recuento con una segunda variable t: los ceros se apartan de donde los pondría un espacio «puro». Los pesos son mixtos ${PRO} (HRV); la deriva es cómo se ve eso en los ceros.`)]);
      v.push(['arit', 5, V[4], T(`At q = 1 the count gives the Euler characteristic −2<sup>${2 * g - 3}</sup> ${PRO}; it is negative, so no cyclic-sieving count is possible. q = i is a zero ${g % 2 ? '<b>not</b> here (g odd)' : 'here (g even)'} ${PRO}.`,
        `En q = 1 el recuento da la característica de Euler −2<sup>${2 * g - 3}</sup> ${PRO}; es negativa, así que no cabe un recuento de criba cíclica. q = i ${g % 2 ? '<b>no</b> es cero aquí (g impar)' : 'es cero aquí (g par)'} ${PRO}.`)]);
      hilo = T(`<b>The thread.</b> One cause behind all five views: the four character types of GL₂ compete. Where two of them tie there is a border, and the zeros live there. The borders meet the circle at the 3rd and 6th roots of unity, so the arithmetic of view 5 and the geometry of views 1–3 are the same story.`,
        `<b>El hilo.</b> Una sola causa detrás de las cinco vistas: compiten los cuatro tipos de carácter de GL₂. Donde dos empatan hay una frontera, y ahí viven los ceros. Las fronteras cortan el círculo en las raíces de la unidad de orden 3 y 6, así que la aritmética de la vista 5 y la geometría de las vistas 1–3 son la misma historia.`);
      if (g < 16) btn(T('g = 24: zeros line up on the borders', 'g = 24: los ceros se alinean en las fronteras'), { g: 24, tienda: true }); else btn(T('g = 3: where they start', 'g = 3: dónde empiezan'), { g: 3, tienda: false });
      btn(g % 2 ? T('g + 1: q = i becomes a zero', 'g + 1: q = i pasa a ser cero') : T('g − 1: q = i stops being a zero', 'g − 1: q = i deja de ser cero'), { g: g % 2 ? g + 1 : (g > 2 ? g - 1 : 3), m: 4 });
      btn(T('Rank 3: seven types compete', 'Rango 3: compiten siete tipos'), { n: 3, g: 4, color: 'tipos' });
    } else {
      const ch = BigInt(HRV.mobius(n)) * BigInt(n) ** BigInt(2 * g - 3), mult = HRV.multCiclo(HRV.Etilde(n, g), 1);
      titular = n === 3 ? T(`Rank 3, genus ${g}: <b>${D} zeros</b>, gathered along the borders where two of the <b>seven character types</b> of GL₃ tie, as in rank 2 with four.`,
        `Rango 3, género ${g}: <b>${D} ceros</b>, reunidos en las fronteras donde empatan dos de los <b>siete tipos de carácter</b> de GL₃, como en rango 2 con cuatro.`)
        : T(`Rank ${n}, genus ${g}: <b>${D} zeros</b>. Unlike rank 2, nobody has explained where they go: what you see here is data.`,
        `Rango ${n}, género ${g}: <b>${D} ceros</b>. A diferencia del rango 2, nadie ha explicado adónde van: lo que ves aquí son datos.`);
      v.push(['paisaje', 1, V[0], n === 3 ? T(`${R} real zeros, ${C} on the unit circle. Seven character types of GL₃ compete (HRV (3.2.4) ${PRO}); every zero sits near a border between two of them.`,
        `${R} ceros reales, ${C} en el círculo unidad. Compiten siete tipos de carácter de GL₃ (HRV (3.2.4) ${PRO}); cada cero está cerca de una frontera entre dos de ellos.`) : T(`${R} real zeros, ${C} on the unit circle, the rest scattered. The colours show the phase of the polynomial; there is no four-region picture for rank ${n}.`,
        `${R} ceros reales, ${C} en el círculo unidad, el resto dispersos. Los colores muestran la fase del polinomio; no hay dibujo de cuatro regiones para rango ${n}.`)]);
      v.push(['torre', 2, V[1], T(`Layers g = 2…${{ 3: 8, 4: 5, 5: 3 }[n]}. Whether they settle on limit curves, as in rank 2, is an open question.`,
        `Capas g = 2…${{ 3: 8, 4: 5, 5: 3 }[n]}. Si se asientan en curvas límite, como en rango 2, es una pregunta abierta.`)]);
      v.push(['esfera', 3, V[2], T(`The mirror symmetry q ↦ 1/q holds for every rank ${PRO}; the circle count ${C} is ${EXA}.`,
        `La simetría especular q ↦ 1/q vale en todo rango ${PRO}; el recuento del círculo, ${C}, es ${EXA}.`)]);
      v.push(['trenzas', 4, V[3], T(`Shown for rank 2 only (the mixed Hodge polynomial is known in closed form there).`,
        `Solo se muestra para rango 2 (allí se conoce el polinomio de Hodge mixto en forma cerrada).`)]);
      v.push(['arit', 5, V[4], T(`At q = 1: Euler characteristic ${ch} ${PRO}.` + (n === 4 ? ` It vanishes because q = 1 is a zero of order ${mult} = (2g − 2)(n/rad n − 1) ${PRO}.` : '') + (n % 2 ? ` At q = −1 the values follow a simple formula ${VIS}.` : ''),
        `En q = 1: característica de Euler ${ch} ${PRO}.` + (n === 4 ? ` Se anula porque q = 1 es un cero de orden ${mult} = (2g − 2)(n/rad n − 1) ${PRO}.` : '') + (n % 2 ? ` En q = −1 los valores siguen una fórmula sencilla ${VIS}.` : ''))]);
      hilo = n === 3 ? T(`<b>The thread.</b> Rank 3 works like rank 2 with seven terms instead of four: the borders where two character types tie are where the zeros gather. The grouping by types is HRV's own (3.2.4). Still open: whether the layers have definite limit curves, and which.`,
        `<b>El hilo.</b> El rango 3 funciona como el 2 con siete términos en vez de cuatro: las fronteras donde empatan dos tipos de carácter es donde se juntan los ceros. La agrupación por tipos es la propia de HRV (3.2.4). Sigue abierto: si las capas tienen curvas límite concretas, y cuáles.`) : T(`<b>The thread.</b> The symmetry and the value at q = 1 are proved for every rank. The <i>reason</i> for the shapes, which in rank 2 is the competition of four character types, is missing here: that is the open question this lab is for.`,
        `<b>El hilo.</b> La simetría y el valor en q = 1 están probados en todo rango. Falta aquí la <i>razón</i> de las formas, que en rango 2 es la competencia de cuatro tipos de carácter: esa es la pregunta abierta para la que sirve este lab.`);
      if (n === 3 && g < 8) btn(T('Raise g: do they settle on curves?', 'Sube g: ¿se asientan en curvas?'), { g: Math.min(8, g + 3) });
      btn(T('Back to rank 2 (explained)', 'Volver a rango 2 (explicado)'), { n: 2, g: 12, color: 'tipos' });
      if (n !== 4) btn(T('Rank 4: high-order zero at q = 1', 'Rango 4: cero de orden alto en q = 1'), { n: 4, g: 3 });
    }
    $('ex-resumen').innerHTML = `<p class="titular">${titular}</p><div class="vistas5">` +
      v.map(([id, k, nom, f]) => `<div class="v5" data-v="${id}"><span class="num">${k}</span><b>${nom}</b><div>${f}</div></div>`).join('') +
      `</div><p class="hilo">${hilo}</p><div class="pruebas"><span>${T('Try next:', 'Prueba ahora:')}</span> ${prueba.join(' ')}</div>`;
    $('ex-resumen').querySelectorAll('.prueba').forEach(b => { b.onclick = () => HRVLAB.aplicar(JSON.parse(b.dataset.e)); });
    $('ex-resumen').querySelectorAll('.v5').forEach(b => { b.onclick = () => HRVLAB.vista(b.dataset.v, true); });
  }
  function cierre(concl, cambia, pruebas) {
    return `<div class="cierre"><p><b>→ ${T('What to conclude', 'Qué concluir')}.</b> ${concl}</p>` +
      `<div><b>⇄ ${T('If you change…', 'Si cambias…')}</b>${li(cambia)}</div>` +
      (pruebas.length ? `<div class="pruebas"><span>${T('Try, and check the prediction:', 'Prueba, y contrasta la predicción:')}</span> ` +
        pruebas.map(([txt, e]) => `<button class="prueba" data-e='${JSON.stringify(e)}'>${txt}</button>`).join(' ') + '</div>' : '') + '</div>';
  }
  function cierres(P) {
    const n = P.n, g = P.g, zs = ceros(n, g), D = zs.length, C = enC(zs).length, r = 2 * g - 2, out = {};
    const W = T('<b>window</b>: zooms the plane only; nothing mathematical changes.', '<b>ventana</b>: solo acerca o aleja el plano; no cambia nada matemático.');
    if (n === 2) {
      const [h] = peorHueco(zs, g), pc = Math.round(100 * h / Math.log(5)), fuera = enC(zs).filter(z => !enArcos(z)).length;
      out.paisaje = cierre(
        T(`Finding the ${D} zeros of a degree-${D} polynomial is replaced by reading a map: the zeros can only be where two of the four terms tie. Here the worst zero uses ${pc} % of the margin the theorem allows, and at every zero the two largest terms differ by at most ${f3(Math.log(5) / r)} in log-size.`,
          `Hallar los ${D} ceros de un polinomio de grado ${D} se sustituye por leer un mapa: los ceros solo pueden estar donde empatan dos de los cuatro términos. Aquí el peor cero usa el ${pc} % del margen que permite el teorema, y en cada cero los dos términos mayores difieren como mucho ${f3(Math.log(5) / r)} en log-tamaño.`),
        [T(`<b>g</b>: the degree 6(g − 1) grows and the margin log 5/(2g − 2) shrinks, so the zeros hug the white borders more tightly. The 4 real zeros move towards ±2 and ±½.`, `<b>g</b>: el grado 6(g − 1) crece y el margen log 5/(2g − 2) se encoge, así que los ceros se pegan más a las fronteras blancas. Los 4 ceros reales se acercan a ±2 y ±½.`),
         T(`<b>colour</b>: «character type» shows the <i>cause</i> (which term wins); «phase» shows each zero as a point where all colours meet.`, `<b>color</b>: «tipo de carácter» muestra la <i>causa</i> (qué término gana); «fase» muestra cada cero como un punto donde se juntan todos los colores.`),
         T(`<b>limit surface</b>: the g → ∞ height max log|term|/3; the real surface sits on it except in the thin valleys at the borders.`, `<b>superficie límite</b>: la altura de g → ∞, máx log|término|/3; la superficie real se apoya en ella salvo en los valles finos de las fronteras.`), W],
        [[T('g = 24 → zeros on the borders, margin ≤ 0.035', 'g = 24 → ceros sobre las fronteras, margen ≤ 0,035'), { g: 24, tienda: true, color: 'tipos' }],
         [T('colour = phase → every zero is a colour wheel', 'color = fase → cada cero es una rueda de colores'), { color: 'arg' }],
         [T('n = 3 → seven regions instead of four', 'n = 3 → siete regiones en vez de cuatro'), { n: 3, g: 4, color: 'tipos' }]]);
      out.torre = cierre(
        T(`The layers do not wander: they converge onto fixed curves (the borders), and what depends on g is only the bookkeeping on the unit circle, with period 3. Here g = ${g} ≡ ${g % 3} (mod 3): ${C} zeros on the circle${fuera ? `, ${fuera} of them just past the arc (the ζ₃ anomaly)` : ', none past the arcs'}.`,
          `Las capas no vagan: convergen a curvas fijas (las fronteras), y lo único que depende de g es la contabilidad sobre el círculo unidad, con período 3. Aquí g = ${g} ≡ ${g % 3} (mod 3): ${C} ceros en el círculo${fuera ? `, ${fuera} de ellos justo pasado el arco (la anomalía de ζ₃)` : ', ninguno fuera de los arcos'}.`),
        [T(`<b>stack genera</b>: how many layers are drawn; more layers show the convergence and fill the right-hand plot of the zoom.`, `<b>apilar géneros</b>: cuántas capas se dibujan; más capas muestran la convergencia y llenan la gráfica derecha del zoom.`),
         T(`<b>g mod 3</b>: decides the circle count, (2g − 6)/3, (2g + 10)/3 or (2g + 2)/3; only g ≡ 1 produces zeros past the arcs.`, `<b>g mód 3</b>: decide el recuento del círculo, (2g − 6)/3, (2g + 10)/3 o (2g + 2)/3; solo g ≡ 1 produce ceros fuera de los arcos.`)],
        [[T('g = 7 → 8 on the circle, 4 past the arc (red rings)', 'g = 7 → 8 en el círculo, 4 fuera del arco (anillos rojos)'), { g: 7, G: 30 }],
         [T('g = 8 → 6 on the circle, none past the arc', 'g = 8 → 6 en el círculo, ninguno fuera del arco'), { g: 8, G: 30 }]]);
    } else if (n === 3) {
      const e = window.HRVPRUEBAS ? HRVPRUEBAS.obtener(3, g) : null, hu = e && e.pruebas.find(q => q.id === 'hueco3');
      out.paisaje = cierre(
        T(`The rank-2 mechanism carries over: with the seven-term identity HRV (3.2.4), the zeros can only lie near borders where two GL₃ types tie. Here the worst zero has r·gap = ${hu ? hu.valor : '?'} against the ceiling log 16 ≈ 2.773.`,
          `El mecanismo de rango 2 se traslada: con la identidad de siete términos HRV (3.2.4), los ceros solo pueden estar cerca de fronteras donde empatan dos tipos de GL₃. Aquí el peor cero tiene r·hueco = ${hu ? hu.valor : '?'} frente al techo log 16 ≈ 2,773.`),
        [T(`<b>g</b> (≤ 8): the margin log 16/(2g − 2) shrinks; the zeros should hug the borders more tightly.`, `<b>g</b> (≤ 8): el margen log 16/(2g − 2) se encoge; los ceros deberían pegarse más a las fronteras.`),
         T(`<b>colour = character type</b>: shows which of the seven types has the largest |b<sub>τ</sub>|.`, `<b>color = tipo de carácter</b>: muestra cuál de los siete tipos tiene el |b<sub>τ</sub>| mayor.`), W],
        [[T('g = 8 → tighter on the borders', 'g = 8 → más pegados a las fronteras'), { g: 8, color: 'tipos', tienda: true }],
         [T('back to rank 2 → four regions', 'volver a rango 2 → cuatro regiones'), { n: 2, g: 12, color: 'tipos' }]]);
      out.torre = cierre(
        T(`The margin shrinks like 1/g, so the layers must approach the borders; with g ≤ 8 the limit curves cannot be read off yet.`, `El margen se encoge como 1/g, así que las capas tienen que acercarse a las fronteras; con g ≤ 8 aún no se pueden leer las curvas límite.`),
        [T(`<b>stack genera</b>: up to 8 for rank 3.`, `<b>apilar géneros</b>: hasta 8 en rango 3.`)], []);
    } else {
      out.paisaje = cierre(
        T(`Only what is proved for every rank can be concluded here: the zeros are symmetric under q ↦ 1/q and Ẽ(1) is the Euler characteristic. Where the zeros go is not explained for n = ${n}.`,
          `Aquí solo se puede concluir lo probado en todo rango: los ceros son simétricos por q ↦ 1/q y Ẽ(1) es la característica de Euler. Para n = ${n} no está explicado adónde van los ceros.`),
        [T(`<b>g</b>: the degree 2(g − 1)(n² − 1) grows fast, so few genera are available.`, `<b>g</b>: el grado 2(g − 1)(n² − 1) crece deprisa, así que hay pocos géneros disponibles.`), W],
        [[T('n = 3 → the type picture (seven types)', 'n = 3 → el dibujo por tipos (siete tipos)'), { n: 3, g: 4, color: 'tipos' }]]);
      out.torre = cierre(
        T(`Too few genera to see convergence; this is raw data for an open question.`, `Muy pocos géneros para ver convergencia; son datos en bruto para una pregunta abierta.`), [T(`<b>stack genera</b>: the maximum depends on n.`, `<b>apilar géneros</b>: el máximo depende de n.`)], []);
    }
    out.esfera = cierre(
      T(`Because of the q ↦ 1/q symmetry, counting zeros on the circle is counting real roots of R(x) in [−2, 2], which Sturm sequences do exactly. The lab counts from the computed zeros (${C} here); the same counts were certified with Sturm sequences in the Python reference, so a disagreement would point to a numerical problem, not to the mathematics.`,
        `Gracias a la simetría q ↦ 1/q, contar ceros en el círculo es contar raíces reales de R(x) en [−2, 2], y eso lo hacen exactamente las sucesiones de Sturm. El lab cuenta a partir de los ceros calculados (aquí ${C}); los mismos recuentos se certificaron con sucesiones de Sturm en la referencia de Python, así que un desacuerdo señalaría un problema numérico, no matemático.`),
      [T(`<b>g</b> or <b>n</b>: deg R = ${D / 2} here; for n = 2 the share of zeros on the circle tends to 1/9.`, `<b>g</b> o <b>n</b>: aquí grad R = ${D / 2}; para n = 2 la proporción de ceros en el círculo tiende a 1/9.`),
       T(`<b>drag</b> the sphere: the reflection through the equator |q| = 1 carries each zero to its twin 1/z̄.`, `<b>arrastra</b> la esfera: la reflexión por el ecuador |q| = 1 lleva cada cero a su gemelo 1/z̄.`)],
      [[T('n = 4, g = 3 → no left–right symmetry, still the 1/q symmetry', 'n = 4, g = 3 → sin simetría izquierda–derecha, pero con la de 1/q'), { n: 4, g: 3 }]]);
    out.trenzas = cierre(
      T(`The distance between each coloured thread and its grey one is a direct, numerical measure of how far the cohomology of M̃₂ is from pure. It is 0 at t = −1 by construction and grows as t moves away. This view always uses rank 2 (genus ${P.bg}), whatever n is above.`,
        `La distancia entre cada hilo de color y su gris es una medida directa y numérica de cuánto se aparta de la pureza la cohomología de M̃₂. Vale 0 en t = −1 por construcción y crece al alejarse t. Esta vista usa siempre rango 2 (género ${P.bg}), sea cual sea n arriba.`),
      [T(`<b>t end</b>: how far t travels from −1; read the distance in the line under the slice.`, `<b>t final</b>: hasta dónde viaja t desde −1; lee la distancia en la línea bajo el corte.`),
       T(`<b>braid genus</b>: higher genus, more threads and a larger off-diagonal mass in the weight–degree diagram.`, `<b>género de la trenza</b>: más género, más hilos y más masa fuera de la diagonal en el diagrama peso–grado.`)],
      [[T('t end = −0.9 → compare the distance with −0.35', 't final = −0,9 → compara la distancia con −0,35'), { tend: -0.9 }],
       [T('t end = −0.35 → the drift seen in the demo (4.411 at genus 4)', 't final = −0,35 → la deriva de la demo (4,411 en género 4)'), { tend: -0.35, bg: 4 }]]);
    const mI = (n === 2) ? (g % 2 ? T('not a zero (g odd)', 'no es cero (g impar)') : T('a zero (g even)', 'un cero (g par)')) : '';
    out.arit = cierre(
      T(`Everything here is exact (integers, no rounding). The sign of Ẽ(1) = ${String(BigInt(HRV.mobius(n)) * BigInt(n) ** BigInt(2 * g - 3))} decides whether a counting interpretation is even possible${n === 2 ? `, and q = i is ${mI}` : ''}. A root of unity ζ<sub>m</sub> is a zero exactly when the cyclotomic polynomial Φ<sub>m</sub> divides Ẽ, which is what the multiplicity column shows.`,
        `Aquí todo es exacto (enteros, sin redondeo). El signo de Ẽ(1) = ${String(BigInt(HRV.mobius(n)) * BigInt(n) ** BigInt(2 * g - 3))} decide si cabe siquiera una interpretación como recuento${n === 2 ? `, y q = i es ${mI}` : ''}. Una raíz de la unidad ζ<sub>m</sub> es cero exactamente cuando el polinomio ciclotómico Φ<sub>m</sub> divide a Ẽ, y eso es lo que muestra la columna de multiplicidad.`),
      [T(`<b>m</b>: which root of unity is evaluated; the residues are Ẽ mod q<sup>m</sup> − 1.`, `<b>m</b>: qué raíz de la unidad se evalúa; los restos son Ẽ mód q<sup>m</sup> − 1.`),
       T(`<b>g parity</b> (n = 2): switches q = ±i between zero and non-zero.`, `<b>paridad de g</b> (n = 2): cambia q = ±i entre cero y no cero.`),
       T(`<b>n = 4</b>: q = 1 becomes a zero of order 2(g − 1).`, `<b>n = 4</b>: q = 1 pasa a ser un cero de orden 2(g − 1).`)],
      [[T('m = 4, g + 1 → q = i flips', 'm = 4, g + 1 → q = i cambia'), { n: 2, m: 4, g: Math.min(30, g + 1) }],
       [T('n = 4, g = 3 → order 4 at q = 1', 'n = 4, g = 3 → orden 4 en q = 1'), { n: 4, g: 3 }]]);
    for (const [k, h] of Object.entries(out)) { const el = $('ex-' + k); if (el) el.insertAdjacentHTML('beforeend', h); }
    document.querySelectorAll('.explica .cierre .prueba').forEach(b => { b.onclick = () => HRVLAB.aplicar(JSON.parse(b.dataset.e)); });
  }
  function datos(n, g) {
    const zs = ceros(n, g), Cz = enC(zs);
    return { D: zs.length, C: Cz.length, R: reales(zs).length, fuera: Cz.filter(z => !enArcos(z)).length,
      gap: n === 2 ? peorHueco(zs, g)[0] : null, cota: Math.log(5) };
  }
  window.HRVEX = { datos, explicar(P) { resumen(P); paisaje(P); torre(P); esfera(P); trenzas(P); arit(P); cierres(P); } };  // los fallos los muestra app.js
})();
