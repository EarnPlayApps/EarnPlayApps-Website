# EarnPlayApps checkout readiness

## Product pricing model
All three apps use the same simple model:
- Free: use the app for free; advertisements may be displayed.
- Pro: one-time payment to remove advertisements permanently.
- No weekly, monthly or yearly subscriptions.

Current reference prices are maintained in `apps.json`. Do not create separate subscription plans or add a recurring billing flow.

## Current website state
- Store and product pages display the Free and one-time Pro options.
- Checkout is intentionally closed. The checkout page explains the current status and does not collect customer names, phone numbers, email addresses, receipts or payment details.
- No payment is accepted on the website until an approved provider and server-side verification are implemented.
- No browser-side success flag, uploaded receipt, screenshot, QR scan or customer click may be treated as proof of payment.
- The admin page is a locked placeholder, not a working order dashboard.

## Requirements before opening purchases
1. Select and approve a payment provider that supports the business and intended payment methods.
2. Implement server-side order creation and payment initiation.
3. Verify payment using the provider's authenticated server-to-server webhook or API.
4. Store orders and payment states securely; prevent duplicate fulfillment and replay.
5. Deliver the correct Pro entitlement or APK only after verified payment.
6. Provide support, refund and privacy handling appropriate to the final payment flow.
7. Test successful, failed, pending, expired, duplicate and refunded transactions before enabling checkout.

Do not assume Touch 'n Go Merchant or any other provider is approved until its merchant access and integration specification are confirmed.
