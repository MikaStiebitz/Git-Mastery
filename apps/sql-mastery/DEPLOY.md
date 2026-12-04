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
3. **GitHub secrets.** Repository → Settings → Secrets and variables → Actions → New repository
   secret: `CLOUDFLARE_API_TOKEN` (the token) and `CLOUDFLARE_ACCOUNT_ID` (Workers & Pages → the
   account ID in the sidebar). The variable `ACCOUNT_API_URL` that Git Mastery's deploy uses is
   reused, so sign-in works on both sites.
4. **First deploy.** Run the workflow by hand or push to `main`. The first `wrangler deploy` creates
   the Worker `sql-mastery`, the DNS record for `sqlmastery.app` and its certificate.
5. **www.** Optional: DNS → add a proxied `AAAA` record `www` → `100::`, then Rules → Redirect Rules →
   template "Redirect from WWW to root" for `sqlmastery.app`.
6. **Sign-in from the new site.** The account Worker's `ALLOWED_ORIGINS` (`worker/wrangler.jsonc`)
   lists `https://sqlmastery.app`. Deploy the account Worker once after this change, and apply its
   pending D1 migrations first (`worker/README.md`):
   `npx wrangler d1 migrations apply gitmastery-accounts --remote`, then `npx wrangler deploy`.

## Locally

`npm run build`, then `npx wrangler dev` in this folder (wrangler from `../../worker`) serves
`out/` the way Cloudflare does, including `_headers`, the 404 page and trailing-slash redirects.
