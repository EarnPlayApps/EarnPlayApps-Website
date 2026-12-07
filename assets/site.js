const $ = (selector) => document.querySelector(selector);
const year = $("#year");
if (year) year.textContent = String(new Date().getFullYear());

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function safeDownloadURL(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, window.location.href);
    if (url.protocol !== "https:" && url.origin !== window.location.origin) return null;
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return escapeHTML(url.href);
  } catch { return null; }
}

function appIconMarkup(type, extraClass = "") {
  const icons = { convert: "all-convert-icon.svg", qr: "qr-scanner-icon.svg", calculator: "e-calculator-icon.svg" };
  const file = icons[type] || icons.convert;
  const names = { convert: "All Convert", qr: "QR Scanner", calculator: "Smart Calculator" };
  return `<img class="product-app-icon ${extraClass}" src="assets/${file}" alt="${names[type] || "EarnPlayApps app"} icon" loading="lazy">`;
}

function previewMarkup(type, compact = false) {
  const cls = compact ? "ui-preview ui-preview-compact" : "ui-preview";
  if (type === "qr") return `
    <div class="${cls} preview-qr">
      <div class="preview-topline"><span>QR SCANNER</span><i>•••</i></div>
      <div class="scanner-stage"><div class="scanner-corner tl"></div><div class="scanner-corner tr"></div><div class="scanner-corner bl"></div><div class="scanner-corner br"></div><div class="fake-qr"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></div><span class="scan-beam"></span></div>
      <div class="preview-result"><span class="result-dot"></span><span><b>Ready to scan</b><small>QR codes & barcodes</small></span></div>
      <div class="preview-controls"><i>Gallery</i><i class="scan-main">SCAN</i><i>History</i></div>
    </div>`;
  if (type === "calculator") return `
    <div class="${cls} preview-calculator">
      <div class="preview-topline"><span>SMART CALCULATOR</span><i>•••</i></div>
      <div class="calc-display"><small>125 × 8</small><strong>1,000</strong></div>
      <div class="calc-keys"><i>AC</i><i>±</i><i>%</i><i class="calc-op">÷</i><i>7</i><i>8</i><i>9</i><i class="calc-op">×</i><i>4</i><i>5</i><i>6</i><i class="calc-op">−</i><i>1</i><i>2</i><i>3</i><i class="calc-op">+</i><i class="calc-zero">0</i><i>.</i><i class="calc-equal">=</i></div>
    </div>`;
  return `
    <div class="${cls} preview-convert">
      <div class="preview-topline"><span>ALL CONVERT</span><i>•••</i></div>
      <div class="convert-heading"><small>YOUR FILE WORKSPACE</small><b>Convert anything.<br>Keep it simple.</b></div>
      <div class="file-tile"><span class="file-symbol">PDF</span><span><b>Project-brief.pdf</b><small>2.4 MB · Ready to convert</small></span><i>•••</i></div>
      <div class="convert-arrow">↓</div>
      <div class="format-row"><span>OUTPUT FORMAT</span><b>DOCX <i>⌄</i></b></div>
      <div class="convert-action">Convert file <span>→</span></div>
      <div class="preview-foot">Preview · Save · Share</div>
    </div>`;
}

function renderAppCard(app) {
  const id = encodeURIComponent(app.id);
  const launchPromo = app.id === "all-convert" && app.status === "Available" ? '<span class="card-launch-promo">✦ 50% OFF · LAUNCH SPECIAL ✦</span>' : "";
  return `
    <article class="app-card">
      <a class="app-card-visual app-card-icon-visual" href="app.html?id=${id}" aria-label="Explore ${escapeHTML(app.name)}">
        ${appIconMarkup(app.previewType, "app-card-official-icon")}<span class="app-card-visual-label">OFFICIAL APP ICON</span>
      </a>
      <div class="app-card-content">
        <div class="studio-signature"><img src="assets/epa-mark.svg" alt="" aria-hidden="true"><span>AN EARNPLAYAPPS PRODUCT</span></div>
        <div class="app-card-kicker"><span>${escapeHTML(app.category)}</span><span class="status">${escapeHTML(app.status)}</span></div>
        ${launchPromo}
        <h3>${escapeHTML(app.name)}</h3>
        <p>${escapeHTML(app.tagline)}</p>
        <a class="app-card-link" href="app.html?id=${id}">Explore app details <span>→</span></a>
      </div>
    </article>`;
}

