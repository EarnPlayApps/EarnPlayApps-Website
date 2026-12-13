# EarnPlayApps Official Website

Mobile-first official company website and app catalogue.

## Hosting and payment architecture
- Cloudflare Worker serves the website and the payment API.
- Cloudflare D1 stores order and payment status records.
- Cloudflare R2 stores the official DuitNow QR and customer payment receipts.
- Cloudflare Access protects the admin page and admin API.

See [CLOUDFLARE-PAYMENT-SETUP.md](CLOUDFLARE-PAYMENT-SETUP.md) for resource creation, bindings and deployment steps.

## Website checkout policy
- Website checkout uses DuitNow QR only.
- Payment verification is manual: an admin must verify the incoming funds in the recipient account before approving an order.
- A receipt upload is not proof of payment.
- Smart Calculator Pro Lifetime is the only website purchase enabled in the current implementation, at RM9.90 one-time.
- Other products remain unavailable for website purchase until their final price and fulfilment process are confirmed.
- No weekly, monthly or yearly subscription checkout is provided.

## Before opening live checkout
1. Create and bind the D1 database and R2 bucket.
2. Configure Cloudflare Access for `/admin.html` and `/api/admin/*`.
3. Set the Access team domain and audience values as Worker variables.
4. Upload the verified company DuitNow QR through the protected Admin page.
5. Test order creation, receipt submission, admin review, rejection, approval and status lookup.
6. Integrate activation-code redemption into the Smart Calculator Android app before promising automatic in-app Pro activation.

Do not commit credentials, Access tokens, private keys or customer receipts to GitHub.
