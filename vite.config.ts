import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";
import cloudflare from "@sveltejs/adapter-cloudflare";
import node from "@sveltejs/adapter-node";
import tailwindcss from "@tailwindcss/vite";

// `vite build --mode deno` (npm run build:deno) builds for Deno Deploy; every other build targets Cloudflare.
export default defineConfig(({ mode }) => ({
  plugins: [
    tailwindcss(),
    sveltekit({ adapter: mode === "deno" ? node() : cloudflare() }),
  ],
}));
