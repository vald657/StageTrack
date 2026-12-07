import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  // Le build part dans backend/public/spa : Laravel sert l'interface et l'API sur le même domaine.
  base: command === 'build' ? '/spa/' : '/',
  build: { outDir: '../backend/public/spa', emptyOutDir: true },
}))
