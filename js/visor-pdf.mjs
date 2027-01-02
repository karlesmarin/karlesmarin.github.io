// encaje: adaptador del visor (excovery/estilo/componentes/visor.js) para leer el PDF EN EL NAVEGADOR con PDF.js, sin
// datos preparados en Hugging Face (Carles 22-dic: «pdf de Zenodo, hf no»). Da la misma forma que escribe
// excovery.visor.preparar (datos.json) y además imagen(i, mini). Se publica en /js/ del sitio de usuario, una vez.
const PDFJS = new URL('pdfjs-6.5.438/', import.meta.url).href;
const ANCHO = 1600, ANCHO_MINI = 200;

// Se guarda en el navegador del lector ligado a su md5: un registro admite sustituir el fichero SIN cambiar de dirección
// (2-ene-2027, Carles: «desde el enlace de mathstodon esta cogiendo uno antiguo»).
// Zenodo limita las peticiones por minuto: si está ocupado (o la red falla), se espera y se reintenta.
const ALMACEN = 'pdf-zenodo-1';

const RELEVO = 3000;      // si en 3 s Zenodo no ha entregado el fichero ENTERO, se pide además la copia
const COPIA = 'https://huggingface.co/datasets/karlexmarin/pdf-viewer/resolve/main/';

export function respaldo(url) {
  const m = /^https:\/\/zenodo\.org\/api\/records\/(\d+)\/files\/([^?#]+?)\/content/.exec(url);
  if (!m) return [];
  const idiomas = /[_-]es\.pdf$/i.test(m[2]) ? ['es', 'en'] : ['en', 'es'];
  return idiomas.map(i => COPIA + i + '/' + m[1] + '/' + m[2]);
}

async function entero(url, alAvanzar, senal) {
  const r = await fetch(url, { signal: senal, cache: 'no-cache' });
  if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { r });
  const total = +r.headers.get('content-length') || 0, lector = r.body.getReader(), trozos = [];
  let hecho = 0;
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    trozos.push(value); hecho += value.length;
    if (alAvanzar) alAvanzar(hecho, total);
  }
  return new Uint8Array(await new Blob(trozos).arrayBuffer());
}

// el primero que llegue entero gana y el otro se corta; si uno falla, el siguiente sale sin esperar
function primero(urls, alAvanzar, tam, fecha) {
  return new Promise((ok, ko) => {
    const cortes = [];
    let vivas = 0, mayor = 0, reloj = 0, fallo = null, hecho = false;
    const avance = (h, t) => { if (h > mayor) { mayor = h; if (alAvanzar) alAvanzar(h, t); } };
    function otra() {
      clearTimeout(reloj);
      const i = cortes.length, c = new AbortController();
      cortes.push(c); vivas++;
      entero(urls[i], avance, c.signal).then(datos => {
        // la copia puede ser de antes de sustituir el fichero en Zenodo (2-ene: las seis lo eran)
        const mala = new Error('la copia no es el fichero de Zenodo');
        if (i && tam && datos.length !== tam) throw mala;
        if (!i || !fecha) return datos;
        return fechaCopia(urls[i]).then(h => { if (h <= fecha) throw mala; return datos; });
      }).then(datos => {
        if (hecho) return;
        hecho = true; clearTimeout(reloj); cortes.forEach(x => x !== c && x.abort());
        if (i) { console.info('visor: Zenodo va lento o no responde; se lee la copia'); datos.deCopia = true; }
        ok(datos);
      }, e => {
        vivas--;
        if (hecho) return;
        if (i === 0 || !fallo) fallo = e;            // el error que manda es el de Zenodo
        if (cortes.length < urls.length) otra(); else if (!vivas) ko(fallo);
      });
      if (cortes.length < urls.length) reloj = setTimeout(otra, RELEVO);
    }
    otra();
  });
}

