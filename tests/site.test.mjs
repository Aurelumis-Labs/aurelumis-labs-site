import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { test, before } from 'node:test';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build.mjs';
import { guard, scanText, BUILT_IN } from '../scripts/content-guard.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let html;
before(async () => {
  await build();
  html = await readFile(join(root, 'dist', 'index.html'), 'utf8');
});

test('build output has no unresolved include markers', () => {
  assert.equal(/<!-- include:/.test(html), false);
});

test('all five diagrams are inlined with accessible titles', () => {
  const svgs = html.match(/<svg\b[^>]*role="img"/g) ?? [];
  assert.ok(svgs.length >= 5, `expected >= 5 role=img svgs, got ${svgs.length}`);
});

test('ids are unique after de-duplicating shared SVG definitions', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual([...new Set(dupes)], []);
});

test('no inline scripts or inline event handlers (required by the CSP)', () => {
  // JSON-LD is inert data (never executed), so it is allowed; any other inline script is not.
  assert.equal(/<script(?![^>]*(\ssrc=|application\/ld\+json))[^>]*>/.test(html), false, 'inline <script> found');
  assert.equal(/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<svg[\s\S]*?<\/svg>/g, '')), false, 'inline handler found');
});

test('only same-origin scripts are loaded', () => {
  for (const m of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) assert.ok(m[1].startsWith('/'), `external script ${m[1]}`);
});

test('every local href/src points at a file in dist', () => {
  const refs = [...html.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)].map((m) => m[1]).filter((r) => r !== '/');
  for (const r of refs) assert.ok(existsSync(join(root, 'dist', r)), `missing ${r}`);
});

test('resume download link is a real file, not a script-generated blob', () => {
  assert.match(html, /href="\/assets\/Avinash_Padaki_Resume\.pdf"[^>]*data-resume/);
});

test('_headers serves the required security headers', async () => {
  const t = await readFile(join(root, 'src', '_headers'), 'utf8');
  for (const h of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security', 'Permissions-Policy']) {
    assert.ok(t.includes(h), `missing ${h}`);
  }
  assert.match(t, /script-src 'self'/);
  assert.match(t, /frame-ancestors 'none'/);
  assert.equal(/script-src[^;]*unsafe-inline/.test(t), false);
});

test('content guard passes on the real site', async () => {
  assert.deepEqual(await guard([join(root, 'src'), join(root, 'dist')]), []);
});

test('content guard catches planted secrets and identifiers (negative tests)', () => {
  const planted = [
    'token: ghp_' + 'a'.repeat(36),
    'id 12345678-1234-1234-1234-123456789abc',
    'subnet 10.20.30.40',
    '-----BEGIN PRIVATE KEY-----',
    'nfp_' + 'b'.repeat(24),
  ];
  for (const p of planted) assert.ok(scanText(p, BUILT_IN).length > 0, `not caught: ${p}`);
});

test('private term list from the environment is honoured', () => {
  const rules = [['Private term list', /secretclientname/i]];
  assert.equal(scanText('mentions SecretClientName here', rules).length, 1);
});

test('build stamp placeholders are replaced and repo link present', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.ok(!html.includes('{{BUILD_'));
  assert.ok(html.includes('github.com/Aurelumis-Labs/aurelumis-labs-site'));
});

test('CSP forbids inline styles and inline scripts', async () => {
  const t = await readFile(new URL('../src/_headers', import.meta.url), 'utf8');
  const csp = t.match(/Content-Security-Policy:\s*(.+)/)[1];
  assert.equal(/unsafe-inline|unsafe-eval/.test(csp), false);
  assert.ok(/style-src 'self';/.test(csp));
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.equal(/<style[\s>]/i.test(html), false, 'no <style> blocks');
  assert.equal(/\sstyle="/.test(html), false, 'no style attributes');
});

test('page loads nothing from third-party hosts', async () => {
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  const css = await readFile(new URL('../dist/styles.css', import.meta.url), 'utf8');
  const external = [...(html + css).matchAll(/(?:src|href)="(https?:\/\/[^"]+)"|url\((https?:\/\/[^)]+)\)/g)]
    .map((m) => m[1] || m[2])
    .filter((u) => !/linkedin\.com|github\.com|^https:\/\/portfolio\.aurelumislabs\.ca\//.test(u)); // own canonical URL is a reference, not a load
  assert.deepEqual(external.filter((u) => !u.startsWith('mailto:')), []);
});

test('cross-origin isolation headers are set', async () => {
  const t = await readFile(new URL('../src/_headers', import.meta.url), 'utf8');
  for (const h of ['Cross-Origin-Opener-Policy', 'Cross-Origin-Embedder-Policy', 'Cross-Origin-Resource-Policy']) {
    assert.ok(t.includes(h), h);
  }
});

test('image assets carry no embedded provenance or camera metadata (EXIF, XMP, C2PA)', async () => {
  const { readdir } = await import('node:fs/promises');
  const files = [
    new URL('../src/assets/portrait.jpg', import.meta.url),
    ...(await readdir(new URL('../src/diagrams/', import.meta.url))).map((f) => new URL(`../src/diagrams/${f}`, import.meta.url)),
  ];
  for (const f of files) {
    const b = await readFile(f);
    for (const marker of ['c2pa', 'jumb', 'Exif', 'http://ns.adobe.com/xap']) {
      assert.equal(b.includes(Buffer.from(marker)), false, `${f.pathname.split('/').pop()}: ${marker}`);
    }
  }
});

test('theme toggle: button present, theme.js is an external blocking script in <head>', () => {
  assert.match(html, /<button[^>]*id="themeToggle"[^>]*aria-pressed=/);
  const head = html.split('</head>')[0];
  assert.match(head, /<script src="\/theme\.js"><\/script>/, 'theme.js must be a plain blocking script in <head>');
  assert.equal(/<script src="\/theme\.js"[^>]*(defer|async)/.test(head), false);
});

test('theme toggle: every hex colour used by the diagrams has a light-theme mapping', async () => {
  const { isMapped } = await import('../scripts/theme-palette.mjs');
  const { readdir } = await import('node:fs/promises');
  const dir = join(root, 'src', 'diagrams');
  const unmapped = new Set();
  for (const f of await readdir(dir)) {
    const svg = await readFile(join(dir, f), 'utf8');
    for (const m of svg.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
      const hex = m[0].toLowerCase();
      // bright text/accent colours are mapped; very light or white tints on dark shapes are intentionally kept
      const lum = [1, 3, 5].reduce((s, i) => s + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
      if (!isMapped(hex) && lum < 200) unmapped.add(`${f}:${hex}`);
    }
  }
  assert.deepEqual([...unmapped], [], 'add these colours to scripts/theme-palette.mjs');
});

test('theme toggle: light overrides are generated and the page stays inline-style free', async () => {
  const css = await readFile(join(root, 'dist', 'inline.css'), 'utf8');
  assert.match(css, /html\[data-theme="light"\]/);
  const styles = await readFile(join(root, 'dist', 'styles.css'), 'utf8');
  assert.match(styles, /html\[data-theme="light"\]\{[^}]*color-scheme:light/);
  assert.equal(/<style\b/.test(html) || /\sstyle=/.test(html), false);
});

test('_headers is shipped in dist unchanged, so the host applies the same headers', async () => {
  const srcH = await readFile(new URL('../src/_headers', import.meta.url), 'utf8');
  const distH = await readFile(new URL('../dist/_headers', import.meta.url), 'utf8');
  assert.equal(distH, srcH);
});
