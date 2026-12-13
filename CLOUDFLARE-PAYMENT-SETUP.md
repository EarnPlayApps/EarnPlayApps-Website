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

## API abuse protection\n\nPublic order creation is limited to 5 requests per IP per hour, receipt uploads to 5 per IP per 10 minutes, and order status lookups to 30 per IP per minute. The rate-limit counters use hashed IP identifiers in D1; raw IP addresses are not stored by this application. Cloudflare WAF/rate limiting should also be enabled as a second layer before public launch.\n\n## Manual payment process
Create order → show official DuitNow QR and exact amount → customer pays → customer submits transaction reference and receipt → order becomes REVIEW → admin checks the actual incoming funds in the recipient account → admin approves/rejects.

A receipt upload is never treated as proof of payment. Approval is the only action that marks an order PAID. The system creates and stores an activation code. The admin dashboard displays it to the protected admin so it can be sent manually to the customer by email. No automatic email delivery is configured. The Smart Calculator Android app must separately implement secure code redemption before that code can remove ads in-app. This repository alone cannot update the installed APK.

## Important deployment blockers
- No real QR is included in the repository. Upload the correct company QR after deploying.
- No Cloudflare account/deployment credentials are available to this GitHub integration. Code can be committed to this branch, but deployment, database creation and live checkout activation must be completed in the Cloudflare account.
- Keep checkout closed until the Worker, D1, R2, Access protection and QR are configured and tested.
