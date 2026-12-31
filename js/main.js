/* ==========================================================================
   Nilgoon Safar - Shared UI, Toast, Sticky Header, Modals & Card Renderer
   ========================================================================== */
window.TravelApp = window.TravelApp || {};

window.TravelApp.showToast = function (message, type = "info") {
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 350);
  }, 3600);
};

window.TravelApp.renderTourCard = function (tour, isSpecial = false) {
  const discountBadge = tour.discountPercent > 0
    ? `<span class="badge-discount tabular-nums">${tour.discountPercent.toLocaleString("fa-IR")}٪ تخفیف</span>`
    : "";
  const oldPriceHtml = tour.originalPrice > tour.price
    ? `<span class="price-old tabular-nums">${tour.originalPrice.toLocaleString("fa-IR")} تومان</span>`
    : `<span></span>`;
  const countdownHtml = isSpecial && tour.offerEndsInHours
    ? `<div class="countdown-box tabular-nums" data-countdown-hours="${tour.offerEndsInHours}">⏳ در حال محاسبه...</div>`
    : "";

  return `
    <article class="tour-card" data-animate="fade-up">
      <div class="tour-card-media">
        <img src="${tour.image}" alt="${tour.title}" loading="lazy" width="400" height="250" onerror="this.onerror=null;this.src='${tour.fallback}';">
        <div class="tour-badges">
          <span class="badge-type">${tour.type}</span>
          ${discountBadge}
        </div>
      </div>
      <div class="tour-card-body">
        ${countdownHtml}
        <div class="tour-meta-top">
          <span>📍 ${tour.destination}</span>
          <span class="tour-rating tabular-nums">★ ${tour.rating.toLocaleString("fa-IR")} (${tour.reviewsCount.toLocaleString("fa-IR")})</span>
        </div>
        <h3 class="tour-title">${tour.title}</h3>
        <div class="tour-details-row">
          <span>🕒 ${tour.durationText}</span>
          <span>📅 ${tour.startDate}</span>
        </div>
        <div class="tour-price-row">
          ${oldPriceHtml}
          <div class="price-current tabular-nums">
            ${tour.price.toLocaleString("fa-IR")} <small>تومان</small>
          </div>
        </div>
        <div class="tour-card-actions">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.TravelApp.openTourModal('${tour.id}')">مشاهده جزئیات</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.TravelApp.Cart.addItem('${tour.id}', 1)">افزودن به سبد</button>
        </div>
      </div>
    </article>`;
};

