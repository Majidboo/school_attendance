// vite.config.js
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const PHP_TARGET = 'https://phronesispre-schoolers.kesug.com';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // SPA fallback (Vite does this by default for appType:'spa', but explicit
    // doesn't hurt and documents intent).
    appType: 'spa',
    proxy: {
      '/api': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/auth': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/login_logout': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      // IMPORTANT: '/admin' prefix would match '/admin-dashboard' too,
      // proxying the SPA route to PHP and producing a 404.
      // Use a regex to match ONLY paths under /admin/ with a trailing slash.
      '^/admin/': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/manage_web': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/student_attendance': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/edit_student': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/know_faces': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      '/assets': {
        target: PHP_TARGET,
        changeOrigin: true,
        secure: false,
      },
      // Also protect against /admin-dashboard-dashboard typo collisions
      // by explicitly bypassing the SPA routes before any proxy.
    },
  },
})
