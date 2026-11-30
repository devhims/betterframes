// Installed components ship without separate artwork downloads. The website keeps the real images
// for its previews, but the installer
//   - keeps logos and fonts, embedded as data URIs (data/artwork-embeds.json), and
//   - replaces every other image with a generated placeholder of the same size (data/artwork-sizes.json),
// so `shadcn add` installs everything in one step. Users can pass their own images instead.
// The same file lives in the website repo's scripts/ folder; keep the two copies identical.

import {createHash} from 'node:crypto';

// Written once and used twice: at build time, and inside the installed renderer as a fallback for
// images whose names are built at runtime.
const placeholderSource = `var placeholderTones = [["#dcd7e8","#b8b1cc"],["#d5e3e7","#a8c1c8"],["#e8dfd4","#c8b7a3"],["#dce7d5","#b3c8a5"],["#e8d5dd","#c8a4b5"],["#dddde2","#b2b2bc"]];
function placeholderImage(file, width, height) {
  let seed = 0;
  for (const c of file) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
  const [from, to] = placeholderTones[seed % placeholderTones.length], s = Math.min(width, height) / 40;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="xMidYMid slice">'
    + '<defs><linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + from + '"/><stop offset="1" stop-color="' + to + '"/></linearGradient></defs>'
    + '<rect width="' + width + '" height="' + height + '" fill="url(#p)"/>'
    + '<g fill="#fff" fill-opacity=".5" transform="translate(' + width / 2 + ' ' + height / 2 + ') scale(' + s + ')"><circle cx="-5" cy="-5" r="2.6"/><path d="M-11 7-3-2 2 3 5 0 11 7Z"/></g></svg>';
  return "data:image/svg+xml," + encodeURIComponent(svg);
}`;
const placeholderImage = new Function(placeholderSource + '\nreturn placeholderImage;')();

// /fonts/ only as a top-level path, so relative assets/fonts/ references are left to their resolver.
const ROOTS = '(?<![\\w.-])/(?:component-art|film-assets|video2ctx|fonts)';
const ASSET = new RegExp(ROOTS + '/[\\w./-]+?\\.(?:jpe?g|png|webp|svg|woff2)', 'g');
const LICENSE = new RegExp(ROOTS + '/(?:[\\w-]+/)*OFL\\.txt', 'g');
const LEFTOVER = new RegExp(ROOTS + '/[\\w./-]*');

// The installed value for one public artwork path.
function bundled(path, artwork) {
  const hash = artwork.embeds.paths[path];
  if (hash && path.endsWith('.woff2')) {
    const family = /^\/fonts\/([\w-]+)\/[\w.-]+$/.exec(path)?.[1];
    artwork.licenses?.add(family && !/geist/i.test(family) ? '/fonts/' + family + '/OFL.txt' : 'geist');
  }
  if (hash) return artwork.embeds.data[hash];
  if (path.endsWith('.woff2')) throw Error('Font missing from data/artwork-embeds.json: ' + path);
  const size = artwork.sizes[path];
  if (!size) throw Error('Unknown artwork size: ' + path);
  artwork.placeholders = (artwork.placeholders ?? 0) + 1;
  return placeholderImage(path, size[0], size[1]);
}

// Width and height from a PNG, JPEG or WebP header.
function rasterSize(b) {
  if (b[0] === 0x89 && b[1] === 0x50) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (chunk === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
    if (chunk === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length;) {
      while (b[i] === 0xff) i++;
      const marker = b[i++];
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) return [b.readUInt16BE(i + 5), b.readUInt16BE(i + 3)];
      i += b.readUInt16BE(i);
    }
  }
  throw Error('Unreadable embedded image');
}

// Renderers built on SourceSurface load images by name from a base folder.
const SURFACE_ROOT = /var assetRoot = "(\/[\w-]+\/[\w-]+)";/;
const SURFACE_LOAD = 'images[key] || assetBase + "/" + file';

// The video2ctx renderers resolve relative assets/ paths against a folder per film group.
const GROUP_URL = 'var assetUrl = (value, base, group) => value.replace(/(?<![\\w/])assets\\//g, `${base.replace(/\\/$/, "")}/${group}/assets/`);';
const GROUP_BASE = 'props.assetBase || "/film-assets"';

// Cinematic renderers resolve names against /video2ctx unless an asset base is passed.
const CINEMATIC = `function cinematicAssetUrl(original, assetBase) {
  if (original.startsWith("/video2ctx/") && assetBase) return assetBase + original.slice("/video2ctx".length);
  return original.startsWith("/") || /^https?:/.test(original) ? original : \`\${assetBase || "/video2ctx"}/\${original}\`;
}`;

