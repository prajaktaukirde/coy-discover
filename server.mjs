import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { profiles } from './profiles.mjs';

const incoming = new Set([2, 5, 9, 14, 21, 28]);
const byId = new Map(profiles.map(profile => [profile.id, profile]));

export function createApp(file = process.env.COY_DB || 'data/swipes.sqlite') {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file, { timeout: 5000 });
  db.exec("CREATE TABLE IF NOT EXISTS swipes (profile_id INTEGER PRIMARY KEY, decision TEXT NOT NULL CHECK(decision IN ('like','pass')))");
  const list = db.prepare('SELECT profile_id, decision FROM swipes ORDER BY rowid');
  const get = db.prepare('SELECT decision FROM swipes WHERE profile_id = ?');
  const insert = db.prepare('INSERT OR IGNORE INTO swipes VALUES (?, ?)');
  return {
    app: createDiscoverApp(() => ({
      list: () => list.all(),
      record(profileId, decision) {
        const { changes } = insert.run(profileId, decision);
        return { created: changes === 1, decision: get.get(profileId).decision };
      },
    })),
    close: () => db.close(),
  };
}

export function createDiscoverApp(storeForRequest) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4kb' }));
  app.use(['/feed', '/swipe', '/matches'], (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.get('/feed', (req, res) => {
    const seen = new Set(storeForRequest(req, res).list().map(row => row.profile_id));
    res.json(profiles.filter(profile => !seen.has(profile.id)));
  });
  app.post('/swipe', (req, res) => {
    const { profileId, decision } = req.body ?? {};
    if (!Number.isInteger(profileId) || !['like', 'pass'].includes(decision)) {
      return res.status(400).json({ error: 'Choose a valid profile and swipe direction.' });
    }
    if (!byId.has(profileId)) return res.status(404).json({ error: 'Profile not found.' });
    const recorded = storeForRequest(req, res).record(profileId, decision);
    if (recorded.decision !== decision) {
      return res.status(409).json({ error: 'You already swiped on this profile.' });
    }
    const matched = decision === 'like' && incoming.has(profileId);
    res.json({ createdMatch: recorded.created && matched, ...(matched && { match: byId.get(profileId) }) });
  });
  app.get('/matches', (req, res) => {
    res.json(storeForRequest(req, res).list().filter(row => row.decision === 'like' && incoming.has(row.profile_id))
      .map(row => byId.get(row.profile_id)).filter(Boolean));
  });
  app.use('/images', express.static(resolve('images'), { index: false }));
  app.use(express.static(resolve('dist')));
  app.use((error, _req, res, _next) => {
    const status = [400, 413, 415].includes(error.status) ? error.status : 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? 'Something went wrong.' : 'Invalid request body.' });
  });
  return app;
}
