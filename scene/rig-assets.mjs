import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

// Embed local models for WKWebView and the offline web bundle. No file:// fetches.
export const rigAssets = {
  name: 'rig-assets',
  setup(build) {
    build.onLoad({ filter: /\.glb$/ }, async ({ path }) => ({
      contents: gzipSync(await readFile(path), { level: 9 }), loader: 'base64'
    }));
  }
};
