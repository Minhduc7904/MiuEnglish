import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './', // relative paths so the build runs from any folder or host
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        name: 'Foxy English',
        short_name: 'Foxy English',
        description: 'Learn English by playing with animal friends that walk, run and jump.',
        lang: 'en',
        display: 'standalone',
        orientation: 'any',
        background_color: '#3b9eff',
        theme_color: '#3b9eff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,jpg,mp3,woff2,json}'], maximumFileSizeToCacheInBytes: 4_000_000 },
    }),
  ],
})
