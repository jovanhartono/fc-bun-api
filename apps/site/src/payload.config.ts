import path from "node:path";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";

import { Media } from "./collections/media";
import { Users } from "./collections/users";
import { Home } from "./globals/home";

// Same bucket as the POS, but outside orders/, so the nightly photo sweep never
// judges a website photo against Orders and deletes it.
const storagePrefix = process.env.STORAGE_PREFIX;
if (!(storagePrefix && /^(?:dev|prod)\/$/u.test(storagePrefix))) {
  throw new Error('STORAGE_PREFIX must be "dev/" or "prod/"');
}
const MEDIA_PREFIX = `${storagePrefix}site/media`;

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(import.meta.dirname),
      importMapFile: path.resolve(
        import.meta.dirname,
        "app/_payload/importMap.js"
      ),
    },
  },
  // /api belongs to the POS, forwarded so the Member page can sign in on this address.
  routes: { api: "/cms-api" },
  collections: [Users, Media],
  globals: [Home],
  secret: process.env.PAYLOAD_SECRET ?? "",
  typescript: {
    outputFile: path.resolve(import.meta.dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    // Not DATABASE_URL: Payload's schema push must never reach the POS database.
    pool: { connectionString: process.env.PAYLOAD_DATABASE_URL },
    migrationDir: path.resolve(import.meta.dirname, "migrations"),
  }),
  storage: [
    s3Storage({
      collections: {
        media: {
          prefix: MEDIA_PREFIX,
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) =>
            `${process.env.CDN_BASE_URL}/${prefix}/${filename}`,
        },
      },
      bucket: process.env.S3_BUCKET ?? "",
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
        },
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION,
      },
    }),
  ],
});
