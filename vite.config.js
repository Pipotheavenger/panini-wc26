import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// PWA: cuando quieras activarla, instala `vite-plugin-pwa` y descomenta el bloque.
// import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
    plugins: [
        react(),
        // VitePWA({
        //   registerType: "autoUpdate",
        //   manifest: {
        //     name: "Panini WC26 Tracker",
        //     short_name: "WC26",
        //     theme_color: "#0b1220",
        //     background_color: "#0b1220",
        //     display: "standalone",
        //     start_url: "/",
        //     icons: [
        //       { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        //       { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" }
        //     ]
        //   }
        // })
    ],
    server: {
        host: true,
        port: 5173,
        proxy: {
            // redirige /api al runtime de vercel dev (puerto 3000)
            "/api": "http://localhost:3000",
        },
    }
});
