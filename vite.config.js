import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar en GitHub Pages en cualquier ruta (usuario.github.io/repositorio/)
export default defineConfig({
  plugins: [react()],
  base: './',
});
