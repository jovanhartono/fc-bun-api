import { existsSync } from "node:fs";
import path from "node:path";

import { withPayload } from "@payloadcms/tanstack-start";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import rsc from "@vitejs/plugin-rsc";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// Vercel sets these itself; a laptop keeps them in apps/site/.env.
const envFile = path.resolve(import.meta.dirname, ".env");
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const posApiUrl = process.env.POS_API_URL;
if (!posApiUrl) {
  throw new Error("POS_API_URL is required");
}
const noindex = { headers: { "X-Robots-Tag": "noindex, nofollow" } };

export default defineConfig(
  withPayload(
    ({ pluginOptions }) => ({
      plugins: [
        rsc(pluginOptions.rsc),
        tanstackStart(pluginOptions.tanstackStart),
        viteReact(pluginOptions.react),
        nitro({
          ...pluginOptions.nitro,
          // On Vercel this becomes an edge rewrite, so a visitor's browser only talks to this address.
          routeRules: {
            "/api/**": { proxy: `${posApiUrl}/api/**` },
            "/admin/**": noindex,
            "/cms-api/**": noindex,
          },
        }),
      ],
      resolve: {
        alias: { "@/": `${path.resolve(import.meta.dirname, "src")}/` },
      },
      server: { port: 3000 },
    }),
    {
      payloadConfigPath: path.resolve(
        import.meta.dirname,
        "src/payload.config.ts"
      ),
    }
  )
);
