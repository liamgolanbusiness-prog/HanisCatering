/* =========================================================
   חניס קייטרינג — script.js
   Vanilla, no deps. Mobile-friendly. Respects reduced motion.
   ========================================================= */
(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Year in footer ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header style on scroll ---------- */
  const header = document.getElementById("siteHeader");
  const onScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 12) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById("navToggle");
  const nav = document.getElementById("primaryNav");
  if (navToggle && nav) {
    const closeNav = () => {
      nav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "פתח תפריט");
      document.body.style.overflow = "";
    };
    const openNav = () => {
      nav.classList.add("open");
      navToggle.setAttribute("aria-expanded", "true");
      navToggle.setAttribute("aria-label", "סגור תפריט");
      // lock scroll on small screens
      if (window.matchMedia("(max-width: 899px)").matches) {
        document.body.style.overflow = "hidden";
      }
    };
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.contains("open");
      isOpen ? closeNav() : openNav();
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeNav));
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeNav(); });
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 900px)").matches) closeNav();
    });
  }

  /* ---------- Reveal on scroll (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (revealEls.length) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach(el => el.classList.add("in"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealEls.forEach(el => io.observe(el));
    }
  }

  /* ---------- Counter animation for hero stats ---------- */
  const counters = document.querySelectorAll(".stat-num[data-count]");
  if (counters.length) {
    const animateCount = (el) => {
      const target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (prefersReduced) { el.textContent = target.toLocaleString("he-IL"); return; }
      const dur = 1400;
      const start = performance.now();
      const startVal = 0;
      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(startVal + (target - startVal) * eased);
        el.textContent = val.toLocaleString("he-IL");
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCount);
    } else {
      const co = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            co.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(c => co.observe(c));
    }
  }

  /* ---------- Hero parallax (mouse + scroll) ---------- */
  const stage = document.querySelector(".hero-stage");
  const plate = document.querySelector(".plate-3d");
  const emojis = document.querySelectorAll(".floating-emoji");
  if (stage && plate && !prefersReduced) {
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
    let raf = null;
    const onMove = (e) => {
      const rect = stage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = x; targetY = y;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const loop = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      plate.style.setProperty("transform",
        `translateY(-50%) perspective(1200px) rotateX(${60 - currentY * 8}deg) rotateZ(${-12 + currentX * 6}deg) translateX(${currentX * 14}px)`
      );
      emojis.forEach(em => {
        const sp = parseFloat(em.dataset.speed || "0.4");
        em.style.transform = `translate(${currentX * 30 * sp}px, ${currentY * 30 * sp}px)`;
      });
      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        raf = requestAnimationFrame(loop);
      } else { raf = null; }
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    // Scroll-driven subtle parallax
    window.addEventListener("scroll", () => {
      const sc = Math.min(1, window.scrollY / 700);
      stage.style.opacity = String(1 - sc * 0.85);
      stage.style.transform = `translateY(${sc * 80}px)`;
    }, { passive: true });
  }

  /* ---------- Service cards: spotlight on hover ---------- */
  document.querySelectorAll(".service-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * 100;
      const my = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", `${mx}%`);
      card.style.setProperty("--my", `${my}%`);
    });
  });

  /* ---------- Tilt on .tilt-card (about) ---------- */
  const tilt = document.querySelector(".tilt-card");
  if (tilt && !prefersReduced && window.matchMedia("(min-width: 900px)").matches) {
    const inner = tilt.querySelector(".tilt-inner");
    const reset = () => { if (inner) inner.style.transform = "translateZ(20px)"; };
    tilt.addEventListener("mousemove", (e) => {
      const r = tilt.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      if (inner) inner.style.transform = `translateZ(20px) rotateX(${-y * 8}deg) rotateY(${x * 10}deg)`;
    });
    tilt.addEventListener("mouseleave", reset);
  }

  /* ---------- Gallery parallax on scroll ---------- */
  const parallaxItems = document.querySelectorAll("[data-parallax]");
  if (parallaxItems.length && !prefersReduced) {
    let ticking = false;
    const update = () => {
      parallaxItems.forEach(el => {
        const speed = parseFloat(el.dataset.parallax || "0.15");
        const rect = el.getBoundingClientRect();
        const inView = rect.bottom > 0 && rect.top < window.innerHeight;
        if (!inView) return;
        const center = rect.top + rect.height / 2;
        const offset = (center - window.innerHeight / 2) * speed;
        const img = el.querySelector("img");
        if (img) img.style.transform = `translateY(${offset * -0.15}px) scale(1.06)`;
      });
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ---------- Smooth anchor scroll with header offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1) {
        const el = document.querySelector(id);
        if (el) {
          e.preventDefault();
          const top = el.getBoundingClientRect().top + window.scrollY - 64;
          window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
        }
      }
    });
  });

  /* ---------- Back to top ---------- */
  const toTop = document.getElementById("toTop");
  if (toTop) {
    const showTop = () => toTop.classList.toggle("show", window.scrollY > 600);
    showTop();
    window.addEventListener("scroll", showTop, { passive: true });
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Contact form: simple client-side validation ---------- */
  const form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.querySelector("#name");
      const phone = form.querySelector("#phone");
      let ok = true;
      [name, phone].forEach(f => {
        if (!f.value.trim()) {
          f.style.borderColor = "rgba(255,80,80,.7)";
          ok = false;
        } else {
          f.style.borderColor = "";
        }
      });
      if (!ok) return;

      const btn = form.querySelector('button[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = "<span>נשלח בהצלחה ✓</span>";
      btn.disabled = true;
      btn.style.background = "linear-gradient(135deg, #6dbf6e, #2e6b3a)";
      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
        btn.style.background = "";
        form.reset();
      }, 2400);
    });
  }
})();
