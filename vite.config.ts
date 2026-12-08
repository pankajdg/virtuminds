// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  // Netlify preset: outside the Lovable sandbox this emits static assets to
  // `dist/` and the SSR handler to `.netlify/functions-internal/server`.
  // Lovable's own build pipeline still forces the Cloudflare preset, so
  // publishing from Lovable keeps working unchanged.
  // Vercel builds the same repo as a click-through preview mirror; it needs
  // the Vercel preset to emit `.vercel/output`. VERCEL=1 exists only in
  // Vercel's build environment, so Netlify and local builds are unchanged.
  nitro: {
    preset: process.env.VERCEL ? "vercel" : "netlify",
  },
});


