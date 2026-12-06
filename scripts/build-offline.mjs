import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const worker = new URL('sw.js', root);
const prefix = 'vendor/games-chest-ui/';
const manifest = JSON.parse(readFileSync(new URL(prefix + 'manifest.json', root), 'utf8'));
const version = readFileSync(new URL('VERSION', root), 'utf8').trim();
const original = readFileSync(worker, 'utf8');
const range = /(  \/\/ BEGIN GAMES CHEST UI\n)[\s\S]*?(  \/\/ END GAMES CHEST UI)/;
if (!range.test(original)) throw Error('Brak znaczników pamięci offline biblioteki.');
const assets = ['manifest.json', ...Object.keys(manifest.files)].sort().map(name => {
  const path = prefix + name;
  if (!existsSync(new URL(path, root))) throw Error('Brak zasobu offline: ' + path);
  return '  ' + JSON.stringify(path) + ',\n';
});
const updated = original.replace(range, (_, start, end) => start + assets.join('') + end)
  .replace(/(const cacheName = cachePrefix \+ ')[^']+(')/, (_, start, end) => start + version + end);
if (process.argv.includes('--check')) {
  if (original !== updated) throw Error('Uruchom node scripts/build-offline.mjs przed wydaniem.');
} else writeFileSync(worker, updated);
