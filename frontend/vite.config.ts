/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Port fixé à 5173 : c'est l'origine autorisée par la configuration CORS du backend.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true,
  },
  // Vitest réutilise cette configuration : les tests compilent le code exactement comme l'application.
  test: {
    environment: 'jsdom', // un DOM simulé dans Node, sans navigateur
    setupFiles: './src/test/setup.ts',
  },
})
