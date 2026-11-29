import tiers from '../data/component-tiers.json' with {type:'json'};
import {createServer} from 'node:http';
import {catalogMedia} from '../lib/preview-media.ts';
import serve from 'serve-handler';
import {proxyFilmTracker} from '../lib/film-tracker-proxy.ts';

import {handleReviewFootage} from '../lib/review-footage.ts';

const port = Number(process.env.PORT || 3000);
createServer(async (req,res) => {
  const pathname = (req.url ?? '/').split('?')[0];
  if (catalogMedia[pathname]?.url) {
    res.writeHead(302,{Location:catalogMedia[pathname].url});
    return res.end();
  }
  const registryId = /^\/r\/([a-z0-9-]+)\.json$/.exec(pathname)?.[1];
  if (registryId && tiers[registryId] === 'pro' && req.method === 'GET') {
    res.setHeader('Cache-Control','private, no-store');
    if (!req.headers.authorization) { res.writeHead(401); return res.end(); }
    try {
      const upstream = await fetch('https://media.betterframes.dev' + pathname, {
        headers:{Authorization:req.headers.authorization}, redirect:'error', signal:AbortSignal.timeout(15000),
      });
      const body = Buffer.from(await upstream.arrayBuffer());
      res.writeHead(upstream.status, {'Content-Type':'application/json'});
      return res.end(body);
    } catch { res.writeHead(502); return res.end(); }
  }
  if (pathname.startsWith('/api/review-footage/')) return handleReviewFootage(req,res);
  if (pathname === '/api/film-tracker' || pathname === '/api/film-tracker/') return proxyFilmTracker(req,res);
  return serve(req,res,{public:'out',directoryListing:false,headers:[
    {source:'catalog-posters/*.webp',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
  ]});
}).listen(port, () => console.log('Serving the catalog and shared film tracker on port '+port));
