// Fails the build if source or output contains things that must never be published:
// credentials, private network ranges, subscription/tenant GUIDs, and any extra terms
// supplied privately through CONTENT_GUARD_TERMS (newline-separated regular expressions).
// Private terms live in a repository secret on purpose, so this public repo never lists them.
import { readdir, readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BUILT_IN = [
  ['GitHub token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|github_pat_[A-Za-z0-9_]{30,}/],
  ['Netlify token', /\bnfp_[A-Za-z0-9]{20,}\b/],
  ['Private key block', /-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/],
  ['Azure GUID (subscription, tenant or client id)', /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i],
  ['Private IPv4 address', /\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
  ['Connection string', /\b(?:AccountKey|SharedAccessKey|Password)\s*=\s*[^\s;"']{6,}/i],
];

export function loadExtraTerms(raw = process.env.CONTENT_GUARD_TERMS ?? '') {
  return raw.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => ['Private term list', new RegExp(l, 'i')]);
}

export function scanText(text, rules = [...BUILT_IN, ...loadExtraTerms()]) {
  const hits = [];
  for (const [label, re] of rules) {
    const m = re.exec(text);
    if (m) hits.push({ label, sample: m[0].slice(0, 6) + '…' });
  }
  return hits;
}

const TEXT_EXT = new Set(['.html', '.css', '.js', '.mjs', '.svg', '.json', '.md', '.txt', '.xml', '.toml', '.yml', '.yaml']);
async function* walk(dir) {
  for (const name of await readdir(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    const s = await stat(p);
    if (s.isDirectory()) yield* walk(p);
    else if (TEXT_EXT.has(extname(p))) yield p;
  }
}

export async function guard(paths) {
  const rules = [...BUILT_IN, ...loadExtraTerms()];
  const failures = [];
  for (const base of paths) {
    for await (const file of walk(base)) {
      const hits = scanText(await readFile(file, 'utf8'), rules);
      for (const h of hits) failures.push(`${file}: ${h.label} (${h.sample})`);
    }
  }
  return failures;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const paths = process.argv.slice(2);
  const failures = await guard(paths.length ? paths : ['src']);
  if (failures.length) {
    console.error('content guard FAILED:\n' + failures.map((f) => '  - ' + f).join('\n'));
    process.exit(1);
  }
  console.log('content guard passed' + (process.env.CONTENT_GUARD_TERMS ? ' (with private term list)' : ' (built-in rules only)'));
}
