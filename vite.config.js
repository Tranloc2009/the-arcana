import fs from "node:fs";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    {
      name: "verify",
      writeBundle() {
        const paths = fs
          .readdirSync("dist", { recursive: true })
          .filter((f) => /\.(js|css|html|woff2|webp|png|webmanifest)$/.test(f))
          .map((f) => "/" + f.replaceAll("\\", "/"));
        fs.writeFileSync(
          "dist/required.json",
          JSON.stringify([
            ...new Set([
              ...paths,
              "/manifest.webmanifest",
              "/registerSW.js",
              "/required.json",
            ]),
          ]),
        );
      },
    },
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "The Arcana • Phòng Tarot",
        short_name: "Arcana",
        lang: "vi",
        display: "standalone",
        theme_color: "#100e18",
        background_color: "#100e18",
        icons: [192, 512].map((n) => ({
          src: "/" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: {
        mode: "production",
        inlineWorkboxRuntime: true,
        globPatterns: [
          "**/*.{html,js,css,woff2,webp,svg,png,json,webmanifest}",
        ],
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
});
