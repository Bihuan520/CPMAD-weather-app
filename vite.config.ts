/// <reference types="vitest" />

import legacy from '@vitejs/plugin-legacy'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import { defineConfig, loadEnv } from 'vite'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  // Fallback to the provided development token if env not set
  const token = env.VITE_CWA_AUTHORIZATION ?? 'CWA-0C0483C8-ADF7-4513-B83A-3085A67A5241'

  return {
    plugins: [vue(), legacy()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      proxy: {
        '/cwa-api': {
          target: 'https://opendata.cwa.gov.tw',
          changeOrigin: true,
          secure: true,
          rewrite: (p) => p.replace(/^\/cwa-api/, '/api/v1/rest/datastore'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              if (token) proxyReq.setHeader('Authorization', token)
            })
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
    },
  }
})
