import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { studioLayoutPlugin } from './vite-studio-plugin.ts'
import { flowSyncPlugin } from './vite-flow-sync-plugin.ts'
import { livePreviewPlugin } from './vite-live-plugin.ts'
import { cloudflare } from '@cloudflare/vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), studioLayoutPlugin(), flowSyncPlugin(), livePreviewPlugin(), cloudflare()],
  resolve: {
    alias: {
      framer: fileURLToPath(new URL('./src/framer/shim/framer.ts', import.meta.url)),
    },
  },
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    // Allow phone/tablet access via LAN IP or temporary tunnels (localtunnel/cloudflared).
    allowedHosts: true,
    headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
  },
  preview: {
    headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
  },
})
