import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// En local apunta a tu backend; en Docker Compose se define BACKEND_URL=http://backend:8000
const BACKEND_URL = process.env.BACKEND_URL ?? "http://localhost:8000"

export default defineConfig({
    plugins: [react()],
    server: {
        host: "0.0.0.0",
        port: 5173,
        // En Docker Desktop (Windows/macOS) a veces hace falta polling para el hot reload
        watch: { usePolling: process.env.VITE_USE_POLLING === "true" },
        proxy: {
            // Todo lo que empiece por /api se reenvía al backend: el navegador ve un solo origen
            "/api": { target: BACKEND_URL, changeOrigin: true }
        }
    },
    test: {
        environment: "jsdom",
        setupFiles: "./src/test/setup.ts"
    }
});
