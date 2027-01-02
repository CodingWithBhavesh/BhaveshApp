import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const base = '/BhaveshApp/';
const publicAssets = ['icon-192.png', 'icon-512.png', 'manifest.json', 'robots.txt'];
const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
function productionSecurity() {
  return {
    name: 'production-security',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' }],
    },
    generateBundle(_options, bundle) {
      const assets = [...new Set(['index.html', ...Object.keys(bundle), ...publicAssets])].sort();
      const template = readFileSync(new URL('./service-worker.template.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(template).update(readFileSync(new URL('./index.html', import.meta.url)));
      for (const name of assets) {
        const entry = bundle[name];
        hash.update(name);
        if (entry) hash.update(entry.type === 'chunk' ? entry.code : entry.source);
        else if (publicAssets.includes(name)) hash.update(readFileSync(new URL('./public/' + name, import.meta.url)));
      }
      const source = template.replace('__CACHE_VERSION__', hash.digest('hex').slice(0, 16)).replace('__ASSET_LIST__', JSON.stringify(assets));
      this.emitFile({ type: 'asset', fileName: 'service-worker.js', source });
    },
  };
}
export default defineConfig({
  base,
  plugins: [
    { name: 'legacy-jsx', enforce: 'pre', transform(code, id) {
      if (/\/src\/.*\.js$/.test(id)) return transformWithEsbuild(code, id, { loader: 'jsx' });
    } },
    react(),
    productionSecurity(),
  ],
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  test: { environment: 'jsdom', setupFiles: ['./src/setupTests.js'], globals: true },
});
