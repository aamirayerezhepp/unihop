import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// base './' keeps every asset path relative, so the build also works inside a Claude artifact.
// The artifact build goes to its own folder: `dist` is only ever the website that Firebase Hosting publishes.
// @koyan-source: the website loads Қоян as files from public/koyan; only the artifact build gets the base64 module,
// so ~600 KB of pictures never reach the website's scripts.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@koyan-source': fileURLToPath(new URL(mode === 'artifact' ? './src/components/koyanSource.artifact.js' : './src/components/koyanSource.web.js', import.meta.url))
    }
  },
  server: { port: 5173, strictPort: true },
  build: {
    assetsInlineLimit: 0, modulePreload: false, outDir: mode === 'artifact' ? 'dist-artifact' : 'dist',
    // The artifact is one HTML page with one inlined script, so screens loaded on demand must stay inside it.
    ...(mode === 'artifact' ? {rollupOptions:{output:{inlineDynamicImports:true}}} : {})
  }
}));
