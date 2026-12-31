/* ==========================================================================
   Nilgoon Safar - Shopping Cart Engine (LocalStorage + Coupon + Simulation)
   ========================================================================== */
window.TravelApp = window.TravelApp || {};

window.TravelApp.Cart = (function () {
  const CART_KEY = "travel_cart_v1";
  let appliedCoupon = null;

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveItems(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateHeaderBadges();
  }

  function addItem(tourId, travelers = 1) {
    const tour = window.TravelApp.DATA.tours.find((t) => t.id === tourId);
    if (!tour) return;
    const items = getItems();
    const existing = items.find((i) => i.id === tourId);
    if (existing) {
      existing.quantity += travelers;
    } else {
      items.push({ id: tour.id, quantity: travelers });
    }
    saveItems(items);
    if (window.TravelApp.showToast) {
      window.TravelApp.showToast(`«${tour.title}» به سبد خرید اضافه شد.`, "success");
    }
  }

  function updateQty(tourId, delta) {
    const items = getItems();
    const item = items.find((i) => i.id === tourId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeItem(tourId);
      return;
    }
    saveItems(items);
    renderCartPage();
  }

  function removeItem(tourId) {
    const items = getItems().filter((i) => i.id !== tourId);
    saveItems(items);
    renderCartPage();
    if (window.TravelApp.showToast) {
      window.TravelApp.showToast("تور از سبد خرید حذف شد.", "warning");
    }
  }

  function clearCart() {
    localStorage.removeItem(CART_KEY);
    appliedCoupon = null;
    updateHeaderBadges();
    renderCartPage();
  }

  function updateHeaderBadges() {
    const totalCount = getItems().reduce((sum, i) => sum + i.quantity, 0);
    document.querySelectorAll("[data-cart-badge]").forEach((badge) => {
      badge.textContent = totalCount.toLocaleString("fa-IR");
      badge.classList.toggle("empty", totalCount === 0);
    });
  }

  function renderCartPage() {
    const container = document.getElementById("cartItemsContainer");
    const summaryEl = document.getElementById("cartSummaryContainer");
    const emptyEl = document.getElementById("cartEmptyState");
    const layoutEl = document.getElementById("cartContentLayout");
    if (!container || !summaryEl) return;

    const items = getItems();
    if (!items.length) {
      if (emptyEl) emptyEl.style.display = "block";
      if (layoutEl) layoutEl.style.display = "none";
      return;
    }

    if (emptyEl) emptyEl.style.display = "none";
    if (layoutEl) layoutEl.style.display = "grid";

    let subtotal = 0;
    let tourDiscountTotal = 0;

    container.innerHTML = items
      .map((entry) => {
        const tour = window.TravelApp.DATA.tours.find((t) => t.id === entry.id);
        if (!tour) return "";
        const lineTotal = tour.price * entry.quantity;
        subtotal += lineTotal;
        if (tour.originalPrice > tour.price) {
          tourDiscountTotal += (tour.originalPrice - tour.price) * entry.quantity;
        }
        return `
          <article class="cart-item">
            <img src="${tour.image}" alt="${tour.title}" onerror="this.onerror=null;this.src='${tour.fallback}';">
            <div>
              <h3 style="font-size:1.05rem;font-weight:800;margin-bottom:6px;">${tour.title}</h3>
              <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:8px;">
                مقصد: ${tour.destination} &bull; تاریخ حرکت: ${tour.startDate} &bull; ${tour.durationText}
              </p>
              <div style="font-weight:700;color:var(--color-primary);" class="tabular-nums">
                ${tour.price.toLocaleString("fa-IR")} تومان <small style="color:var(--text-muted);font-weight:500;">(هر نفر)</small>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
              <div class="counter-controls">
                <button type="button" class="counter-btn" onclick="window.TravelApp.Cart.updateQty('${tour.id}', -1)" aria-label="کاهش تعداد">−</button>
                <span class="tabular-nums" style="font-weight:700;min-width:24px;text-align:center;">${entry.quantity.toLocaleString("fa-IR")}</span>
                <button type="button" class="counter-btn" onclick="window.TravelApp.Cart.updateQty('${tour.id}', 1)" aria-label="افزایش تعداد">+</button>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" style="color:var(--color-danger);" onclick="window.TravelApp.Cart.removeItem('${tour.id}')">حذف تور</button>
            </div>
          </article>`;
      })
      .join("");

    let couponDiscount = 0;
    if (appliedCoupon) {
      couponDiscount = appliedCoupon.type === "percent"
        ? Math.round((subtotal * appliedCoupon.value) / 100)
        : Math.min(appliedCoupon.value, subtotal);
    }
    const finalTotal = Math.max(0, subtotal - couponDiscount);

    document.getElementById("summarySubtotal").textContent = subtotal.toLocaleString("fa-IR") + " تومان";
    document.getElementById("summaryTourDiscount").textContent = tourDiscountTotal.toLocaleString("fa-IR") + " تومان";
    document.getElementById("summaryCouponDiscount").textContent = couponDiscount.toLocaleString("fa-IR") + " تومان";
    document.getElementById("summaryFinalTotal").textContent = finalTotal.toLocaleString("fa-IR") + " تومان";
  }

  function initCartEvents() {
    const couponForm = document.getElementById("couponForm");
    if (couponForm) {
      couponForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("couponInput");
        const code = (input.value || "").trim().toUpperCase();
        const coupon = window.TravelApp.DATA.coupons[code];
        if (!coupon) {
          window.TravelApp.showToast("کد تخفیف واردشده معتبر نیست. (کدهای نمونه: WELCOME10، SUMMER15، VIP500)", "error");
          return;
        }
        appliedCoupon = coupon;
        renderCartPage();
        window.TravelApp.showToast(`کد تخفیف اعمال شد: ${coupon.label}`, "success");
      });
    }

    const checkoutBtn = document.getElementById("checkoutDemoBtn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        const items = getItems();
        if (!items.length) return;
        const orderCode = "NS-" + Math.floor(100000 + Math.random() * 900000);
        window.TravelApp.showToast(`سفارش نمایشی شما با کد پیگیری ${orderCode} ثبت شد (پرداخت شبیه‌سازی‌شده).`, "success");
        clearCart();
      });
    }
  }

  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY) {
      updateHeaderBadges();
      renderCartPage();
    }
  });

  return { getItems, addItem, updateQty, removeItem, clearCart, updateHeaderBadges, renderCartPage, initCartEvents };
})();
