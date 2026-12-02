import type { GlobalConfig } from "payload";

// Placeholder for #255's proof; #257 replaces it with the landing page's real blocks.
export const Home: GlobalConfig = {
  slug: "home",
  access: { read: () => true },
  fields: [
    { name: "headline", type: "text", required: true },
    { name: "photo", type: "upload", relationTo: "media" },
  ],
};
