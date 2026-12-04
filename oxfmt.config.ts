import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export default defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    "packages/server/drizzle/**",
    // The API's CSP pins the hash of this page's inline script.
    "apps/web/index.html",
    // Payload and TanStack rewrite these on every generate.
    "apps/site/src/app/_payload/importMap.js",
    "apps/site/src/migrations/**",
    "apps/site/src/payload-types.ts",
    "apps/site/src/routeTree.gen.ts",
  ],
  sortTailwindcss: {
    functions: ["clsx", "cva", "tw", "twMerge", "cn", "twJoin", "tv"],
    stylesheet: "apps/web/src/index.css",
  },
});
