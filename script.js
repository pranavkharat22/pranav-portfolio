/* ==========================================================================
   Pranav Kharat - Portfolio scripts (vanilla JS, no dependencies)
   ========================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky header state ---------- */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");

  const setMenu = (open) => {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth >= 900) setMenu(false); });

  /* ---------- Active link on scroll ---------- */
  const links = Array.from(document.querySelectorAll(".nav-link"));
  const sections = links
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            links.forEach((l) => {
              const active = l.getAttribute("href") === "#" + entry.target.id;
              l.classList.toggle("active", active);
              if (active) l.setAttribute("aria-current", "page"); else l.removeAttribute("aria-current");
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Typing animation ---------- */
  const typedEl = document.getElementById("typed");
  if (typedEl) {
    let words = [];
    try { words = JSON.parse(typedEl.dataset.words); } catch (_) { /* keep static text */ }

    if (words.length && !prefersReducedMotion) {
      let w = 0, c = 0, deleting = false;
      const TYPE = 70, DELETE = 38, HOLD = 1400, GAP = 350;

      const tick = () => {
        const word = words[w];
        c += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, c);

        let delay = deleting ? DELETE : TYPE;
        if (!deleting && c === word.length) { deleting = true; delay = HOLD; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = GAP; }
        setTimeout(tick, delay);
      };
      typedEl.textContent = "";
      setTimeout(tick, 500);
    }
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  // Stagger siblings inside grids for a smoother cascade
  document.querySelectorAll(".skill-grid, .project-grid, .cert-grid, .contact-grid, .hero-inner").forEach((group) => {
    group.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--delay", i * 90 + "ms"));
  });

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Cursor effect + card tilt (pointer devices only) ---------- */
  if (canHover && !prefersReducedMotion) {
    const dot = document.querySelector(".cursor-dot");
    const ring = document.querySelector(".cursor-ring");
    let mx = 0, my = 0, rx = 0, ry = 0, running = false;

    const loop = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      if (Math.abs(mx - rx) > 0.1 || Math.abs(my - ry) > 0.1) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add("cursor-on");
      dot.style.transform = `translate(${mx}px, ${my}px)`;
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });

    document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-on"));

    document.addEventListener("mouseover", (e) => {
      ring.classList.toggle("is-hover", !!e.target.closest("a, button, .tilt"));
    });

    // Subtle 3D tilt on cards
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = "transform .08s linear";
        card.style.transform = `perspective(800px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform .4s ease";
        card.style.transform = "";
      });
    });
  }
})();
