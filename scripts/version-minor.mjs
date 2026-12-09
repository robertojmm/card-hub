// Raises the minor version of the whole project at once: done before each push, so that each
// deploy can be told apart. The web shows it on its home page, and the API in its health check.
import { readFileSync, writeFileSync } from 'node:fs';

const PACKAGES = ['package.json', 'apps/api/package.json', 'apps/web/package.json'];
const API_VERSION = 'apps/api/src/version.ts';

const current = JSON.parse(readFileSync(PACKAGES[0], 'utf8')).version;
const [major, minor] = current.split('.').map(Number);
const next = `${major}.${minor + 1}.0`;

for (const path of PACKAGES) {
  const json = readFileSync(path, 'utf8');
  writeFileSync(path, json.replace(`"version": "${current}"`, `"version": "${next}"`));
}

const source = readFileSync(API_VERSION, 'utf8');
writeFileSync(API_VERSION, source.replace(`'${current}'`, `'${next}'`));

console.log(`${current} → ${next}`);
