/* EarnPlayApps Pay — invoice presentation layer.
   Payment confirmation and order records must be handled by a trusted server.
   Never treat browser storage, screenshots or a customer click as proof of payment. */
(() => {
  const $ = (id) => document.getElementById(id);
  const number = $("invoice-number");
  if (!number) return;
  const params = new URLSearchParams(location.search);
  const app = params.get("app") || "order";
  const stamp = new Date();
  const date = new Intl.DateTimeFormat("ms-MY",{timeZone:"Asia/Kuala_Lumpur",day:"2-digit",month:"short",year:"numeric"}).format(stamp);
  const ref = "EPA-" + stamp.toISOString().slice(0,10).replace(/-/g,"") + "-" + Math.random().toString(36).slice(2,7).toUpperCase();
  number.textContent = ref;
  if ($("invoice-date")) $("invoice-date").textContent = date;
  const hidden = $("order-id");
  if (hidden) hidden.value = ref;
  window.EarnPlayAppsPay = Object.freeze({
    version: "1.0.0",
    provider: "tng-merchant-pending",
    invoiceReference: ref,
    paymentStatus: "pending",
    integrationReady: false,
    // Replace this adapter with the approved TNG Merchant server-side API.
    createPayment: async () => ({ok:false, code:"TNG_INTEGRATION_NOT_CONFIGURED"}),
    verifyPayment: async () => ({ok:false, code:"SERVER_VERIFICATION_NOT_CONFIGURED"}),
    deliverProduct: async () => ({ok:false, code:"PAYMENT_NOT_VERIFIED"})
  });
})();