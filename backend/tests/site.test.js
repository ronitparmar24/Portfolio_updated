import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  sessionQueryTracker,
  pruneExpiredSessions,
  checkSessionLimit,
  SESSION_PRUNE_THRESHOLD
} from '../src/controllers/assistant.controller.js';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const indexHtml = readFileSync(path.join(siteRoot, 'index.html'), 'utf8');
const vercel = JSON.parse(readFileSync(path.join(siteRoot, 'vercel.json'), 'utf8'));
const csp = vercel.headers
  .flatMap((rule) => rule.headers)
  .find((h) => h.key === 'Content-Security-Policy').value;

test('site: every inline <script> in index.html is allowed by the CSP hash', () => {
  // If this fails, the inline theme script changed: update its sha256 in vercel.json,
  // otherwise the live site will block it and the saved theme will not apply.
  const inline = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(inline.length > 0);
  for (const code of inline) {
    const hash = createHash('sha256').update(code, 'utf8').digest('base64');
    assert.ok(csp.includes(`'sha256-${hash}'`), `CSP is missing 'sha256-${hash}'`);
  }
});

test('site: index.html has no inline event handlers (they would be blocked by the CSP)', () => {
  assert.ok(!/\son[a-z]+="/i.test(indexHtml));
});

test('site: CSP allows the third parties the page loads', () => {
  assert.match(csp, /script-src[^;]*https:\/\/challenges\.cloudflare\.com/);
  assert.match(csp, /frame-src[^;]*https:\/\/challenges\.cloudflare\.com/);
  assert.match(csp, /style-src[^;]*https:\/\/cdn\.jsdelivr\.net/);
  assert.match(csp, /font-src[^;]*https:\/\/cdn\.jsdelivr\.net/);
  assert.match(csp, /frame-ancestors 'none'/);
});

test('site: every local file referenced by index.html exists', () => {
  const refs = [...indexHtml.matchAll(/(?:href|src)="\.\/([^"?#]+)/g)].map((m) => m[1]);
  const script = readFileSync(path.join(siteRoot, 'script.js'), 'utf8');
  const screens = [...script.matchAll(/src: '\.\/([^']+)'/g)].map((m) => m[1]);
  for (const ref of [...refs, ...screens, 'assistant.js', 'assets/og-image.png', 'robots.txt', 'sitemap.xml', '404.html']) {
    assert.ok(existsSync(path.join(siteRoot, ref)), `missing file: ${ref}`);
  }
});

test('site: all cache-busting versions in index.html match', () => {
  const versions = new Set([...indexHtml.matchAll(/\?v=(\d+)/g)].map((m) => m[1]));
  assert.equal(versions.size, 1, `mixed asset versions: ${[...versions].join(', ')}`);
});

test('assistant sessions: expired entries are pruned so the tracker cannot grow forever', () => {
  sessionQueryTracker.clear();
  const past = Date.now() - 1000;
  for (let i = 0; i <= SESSION_PRUNE_THRESHOLD; i++) {
    sessionQueryTracker.set(`old-${i}`, { count: 3, resetAt: past });
  }
  sessionQueryTracker.set('active', { count: 1, resetAt: Date.now() + 60_000 });
  assert.ok(checkSessionLimit('new-visitor'));
  assert.ok(!sessionQueryTracker.has('old-0'), 'expired sessions should be swept');
  assert.ok(sessionQueryTracker.has('active'));
  assert.ok(sessionQueryTracker.has('new-visitor'));

  sessionQueryTracker.set('stale', { count: 1, resetAt: past });
  pruneExpiredSessions();
  assert.ok(!sessionQueryTracker.has('stale'));
  sessionQueryTracker.clear();
});