function priceText(value) { return value ? escapeHTML(value) : "—"; }

function renderPricing(app) {
  const plans = Array.isArray(app.plans) ? app.plans : [];
  const isLaunched = app.status === "Available";
  const lifetime = plans.find((plan) => plan.name === "Pro Lifetime");
  const freePlan = plans.find((plan) => plan.name === "Free");
  const freeDownload = isLaunched ? safeDownloadURL(app.download) : null;
  const launchOffer = Boolean(isLaunched && lifetime && lifetime.lifetime && lifetime.lifetimeOriginal && lifetime.discountPercent === 50);
  const currentPrice = lifetime?.lifetime || "";
  const originalPrice = lifetime?.lifetimeOriginal || "";
  const saving = launchOffer
    ? "RM" + (Number(originalPrice.replace(/[^0-9.]/g, "")) - Number(currentPrice.replace(/[^0-9.]/g, ""))).toFixed(2)
    : "";
  const freeOnly = isLaunched && !lifetime;
  const campaign = freeOnly ? `
    <section class="launch-campaign">
      <div class="campaign-topline"><span>✦ OFFICIAL EARNPLAYAPPS RELEASE ✦</span><b>AVAILABLE NOW</b></div>
      <div class="campaign-soon-copy"><h2>${escapeHTML(app.name)} is ready.</h2><p>Download the free version directly. No payment is required.</p></div>
    </section>` : launchOffer ? `
    <section class="launch-campaign" aria-label="Exclusive launch promotion">
      <div class="campaign-glints" aria-hidden="true">✦　✧　✦　✧　✦</div>
      <div class="campaign-topline"><span>✦ OFFICIAL EARNPLAYAPPS LAUNCH ✦</span><b>LIMITED LAUNCH OFFER</b></div>
      <div class="campaign-main">
        <div class="campaign-product">
          <div class="campaign-app-icon">${appIconMarkup(app.previewType, "campaign-icon")}</div>
          <span class="campaign-product-label">INTRODUCING</span>
          <h2>${escapeHTML(app.name)}</h2>
          <p>One purchase. Lifetime access. No monthly renewal.</p>
          <div class="campaign-stars" aria-label="Five star launch offer">★　★　★　★　★</div>
        </div>
        <div class="campaign-offer">
          <div class="campaign-discount"><span>✦</span><strong>50%</strong><b>OFF</b><span>✦</span></div>
          <span class="campaign-exclusive">✦ EXCLUSIVE LIFETIME OFFER ✦</span>
          <div class="campaign-price-old">Regular price <s>${priceText(originalPrice)}</s></div>
          <strong class="campaign-price">${priceText(currentPrice)}</strong>
          <span class="campaign-saving">YOU SAVE ${saving}</span>
          <span class="campaign-cta campaign-cta-disabled" aria-disabled="true">PEMBELIAN PRO BELUM DIBUKA</span>
          <small class="campaign-payment-note">Pembayaran automatik belum dibuka. Tawaran akan diaktifkan selepas integrasi Merchant disahkan.</small>
        </div>
      </div>
      <div class="campaign-bottom"><span>✦ SPECIAL LAUNCH PRICING</span><span>EXCLUSIVE TO EARNPLAYAPPS</span><span>✦ 50% SAVINGS ✦</span></div>
    </section>` : `
    <section class="launch-campaign launch-campaign-soon">
      <div class="campaign-topline"><span>✦ EARNPLAYAPPS PRODUCT ✦</span><b>COMING SOON</b></div>
      <div class="campaign-soon-copy"><h2>Own it. Keep it. Forever.</h2><p>Exclusive Lifetime launch pricing will be revealed when this app is officially available.</p></div>
    </section>`;
  const visiblePlans = plans;
  return `
    <section class="product-pricing">
      ${campaign}
      <div class="pricing-heading"><div><div class="eyebrow">PILIH AKSES APLIKASI</div><h2>Download Free atau dapatkan Pro.</h2><p>Muat turun Free tersedia jika pautan rasmi disediakan. Pembelian Pro hanya akan dibuka selepas sistem pembayaran automatik disahkan.</p></div><span class="pricing-status pricing-status-live">${isLaunched ? "✦ AVAILABLE NOW" : "COMING SOON"}</span></div>
      <div class="pricing-grid">
        ${visiblePlans.map((plan) => {
          const isFree = plan.name === "Free";
          const price = isFree ? "RM0" : (plan.monthly || plan.yearly || plan.lifetime || "Harga akan diumumkan");
          const period = isFree ? "Percuma · Muat turun terus"
            : plan.monthly ? "Bayaran bulanan"
            : plan.yearly ? "Bayaran tahunan"
            : "Bayaran sekali sahaja · Seumur hidup";
          const action = isFree
            ? (freeDownload
              ? `<a class="plan-action plan-action-free" href="${freeDownload}" rel="noopener">FREE DOWNLOAD <span>↓</span></a>`
              : '<span class="plan-action plan-action-disabled" aria-disabled="true">FREE APK BELUM TERSEDIA</span>')
            : (isLaunched
              ? '<span class="plan-action plan-action-disabled" aria-disabled="true">PEMBELIAN PRO BELUM DIBUKA</span>'
              : '<span class="plan-action plan-action-disabled" aria-disabled="true">BELUM DIBUKA</span>');
          return `<article class="pricing-card ${isFree ? "pricing-free" : "pricing-pro"}"><span class="plan-name">${escapeHTML(isFree ? "FREE VERSION" : plan.name.toUpperCase())}</span><strong class="plan-price">${priceText(price)}</strong><small class="plan-period">${period}</small><p>${escapeHTML(plan.description)}</p>${action}</article>`;
        }).join("")}
      </div>
      <p class="pricing-disclaimer">Free: akses dan muat turun bergantung pada status produk serta pautan rasmi. Pro: pembelian belum dibuka sementara integrasi pembayaran automatik disiapkan. Tiada pembayaran diterima melalui laman web buat masa ini.</p>
    </section>`;
}

