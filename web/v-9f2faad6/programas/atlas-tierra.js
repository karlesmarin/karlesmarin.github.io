// encaje: miré atlas-esfera.js (gira los puntos; el globo era el de la foto, quieto), excovery.lemmario.lab3d y lab-comun (el motor 3D de los laboratorios: pesa y necesita su página) y blueprints_web.mapas
// (grafos y cruces planos): ninguno envuelve una imagen en una esfera. Aquí solo la cuenta de cada punto del disco; el mapa lo pinta blueprints_web/atlas_tierra.py y el sitio del lienzo está en vistas/atlas.html y atlas.css.
// La Tierra del globo: el mapa del mundo (vistas/atlas-tierra.webp), envuelto en la esfera y girado con el mismo ángulo que la red de papers, con la luz de la foto: de arriba a la izquierda y de delante.

const INCLINA = .38, FRENTE = -.35, DOS_PI = 2 * Math.PI;      // la inclinación del eje es la de la red; al empezar mira al Atlántico, como la foto
const LUZ = [-.46, .58, .67], MANO = [.93, -.12, .2], NUCA = [-.12, -.96, .33];      // de dónde viene la luz, y dónde tocan el globo la mano y la cabeza (dan sombra)

/** `pedidos`: cuántos píxeles de lado; si no se dice, los que se ven. Devuelve pintar(giro), o null si el mapa no llega: entonces se queda el globo de la foto. */
export async function tierra(lienzo, pedidos) {
  const mapa = new Image();
  mapa.src = new URL('../vistas/atlas-tierra.webp', import.meta.url).href;
  try { await mapa.decode(); } catch { return null; }
  const W = mapa.naturalWidth, H = mapa.naturalHeight, fuera = new OffscreenCanvas(W, H).getContext('2d', {willReadFrequently: true});
  fuera.drawImage(mapa, 0, 0);
  const color = fuera.getImageData(0, 0, W, H).data, lado = pedidos || Math.round(Math.min(2, devicePixelRatio || 1) * lienzo.getBoundingClientRect().width) || 280;
  lienzo.width = lienzo.height = lado;
  const papel = lienzo.getContext('2d'), salida = papel.createImageData(lado, lado), R = lado / 2, ci = Math.cos(INCLINA), si = Math.sin(INCLINA);
  // de cada punto del disco, una vez: dónde va, la fila del mapa, su longitud con giro cero, la luz, el brillo y el canto
  const puntos = [];
  for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) {
    const x = (i + .5 - R) / R, y = (R - j - .5) / R, r2 = x * x + y * y;
    if (r2 >= 1) continue;
    const z = Math.sqrt(1 - r2), arriba = y * ci + z * si, fondo = z * ci - y * si;      // deshace la inclinación
    const difusa = Math.max(0, x * LUZ[0] + y * LUZ[1] + z * LUZ[2]), espejo = Math.max(0, 2 * difusa * z - LUZ[2]) ** 26;
    const tapa = p => 1 - .42 * Math.max(0, 1 - Math.hypot(x - p[0], y - p[1], z - p[2]) / .5) ** 1.5;
    puntos.push([4 * (j * lado + i), W * Math.min(H - 1, Math.floor(Math.acos(Math.max(-1, Math.min(1, arriba))) / Math.PI * H)), Math.atan2(x, fondo),
      (.56 + .68 * difusa) * (.6 + .4 * z ** .45) * tapa(MANO) * tapa(NUCA), 150 * espejo, 255 * Math.min(1, (1 - Math.sqrt(r2)) * R)]);
  }
  const [donde, fila] = [0, 1].map(c => Int32Array.from(puntos, p => p[c])), [angulo, luz, brillo, canto] = [2, 3, 4, 5].map(c => Float32Array.from(puntos, p => p[c]));
  return giro => {
    const d = salida.data, n = donde.length, corrido = FRENTE - giro + 5 * DOS_PI;
    for (let k = 0; k < n; k++) {
      const u = ((angulo[k] + corrido) / DOS_PI + .5) % 1, m = 4 * (fila[k] + Math.floor(u * W)), a = donde[k], f = luz[k], b = brillo[k];
      d[a] = color[m] * f + b; d[a + 1] = color[m + 1] * f + b; d[a + 2] = color[m + 2] * f + b; d[a + 3] = canto[k];
    }
    papel.putImageData(salida, 0, 0);
  };
}
