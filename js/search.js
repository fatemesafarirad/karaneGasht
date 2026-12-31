/* ==========================================================================
   Nilgoon Safar - Tour Search Panel (7 Tabs, Swap, Passengers, Validation)
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("tourSearchForm");
  if (!form) return;

  const tabs = document.querySelectorAll(".search-tab");
  const demoNotice = document.getElementById("tabDemoNotice");
  const originSelect = document.getElementById("searchOrigin");
  const destSelect = document.getElementById("searchDestination");
  const swapBtn = document.getElementById("swapCitiesBtn");
  const departInput = document.getElementById("searchDepartDate");
  const returnInput = document.getElementById("searchReturnDate");
  const errorBox = document.getElementById("searchErrorMsg");
  const submitBtn = document.getElementById("searchSubmitBtn");

  // Passengers popover state
  const passTrigger = document.getElementById("passengersTrigger");
  const passDropdown = document.getElementById("passengersDropdown");
  const state = { adults: 2, children: 0, rooms: 1, activeTab: "tour" };

  function updatePassengerText() {
    const total = state.adults + state.children;
    passTrigger.value = `${total.toLocaleString("fa-IR")} مسافر، ${state.rooms.toLocaleString("fa-IR")} اتاق`;
    document.getElementById("adultsCount").textContent = state.adults.toLocaleString("fa-IR");
    document.getElementById("childrenCount").textContent = state.children.toLocaleString("fa-IR");
    document.getElementById("roomsCount").textContent = state.rooms.toLocaleString("fa-IR");
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      state.activeTab = tab.dataset.tab;
      if (state.activeTab !== "tour") {
        demoNotice.textContent = `بخش «${tab.textContent.trim()}» در نسخه فعلی نمایشی است؛ با کلیک روی جستجو، تورهای مرتبط نمایش داده می‌شوند.`;
        demoNotice.classList.add("show");
      } else {
        demoNotice.classList.remove("show");
      }
    });
  });

  if (swapBtn) {
    swapBtn.addEventListener("click", () => {
      swapBtn.classList.toggle("rotated");
      const temp = originSelect.value;
      if ([...originSelect.options].some((o) => o.value === destSelect.value)) {
        originSelect.value = destSelect.value;
      }
      if ([...destSelect.options].some((o) => o.value === temp)) {
        destSelect.value = temp;
      }
    });
  }

  if (passTrigger && passDropdown) {
    passTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      passDropdown.classList.toggle("open");
    });
    document.addEventListener("click", (e) => {
      if (!passDropdown.contains(e.target) && e.target !== passTrigger) {
        passDropdown.classList.remove("open");
      }
    });
    passDropdown.querySelectorAll("[data-counter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.counter;
        const delta = Number(btn.dataset.delta);
        const min = key === "children" ? 0 : 1;
        state[key] = Math.max(min, Math.min(9, state[key] + delta));
        updatePassengerText();
      });
    });
    updatePassengerText();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    errorBox.textContent = "";

    if (!destSelect.value) {
      errorBox.textContent = "لطفاً شهر مقصد را انتخاب کنید.";
      destSelect.classList.add("is-invalid");
      return;
    }
    destSelect.classList.remove("is-invalid");

    if (departInput.value && returnInput.value && returnInput.value < departInput.value) {
      errorBox.textContent = "تاریخ برگشت نمی‌تواند پیش از تاریخ رفت باشد.";
      return;
    }

    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner"></span> در حال جستجو...';

    setTimeout(() => {
      const params = new URLSearchParams();
      if (destSelect.value !== "all") params.set("destination", destSelect.value);
      params.set("adults", state.adults);
      window.location.href = `tours.html?${params.toString()}`;
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHtml;
    }, 550);
  });
});
