import type {IncomingMessage, ServerResponse} from 'node:http';
import {request} from 'node:https';

// Next development and the standalone catalog server share the production tracker.
export function proxyFilmTracker(req: IncomingMessage, res: ServerResponse) {
  const headers: Record<string,string> = {};
  if (req.headers.authorization) headers.authorization = req.headers.authorization;
  if (req.headers['content-type']) headers['content-type'] = req.headers['content-type'];
  const upstream = request('https://api.betterframes.dev/api/film-tracker/', {method:req.method, headers}, response => {
    res.writeHead(response.statusCode ?? 502, {
      'Content-Type':response.headers['content-type'] || 'application/json',
      'Cache-Control':'private, no-store',
    });
    response.on('error', () => res.destroy());
    response.pipe(res);
  });
  upstream.on('error', () => {
    if (res.headersSent) return res.destroy();
    res.writeHead(502, {'Content-Type':'application/json','Cache-Control':'no-store'});
    res.end(JSON.stringify({error:'The shared film tracker is unavailable.'}));
  });
  upstream.setTimeout(15000, () => upstream.destroy());
  req.pipe(upstream);
}
