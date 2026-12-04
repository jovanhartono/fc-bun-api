# The website runs Payload 4 beta inside the site

The public website (`apps/site`) is TanStack Start with Payload 4 beta mounted inside it through `@payloadcms/tanstack-start`: one app, one Vercel project, the admin at `/admin`. Every word and photo on the site is edited there, the landing page included. Payload 3 only runs on Next.js, so keeping the site on TanStack, the same router family as the staff console, meant either a beta or two apps.

- **Its own database.** Payload keeps its tables in their own database on the Neon project, read through `PAYLOAD_DATABASE_URL`, so content tables never sit beside Orders. Its schema changes only through committed migrations, run by each build.
- **Photos in the POS bucket, under `site/media/`.** Each environment already has its own bucket, so the keys carry no `dev/` or `prod/`. The nightly photo sweep lists only `<env>/orders/`, so it never judges a website photo against Orders.
- **`/api` belongs to the POS.** The site forwards `/api/*` to the POS API as a Vercel edge rewrite, so pages that sign in later stay on the site's own address; Payload's REST moves to `/cms-api`.
- **Pinned on purpose.** Every `@payloadcms/*` package and `payload` sit at the same exact beta version and move together, by hand, like drizzle's rc.

## Considered options

- **Payload 3 as a separate admin-only Next.js app** beside a TanStack site. The fallback if the beta adapter breaks beyond repair: a second app and project, the site reading content over HTTP. Rejected while the beta works, on Jovan's call (2026-11-30): one app is less to run.
- **Keep the old Next.js + Payload 3 site.** Rejected: it lives in another repo, and the Track page and later sign-in pages need the POS's types and API.
