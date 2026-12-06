# Eleos Social

The original Express API and Vue client are preserved in api/ and client/. The Cloudflare staging deployment exposes an authenticated, read-only edition of the original timeline, post and profile views. It uses synthetic records and has no Atlas credentials, login, signup, SMS, or data mutation endpoints.

Run `cd client && npm ci --ignore-scripts && npx vite build --mode archive` and `node --test edge/worker.test.mjs`. Apply the archive D1 migration, use fixtures/staging.sql exclusively in the isolated staging database, set STAGING_KEY, and deploy with wrangler.staging.json. There is no production social route in this configuration.

Keep original Atlas BSON/Extended JSON backups outside the repo. To prepare a separate read-only projection, use scripts/prepare-archive.py with the backup directory, a list of previously public post IDs approved for publication, and a new private SQLite file. Only selected post content, referenced visible comments, associated public names and handles, approved image URLs and public counts are eligible. Verification codes, password hashes, private phone numbers, notification records, moderation internals and follow graphs stay in the private backup.
