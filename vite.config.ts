import { defineConfig, type Plugin } from 'vite';
import preact from '@preact/preset-vite';

function preloadCriticalLatinFonts(): Plugin {
  return {
    name: 'preload-critical-latin-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const preloadLinks = Object.keys(ctx.bundle)
          .filter(
            (fileName) =>
              fileName.endsWith('.woff2') &&
              (fileName.includes('geist-latin-wght') ||
                fileName.includes('geist-mono-latin-wght') ||
                fileName.includes('pixelify-sans-latin-wght'))
          )
          .sort()
          .map(
            (fileName) =>
              `    <link rel="preload" href="./${fileName}" as="font" type="font/woff2" crossorigin />`
          )
          .join('\n');

        if (!preloadLinks) return html;
        return html.replace('</head>', `${preloadLinks}\n  </head>`);
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), preloadCriticalLatinFonts()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    cssMinify: true,
    minify: 'esbuild',
  },
});
