import { defineConfig } from 'vite'
import { themeScript } from './kit/theme'

export default defineConfig({
  root: 'gallery',
  base: './',
  plugins: [
    {
      name: 'theme-before-paint',
      transformIndexHtml: () => [{ tag: 'script', children: themeScript, injectTo: 'head-prepend' }],
    },
  ],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rolldownOptions: {
      onwarn: (warning, warn) => {
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
  server: { port: 7820, strictPort: true },
  preview: { port: 7820, strictPort: true },
})
