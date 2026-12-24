// Builds the web app (for phones and tablets: open it in Safari, then Share > Add to Home Screen) into ../site/.
// The scene is the same as the Mac app's; the meshes are a separate file so the page itself stays small,
// and ../web/ holds the page, the controls (shell.js), the offline cache (sw.js) and the icons.
//   node build-web.mjs            (GitHub Actions runs this and publishes ../site/ on GitHub Pages)
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { rigAssets } from './rig-assets.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'fs';

const version = readFileSync('../VERSION', 'utf8').trim();
const out = '../site';
rmSync(out, { recursive: true, force: true });
mkdirSync(out + '/icons', { recursive: true });

await build({ plugins: [rigAssets], entryPoints: ['src/scene.js'], bundle: true, minify: true, format: 'iife', outfile: out + '/scene.js' });
await build({ entryPoints: ['../web/chat.js'], bundle: true, minify: true, format: 'iife', globalName: 'buddyChat', outfile: out + '/chat.js', nodePaths: [process.cwd() + '/node_modules'] });   // talking with them (+ the Claude SDK)
writeFileSync(out + '/meshes.bin', Buffer.from(readFileSync('baked-meshes.b64', 'utf8').trim(), 'base64'));   // gzipped, decoded by sculpt.js
// Keep review builds of the same app version distinct in an installed PWA.
const templates = ['index.html', 'sw.js', 'shell.js', 'manifest.webmanifest'];
const hash = createHash('sha256');
for (const f of ['scene.js', 'chat.js', 'meshes.bin']) hash.update(readFileSync(out + '/' + f));
for (const f of templates) hash.update(readFileSync('../web/' + f));
const revision = version + '-' + hash.digest('hex').slice(0, 12);
for (const f of templates)
  writeFileSync(`${out}/${f}`, readFileSync('../web/' + f, 'utf8').replaceAll('%VERSION%', version).replaceAll('%REVISION%', revision));
cpSync('../web/icons', out + '/icons', { recursive: true });
writeFileSync(out + '/.nojekyll', '');
writeFileSync(out + '/version.txt', revision);   // (open copies of the app check this and reload when it changes)
console.log(`site/ for ${version}:`, ['scene.js', 'chat.js', 'meshes.bin'].map(f => `${f} ${(readFileSync(`${out}/${f}`).length / 1e6).toFixed(1)} MB`).join(', '));
