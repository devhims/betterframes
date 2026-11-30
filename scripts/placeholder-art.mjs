// Installed components ship without the film artwork. The website keeps the real images for its
// previews, but the installer replaces each photo or frame with a generated placeholder of the same
// size, so `shadcn add` installs everything in one step. Users can pass their own images instead.
// The same file lives in the website repo's scripts/ folder; keep the two copies identical.

// Written once and used twice: at build time for literal image paths, and inside the installed
// renderer for images it loads by name.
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

const ART = /\/(?:component-art|film-assets)\/[\w./-]+?\.(?:jpe?g|png|webp)/g;
const LOAD = 'images[key] || assetBase + "/" + file';
const ROOT = /var assetRoot = "(\/(?:component-art|film-assets)\/[\w-]+)";/;

export function placeholderArt(content, sizes) {
  let out = content;
  // Renderers that load images by name from a base folder.
  const root = ROOT.exec(out)?.[1];
  if (root && out.includes(LOAD)) {
    const known = Object.fromEntries(Object.entries(sizes)
      .filter(([path]) => path.startsWith(root + '/') && out.includes('"' + path.slice(root.length + 1) + '"'))
      .map(([path, size]) => [path.slice(root.length + 1), size]));
    out = out.replace(ROOT, 'var assetRoot = "";')
      .replace(LOAD, 'images[key] || (assetBase ? assetBase + "/" + file : placeholder(file))')
      .replace('function SourceSurface(', placeholderSource + '\nvar placeholderSizes = ' + JSON.stringify(known) + ';\n'
        + 'function placeholder(file) {\n  const [width, height] = placeholderSizes[file] || [1600, 900];\n  return placeholderImage(file, width, height);\n}\nfunction SourceSurface(');
  }
  // Images named in full, such as the defaults of a collage.
  out = out.replace(ART, path => {
    const size = sizes[path];
    if (!size) throw Error('Unknown artwork size: ' + path);
    return placeholderImage(path, size[0], size[1]);
  });
  const left = out.match(/\/(?:component-art|film-assets)\/[\w./-]*/);
  if (left) throw Error('Installer still refers to film artwork: ' + left[0]);
  return out;
}
