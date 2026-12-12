# Security and deployment notes

## Required Render environment variables

Before deploying the security-hardening branch, add:

- `SESSION_SECRET`: a private random value of at least 32 characters. Generate one locally with `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Do not send it in chat, commit it, or put it in frontend code.
- `ADMIN_USERNAME`: your existing private admin username.
- `ADMIN_PASSWORD`: your private admin password (at least 12 characters, preferably a unique 16+ character password).
- `GEMINI_API_KEY`: keep the existing key in Render only.
- `APP_ORIGIN`: optional but recommended; set to the exact public origin, for example `https://your-service.onrender.com` with no trailing path. If omitted, the server uses Render's `RENDER_EXTERNAL_URL`.

Do not put real secrets in this repository, screenshots, or messages. The `.env.example` file contains placeholders only.

## Changes in this branch

- Stable HMAC session signing key supplied through Render, not generated at process start.
- Same-origin checks reject missing Origin headers and mismatched origins on state-changing browser requests.
- Tighter login, contact, chat, and analytics rate limits.
- Admin pages and assets use no-store caching.
- CI performs Node syntax checks and an npm audit of production dependencies.
- Dependabot checks npm and GitHub Actions dependencies weekly.

## Before production rollout

1. Add `SESSION_SECRET` in Render Environment settings before deploying. Existing sessions will be invalidated once the new code starts; sign in again.
2. Confirm `APP_ORIGIN` matches the exact public site origin, if configured.
3. Keep admin and Gemini credentials in Render Environment settings only.
4. Run the GitHub Actions workflow and review the dependency audit.
5. Test admin login, logout, contact form, Shruu, analytics and health endpoint after deployment.
6. Keep private backups of message data. Render's ephemeral filesystem can lose local files; configure a persistent disk or external durable storage before relying on the inbox for records.

## Reporting a vulnerability

Do not publish secrets or exploit details in a public issue. Contact the repository owner privately.
