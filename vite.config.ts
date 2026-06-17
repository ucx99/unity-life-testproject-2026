import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [vue()],
    server: {
      allowedHosts: env.ALLOWED_HOST ? [env.ALLOWED_HOST] : [],
    },
  }
})
