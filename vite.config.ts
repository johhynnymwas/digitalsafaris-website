import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    define: {
        __BUILD_YEAR__: JSON.stringify(new Date().getUTCFullYear()),
    },
    plugins: [react(), tailwindcss()],
    server: {
        port: 3003,
        host: true,
    },
    preview: {
        port: 3003,
        host: true,
    },
});