function renderAppDetail(detail, app) {
  if (!app) {
    detail.innerHTML = `<div class="detail-card"><div class="eyebrow">EARNPLAYAPPS STORE</div><h1>Product not found</h1><p>This product could not be found in our official directory.</p><a class="button primary" href="store.html">Back to Store →</a></div>`;
    return;
  }
  document.title = `${app.name} — EarnPlayApps`;
  const features = Array.isArray(app.features) ? app.features : [];
  const useCases = Array.isArray(app.useCases) ? app.useCases : [];
  const downloadURL = safeDownloadURL(app.download);
  const isAvailable = Boolean(downloadURL && ["Available", "Beta testing"].includes(app.status));
  const calculatorGallery = app.id === "e-calculator" ? `
    <section class="sc-gallery" aria-label="Smart Calculator interface previews">
      <div class="sc-gallery-heading"><div><div class="eyebrow">APP INTERFACE</div><h2>Lihat paparan Smart Calculator</h2><p>Pratonton susun atur dan beberapa fungsi utama aplikasi.</p></div><span>4 PAPARAN</span></div>
      <div class="sc-gallery-grid">
        <article class="sc-shot"><div class="sc-device"><div class="sc-screen"><div class="sc-status"><span>9:41</span><span>● ● ●</span></div><div class="sc-appbar"><span>☰</span><b><i>Smart</i> Calculator</b><span>◷</span></div><div class="sc-display"><small>125 × 8</small><strong>1,000</strong></div><div class="sc-quick"><span>√</span><span>x²</span><span>%</span><span>1/x</span><span>Ans</span></div><div class="sc-keys"><i>AC</i><i>±</i><i>%</i><i class="op">÷</i><i>7</i><i>8</i><i>9</i><i class="op">×</i><i>4</i><i>5</i><i>6</i><i class="op">−</i><i>1</i><i>2</i><i>3</i><i class="op">+</i><i class="zero">0</i><i>.</i><i class="equal">=</i></div></div></div><h3>Kalkulator utama</h3><p>Kiraan asas dengan keypad yang jelas.</p></article>
        <article class="sc-shot"><div class="sc-device"><div class="sc-screen"><div class="sc-status"><span>9:41</span><span>● ● ●</span></div><div class="sc-appbar"><span>‹</span><b>Calculation Tools</b><span>⌕</span></div><div class="sc-screen-title">Pilih kategori</div><div class="sc-category-grid"><div><b>％</b><span>Percentage</span></div><div><b>＄</b><span>Currency</span></div><div><b>↔</b><span>Length</span></div><div><b>℃</b><span>Temperature</span></div><div><b>⚖</b><span>Weight</span></div><div><b>◷</b><span>Time</span></div></div></div></div><h3>Kategori pengiraan</h3><p>Pilih alat mengikut jenis pengiraan.</p></article>
        <article class="sc-shot"><div class="sc-device"><div class="sc-screen"><div class="sc-status"><span>9:41</span><span>● ● ●</span></div><div class="sc-appbar"><span>‹</span><b>Currency Converter</b><span>⋯</span></div><div class="sc-field"><small>AMOUNT</small><strong>100.00</strong><span>MYR · Malaysian Ringgit</span></div><div class="sc-swap">⇅</div><div class="sc-field"><small>CONVERTED AMOUNT</small><strong>21.20</strong><span>USD · US Dollar</span></div><div class="sc-rate">Contoh paparan sahaja</div><div class="sc-action">Convert currency</div></div></div><h3>Penukar mata wang</h3><p>Pratonton paparan penukaran mata wang.</p></article>
        <article class="sc-shot"><div class="sc-device"><div class="sc-screen"><div class="sc-status"><span>9:41</span><span>● ● ●</span></div><div class="sc-appbar"><span>‹</span><b>Unit Converter</b><span>⋯</span></div><div class="sc-screen-title">Temperature</div><div class="sc-field"><small>FROM</small><strong>25</strong><span>°C · Celsius</span></div><div class="sc-swap">⇅</div><div class="sc-field"><small>TO</small><strong>77</strong><span>°F · Fahrenheit</span></div><div class="sc-rate">Contoh paparan sahaja</div><div class="sc-action">Convert unit</div></div></div><h3>Penukar unit</h3><p>Contoh paparan pengiraan suhu dan unit.</p></article>
      </div>
      <div class="sc-gallery-controls" aria-label="Kawalan slider">
        <button class="sc-gallery-arrow" type="button" data-gallery-prev aria-label="Paparan sebelumnya">‹</button>
        <span class="sc-gallery-position" aria-live="polite">1 / 4</span>
        <button class="sc-gallery-arrow" type="button" data-gallery-next aria-label="Paparan seterusnya">›</button>
      </div>
      <p class="sc-gallery-note">Nota: Ini ialah visual pratonton antara muka untuk laman web, bukan tangkapan skrin terus daripada peranti.</p>
    </section>` : "";
  const productGallery = app.id === "e-calculator" ? calculatorGallery : `
    <section class="sc-gallery product-preview-gallery" aria-label="${escapeHTML(app.name)} interface preview">
      <div class="sc-gallery-heading"><div><div class="eyebrow">APP INTERFACE</div><h2>Kenali paparan ${escapeHTML(app.name)}</h2><p>Pratonton susun atur aplikasi. Screenshot sebenar akan menggantikan visual pratonton apabila aset tersedia.</p></div><span>PREVIEW</span></div>
      <div class="product-preview-slider" role="region" aria-label="Swipe untuk melihat pratonton aplikasi" tabindex="0">
        <article class="product-preview-slide"><div class="product-preview-stage">${previewMarkup(app.previewType)}</div><h3>${escapeHTML(app.name)} — paparan utama</h3><p>${escapeHTML(app.tagline)}</p></article>
      </div>
      <p class="sc-gallery-note">Paparan konsep untuk laman web, bukan tangkapan skrin sebenar daripada aplikasi.</p>
    </section>`;

  detail.innerHTML = `
    <div class="product-detail">
      <a class="product-back product-back-top" href="store.html">← ALL PRODUCTS</a>
      <section class="product-hero">
        <div class="product-hero-copy">
          <div class="studio-signature product-signature"><img src="assets/epa-mark.svg" alt="" aria-hidden="true"><span>AN EARNPLAYAPPS ORIGINAL</span></div>
          <div class="eyebrow">${escapeHTML(app.category).toUpperCase()} · EARNPLAYAPPS PRODUCT</div>
          <h1>${escapeHTML(app.name)}</h1>
          <p class="product-tagline">${escapeHTML(app.tagline)}</p>
          <div class="product-status-line"><span class="status">${escapeHTML(app.status)}</span><span>Version ${escapeHTML(app.version)}</span></div>
          <p class="product-audience">${escapeHTML(app.audience || "")}</p>
        </div>
        <div class="product-preview-wrap product-icon-wrap"><div class="preview-glow"></div>${appIconMarkup(app.previewType, "product-detail-icon")}<span class="preview-caption">OFFICIAL PRODUCT ICON</span></div>
      </section>
      ${productGallery}
      <section class="product-description"><div class="eyebrow">THE PRODUCT</div><h2>Designed around your everyday tasks.</h2><p>${escapeHTML(app.description)}</p></section>
      <section class="product-features"><div class="eyebrow">WHAT YOU CAN DO</div><h2>Features built around real use.</h2><div class="feature-list">${features.map((feature) => `<div class="feature"><span aria-hidden="true">✓</span><span>${escapeHTML(feature)}</span></div>`).join("")}</div></section>
      <section class="product-usecases"><div class="eyebrow">MADE FOR REAL LIFE</div><h2>Useful in more ways.</h2><div class="usecase-grid">${useCases.map((item, i) => `<article><span>0${i+1}</span><p>${escapeHTML(item)}</p></article>`).join("")}</div></section>
      ${renderPricing(app)}
      <aside class="product-release"><div><span class="purchase-label">OFFICIAL RELEASE</span><strong>${isAvailable ? (app.status === "Beta testing" ? "Beta APK ready to download" : "Ready to download") : "Preparing for release"}</strong><small>${isAvailable ? (app.status === "Beta testing" ? "Public beta APK · Version " : "Official Android APK · Version ") + escapeHTML(app.version) : "We will publish the verified release here when testing is complete."}</small></div>${isAvailable ? `<a class="button primary" href="${downloadURL}" rel="noopener">${app.status === "Beta testing" ? "Download Beta APK →" : "Download APK →"}</a>` : '<span class="purchase-disabled">Downloads and checkout are not open yet.</span>'}</aside>
      <div class="product-support"><p>Questions about ${escapeHTML(app.name)}?</p><a href="support.html">Contact EarnPlayApps support →</a></div>
      <a class="product-back" href="store.html">← Explore the complete product collection</a>
    </div>`;

  const gallery = detail.querySelector(".sc-gallery-grid");
  if (gallery) {
    const slides = Array.from(gallery.querySelectorAll(".sc-shot"));
    const previous = detail.querySelector("[data-gallery-prev]");
    const next = detail.querySelector("[data-gallery-next]");
    const position = detail.querySelector(".sc-gallery-position");
    let active = 0;
    const updateGallery = () => {
      const center = gallery.scrollLeft + 10;
      active = slides.reduce((best, slide, index) =>
        Math.abs(slide.offsetLeft - center) < Math.abs(slides[best].offsetLeft - center) ? index : best, 0);
      if (position) position.textContent = `${active + 1} / ${slides.length}`;
      if (previous) previous.disabled = active === 0;
      if (next) next.disabled = active === slides.length - 1;
    };
    const goTo = (index) => {
      const target = Math.max(0, Math.min(slides.length - 1, index));
      gallery.scrollTo({ left: slides[target].offsetLeft - slides[0].offsetLeft, behavior: "smooth" });
    };
    previous?.addEventListener("click", () => goTo(active - 1));
    next?.addEventListener("click", () => goTo(active + 1));
    gallery.addEventListener("scroll", () => window.requestAnimationFrame(updateGallery), { passive: true });
    gallery.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); goTo(active + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); goTo(active - 1); }
    });
    updateGallery();
  }
}

