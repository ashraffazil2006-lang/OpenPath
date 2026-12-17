import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite is the development server and build tool for our React app.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
});
