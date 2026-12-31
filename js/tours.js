/* ==========================================================================
   Nilgoon Safar - Tours Listing Page (Filtering, Sorting & URL Query Sync)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("toursListingGrid");
  if (!grid) return;

  const destFilter = document.getElementById("filterDestination");
  const typeFilter = document.getElementById("filterType");
  const durationFilter = document.getElementById("filterDuration");
  const priceRange = document.getElementById("filterMaxPrice");
  const priceLabel = document.getElementById("filterMaxPriceLabel");
  const sortSelect = document.getElementById("sortTours");
  const countLabel = document.getElementById("toursFoundCount");
  const resetBtn = document.getElementById("resetFiltersBtn");
  const mobileToggle = document.getElementById("mobileFilterToggle");
  const sidebar = document.getElementById("filtersSidebar");

  // Pre-fill from URL query parameters
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("destination") && destFilter) {
    destFilter.value = urlParams.get("destination");
  }

  function applyFilters() {
    const dest = destFilter.value;
    const type = typeFilter.value;
    const duration = durationFilter.value;
    const maxPrice = Number(priceRange.value);
    const sortBy = sortSelect.value;

    priceLabel.textContent = maxPrice.toLocaleString("fa-IR") + " تومان";

    let list = [...window.TravelApp.DATA.tours];

    if (dest !== "all") list = list.filter((t) => t.destinationSlug === dest);
    if (type !== "all") list = list.filter((t) => t.type === type);
    if (duration === "short") list = list.filter((t) => t.durationDays <= 4);
    else if (duration === "medium") list = list.filter((t) => t.durationDays >= 5 && t.durationDays <= 6);
    else if (duration === "long") list = list.filter((t) => t.durationDays >= 7);

    list = list.filter((t) => t.price <= maxPrice);

    if (sortBy === "cheapest") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "expensive") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "popular") list.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
    else if (sortBy === "newest") list.sort((a, b) => b.createdAt - a.createdAt);

    countLabel.textContent = `${list.length.toLocaleString("fa-IR")} تور یافت شد`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3 style="margin-bottom:8px;">توری با این فیلترها یافت نشد</h3>
          <p style="color:var(--text-secondary);margin-bottom:18px;">فیلترها را تغییر دهید یا بازنشانی کنید تا تمام تورها نمایش داده شوند.</p>
          <button type="button" class="btn btn-primary" onclick="document.getElementById('resetFiltersBtn').click()">نمایش همه تورها</button>
        </div>`;
      return;
    }

    grid.innerHTML = list.map((t) => window.TravelApp.renderTourCard(t, false)).join("");
    grid.querySelectorAll("[data-animate]").forEach((el) => el.classList.add("is-visible"));
  }

  [destFilter, typeFilter, durationFilter, priceRange, sortSelect].forEach((el) => {
    if (el) el.addEventListener("input", applyFilters);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      destFilter.value = "all";
      typeFilter.value = "all";
      durationFilter.value = "all";
      priceRange.value = "130000000";
      sortSelect.value = "popular";
      applyFilters();
    });
  }

  if (mobileToggle && sidebar) {
    mobileToggle.addEventListener("click", () => sidebar.classList.toggle("open"));
  }

  applyFilters();
});
