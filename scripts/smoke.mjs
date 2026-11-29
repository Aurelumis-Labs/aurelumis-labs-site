// Post-deploy smoke test: page loads and the security headers are really being served.
const url = process.argv[2] ?? process.env.SITE_URL ?? 'https://aurelumis-labs.netlify.app/';
const res = await fetch(url, { redirect: 'follow' });
const body = await res.text();
const need = ['content-security-policy', 'x-content-type-options', 'referrer-policy', 'strict-transport-security',
  'cross-origin-opener-policy', 'cross-origin-embedder-policy', 'cross-origin-resource-policy'];
const problems = [];
if (!res.ok) problems.push(`HTTP ${res.status}`);
if (!body.includes('Avinash Padaki')) problems.push('page content missing');
for (const h of need) if (!res.headers.get(h)) problems.push(`missing header: ${h}`);
if (/unsafe-inline/.test(res.headers.get('content-security-policy') ?? '')) problems.push('CSP allows unsafe-inline');
if (problems.length) { console.error(`smoke test FAILED for ${url}\n  - ${problems.join('\n  - ')}`); process.exit(1); }
console.log(`smoke test passed for ${url}`);
