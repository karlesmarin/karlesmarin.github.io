// encaje: adaptador del visor (excovery/estilo/componentes/visor.js) para leer el PDF EN EL NAVEGADOR con PDF.js, sin
// datos preparados en Hugging Face (Carles 22-dic: «pdf de Zenodo, hf no»). Da la misma forma que escribe
// excovery.visor.preparar (datos.json) y además imagen(i, mini). Se publica en /js/ del sitio de usuario, una vez.
const PDFJS = new URL('pdfjs-6.5.438/', import.meta.url).href;
const ANCHO = 1600, ANCHO_MINI = 200;

// El fichero de una versión de Zenodo no cambia nunca: se guarda en el navegador del lector y no se vuelve a pedir.
// Zenodo limita las peticiones por minuto: si está ocupado (o la red falla), se espera y se reintenta.
const ALMACEN = 'pdf-zenodo-1';

const PLAZO = 12000;      // ms sin respuesta de Zenodo antes de ir a la copia
const COPIA = 'https://huggingface.co/datasets/karlexmarin/pdf-viewer/resolve/main/';

export function respaldo(url) {
  const m = /^https:\/\/zenodo\.org\/api\/records\/(\d+)\/files\/([^?#]+?)\/content/.exec(url);
  if (!m) return [];
  const idiomas = /[_-]es\.pdf$/i.test(m[2]) ? ['es', 'en'] : ['en', 'es'];
  return idiomas.map(i => COPIA + i + '/' + m[1] + '/' + m[2]);
}

// el plazo es solo para que EMPIECE a responder: una descarga lenta que avanza no se corta
async function pedir(url, plazo) {
  const corte = new AbortController(), t = plazo ? setTimeout(() => corte.abort(), plazo) : 0;
  try { return await fetch(url, { signal: corte.signal }); } finally { clearTimeout(t); }
}

async function bajar(url, alAvanzar, alEsperar) {
  let caja = null;
  try {
    caja = await caches.open(ALMACEN);
    const guardado = await caja.match(url);
    if (guardado) return new Uint8Array(await guardado.arrayBuffer());
  } catch (e) { console.info('visor: sin almacén local', e && e.message); }
  const otras = respaldo(url);
  for (let intento = 0; ; intento++) {
    let r = null, fallo = null;
    r = await pedir(url, otras.length ? PLAZO : 0).catch(e => { fallo = e; return null; });
    // Zenodo no responde o está ocupado: la copia del mismo fichero en Hugging Face; si tampoco, se espera a Zenodo
    for (const otra of r && r.ok ? [] : otras) {
      const b = await pedir(otra, 0).catch(() => null);
      if (b && b.ok) { console.info('visor: Zenodo no responde; se lee la copia'); r = b; fallo = null; break; }
    }
    if (r && r.ok) {
      const total = +r.headers.get('content-length') || 0, lector = r.body.getReader(), trozos = [];
      let hecho = 0;
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        trozos.push(value); hecho += value.length;
        if (alAvanzar) alAvanzar(hecho, total);
      }
      const datos = new Uint8Array(await new Blob(trozos).arrayBuffer());
      try { if (caja) await caja.put(url, new Response(datos.slice(), { headers: { 'content-type': 'application/pdf' } })); }
      catch (e) { console.info('visor: no se pudo guardar', e && e.message); }
      return datos;
    }
    if (intento >= 4 || (r && r.status < 500 && r.status !== 429)) throw fallo || new Error('HTTP ' + r.status);
    const reinicio = r ? +r.headers.get('x-ratelimit-reset') - Date.now() / 1000 : 0;
    const espera = Math.round(Math.min(90, Math.max(5 * (intento + 1), reinicio || 0)));
    if (alEsperar) alEsperar(espera);
    await new Promise(ok => setTimeout(ok, espera * 1000));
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
