// Static build: src/ -> dist/. No dependencies.
// - inlines <!-- include:path --> markers (diagrams) so animations and styles keep working
// - removes duplicate <symbol>/<marker>/<gradient>/<filter> definitions and duplicate <style> blocks
//   across the inlined SVGs, so the final HTML has unique ids
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');

export function dedupeSvgDefs(html) {
  const seenIds = new Set();
  const seenStyles = new Set();
  let out = html.replace(/<(symbol|marker|linearGradient|filter)\b[^>]*\bid="([^"]+)"[\s\S]*?<\/\1>/g, (m, _t, id) => {
    if (seenIds.has(id)) return '';
    seenIds.add(id);
    return m;
  });
  out = out.replace(/<style>([\s\S]*?)<\/style>/g, (m, css) => {
    const key = css.trim();
    if (seenStyles.has(key)) return '';
    seenStyles.add(key);
    return m;
  });
  return out;
}

export async function build() {
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  let html = await readFile(join(src, 'index.html'), 'utf8');
  const includes = [...html.matchAll(/<!-- include:([^ ]+) -->/g)];
  for (const m of includes) {
    const svg = await readFile(join(src, m[1]), 'utf8');
    html = html.replace(m[0], svg.trim());
  }
  html = dedupeSvgDefs(html);
  const sha = (process.env.GITHUB_SHA || 'local').slice(0, 7);
  const date = new Date().toISOString().slice(0, 10);
  html = html.replaceAll('{{BUILD_SHA}}', sha).replaceAll('{{BUILD_DATE}}', date);
  await writeFile(join(dist, 'index.html'), html);
  for (const f of ['styles.css', 'main.js', 'robots.txt', 'sitemap.xml']) {
    await cp(join(src, f), join(dist, f));
  }
  await cp(join(src, 'assets'), join(dist, 'assets'), { recursive: true });
  console.log(`built dist/ (${includes.length} diagrams inlined, ${html.length} bytes of HTML)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
