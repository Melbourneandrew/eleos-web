import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({mode})=>({
  define: mode==="archive" ? {"import.meta.env.VITE_APP_URL": JSON.stringify("/api"), "import.meta.env.VITE_ARCHIVE": JSON.stringify("true")} : {},
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  }
}))
