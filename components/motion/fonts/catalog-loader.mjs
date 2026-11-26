import {fontCatalog} from '../../../lib/font-catalog.mjs';

const loading = new Map();
export const catalogFamily = name => '"BF '+name+'", sans-serif';

export function loadCatalogFont(name) {
  if (loading.has(name)) return loading.get(name);
  const spec = fontCatalog.find(entry => entry.name === name);
  if (!spec) throw Error('Unknown catalog typeface: ' + name);
  const fonts = globalThis.document?.fonts ?? globalThis.fonts;
  if (!fonts || typeof FontFace === 'undefined') return Promise.resolve(false);
  // The standalone registry build embeds just the files the component uses.
  const src = typeof __BF_FONT_ASSETS__ === 'undefined' ? spec.src : __BF_FONT_ASSETS__[spec.src];
  const [low,high] = spec.weights;
  const face = new FontFace('BF '+name, 'url('+src+')', {
    weight:low === high ? String(low) : low+' '+high,
    ...(spec.opticalSize && {variationSettings:'"opsz" '+spec.opticalSize})
  });
  const ready = face.load().then(loaded => { fonts.add(loaded); return true; }).catch(() => {
    loading.delete(name);
    return false;
  });
  loading.set(name,ready);
  return ready;
}