window.TravelApp.openTourModal = function (tourId) {
  const tour = window.TravelApp.DATA.tours.find((t) => t.id === tourId);
  if (!tour) return;

  let backdrop = document.getElementById("tourDetailModal");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "tourDetailModal";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `<div class="modal-dialog" role="dialog" aria-modal="true"><button type="button" class="modal-close" aria-label="بستن">&times;</button><div id="tourModalBody"></div></div>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest(".modal-close")) {
        backdrop.classList.remove("open");
      }
    });
  }

  document.getElementById("tourModalBody").innerHTML = `
    <img src="${tour.image}" alt="${tour.title}" style="width:100%;height:240px;object-fit:cover;border-radius:14px;margin-bottom:18px;" onerror="this.onerror=null;this.src='${tour.fallback}';">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:8px;">
      <span class="section-eyebrow" style="margin:0;">${tour.type} &bull; ${tour.destination}</span>
      <span class="tour-rating tabular-nums">★ ${tour.rating.toLocaleString("fa-IR")} (${tour.reviewsCount.toLocaleString("fa-IR")} نظر)</span>
    </div>
    <h2 style="font-size:1.4rem;font-weight:800;margin-bottom:10px;">${tour.title}</h2>
    <p style="color:var(--text-secondary);font-size:0.94rem;margin-bottom:16px;">
      اقامت در <strong>${tour.hotel}</strong> &bull; مدت سفر: ${tour.durationText} &bull; تاریخ حرکت: ${tour.startDate}
    </p>
    <h4 style="font-size:0.98rem;font-weight:700;margin-bottom:10px;">خدمات شامل‌شده در این تور:</h4>
    <ul style="display:grid;gap:8px;margin-bottom:22px;font-size:0.92rem;color:var(--text-secondary);">
      ${tour.highlights.map((h) => `<li>✓ ${h}</li>`).join("")}
    </ul>
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;padding-top:16px;border-top:1px solid var(--border-subtle);">
      <div>
        <div style="font-size:0.82rem;color:var(--text-muted);">قیمت هر نفر</div>
        <div class="price-current tabular-nums">${tour.price.toLocaleString("fa-IR")} <small>تومان</small></div>
      </div>
      <button type="button" class="btn btn-primary" onclick="window.TravelApp.Cart.addItem('${tour.id}', 1); document.getElementById('tourDetailModal').classList.remove('open');">افزودن به سبد خرید</button>
    </div>
  `;
  backdrop.classList.add("open");
};

window.TravelApp.openAuthModal = function () {
  let backdrop = document.getElementById("authDemoModal");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "authDemoModal";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal-dialog" style="max-width:430px;" role="dialog" aria-modal="true">
        <button type="button" class="modal-close" aria-label="بستن">&times;</button>
        <h3 style="font-size:1.3rem;font-weight:800;margin-bottom:8px;">ورود / ثبت‌نام (نسخه نمایشی)</h3>
        <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:18px;">این بخش به‌صورت شبیه‌سازی‌شده در سمت کاربر عمل می‌کند.</p>
        <form id="authDemoForm" style="display:grid;gap:14px;">
          <div class="form-group">
            <label class="form-label" for="authPhone">شماره موبایل</label>
            <input type="tel" id="authPhone" class="form-control" placeholder="09123456789" required>
          </div>
          <button type="submit" class="btn btn-primary btn-block">ورود نمایشی</button>
        </form>
      </div>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest(".modal-close")) backdrop.classList.remove("open");
    });
    backdrop.querySelector("#authDemoForm").addEventListener("submit", (e) => {
      e.preventDefault();
      backdrop.classList.remove("open");
      window.TravelApp.showToast("ورود نمایشی با موفقیت انجام شد. خوش آمدید!", "success");
    });
  }
  backdrop.classList.add("open");
};

function initCountdowns() {
  const boxes = document.querySelectorAll("[data-countdown-hours]");
  if (!boxes.length) return;
  const start = Date.now();
  function update() {
    const elapsedSec = Math.floor((Date.now() - start) / 1000);
    boxes.forEach((box) => {
      const totalSec = Math.max(0, Number(box.dataset.countdownHours) * 3600 - elapsedSec);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      box.textContent = `⏳ مهلت تخفیف: ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    });
  }
  update();
  setInterval(update, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  // Sticky header behavior
  const header = document.querySelector(".site-header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }, { passive: true });
  }

  // Mobile drawer toggle
  const menuBtn = document.querySelector("[data-mobile-menu-toggle]");
  const drawer = document.querySelector(".mobile-nav-drawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => drawer.classList.toggle("open"));
  }

  // Auth demo buttons
  document.querySelectorAll("[data-auth-trigger]").forEach((btn) => {
    btn.addEventListener("click", window.TravelApp.openAuthModal);
  });

  // Render Home sections if present
  const popularGrid = document.getElementById("popularToursGrid");
  if (popularGrid) {
    const popularTours = window.TravelApp.DATA.tours.filter((t) => t.isPopular).slice(0, 6);
    popularGrid.innerHTML = popularTours.map((t) => window.TravelApp.renderTourCard(t, false)).join("");
  }

  const destGrid = document.getElementById("destinationsGrid");
  if (destGrid) {
    destGrid.innerHTML = window.TravelApp.DATA.destinations.map((d) => `
      <a href="tours.html?destination=${d.slug}" class="dest-card" data-animate="scale-in">
        <img src="${d.image}" alt="تور ${d.name}" loading="lazy" width="320" height="400" onerror="this.onerror=null;this.src='${d.fallback}';">
        <div class="dest-card-overlay">
          <div class="dest-card-title">${d.name}</div>
          <div class="dest-card-count tabular-nums">${d.count.toLocaleString("fa-IR")} تور فعال</div>
        </div>
      </a>`).join("");
  }

  const offersGrid = document.getElementById("specialOffersGrid");
  if (offersGrid) {
    const offers = window.TravelApp.DATA.tours.filter((t) => t.isSpecialOffer);
    offersGrid.innerHTML = offers.map((t) => window.TravelApp.renderTourCard(t, true)).join("");
    initCountdowns();
  }

  const testiTrack = document.getElementById("testimonialsTrack");
  if (testiTrack) {
    testiTrack.innerHTML = window.TravelApp.DATA.testimonials.map((t) => `
      <article class="testimonial-card">
        <div class="testimonial-header">
          <div class="avatar-circle">${t.initials}</div>
          <div>
            <div style="font-weight:800;">${t.name}</div>
            <div style="font-size:0.82rem;color:var(--text-muted);">${t.tour}</div>
          </div>
        </div>
        <div style="color:var(--color-accent);margin-bottom:10px;">${"★".repeat(t.rating)}${"☆".repeat(5 - t.rating)}</div>
        <p style="font-size:0.93rem;color:var(--text-secondary);">${t.text}</p>
      </article>`).join("");
  }

  // Initialize shared modules
  if (window.TravelApp.Cart) {
    window.TravelApp.Cart.updateHeaderBadges();
    window.TravelApp.Cart.renderCartPage();
    window.TravelApp.Cart.initCartEvents();
  }
  if (window.TravelApp.initHeroSlider) window.TravelApp.initHeroSlider();
  if (window.TravelApp.initTestimonialsCarousel) window.TravelApp.initTestimonialsCarousel();
  if (window.TravelApp.initAnimations) window.TravelApp.initAnimations();
});
