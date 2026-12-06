import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import netlify from "@netlify/vite-plugin-tanstack-start";
import tsConfigPaths from "vite-tsconfig-paths";

// Netlify adapter only on Netlify builds; it breaks the Lovable sandbox dev server.
const onNetlify = process.env["NETLIFY"] === "true";

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tanstackStart({ server: { entry: "server" } }),
    ...(onNetlify ? [netlify()] : []),
    viteReact(),
    tailwindcss(),
  ],
});
