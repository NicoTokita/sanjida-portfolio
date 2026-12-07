(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Loader ----------
  const loader = document.getElementById("loader");
  const hideLoader = () => {
    if (loader) loader.classList.add("is-hidden");
  };
  window.addEventListener("load", () => setTimeout(hideLoader, 900));
  setTimeout(hideLoader, 2500);

  // ---------- Year ----------
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ---------- Nav toggle ----------
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  const closeMenu = () => {
    if (!menu || !toggle) return;
    menu.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };
  if (toggle && menu) {
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = menu.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    menu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", closeMenu);
    });
    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("is-open")) return;
      if (menu.contains(e.target) || toggle.contains(e.target)) return;
      closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // ---------- Scroll progress ----------
  const bar = document.getElementById("progress-bar");
  const bttProgress = document.querySelector(".btt__progress");
  const circumference = 2 * Math.PI * 20;
  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (bar) bar.style.transform = "scaleX(" + (pct / 100) + ")";
    if (bttProgress) {
      const ratio = docHeight > 0 ? scrollTop / docHeight : 0;
      bttProgress.style.strokeDashoffset = String(circumference * (1 - ratio));
    }
  };

  // ---------- Back to top ----------
  const btt = document.getElementById("back-to-top");
  const updateBtt = () => {
    if (!btt) return;
    if ((window.scrollY || 0) > 400) {
      btt.hidden = false;
      btt.classList.add("is-visible");
    } else {
      btt.classList.remove("is-visible");
      btt.hidden = true;
    }
  };
  if (btt) {
    btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  }

  // ---------- Reveal on scroll (staggered) ----------
  const reveals = document.querySelectorAll(".reveal");
  // stagger by sibling index
  reveals.forEach((el) => {
    const parent = el.parentElement;
    if (!parent) return;
    const siblings = Array.from(parent.querySelectorAll(":scope > .reveal"));
    const idx = siblings.indexOf(el);
    if (idx > 0) el.style.transitionDelay = (idx * 70) + "ms";
  });

  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // ---------- Section background reveal on scroll ----------
  const sectionEls = document.querySelectorAll("main section");
  if (reduceMotion) {
    sectionEls.forEach((s) => s.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const sectionIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            sectionIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -40px 0px" }
    );
    sectionEls.forEach((s) => sectionIO.observe(s));
  } else {
    sectionEls.forEach((s) => s.classList.add("is-visible"));
  }

  // ---------- Skill chips pop-in (set index) ----------
  document.querySelectorAll(".tag-list").forEach((list) => {
    list.querySelectorAll("li").forEach((li, i) => {
      li.style.setProperty("--i", String(i));
    });
  });

  // ---------- Doodle underlines injection ----------
  const underlineTargets = ".section__title, .card__title, .awards__title, .pub__title, .timeline__title, .hero__title";
  const ns = "http://www.w3.org/2000/svg";
  document.querySelectorAll(underlineTargets).forEach((el) => {
    if (el.querySelector(":scope > .doodle-underline")) return;
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "doodle-underline");
    svg.setAttribute("viewBox", "0 0 120 12");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M2 8 Q 30 2, 60 7 T 118 6");
    svg.appendChild(path);
    el.appendChild(svg);
  });

  // ---------- Timeline line draw on scroll ----------
  const timeline = document.querySelector(".timeline");
  const timelineLine = document.querySelector(".timeline__line");
  const updateTimelineLine = () => {
    if (!timeline || !timelineLine) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height || 1;
    const progress = reduceMotion
      ? 1
      : Math.min(1, Math.max(0, (vh * 0.65 - rect.top) / total));
    timelineLine.style.transform = "scaleY(" + progress + ")";
  };
  if (reduceMotion && timelineLine) timelineLine.style.transform = "scaleY(1)";

  // ---------- Parallax (hero) ----------
  const pulseCard = document.querySelector(".pulse-card");
  const heroDoodles = document.querySelectorAll(".hero .doodle");
  const updateParallax = () => {
    if (reduceMotion) return;
    const y = window.scrollY || 0;
    if (pulseCard) {
      pulseCard.style.transform = "translateY(" + (y * 0.08) + "px)";
    }
    heroDoodles.forEach((d, i) => {
      d.style.transform = "translateY(" + (y * (0.04 + i * 0.02)) + "px)";
    });
  };

  // ---------- Scroll spy for nav ----------
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__menu a");
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((a) => {
              const active = a.getAttribute("href") === "#" + id;
              a.classList.toggle("is-active", active);
              if (active) a.setAttribute("aria-current", "page");
              else a.removeAttribute("aria-current");
            });
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // ---------- Scroll handlers (rAF) ----------
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      updateBtt();
      updateTimelineLine();
      updateParallax();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  updateProgress();
  updateBtt();
  updateTimelineLine();
  updateParallax();

  // ---------- Contact form (mailto fallback) ----------
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get("name") || "").toString().trim();
      const email = (data.get("email") || "").toString().trim();
      const message = (data.get("message") || "").toString().trim();
      const subject = encodeURIComponent("Portfolio contact from " + name);
      const body = encodeURIComponent("From: " + name + " <" + email + ">\n\n" + message);
      window.location.href = "mailto:shumaaislam10@gmail.com?subject=" + subject + "&body=" + body;
    });
  }
})();
