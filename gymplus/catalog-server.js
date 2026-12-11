// SPDX-License-Identifier: AGPL-3.0-only
// Gymplus modification of openGym (see GYMPLUS.md). Copyright (C) 2026 Duarte Santos and
// contributors; modifications (C) 2026 Gymplus. Licensed under the GNU AGPL v3.0 (see LICENSE).
//
// A small, dependency-free HTTP service that serves openGym's exercise TEXT catalogue
// (catalogue/exercises/*.json) over the Gymplus fork contract:
//
//   GET /gymplus/v1/meta       -> { upstream_tag, upstream_commit, source_url, source_commit }
//   GET /gymplus/v1/exercises  -> { exercises: [{ id, name, category, primaryMuscles, equipment,
//                                                 instructions, textSource }] }
//
// It never serves media: this repository carries no Gym visual stills or clips (they are
// licensed to upstream openGym only), and no media field is emitted.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const UPSTREAM = Object.freeze({
  repository: 'https://github.com/DuarteSantos8/openGym',
  tag: 'v1.4.6',
  commit: '97f0c91925106f505838e22e7cdc9ce49a323deb',
});
export const SOURCE_URL = 'https://github.com/tibetegya/opengym-gymplus';

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIR = path.resolve(here, '..', 'catalogue', 'exercises');

const list = (v) => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : []).filter((x) => typeof x === 'string');

/** Maps one upstream exercise file to the contract. Text fields only. */
export function toContract(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || typeof raw.name !== 'string') return null;
  return {
    id: raw.id,
    name: raw.name,
    category: typeof raw.category === 'string' ? raw.category : null,
    primaryMuscles: list(raw.target),
    equipment: list(raw.equipment),
    instructions: list(raw.instructions),
    textSource: raw.textSource === 'exercisedb' ? 'exercisedb' : 'opengym',
  };
}

export function loadCatalogue(dir = DEFAULT_DIR) {
  return fs
    .readdirSync(dir)
    .filter((f) => /^\d+\.json$/.test(f))
    .sort()
    .map((f) => toContract(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))))
    .filter(Boolean);
}

export function createCatalogServer({ dir = DEFAULT_DIR, sourceCommit = process.env.GYMPLUS_SOURCE_COMMIT ?? '' } = {}) {
  if (!/^[0-9a-f]{40}$/.test(sourceCommit)) throw new Error('GYMPLUS_SOURCE_COMMIT must be the 40-hex commit of this repository being served');
  const meta = JSON.stringify({ upstream_tag: UPSTREAM.tag, upstream_commit: UPSTREAM.commit, source_url: SOURCE_URL, source_commit: sourceCommit });
  const exercises = JSON.stringify({ exercises: loadCatalogue(dir) });
  return http.createServer((req, res) => {
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache' });
      res.end(body);
    };
    if (req.method !== 'GET') return send(405, '{"error":"method not allowed"}');
    const p = (req.url || '').split('?')[0];
    if (p === '/gymplus/v1/meta') return send(200, meta);
    if (p === '/gymplus/v1/exercises') return send(200, exercises);
    return send(404, '{"error":"not found"}');
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 8080);
  createCatalogServer().listen(port, () => console.log(`gymplus catalogue on :${port}`));
}
