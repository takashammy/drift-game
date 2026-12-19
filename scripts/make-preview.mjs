import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const assets = readdirSync(resolve(dist, 'assets'));
const mainName = assets.find((name) => name.startsWith('main-') && name.endsWith('.js'));
if (!mainName) throw new Error('Build dist first with npm run build');

const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const bundle = readFileSync(resolve(dist, 'assets', mainName), 'utf8')
  .replace(/^import"\.\/modulepreload-polyfill-[^"]+\.js";/, '')
  .replaceAll('</script', '<\\/script');

const preview = html
  .replace(/\s*<script type="module" crossorigin src="\/assets\/main-[^"]+"><\/script>/, '')
  .replace(/\s*<link rel="modulepreload" crossorigin href="\/assets\/modulepreload-polyfill-[^"]+">/, '')
  .replace(
    '<div id="pair-tip">First time on LAN? Tap Advanced → Proceed on your phone to trust the local dev cert so the gyroscope unlocks.</div>',
    '<div id="pair-tip">This preview file runs the keyboard game. Phone pairing needs npm run dev:all.</div>',
  )
  .replace('</body>', () => `  <script type="module">\n${bundle}\n  </script>\n</body>`);

if (preview.includes('/assets/main-') || !preview.includes('viewport-shell')) {
  throw new Error('Preview HTML still points at external build assets');
}

const out = resolve(root, 'rally_touge_preview.html');
writeFileSync(out, preview);
console.log(`Wrote ${out} (${preview.length} bytes)`);
