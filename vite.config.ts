// Vite configuration file for building the React application
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // Enable React plugin for JSX transformation
  plugins: [react()],
  // Configure the development server
  server: {
    port: 3000,
    open: true
  }
})
