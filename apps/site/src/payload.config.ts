import path from "node:path";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";

import { Media } from "./collections/media";
import { Users } from "./collections/users";
import { Home } from "./globals/home";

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
  // /api belongs to the POS, forwarded so pages that sign in later stay on this address.
  routes: { api: "/cms-api" },
  collections: [Users, Media],
  globals: [Home],
  secret: process.env.PAYLOAD_SECRET ?? "",
  typescript: {
    outputFile: path.resolve(import.meta.dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    // Not DATABASE_URL: Payload's tables must never reach the POS database.
    pool: { connectionString: process.env.PAYLOAD_DATABASE_URL },
    // A laptop's schema push into the shared dev database makes Preview builds skip migrate.
    push: false,
    migrationDir: path.resolve(import.meta.dirname, "migrations"),
  }),
  storage: [
    s3Storage({
      collections: {
        media: {
          // Each environment has its own bucket, so no dev/ or prod/ here; the
          // POS photo sweep only lists <env>/orders/ and never reaches site/.
          prefix: "site/media",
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
