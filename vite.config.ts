import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        launcher: resolve(__dirname, 'embed/launcher.ts'),
      },
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'launcher' ? 'hl-form-launcher.js' : 'assets/[name]-[hash].js',
      },
    },
  },
})
