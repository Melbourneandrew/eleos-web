# Eleos Social

The original Express API and Vue client are preserved in api/ and client/. The Cloudflare staging deployment exposes an authenticated, read-only edition of the original timeline, post and profile views. It uses synthetic records and has no Atlas credentials, login, signup, SMS, or data mutation endpoints.

Run `cd client && npm ci --ignore-scripts && npx vite build --mode archive` and `node --test edge/worker.test.mjs`. Apply the archive D1 migration, use fixtures/staging.sql exclusively in the isolated staging database, set STAGING_KEY, and deploy with wrangler.staging.json. There is no production social route in this configuration.

Keep original Atlas BSON/Extended JSON backups outside the repo. To prepare a separate read-only projection, use scripts/prepare-archive.py with the backup directory, a list of previously public post IDs approved for publication, and a new private SQLite file. Only selected post content, referenced visible comments, associated public names and handles, approved image URLs and public counts are eligible. Verification codes, password hashes, private phone numbers, notification records, moderation internals and follow graphs stay in the private backup.

## Restored social application

The full Cloudflare application builds with `npm ci --ignore-scripts && npm run build:social` in client/ and `npm ci --ignore-scripts` in app/. Its SQL schema is in migrations-social/. The public site uses a private service binding from the Eleos hostname. Anonymous direct access to the backing Worker is rejected. The authenticated staging Worker, D1, R2 and test accounts are isolated from production.

Private migration tooling accepts a verified canonical Atlas export and a source URL-to-SHA map from the private media backup. scripts/import-social.py keeps complete original documents and constructs the operational users, posts, comments, follows, likes and notifications tables. It refuses to overwrite its output. Original documents, unsupported references, comments without a surviving parent, old verification codes, phone numbers and password hashes are never published through public endpoints. Public read APIs expose only the fields needed by the original Vue views. Sign-in uses the original bcrypt hashes and a fresh host-only HttpOnly session cookie. New registration remains paused until Twilio SMS verification can be reconnected. Do not re-enable old verification codes.

Production originally exposed direct post/profile reads and a public feed. The original media URLs were backed up and mapped to the private R2 bucket. The Worker checks a visible profile or post still references an image before serving it. Avoid exposing R2 publicly.

Build and test the merge SHA before deploying the social Worker; keep the production service secret and gateway secret synchronized. Retain the original Atlas backup and new D1 state in private storage. To roll back application code use the previous Worker version. Before any data rollback, fence writes and export current D1 and new media so posts and account updates are not lost.

The production build sets NODE_ENV explicitly. With this older Vite release, a custom mode alone can produce development bundles that include checkout paths.

### Production social Worker development

The production Worker entry point is `app/runtime/index.ts`. It authenticates the gateway, supplies the request's Cloudflare bindings to Effect, and dispatches typed session, read and write workflows. Separate modules handle D1 queries, the session cookie, moderation and R2 media. The `edge/` directory remains the separate staging-only archive.

Run `npm ci` and `npm run check:runtime` in `app/` for strict TypeScript, ESLint, Prettier and fixture-backed API tests. In `client/`, run `npm ci --ignore-scripts` and `npm run build:social`. Worker-only deployments do not require a data import or schema change. The installed Effect version is pinned; see [Effect](https://effect.website/) for its runtime and schema APIs.

The social browser build keeps the historical Vue templates. Its `client/src/social-api` directory contains Effect 4.2.0 adapters for timeline pagination, notifications, session requests and draft sentiment checks. Run `npm ci && npm run check:adapters && npm run build:social` from `client` to verify the browser changes.
