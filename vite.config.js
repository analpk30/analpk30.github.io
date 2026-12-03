import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// real build details for the terminal's `version` command (GitHub Actions sets GITHUB_SHA)
function commit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  try {
    return `${execSync('git rev-parse --short HEAD').toString().trim()} (local build)`
  } catch {
    return 'unknown'
  }
}

export default defineConfig({
  define: {
    __COMMIT__: JSON.stringify(commit()),
    __BUILT_AT__: JSON.stringify(new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC'),
  },
  plugins: [react(), tailwindcss()],
  // the 3D stack (three, R3F, drei, postprocessing) is lazy-loaded in its own chunk; its size is expected
  build: { chunkSizeWarningLimit: 1500 },
})
