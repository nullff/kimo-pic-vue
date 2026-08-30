import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8123',
        changeOrigin: true,
        ws: true,
      },
      // 图片托管在腾讯云 COS，通过同源代理避免 canvas 跨域污染（生产环境需 nginx 同样代理 /cos）
      '/cos': {
        target: 'https://kimoju-test-1305860849.cos.ap-nanjing.myqcloud.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/cos/, ''),
      },
    },
  },
})
