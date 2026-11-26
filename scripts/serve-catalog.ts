import {createServer} from 'node:http';
import {catalogMedia} from '../lib/preview-media.ts';
import serve from 'serve-handler';
import {handleTracker} from '../lib/film-tracker-store.ts';

import {handleReviewFootage} from '../lib/review-footage.ts';

const port = Number(process.env.PORT || 3000);
createServer((req,res) => {
  const pathname = (req.url ?? '/').split('?')[0];
  if (catalogMedia[pathname]?.url) {
    res.writeHead(302,{Location:catalogMedia[pathname].url});
    return res.end();
  }
  if (pathname.startsWith('/api/review-footage/')) return handleReviewFootage(req,res);
  if (pathname === '/api/film-tracker' || pathname === '/api/film-tracker/') return handleTracker(req,res);
  return serve(req,res,{public:'out',directoryListing:false});
}).listen(port, () => console.log('Serving the catalog and shared film tracker on port '+port));
