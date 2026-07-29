import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// relative base: works on GitHub Pages project sites and offline static hosting
export default defineConfig({
  plugins: [react()],
  base: './',
  test: {
    environment: 'node',
  },
})
