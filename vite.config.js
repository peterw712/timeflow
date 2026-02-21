import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["icon.svg"],
            manifest: {
                name: "Timeflow",
                short_name: "Timeflow",
                description: "Track time spent on daily activities",
                theme_color: "#111827",
                background_color: "#111827",
                display: "standalone",
                start_url: "/",
                icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
            }
        })
    ],
    test: {
        environment: "jsdom",
        setupFiles: "./src/test/setup.ts"
    }
});