async function loadApps() {
  const grid = $("#app-grid");
  const detail = $("#app-detail");
  try {
    const response = await fetch("apps.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("App directory request failed");
    const apps = await response.json();
    if (!Array.isArray(apps)) throw new Error("App directory format is invalid");
    if (grid) grid.innerHTML = apps.length ? apps.map(renderAppCard).join("") : "<p>New apps are being prepared. Please check back soon.</p>";
    if (detail) {
      const id = new URLSearchParams(window.location.search).get("id");
      renderAppDetail(detail, apps.find((app) => app.id === id));
    }
  } catch {
    if (grid) grid.innerHTML = "<p>App directory is temporarily unavailable. Please try again later.</p>";
    if (detail) detail.innerHTML = '<div class="detail-card"><h1>Unable to load product details</h1><p>Please check your connection and try again.</p><a class="button primary" href="store.html">Back to Store →</a></div>';
  }
}
loadApps();

function renderStoreCard(app) {
  const id = encodeURIComponent(app.id);
  const launchPromo = app.id === "all-convert" && app.status === "Available" ? '<span class="card-launch-promo">✦ 50% OFF · LAUNCH SPECIAL ✦</span>' : "";
  const monthlyPlan = app.plans?.find((plan) => plan.name === "Pro Monthly");
  const hasFree = app.plans?.some((plan) => plan.name === "Free");
  const hasPro = app.plans?.some((plan) => plan.name.startsWith("Pro"));
  const accessBadges = `<div class="store-access-badges">${hasFree ? '<span class="access-badge access-free">FREE</span>' : ""}${hasPro ? '<span class="access-badge access-pro">PRO</span>' : ""}</div>`;
  const starting = monthlyPlan?.monthly || (app.status === "Beta testing" && app.download ? "Beta download" : (app.status === "Available" ? "Free" : "Coming soon"));
  return `
    <article class="store-product-card">
      <a class="store-card-visual store-card-icon-visual" href="app.html?id=${id}" aria-label="Explore ${escapeHTML(app.name)}">${appIconMarkup(app.previewType)}<span class="visual-open">EXPLORE PRODUCT ↗</span></a>
      <div class="store-card-content">
        <div class="studio-signature"><img src="assets/epa-mark.svg" alt="" aria-hidden="true"><span>AN EARNPLAYAPPS PRODUCT</span></div>
        <div class="store-card-kicker"><span>${escapeHTML(app.category)}</span><span class="status">${escapeHTML(app.status)}</span></div>${launchPromo}
        <h3>${escapeHTML(app.name)}</h3><p>${escapeHTML(app.tagline)}</p>
        ${accessBadges}
        <div class="store-card-bottom"><span><small>${monthlyPlan ? "PRO MONTHLY PROPOSAL" : (app.status === "Beta testing" && app.download ? "BETA APK" : (app.status === "Available" ? "DOWNLOAD" : "ACCESS"))}</small><b>${priceText(starting)}${monthlyPlan ? "<i>/mo</i>" : ""}</b></span><a class="card-link" href="app.html?id=${id}">Discover product →</a></div>
      </div>
    </article>`;
}

async function loadStore() {
  const grid = $("#store-grid");
  if (!grid) return;
  const search = $("#store-search");
  try {
    const response = await fetch("apps.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("App directory request failed");
    const apps = await response.json();
    if (!Array.isArray(apps)) throw new Error("App directory format is invalid");
    const render = () => {
      const term = (search?.value || "").trim().toLowerCase();
      const filtered = apps.filter((app) => [app.name, app.category, app.tagline, app.description, ...(app.features || [])].some((value) => String(value || "").toLowerCase().includes(term)));
      grid.innerHTML = filtered.length ? filtered.map(renderStoreCard).join("") : "<p>No products match your search. Try another name or feature.</p>";
    };
    search?.addEventListener("input", render);
    render();
  } catch {
    grid.innerHTML = "<p>The product collection is temporarily unavailable. Please try again later.</p>";
  }
}
loadStore();
