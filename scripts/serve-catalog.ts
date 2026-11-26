import {createServer} from 'node:http';
import previewMedia from '../data/preview-media.json' with {type:'json'};
import serve from 'serve-handler';
import {handleTracker} from '../lib/film-tracker-store.ts';

import {handleReviewFootage} from '../lib/review-footage.ts';

const port = Number(process.env.PORT || 3000);
createServer((req,res) => {
  const pathname = (req.url ?? '/').split('?')[0];
  if (previewMedia[pathname]?.url) {
    res.writeHead(302,{Location:previewMedia[pathname].url});
    return res.end();
  }
  if (pathname.startsWith('/api/review-footage/')) return handleReviewFootage(req,res);
  if (pathname === '/api/film-tracker' || pathname === '/api/film-tracker/') return handleTracker(req,res);
  return serve(req,res,{public:'out',directoryListing:false});
}).listen(port, () => console.log('Serving the catalog and shared film tracker on port '+port));
