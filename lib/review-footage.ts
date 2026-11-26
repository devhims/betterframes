import type {IncomingMessage, ServerResponse} from 'node:http';
import serve from 'serve-handler';

const localPeers = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);

export function handleReviewFootage(req: IncomingMessage, res: ServerResponse) {
  const path = (req.url ?? '').split('?')[0];
  const match = /^\/api\/review-footage\/([\w-]+)\.mp4\/?$/.exec(path);
  const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(req.headers.host || '');
  if (!match || !localHost || !localPeers.has(req.socket.remoteAddress ?? "") || !['GET', 'HEAD'].includes(req.method ?? "")) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Cache-Control', 'private, no-store');
  return serve(req, res, {
    public: '.private/review-footage',
    rewrites: [{source: path, destination: '/' + match[1] + '.mp4'}],
    cleanUrls: false,
    directoryListing: false,
  });
}
