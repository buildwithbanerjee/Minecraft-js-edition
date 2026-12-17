import { defineConfig } from 'vite'
import { cloudflare } from '@cloudflare/vite-plugin'

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 1200,
    assetsInlineLimit: 4096,
    sourcemap: false,
    cssCodeSplit: true
  }
})
