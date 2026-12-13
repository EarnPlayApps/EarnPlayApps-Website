# EarnPlayApps DuitNow checkout — Cloudflare deployment

This branch adds a manual-verification checkout backend. It does not accept card/FPX/other website payment methods.

## Cloudflare resources
1. Create D1 database `earnplayapps-payments`.
2. Run `wrangler d1 execute earnplayapps-payments --remote --file=schema.sql`.
3. Create R2 bucket `earnplayapps-payment-files`.
4. Replace the D1 database_id in wrangler.toml with the ID from Cloudflare.
5. Deploy this Worker from the repository root with Wrangler, or configure the Git integration to use the included wrangler.toml.
6. Configure Cloudflare Access for both `/admin.html` and `/api/admin/*`. Restrict it to the owner's verified email.
7. Set Worker variables `ACCESS_TEAM_DOMAIN` (for example, team-name.cloudflareaccess.com, without https://) and `ACCESS_AUD` (the Access application's AUD tag). The Worker verifies the signed Cloudflare Access JWT for every admin API request.
8. Upload the official company DuitNow QR in the Admin page after deployment.

## Current purchase scope
Only Smart Calculator Pro Lifetime is enabled in website checkout at RM9.90, one-time. Other apps remain unavailable for website purchase until their official prices and fulfilment process are confirmed. Free app downloads remain on their existing product pages.

## Website Lifetime code redemption\n\nThe Worker exposes `POST /api/redeem`. It accepts a Lifetime code and an app-installation UUID, checks that the matching order is `PAID`, and atomically binds the code to the first installation that redeems it. Repeated redemption from the same installation is allowed; redemption from another installation is rejected. The D1 `orders` table therefore includes `redeemed_device_hash` and `redeemed_at` columns in the current `schema.sql`. Run the current schema before deploying this Worker. Do not deploy an older schema that omits these columns.\n\n## API abuse protection\n\nPublic order creation is limited to 5 requests per IP per hour, receipt uploads to 5 per IP per 10 minutes, and order status lookups to 30 per IP per minute. The rate-limit counters use hashed IP identifiers in D1; raw IP addresses are not stored by this application. Cloudflare WAF/rate limiting should also be enabled as a second layer before public launch.\n\n## Manual payment process
Create order → show official DuitNow QR and exact amount → customer pays → customer submits transaction reference and receipt → order becomes REVIEW → admin checks the actual incoming funds in the recipient account → admin approves/rejects.

A receipt upload is never treated as proof of payment. Approval is the only action that marks an order PAID. The system creates and stores an activation code. The admin dashboard displays it to the protected admin so it can be sent manually to the customer by email. No automatic email delivery is configured. The Android app has a separate draft implementation for website-code redemption in `EarnPlayApps/Easy-Calculator` PR #4; it must be reviewed, merged, released and tested together with this Worker endpoint before customers can use website codes. Google Play billing remains a separate purchase route. Website codes are bound to the first app installation that redeems them; reinstalling the app or changing device may require support intervention.

## Important deployment blockers
- No real QR is included in the repository. Upload the correct company QR after deploying.
- No Cloudflare account/deployment credentials are available to this GitHub integration. Code can be committed to this branch, but deployment, database creation and live checkout activation must be completed in the Cloudflare account.
- Keep checkout closed until the Worker, D1, R2, Access protection and QR are configured and tested.
