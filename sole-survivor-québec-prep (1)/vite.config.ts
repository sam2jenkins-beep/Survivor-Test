import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // This allows the app to read the API key if set in the environment, 
    // but safely falls back to undefined so the Offline Mode triggers.
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || '')
  }
});