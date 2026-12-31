/* ==========================================================================
   Nilgoon Safar - IntersectionObserver Scroll Animations & Count-Up
   ========================================================================== */
window.TravelApp = window.TravelApp || {};

window.TravelApp.initAnimations = function () {
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animatedEls = document.querySelectorAll("[data-animate]");
  const counters = document.querySelectorAll("[data-count-to]");

  if (prefersReduced) {
    animatedEls.forEach((el) => el.classList.add("is-visible"));
    counters.forEach((el) => {
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.suffix || "";
      el.textContent = target.toLocaleString("fa-IR") + suffix;
    });
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  animatedEls.forEach((el) => revealObserver.observe(el));

  // Count-up animation for stats
  const counterObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.countTo || 0);
        const suffix = el.dataset.suffix || "";
        const duration = 1400;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(eased * target);
          el.textContent = current.toLocaleString("fa-IR") + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((el) => counterObserver.observe(el));
};
