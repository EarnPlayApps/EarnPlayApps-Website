# EarnPlayApps checkout setup

Checkout and confirmation pages are implemented. Orders use FormSubmit to email form fields and the attached receipt to earnplayapps@gmail.com. Official documentation: https://formsubmit.co/documentation

## Required before accepting orders

1. Add the original TNG Personal DuitNow QR image as `assets/duitnow-qr.png`. Do not substitute a generated or unrelated QR.
2. Make one test submission and click the activation email sent by FormSubmit to earnplayapps@gmail.com. Email delivery is not ready until the recipient is activated.
3. Change an app's `status` in `apps.json` to `Available` only after its APK is actually ready to send. Checkout checks this status and blocks orders for apps still in development.
4. Test a submission and confirm the receipt attachment arrives in the inbox.
5. Complete the Privacy Policy before collecting customer information publicly.

## Customer flow

Choose app -> enter name, phone and email -> pay the exact DuitNow amount -> attach receipt -> submit.

The thank-you page states processing within 24 hours. Payment must be checked manually in the TNG Personal account. A receipt upload is not proof of funds received. After confirmation, EarnPlayApps sends the APK to the customer's email.

FormSubmit documentation describes multipart file attachments with a combined 10 MB limit. Confirm its current service terms before launch.
