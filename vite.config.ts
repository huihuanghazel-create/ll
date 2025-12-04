import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    define: {
      // Polyfill process.env to prevent "process is not defined" crashes
      'process.env': {},
      // Inject the specific API KEY
      'process.env.API_KEY': JSON.stringify(env.API_KEY)
    }
  }
})