export function placeholderArt(content, artwork) {
  let out = content;
  // The bundler may include the helper more than once, renaming later copies (cinematicAssetUrl2).
  const cinematic = new RegExp(CINEMATIC.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('function cinematicAssetUrl\\(', 'function cinematicAssetUrl(\\d*)\\('), 'g');
  if (cinematic.test(out)) {
    const files = {};
    for (const path of new Set([...Object.keys(artwork.sizes), ...Object.keys(artwork.embeds.paths)])) {
      if (!path.startsWith('/video2ctx/')) continue;
      const file = path.slice('/video2ctx/'.length);
      if (out.includes('"' + file + '"') || out.includes('"' + path + '"')) files[file] = bundled(path, artwork);
    }
    const sizes = Object.fromEntries(Object.entries(artwork.sizes).filter(([path]) => path.startsWith('/video2ctx/'))
      .map(([path, size]) => [path.slice('/video2ctx/'.length), size]));
    let first = true;
    out = out.replace(cinematic, (_, suffix) => {
      const shared = first ? placeholderSource + '\nvar cinematicArt = ' + JSON.stringify(files) + ';\nvar cinematicSizes = ' + JSON.stringify(sizes) + ';\n' : '';
      first = false;
      return shared + 'function cinematicAssetUrl' + suffix + '(original, assetBase) {\n'
        + '  const file = original.replace(/^\\/video2ctx\\//, "");\n'
        + '  if (/^(?:https?|data):/.test(original)) return original;\n'
        + '  if (assetBase) return assetBase.replace(/\\/$/, "") + "/" + file.replace(/^\\//, "");\n'
        + '  return cinematicArt[file] ?? (original.startsWith("/") ? original : placeholderImage(file, ...(cinematicSizes[file] || [1600, 900])));\n'
        + '}';
    });
    // Folder prefixes for names built at runtime ("/video2ctx/evidence-v5/" + id) become relative,
    // so those images also resolve through the helper.
    const relative = out.replace(/(["'`])\/video2ctx\/((?:[\w-]+\/)*)(?=["'`])/g, '$1$2');
    if (relative !== out) artwork.placeholders = (artwork.placeholders ?? 0) + 1;
    out = relative;
  }
  const root = SURFACE_ROOT.exec(out)?.[1];
  if (root && out.includes(SURFACE_LOAD)) {
    const files = {};
    for (const path of new Set([...Object.keys(artwork.sizes), ...Object.keys(artwork.embeds.paths)])) {
      const file = path.slice(root.length + 1);
      if (path.startsWith(root + '/') && out.includes('"' + file + '"')) files[file] = bundled(path, artwork);
    }
    out = out.replace(SURFACE_ROOT, 'var assetRoot = "";')
      .replace(SURFACE_LOAD, 'images[key] || (assetBase ? assetBase + "/" + file : bundledArt[file] || placeholderImage(file, 1600, 900))')
      .replace('function SourceSurface(', placeholderSource + '\nvar bundledArt = ' + JSON.stringify(files) + ';\nfunction SourceSurface(');
  }
  if (out.includes(GROUP_URL)) {
    const groups = new Set([...out.matchAll(/["']?group["']?\s*:\s*["']([\w-]+)["']/g)].map(match => match[1]));
    const refs = new Set([...out.matchAll(/(?<![\w/])assets\/[\w./-]+\.(?:jpe?g|png|webp|svg|woff2)/g)].map(match => match[0]));
    const files = {};
    for (const group of groups) for (const ref of refs) {
      const path = '/film-assets/' + group + '/' + ref;
      if (artwork.embeds.paths[path] || artwork.sizes[path]) files[group + '/' + ref] = bundled(path, artwork);
    }
    for (const ref of refs) if (![...groups].some(group => files[group + '/' + ref])) throw Error('Unresolved asset: ' + ref);
    out = out.replace(GROUP_URL, 'var bundledArt = ' + JSON.stringify(files) + ';\n'
      + 'var assetUrl = (value, base, group) => base ? value.replace(/(?<![\\w/])assets\\//g, `${base.replace(/\\/$/, "")}/${group}/assets/`)'
      + ' : value.replace(/(?<![\\w/])assets\\/[\\w./-]+/g, (path) => bundledArt[group + "/" + path] ?? path);')
      .replaceAll(GROUP_BASE, 'props.assetBase || ""');
  }
  // Paths named in full, such as the defaults of a collage, and font licenses, which ship as a text file.
  out = out.replace(ASSET, path => bundled(path, artwork));
  out = out.replace(LICENSE, path => {
    artwork.licenses?.add(path.startsWith('/fonts/') ? path : 'geist');
    return './' + artwork.id + '-font-license.txt';
  });
  // A default folder such as assetBase = "/component-art/008" becomes "", which selects the bundled
  // (now placeholder) image unless the user passes their own folder.
  out = out.replace(new RegExp('(["\'`])' + ROOTS + '/[\\w-]+\\1', 'g'), '$1$1');
  // Photos embedded as data (for example by the bundler) become placeholders too. Approved logos stay.
  const logos = new Set(Object.values(artwork.embeds.data));
  out = out.replace(/data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+/g, uri => {
    if (logos.has(uri)) return uri;
    const bytes = Buffer.from(uri.slice(uri.indexOf(',') + 1), 'base64');
    const hash = createHash('sha256').update(bytes).digest('hex');
    if (artwork.approved[hash]) return uri;
    const [width, height] = rasterSize(bytes);
    artwork.placeholders = (artwork.placeholders ?? 0) + 1;
    return placeholderImage(hash, width, height);
  });
  const left = out.match(LEFTOVER);
  if (left) throw Error('Installer still refers to film artwork: ' + left[0]);
  return out;
}

export const usesBundledFonts = content => content.includes('data:font/woff2');
