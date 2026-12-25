declare const __BF_FONT_ASSETS__: Record<string,string> | undefined;
import {fontCatalog} from '../../../lib/font-catalog.ts';

const loading = new Map<string,Promise<boolean>>();
export const catalogFamily = (name: string) => '"BF '+name+'", sans-serif';

export function loadCatalogFont(name: string) {
  const cached = loading.get(name);
  if (cached) return cached;
  const spec = fontCatalog.find(entry => entry.name === name);
  if (!spec) throw Error('Unknown catalog typeface: ' + name);
  const fonts = globalThis.document?.fonts ?? globalThis.fonts;
  if (!fonts || typeof FontFace === 'undefined') return Promise.resolve(false);
  // The standalone registry build embeds just the files the component uses.
  const url = (file: string) => typeof __BF_FONT_ASSETS__ === 'undefined' ? file : __BF_FONT_ASSETS__[file];
  const [low,high] = spec.weights;
  // A static family ships one file per cut; the browser picks the nearest cut for each weight.
  const faces: [string,string][] = spec.cuts ? spec.cuts.map(([file,weight]) => [file,String(weight)]) : [[spec.src,low === high ? String(low) : low+' '+high]];
  const ready = Promise.all(faces.map(([file,weight]) => new FontFace('BF '+name, 'url('+url(file)+')', {
    weight,
    ...(spec.opticalSize && {variationSettings:'"opsz" '+spec.opticalSize})
  }).load())).then(loaded => { loaded.forEach(face => fonts.add(face)); return true; }).catch(() => {
    loading.delete(name);
    return false;
  });
  loading.set(name,ready);
  return ready;
}
