/* ==========================================================================
   Nilgoon Safar - Modular RTL Hero Slider & Touch/Drag Carousel
   ========================================================================== */
window.TravelApp = window.TravelApp || {};

window.TravelApp.initHeroSlider = function () {
  const slides = document.querySelectorAll(".hero-slide");
  const dots = document.querySelectorAll(".hero-dot");
  if (!slides.length) return;

  let index = 0;
  let timer = null;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle("active", idx === index));
    dots.forEach((d, idx) => d.classList.toggle("active", idx === index));
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => goTo(index + 1), 5500);
  }

  function stopAuto() {
    if (timer) clearInterval(timer);
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => {
      goTo(idx);
      startAuto();
    });
  });

  const hero = document.querySelector(".hero-section");
  if (hero) {
    hero.addEventListener("mouseenter", stopAuto);
    hero.addEventListener("mouseleave", startAuto);
  }
  startAuto();
};

window.TravelApp.initTestimonialsCarousel = function () {
  const track = document.getElementById("testimonialsTrack");
  const prevBtn = document.getElementById("testiPrev");
  const nextBtn = document.getElementById("testiNext");
  if (!track || !prevBtn || !nextBtn) return;

  let currentIndex = 0;
  let startX = 0;
  let isDragging = false;

  function getVisibleCount() {
    if (window.innerWidth < 768) return 1;
    if (window.innerWidth < 1200) return 2;
    return 3;
  }

  function update() {
    const cards = track.children;
    if (!cards.length) return;
    const maxIdx = Math.max(0, cards.length - getVisibleCount());
    currentIndex = Math.max(0, Math.min(currentIndex, maxIdx));
    const cardWidth = cards[0].getBoundingClientRect().width + 24;
    // In RTL flex, positive translateX moves items to the right
    track.style.transform = `translateX(${currentIndex * cardWidth}px)`;
  }

  prevBtn.addEventListener("click", () => { currentIndex--; update(); });
  nextBtn.addEventListener("click", () => { currentIndex++; update(); });

  track.addEventListener("pointerdown", (e) => {
    isDragging = true;
    startX = e.clientX;
  });

  window.addEventListener("pointerup", (e) => {
    if (!isDragging) return;
    isDragging = false;
    const diff = e.clientX - startX;
    if (diff > 45) { currentIndex++; update(); }
    else if (diff < -45) { currentIndex--; update(); }
  });

  window.addEventListener("resize", update);
  update();
};
