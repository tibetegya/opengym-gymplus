// SPDX-License-Identifier: AGPL-3.0-only
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createCatalogServer, loadCatalogue, toContract, UPSTREAM } from './catalog-server.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('serves the pinned meta and a text-only catalogue', async () => {
  const server = createCatalogServer({ sourceCommit: 'a'.repeat(40) });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const meta = await (await fetch(`${base}/gymplus/v1/meta`)).json();
    assert.equal(meta.upstream_commit, UPSTREAM.commit);
    assert.match(meta.source_url, /^https:\/\//);
    const body = await (await fetch(`${base}/gymplus/v1/exercises`)).text();
    const { exercises } = JSON.parse(body);
    assert.ok(exercises.length > 1000);
    assert.doesNotMatch(body, /catalogue\/media|\.webp|\.mp4|\.gif|gymvisual/i);
    assert.equal((await fetch(`${base}/elsewhere`)).status, 404);
  } finally {
    server.close();
  }
});

test('maps upstream fields to the contract and drops everything else', () => {
  assert.deepEqual(
    toContract({ id: '0001', name: 'x', target: 'abs', equipment: 'body weight', instructions: ['a'], textSource: 'exercisedb', media: 'm.webp' }),
    { id: '0001', name: 'x', category: null, primaryMuscles: ['abs'], equipment: ['body weight'], instructions: ['a'], textSource: 'exercisedb' },
  );
  assert.equal(loadCatalogue().every((e) => !('media' in e)), true);
});

test('this fork carries no Gym visual media', () => {
  assert.equal(fs.existsSync(path.join(root, 'catalogue', 'media')), false);
});

test('refuses to start without the served commit (AGPL §13 source link)', () => {
  assert.throws(() => createCatalogServer({ sourceCommit: '' }));
});
