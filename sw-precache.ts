import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Plugin } from 'vite';

// Audio is several MB and only Warrior uses it: the service worker keeps it on first use instead.
const SKIP = /^(sw\.js|index\.html|audio\/.*|.*\.map)$/;

/** Fills VERSION and PRECACHE in the built sw.js with what was actually published. */
export function injectPrecache(outDir: string): string[] {
  const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => relative(outDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();

  const hash = createHash('sha256');
  for (const file of files) if (file !== 'sw.js') hash.update(file).update(readFileSync(join(outDir, file)));

  const precache = files.filter(file => !SKIP.test(file));
  const swPath = join(outDir, 'sw.js');
  const source = readFileSync(swPath, 'utf8');
  const output = source
    .replace("const VERSION = 'dev';", `const VERSION = '${hash.digest('hex').slice(0, 12)}';`)
    .replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(precache.map(file => `./${file}`))};`);
  if (!/const VERSION = '[0-9a-f]{12}';/.test(output) || !output.includes('const PRECACHE = ["')) {
    throw new Error('sw-precache: placeholders not found in sw.js');
  }
  writeFileSync(swPath, output);
  return precache;
}

export function swPrecache(): Plugin {
  let outDir = 'dist';
  return {
    name: 'sw-precache',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); },
    closeBundle() { injectPrecache(outDir); },
  };
}
