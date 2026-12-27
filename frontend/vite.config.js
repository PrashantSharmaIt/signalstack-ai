import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],

    server: {
      host: 'localhost',

      proxy: {
        '/api': {
          target: 'http://localhost:5678',
          changeOrigin: true,

          rewrite: (path) =>
            path.replace(/^\/api/, '/webhook'),

          headers: {
            'X-SignalStack-Key':
              env.SIGNALSTACK_API_KEY || '',
          },
        },
      },
    },
  }
})