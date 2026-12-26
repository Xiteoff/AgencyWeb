import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Static build: suitable for a standard shared hosting account.
  base: '/',
});