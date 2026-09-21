import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset paths, so a built copy runs wherever it is put: opened from
  // disk, dropped on a static host, or served from a subfolder.
  base: "./",
  plugins: [react(), tailwindcss()],
})
