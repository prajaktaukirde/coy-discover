import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './server.mjs';

async function withServer(file, run) {
  const { app, close } = createApp(file);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const request = (path, payload) => fetch('http://127.0.0.1:' + server.address().port + path,
    payload === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  try {
    await run(request);
  } finally {
    await new Promise(resolve => server.close(resolve));
    close();
  }
}

test('feed and swipe responses disclose only mutual matches, with durable decisions', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'coy-test-'));
  const file = join(dir, 'swipes.sqlite');
  try {
    await withServer(file, async request => {
      const feed = await (await request('/feed')).json();
      assert.equal(feed.length, 30);
      const photos = new Set(feed.map(profile => profile.photo));
      assert.equal(photos.size, 20);
      for (const photo of photos) {
        assert.match(photo, /^\/images\/(women|men)([1-9]|10)\.jpg$/);
        const response = await request(photo);
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('content-type'), 'image/jpeg');
        await response.arrayBuffer();
      }
      assert.deepEqual(Object.keys(feed[0]).sort(), ['age','bio','city','id','interests','name','photo']);
      assert.deepEqual(await (await request('/matches')).json(), []);
      const swipe = async (profileId, decision) => (await request('/swipe', { profileId, decision })).json();
      assert.deepEqual(await swipe(1, 'like'), { createdMatch: false });
      assert.deepEqual(await swipe(5, 'pass'), { createdMatch: false });
      assert.equal((await swipe(2, 'like')).createdMatch, true);
      assert.equal((await swipe(2, 'like')).createdMatch, false);
      assert.equal((await request('/swipe', { profileId: 5, decision: 'like' })).status, 409);
      assert.equal((await request('/swipe', { profileId: 999, decision: 'pass' })).status, 404);
      assert.equal((await request('/swipe', { profileId: 3, decision: 'maybe' })).status, 400);
    });
    await withServer(file, async request => {
      const remaining = await (await request('/feed')).json();
      assert.equal(remaining.length, 27);
      assert.ok(remaining.every(profile => ![1, 2, 5].includes(profile.id)));
      const matches = await (await request('/matches')).json();
      assert.deepEqual(matches.map(profile => profile.id), [2]);
      for (const profile of remaining) await request('/swipe', { profileId: profile.id, decision: 'pass' });
      assert.deepEqual(await (await request('/feed')).json(), []);
    });
  } finally {
    await rm(dir, { recursive: true });
  }
});
