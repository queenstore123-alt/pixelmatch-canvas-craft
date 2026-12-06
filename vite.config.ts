import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";

// The Netlify adapter is loaded only on Netlify builds: importing it at all
// crashes the Lovable sandbox dev server.
const onNetlify = process.env["NETLIFY"] === "true";
const netlifyPlugins = onNetlify
  ? [(await import("@netlify/vite-plugin-tanstack-start")).default()]
  : [];

export default defineConfig({
  plugins: [
    tsConfigPaths(),
    tanstackStart({ server: { entry: "server" } }),
    ...netlifyPlugins,
    viteReact(),
    tailwindcss(),
  ],
});
