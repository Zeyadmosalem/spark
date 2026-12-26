// Builds the public demo at https://zeyadmosalem.github.io/spark/: the Supabase client is swapped for an
// in-browser mock (demo/supabase-mock.js), Edge Functions run from their real
// source against it, and routing uses the URL hash so GitHub Pages can serve it.
import { defineConfig, normalizePath } from 'vite';
import react from '@vitejs/plugin-react';
import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Normalised, or on Windows the backslashes make a second copy of the module
// and signing in through one never reaches the other.
const mock = normalizePath(fileURLToPath(new URL('./supabase-mock.js', import.meta.url)));

const TITLE = 'Spark: compliance training that can prove who did what';
const ABOUT = 'Try the live demo as a trainee, trainer, supervisor or admin. Made-up data, nothing to install.';
const HOME = 'https://zeyadmosalem.github.io/spark/';
const HEAD = `<title>${TITLE}</title>
    <meta name="description" content="${ABOUT}">
    <link rel="canonical" href="${HOME}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${TITLE}">
    <meta property="og:description" content="${ABOUT}">
    <meta property="og:url" content="${HOME}">
    <meta property="og:image" content="${HOME}preview.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">`;

export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  base: './',
  plugins: [
    react(),
    {
      name: 'nc-spark-demo',
      enforce: 'pre',
      resolveId(id) {
        if (id === '@supabase/supabase-js' || id.startsWith('jsr:@supabase/supabase-js')) return mock;
        return null;
      },
      transform(code, id) {
        if (id.endsWith('/src/App.jsx')) return code.replace(/BrowserRouter/g, 'HashRouter');
        return null;
      },
      // The picture shown when the link is shared. The app's own public/ folder
      // stays the public dir, so this one file is copied alongside it.
      writeBundle(options) {
        copyFileSync(fileURLToPath(new URL('./public/preview.png', import.meta.url)), `${options.dir}/preview.png`);
      },
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace('/src/main.jsx', '/demo/entry.js')
          .replace('<title>Spark</title>', HEAD),
      },
    },
  ],
  define: {
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify('https://demo.invalid'),
    'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify('demo-anon-key'),
  },
  build: { outDir: 'dist-demo', emptyOutDir: true },
});
