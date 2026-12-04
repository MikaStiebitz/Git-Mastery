# Deploying SQL Mastery

SQL Mastery is a static export (`npm run build` in this folder writes `out/`). It is served by
Cloudflare as Workers static assets at **https://sqlmastery.app** (`wrangler.jsonc`, no Worker
script). Git Mastery is unaffected: it keeps deploying to GitHub Pages at https://gitmastery.me
(`.github/workflows/deploy.yml`).

`.github/workflows/deploy-sql.yml` builds and deploys on every push to `main` that touches
`apps/sql-mastery`, `packages` or the lockfile, and can be started by hand (Actions → "Deploy SQL
Mastery to Cloudflare" → Run workflow). Without the Cloudflare secrets it builds and skips the
upload with a notice instead of failing.

## One-time setup

1. **Domain.** `sqlmastery.app` must be an active zone in the same Cloudflare account as the account
   Worker (a domain bought through Cloudflare Registrar already is).
2. **API token.** Cloudflare dashboard → Manage account → Account API tokens → Create token →
   template "Edit Cloudflare Workers". Scope it to this account and the zone `sqlmastery.app`.
3. **GitHub secret.** Repository → Settings → Secrets and variables → Actions → New repository
   secret `CLOUDFLARE_API_TOKEN` with the token. The account ID is not secret and sits in
   `wrangler.jsonc`. The variable `ACCOUNT_API_URL` that Git Mastery's deploy uses is
   reused, so sign-in works on both sites.
   Web Analytics: the site `sqlmastery.app` exists in the Cloudflare dashboard (Analytics & Logs → Web
   Analytics, set to "Enable with JS Snippet installation"), and its public token is the default in
   `deploy-sql.yml`. Set the repository variable `SQL_CLOUDFLARE_ANALYTICS_TOKEN` to use another one.
4. **First deploy.** Run the workflow by hand or push to `main`. The first `wrangler deploy` creates
   the Worker `sql-mastery`, the DNS record for `sqlmastery.app` and its certificate.
5. **www.** Done on 2026-12-04: a proxied `A` record `www` → `192.0.2.0` and the Redirect Rule
   "Redirect from WWW to root" (query string kept) on `sqlmastery.app`.
6. **Sign-in from the new site.** The account Worker's `ALLOWED_ORIGINS` (`worker/wrangler.jsonc`)
   lists `https://sqlmastery.app`. Deploy the account Worker once after this change, and apply its
   pending D1 migrations first (`worker/README.md`):
   `npx wrangler d1 migrations apply gitmastery-accounts --remote`, then `npx wrangler deploy`.

## Locally

`npm run build`, then `npx wrangler dev` in this folder (wrangler from `../../worker`) serves
`out/` the way Cloudflare does, including `_headers`, the 404 page and trailing-slash redirects.
