// encaje: web de blueprints (no investigación): de qué dirección se lee el PDF de una obra citada. Miré excovery.lemmario.puntos (url_pdf hace esto
// mismo en Python, al construir, para buscar la página) y linkcheck (comprueba enlaces de un PDF): ninguno corre en el navegador, que es donde se
// pide la dirección al abrir la obra. arXiv y Zenodo dejan leer sus PDF desde cualquier origen (no sus páginas); la regla de elegir el .pdf es la misma.
const guardado = new Map();

/** Dirección del PDF de un registro de Zenodo: el primero que acaba en .pdf (el «_es» después), o null si no tiene. */
async function deZenodo(n) {
  if (!guardado.has(n)) {
    guardado.set(n, (async () => {
      const r = await fetch(`https://zenodo.org/api/records/${n}`);
      if (!r.ok) throw new Error(`Zenodo ${r.status}`);
      const registro = await r.json(), version = registro.id || n;      // un DOI «de concepto» responde con la última versión
      const pdfs = (registro.files || []).map(f => f.key).filter(k => /\.pdf$/i.test(k)).sort((a, b) => /_es\.pdf$/i.test(a) - /_es\.pdf$/i.test(b));
      return pdfs.length ? `https://zenodo.org/api/records/${version}/files/${encodeURIComponent(pdfs[0])}/content` : null;
    })());
  }
  return guardado.get(n);
}

/** El PDF de una referencia {arxiv, zenodo}: su dirección, o null si no hay (o no se pudo saber). */
export async function urlPdf({arxiv, zenodo}) {
  if (arxiv) return `https://arxiv.org/pdf/${arxiv}`;
  if (!zenodo) return null;
  try { return await deZenodo(zenodo); } catch (e) { console.warn('Zenodo', zenodo, e); return null; }
}
