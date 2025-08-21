import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // This section configures the service worker
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'] // Caches these file types
      },
      // This section configures the web app manifest
      manifest: {
        name: 'Personal Finance Tracker',
        short_name: 'FinanceTracker',
        description: 'A complete app to track your personal finances, budgets, and debts.',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/vite.svg', // You should replace this with your own 192x192 icon
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: '/vite.svg', // You should replace this with your own 512x512 icon
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
})