// el md5 actual del fichero; vacío si no es de Zenodo o si no contesta en 5 s (entonces vale la copia que haya)
async function huella(url) {
  const m = /^(https:\/\/zenodo\.org\/api\/records\/\d+\/files\/[^?#]+?)\/content/.exec(url);
  if (!m) return {};
  try {
    const r = await fetch(m[1], { cache: 'no-cache', signal: AbortSignal.timeout(5000) });
    const f = r.ok ? await r.json() : {};
    return { v: f.checksum, tam: f.size, fecha: Date.parse(f.updated) };
  } catch { return {}; }
}

// fecha y hora (Carles, 2-ene) de la copia; sin respuesta no se sabe y la copia no vale
async function fechaCopia(copia) {
  const m = /^https:\/\/huggingface\.co\/datasets\/([^/]+\/[^/]+)\/resolve\/main\/(.+)\/([^/]+)$/.exec(copia);
  if (!m) return 0;
  try {
    const r = await fetch(`https://huggingface.co/api/datasets/${m[1]}/tree/main/${m[2]}?expand=true`, { signal: AbortSignal.timeout(8000) });
    const f = (await r.json()).find(x => x.path === `${m[2]}/${m[3]}`);
    return Date.parse(f.lastCommit.date) || 0;
  } catch { return 0; }
}

async function bajar(url, alAvanzar, alEsperar) {
  let caja = null;
  const { v, tam, fecha } = await huella(url), clave = v ? url + '?v=' + v : url;
  try {
    caja = await caches.open(ALMACEN);
    const guardado = await caja.match(clave, { ignoreSearch: !v });
    if (guardado) return new Uint8Array(await guardado.arrayBuffer());
  } catch (e) { console.info('visor: sin almacén local', e && e.message); }
  const urls = [url, ...respaldo(url)];
  for (let intento = 0; ; intento++) {
    try {
      const datos = await primero(urls, alAvanzar, tam, fecha);
      try {
        if (caja && !datos.deCopia) {
          await caja.delete(url, { ignoreSearch: true });
          await caja.put(clave, new Response(datos.slice(), { headers: { 'content-type': 'application/pdf' } }));
        }
      }
      catch (e) { console.info('visor: no se pudo guardar', e && e.message); }
      return datos;
    } catch (e) {
      const r = e && e.r;
      if (intento >= 4 || (r && r.status < 500 && r.status !== 429)) throw e;
      const reinicio = r ? +r.headers.get('x-ratelimit-reset') - Date.now() / 1000 : 0;
      const espera = Math.round(Math.min(90, Math.max(5 * (intento + 1), reinicio || 0)));
      if (alEsperar) alEsperar(espera);
      await new Promise(ok => setTimeout(ok, espera * 1000));
    }
  }
}

export async function leer(url, alAvanzar, alEsperar) {
  const lib = await import(PDFJS + 'build/pdf.mjs');
  lib.GlobalWorkerOptions.workerSrc = PDFJS + 'build/pdf.worker.mjs';
  const tarea = lib.getDocument({
    data: await bajar(url, alAvanzar, alEsperar), cMapUrl: PDFJS + 'cmaps/', cMapPacked: true, standardFontDataUrl: PDFJS + 'standard_fonts/',
    wasmUrl: PDFJS + 'wasm/', iccUrl: PDFJS + 'iccs/'
  });
  const pdf = await tarea.promise;

  const paginasPdf = [];
  for (let i = 1; i <= pdf.numPages; i++) paginasPdf.push(await pdf.getPage(i));

  // destino interno (nombre o lista) -> [página desde 1, altura 0..1 desde arriba o null]
  async function destino(d) {
    try {
      const x = typeof d === 'string' ? await pdf.getDestination(d) : d;
      if (!x) return null;
      const k = typeof x[0] === 'object' ? await pdf.getPageIndex(x[0]) : x[0];
      const nombre = x[1] && x[1].name;
      const arriba = nombre === 'XYZ' ? x[3] : (nombre === 'FitH' || nombre === 'FitBH') ? x[2] : null;
      let yd = null;
      if (typeof arriba === 'number') {
        const v = paginasPdf[k].getViewport({ scale: 1 });
        yd = Math.max(0, Math.min(1, v.convertToViewportPoint(0, arriba)[1] / v.height));
      }
      return [k + 1, yd];
    } catch (e) { console.info('visor: destino sin resolver', e && e.message); return null; }
  }

  const paginas = [];
  for (const p of paginasPdf) {
    const v = p.getViewport({ scale: 1 });
    const caja = r => {
      const [a, b] = v.convertToViewportPoint(r[0], r[1]), [c, d] = v.convertToViewportPoint(r[2], r[3]);
      return [Math.min(a, c) / v.width, Math.min(b, d) / v.height, Math.max(a, c) / v.width, Math.max(b, d) / v.height];
    };
    const enlaces = [];
    for (const a of await p.getAnnotations()) {
      if (a.subtype !== 'Link') continue;
      if (a.url || a.unsafeUrl) {
        const u = a.url || a.unsafeUrl;
        if (/^(https?|mailto):/i.test(u)) enlaces.push([...caja(a.rect), u, null, null]);
      } else if (a.dest) {
        const d = await destino(a.dest);
        if (d) enlaces.push([...caja(a.rect), null, d[0], d[1]]);
      }
    }
    // texto: los trozos de una misma línea se juntan; un hueco vertical grande abre otro bloque (párrafo)
    const texto = [];
    let linea = null, bloque = 0, previo = null;
    const cerrar = () => {
      if (linea && linea.t.trim()) {
        if (previo && linea.y0 - previo.y1 > (previo.y1 - previo.y0) * 0.9) bloque++;
        texto.push([linea.x0, linea.y0, linea.x1, linea.y1, linea.t.trim(), bloque]);
        previo = linea;
      }
      linea = null;
    };
    for (const it of (await p.getTextContent()).items) {
      if (typeof it.str !== 'string') continue;
      if (it.str) {
        const [, , , , e, f] = it.transform, alto = it.height || Math.abs(it.transform[3]);
        const [x0, y0, x1, y1] = caja([e, f - alto * 0.22, e + it.width, f + alto * 0.8]);
        if (linea && (y0 > linea.y1 || y1 < linea.y0 || x0 < linea.x0)) cerrar();
        if (!linea) linea = { x0, y0, x1, y1, t: it.str };
        else {
          linea.t += it.str;
          linea.x1 = Math.max(linea.x1, x1); linea.y0 = Math.min(linea.y0, y0); linea.y1 = Math.max(linea.y1, y1);
        }
      }
      if (it.hasEOL) cerrar();
    }
    cerrar();
    paginas.push({ ratio: v.width / v.height, texto, enlaces });
  }

  const indice = [];
  async function recorrer(items, nivel) {
    for (const it of items || []) {
      const d = it.dest ? await destino(it.dest) : null;
      if (d) indice.push([nivel, it.title, d[0]]);
      await recorrer(it.items, nivel + 1);
    }
  }
  await recorrer(await pdf.getOutline(), 1);

  // imágenes de página: se dibujan cuando se piden, de una en una, y se guardan
  const hechas = new Map();
  let cola = Promise.resolve();
  function imagen(i, mini) {
    const clave = (mini ? 'm' : 'p') + i;
    if (!hechas.has(clave)) {
      const tarea = cola.then(async () => {
        const p = paginasPdf[i - 1];
        const v = p.getViewport({ scale: (mini ? ANCHO_MINI : ANCHO) / p.getViewport({ scale: 1 }).width });
        const c = document.createElement('canvas');
        c.width = Math.round(v.width); c.height = Math.round(v.height);
        await p.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: v }).promise;
        const b = await new Promise(ok => c.toBlob(ok, 'image/webp', 0.9));
        c.width = c.height = 0;
        return URL.createObjectURL(b);
      });
      cola = tarea.catch(e => console.warn('visor: no se pudo dibujar la página ' + i, e));
      hechas.set(clave, tarea);
    }
    return hechas.get(clave);
  }

  return { n: pdf.numPages, paginas, indice, imagen };
}
