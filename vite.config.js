import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import scopeCss from './scripts/scope-css.mjs'

export default defineConfig({
  // Relative asset paths, so a built copy runs wherever it is put: opened from
  // disk, dropped on a static host, or served from a subfolder.
  base: "./",
  plugins: [react()],
  // The game's stylesheet is confined to .mf-app so it cannot touch a host page.
  css: { postcss: { plugins: [scopeCss()] } },
})
