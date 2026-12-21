import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'vite';

const root = resolve(import.meta.dirname, '..');
const outPath = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'rally_touge_preview.html');

// Use Vite/Rollup with inlineDynamicImports so ALL 10 lazy cars + ALL 8 lazy stages
// + Three.js bundle into one 100% self-contained single-file HTML preview.
const result = await build({
  configFile: false,
  root,
  base: './',
  logLevel: 'warn',
  build: {
    target: 'es2022',
    write: false,
    minify: 'esbuild',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(root, 'src/main.js'),
      output: {
        format: 'es',
        inlineDynamicImports: true,
        entryFileNames: 'preview.js',
      },
    },
  },
});

const output = Array.isArray(result) ? result[0].output : result.output;
const chunk = output.find((item) => item.type === 'chunk' && item.isEntry);
if (!chunk) throw new Error('Failed to produce inline preview bundle');

const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const safeJs = chunk.code.replaceAll('</script', '<\\/script');

const preview = html
  .replace(/\s*<script type="module" src="\/src\/main\.js"><\/script>/, '')
  .replace(/\s*<script type="module" crossorigin src="[^"]+"><\/script>/g, '')
  .replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
  .replace(
    '<div id="pair-tip">First time on LAN? Tap Advanced → Proceed on your phone to trust the local dev cert so the gyroscope unlocks.</div>',
    '<div id="pair-tip">Self-contained preview build (all 10 cars, 8 stages, Proving Ground &amp; 3D Garage). Phone gyro pairing requires npm run dev:all.</div>',
  )
  .replace('</body>', () => `  <script type="module">\n${safeJs}\n  </script>\n</body>`);

if (preview.includes('/src/main.js') || preview.includes('./assets/') || !preview.includes('viewport-shell')) {
  throw new Error('Preview HTML still references external build assets');
}

writeFileSync(outPath, preview);
console.log(`Wrote ${outPath} (${(preview.length / 1024).toFixed(1)} kB)`);
