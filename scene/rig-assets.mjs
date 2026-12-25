import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// The Mac app embeds the models in the page (WKWebView: no file:// fetches).
export const rigAssets = {
  name: 'rig-assets',
  setup(build) {
    build.onLoad({ filter: /\.glb$/ }, async ({ path }) => ({
      contents: gzipSync(await readFile(path), { level: 9 }), loader: 'base64'
    }));
  }
};

// The web app keeps them in one file of their own (models.bin, the gzipped models
// end to end), so an update to the scene doesn't download them again. Each import
// becomes a function returning its slice; the page starts the download early
// (window.__rigBin), and build-web.mjs fills in the file's content hash for %MODELSV%.
export function rigAssetsWeb(parts) {
  const slices = new Map();   // (in a fixed order, so the same models always make the same file)
  return {
    name: 'rig-assets-web',
    setup(build) {
      build.onStart(async () => {
        const files = [...readFileSync('src/cast.js', 'utf8').matchAll(/from '(\.\.\/blender\/[^']+\.glb)'/g)].map(m => resolve('src', m[1])).sort();
        let size = 0;
        for (const f of files) { const gz = gzipSync(await readFile(f), { level: 9 }); slices.set(f, [size, gz.length]); size += gz.length; parts.push(gz); }
      });
      build.onResolve({ filter: /^rig-models-bin$/ }, () => ({ path: 'rig-models-bin', namespace: 'rig' }));
      build.onLoad({ filter: /.*/, namespace: 'rig' }, () => ({
        contents: "export const bin = () => (globalThis.__rigBin ||= fetch('models.bin?v=%MODELSV%').then(r => { if (!r.ok) throw new Error('models.bin ' + r.status); return r.arrayBuffer(); }));"
      }));
      build.onLoad({ filter: /\.glb$/ }, ({ path }) => {
        const [at, len] = slices.get(path);
        return { contents: `import { bin } from 'rig-models-bin'; export default () => bin().then(b => new Uint8Array(b, ${at}, ${len}));`, resolveDir: '.' };
      });
    }
  };
}
