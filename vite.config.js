import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    // Caminhos relativos: o site funciona em qualquer subpasta, como no
    // GitHub Pages.
    base: './',
    plugins: [react()],
});
