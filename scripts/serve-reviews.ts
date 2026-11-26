import {createServer} from 'node:http';
import {access} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import serve from 'serve-handler';
import media from '../data/preview-media.json' with {type:'json'};

const reviewRoot = fileURLToPath(new URL('../.private/film-reviews/', import.meta.url));
const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));
try {
  await access(new URL('../.private/film-reviews/data/films.json', import.meta.url));
} catch (error) {
  throw new Error('Supply the local film reports in .private/film-reviews/data/ before starting the viewer.', {cause:error});
}
const bundle = await build({
  entryPoints:[fileURLToPath(new URL('./local-reviews/viewer.tsx',import.meta.url))],
  bundle:true, write:false, outdir:'viewer', format:'esm', jsx:'automatic', define:{'process.env.NODE_ENV':'"production"'},
});
const assets = new Map(bundle.outputFiles.map(file => ['/viewer/'+file.path.split('/').pop(), file.contents]));
const catalogOrigin = new URL(process.env.CATALOG_ORIGIN || 'http://127.0.0.1:3000').origin;
const port = Number(process.env.REVIEW_PORT || 3117);
const shell = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Component reviews · Better Frames</title><link rel="stylesheet" href="/viewer/viewer.css"></head><body><main id="review" class="bf-review"></main><script type="module" src="/viewer/viewer.js"></script></body></html>';

createServer(async (req,res) => {
  try {
    const url = new URL(req.url || '/', 'http://127.0.0.1');
    const path = url.pathname;
    const asset = assets.get(path);
    if (asset) {
      res.writeHead(200, {'Content-Type':path.endsWith('.css') ? 'text/css' : 'text/javascript'}).end(asset);
    } else if (path === '/' || /^\/reviews\/?$/.test(path) || /^\/reviews\/[\w-]+\/?$/.test(path)) {
      if (path === '/') res.writeHead(302, {Location:'/reviews/'}).end();
      else res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}).end(shell);
    } else if (media[path]?.url) {
      res.writeHead(302, {Location:media[path].url}).end();
    } else if (/^\/(?:components|film|studies)(?:\/|$)/.test(path)) {
      res.writeHead(302, {Location:catalogOrigin + path + url.search}).end();
    } else {
      const local = path.startsWith('/data/') || path.startsWith('/component-review/');
      await serve(req, res, {public:local ? reviewRoot : publicRoot, directoryListing:false, cleanUrls:false});
    }
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
}).listen(port,'127.0.0.1',() => console.log('Local film reviews: http://127.0.0.1:'+port+'/reviews/'));
