import type {IncomingMessage, ServerResponse} from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFilmCatalog } from './film-credits.ts';
import { canonicalFilmId } from './film-editions.ts';

const privateDir = path.resolve('.private');
export const trackerKeyFile = path.join(privateDir, 'film-tracker-editor.key');

export function trackerStore(file = process.env.FILM_TRACKER_DB || path.join(privateDir, 'film-tracker.sqlite')) {
  mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS working_films (film_id TEXT PRIMARY KEY) STRICT');
  return {
    working: () => db.prepare('SELECT film_id FROM working_films ORDER BY film_id').all().map(row => row.film_id),
    update(ids: string[], working: boolean) {
      const statement = db.prepare(working
        ? 'INSERT INTO working_films (film_id) VALUES (?) ON CONFLICT(film_id) DO NOTHING'
        : 'DELETE FROM working_films WHERE film_id = ?');
      db.exec('BEGIN IMMEDIATE');
      try {
        for (const id of ids) statement.run(id);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
    },
    close: () => db.close(),
  };
}

function filmIds() {
  const catalog = readFilmCatalog(path.resolve('data/films.csv'));
  const reviewed = JSON.parse(readFileSync(path.resolve('public/registry/reviewed-films.json'), 'utf8'));
  return new Set([...catalog.map(row => new URL(row.youtube_url).searchParams.get('v')),
    ...reviewed.filter(f => f.video && f.components.length).map(f => f.id)].map(canonicalFilmId));
}

const hash = value => createHash('sha256').update(value).digest();

export async function handleTracker(req: IncomingMessage, res: ServerResponse) {
  const send = (status, data) => {
    res.writeHead(status, {'Content-Type':'application/json', 'Cache-Control':'no-store'});
    res.end(JSON.stringify(data));
  };
  let store;
  try {
    if (req.method === 'POST') {
      let key = process.env.FILM_TRACKER_EDITOR_KEY;
      if (!key) {
        try { key = readFileSync(trackerKeyFile, 'utf8').trim(); }
        catch (error) { if (!(error instanceof Error) || !("code" in error) || error.code !== 'ENOENT') throw error; }
      }
      if (!key) return send(503, {error:'Set up the tracker editor key to enable changes.'});
      const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1];
      if (!token || !timingSafeEqual(hash(key), hash(token))) return send(401, {error:'Enter the tracker editor key to save changes.'});
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 32768) return send(413, {error:'Selection too large.'});
      }
      let body;
      try { body = JSON.parse(raw); } catch { return send(400, {error:'Invalid update.'}); }
      const known = filmIds();
      if (typeof body?.working !== 'boolean' || !Array.isArray(body.ids) || !body.ids.length ||
          body.ids.some(id => !known.has(id))) return send(400, {error:'Select films from the current catalog.'});
      store = trackerStore();
      store.update(body.ids, body.working);
    } else if (req.method === 'GET') {
      store = trackerStore();
    } else {
      res.setHeader('Allow','GET, POST');
      return send(405, {error:'Unsupported method.'});
    }
    return send(200, {working:store.working()});
  } catch {
    return send(503, {error:'The shared film tracker is unavailable.'});
  } finally { store?.close(); }
}
