import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Allow serving files from the parent folder (sejm-interpelacje),
      // so VITE_OUTPUT_BASE can point to "/@fs/<abs>/../output".
      allow: [path.resolve(__dirname, '..')],
    },
  },
})
