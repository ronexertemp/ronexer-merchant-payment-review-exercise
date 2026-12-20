import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // Lets React Testing Library clean up the DOM after each test automatically.
    globals: true,
  },
});
