(() => {
  const form = document.getElementById("order-form");
  if (!form) return;
  const product = document.getElementById("product-select");
  const total = document.getElementById("order-total");
  const priceField = document.getElementById("price-field");
  const qr = document.getElementById("duitnow-qr");
  const missing = document.getElementById("qr-missing");
  const submit = document.getElementById("submit-order");
  const status = document.getElementById("checkout-status");
  const receipt = document.getElementById("receipt-file");
  const orderId = document.getElementById("order-id");
  const qrReady = () => qr && qr.complete && qr.naturalWidth > 0;
  const update = () => {
    const option = product.options[product.selectedIndex];
    const amount = option && option.dataset.price;
    total.textContent = amount ? "RM" + Number(amount).toFixed(2) : "Pilih aplikasi";
    priceField.value = amount ? "RM" + Number(amount).toFixed(2) : "";
    submit.disabled = !(amount && qrReady());
    status.textContent = qrReady()
      ? "Semak jumlah, buat bayaran dan lampirkan resit sebelum menghantar."
      : "Checkout belum aktif kerana QR DuitNow asal belum dimasukkan.";
  };
  if (qr) {
    qr.hidden = false;
    qr.addEventListener("load", () => { missing.hidden = true; update(); });
    qr.addEventListener("error", () => { qr.hidden = true; missing.hidden = false; update(); });
  }
  product.addEventListener("change", update);
  receipt.addEventListener("change", () => {
    const file = receipt.files && receipt.files[0];
    if (file && file.size > 10 * 1024 * 1024) {
      receipt.value = "";
      status.textContent = "Resit melebihi 10 MB. Sila pilih fail yang lebih kecil.";
    }
  });
  form.addEventListener("submit", (event) => {
    const file = receipt.files && receipt.files[0];
    if (!qrReady() || !file || file.size > 10 * 1024 * 1024) {
      event.preventDefault();
      status.textContent = "Pastikan QR tersedia dan resit wajib dilampirkan (maksimum 10 MB).";
      return;
    }
    orderId.value = "EPA-" + Date.now().toString(36).toUpperCase();
    submit.disabled = true;
    submit.textContent = "Menghantar pesanan…";
  });
  update();
})();