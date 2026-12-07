# EarnPlayApps automated checkout

The legacy manual checkout has been retired from the customer flow.

## Current state
- Checkout UI reads available products and paid plans from apps.json.
- No receipt upload, FormSubmit, static QR payment, bank/date/reference entry, or browser-side payment confirmation is used.
- The checkout remains closed until the official TNG Merchant API credentials, server-side integration, webhook verification and database are configured.
- Never treat a browser response, screenshot, QR scan, or customer-submitted receipt as proof of payment.

## Required activation work
1. Obtain TNG Merchant approval and the official API/integration specification for the merchant account.
2. Configure a server-side Cloudflare Pages Functions/Worker integration. Keep all API secrets in Cloudflare secrets, never in HTML or JavaScript.
3. Provision a database for orders, invoice references, payment attempts, webhook events and delivery records.
4. Implement signed webhook verification, amount/currency/order matching, idempotency and replay protection.
5. Store paid APKs in private object storage and issue time-limited download links only after verified payment.
6. Protect the admin dashboard with server-side authentication and role checks.
7. Test success, failure, timeout, duplicate webhook, wrong amount, refund and expired invoice cases before enabling checkout.

## Customer flow after activation
Choose app and plan -> server creates order/invoice -> TNG Merchant creates payment -> customer completes payment -> verified webhook updates order -> secure APK delivery is enabled.

This repository does not currently contain confirmed TNG Merchant credentials or an approved merchant API specification. Do not simulate a successful payment or activate downloads until those are supplied and tested.