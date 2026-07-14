(function () {
  const THEME_KEY = "portfolio-bento-theme";
  const ACCENT_KEY = "portfolio-bento-accent";
  const ACCENTS = ["green", "orange", "blue"];
  const ACCENT_PALETTES = {
    green: {
      dark: { accent: "#6ee7b7", accentDim: "rgba(110, 231, 183, 0.15)" },
      light: { accent: "#0d9f78", accentDim: "rgba(13, 159, 120, 0.12)" },
    },
    orange: {
      dark: { accent: "#e28743", accentDim: "rgba(226, 135, 67, 0.15)" },
      light: { accent: "#e28743", accentDim: "rgba(226, 135, 67, 0.12)" },
    },
    blue: {
      dark: { accent: "#2596be", accentDim: "rgba(37, 150, 190, 0.15)" },
      light: { accent: "#2596be", accentDim: "rgba(37, 150, 190, 0.12)" },
    },
  };

  let currentAccent = "green";

  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function getThemeMode() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  }

  function paintAccentVars(accent) {
    const name = ACCENTS.includes(accent) ? accent : "green";
    const palette = ACCENT_PALETTES[name][getThemeMode()];
    const root = document.documentElement;

    root.setAttribute("data-accent", name);
    root.style.setProperty("--accent", palette.accent);
    root.style.setProperty("--accent-dim", palette.accentDim);
    currentAccent = name;

    document.querySelectorAll(".btn-accent").forEach((btn) => {
      const isActive = btn.dataset.accent === name;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
    paintAccentVars(currentAccent);
  }

  function initTheme() {
    const stored = getStoredTheme();
    const prefersLight =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    const initial = stored || (prefersLight ? "light" : "dark");
    applyTheme(initial);

    const btn = document.getElementById("themeToggle");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const next = getThemeMode() === "light" ? "dark" : "light";
      applyTheme(next);
    });
  }

  function getStoredAccent() {
    try {
      const stored = localStorage.getItem(ACCENT_KEY);
      return ACCENTS.includes(stored) ? stored : null;
    } catch {
      return null;
    }
  }

  function applyAccent(accent) {
    const value = ACCENTS.includes(accent) ? accent : "green";
    paintAccentVars(value);
    try {
      localStorage.setItem(ACCENT_KEY, value);
    } catch {
      /* ignore */
    }
  }

  function initAccent() {
    applyAccent(getStoredAccent() || "green");

    const picker = document.querySelector(".accent-picker");
    if (!picker) return;

    picker.addEventListener("click", (event) => {
      const btn = event.target.closest(".btn-accent");
      if (!btn || !picker.contains(btn)) return;
      applyAccent(btn.dataset.accent);
    });
  }

  function animateCount(el, target, duration) {
    const start = performance.now();
    const from = 0;

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const value = Math.round(from + (target - from) * eased);
      el.textContent = String(value);
      if (t < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function fullYearsSince(startDate, refDate) {
    const end = refDate || new Date();
    let years = end.getFullYear() - startDate.getFullYear();
    const monthDiff = end.getMonth() - startDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && end.getDate() < startDate.getDate())
    ) {
      years -= 1;
    }
    return Math.max(0, years);
  }

  function parseCareerStart(attr) {
    if (!attr || typeof attr !== "string") return null;
    const parts = attr.trim().split("-").map(Number);
    if (parts.length < 2 || parts.some((n) => Number.isNaN(n))) return null;
    const y = parts[0];
    const mo = parts[1] - 1;
    const d = parts[2] || 1;
    const dt = new Date(y, mo, d);
    if (Number.isNaN(dt.getTime())) return null;
    return dt;
  }

  function initCounter() {
    const el = document.querySelector(".stat__value[data-career-start]");
    if (!el) return;
    const start = parseCareerStart(el.getAttribute("data-career-start"));
    if (!start) return;
    const target = fullYearsSince(start);

    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      el.textContent = String(target);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(el, target, 1200);
          io.disconnect();
        });
      },
      { threshold: 0.3 }
    );
    io.observe(el);
  }

  function initReveal() {
    const cards = document.querySelectorAll(".bento .card");
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      cards.forEach((c) => c.setAttribute("data-visible", "true"));
      return;
    }

    cards.forEach((c, i) => {
      c.setAttribute("data-visible", "false");
      c.style.transitionDelay = `${i * 0.06}s`;
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-visible", "true");
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    cards.forEach((c) => io.observe(c));
  }

  function initTilt() {
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || window.matchMedia("(pointer: coarse)").matches) return;

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const px = x / r.width - 0.5;
        const py = y / r.height - 0.5;
        const max = 5;
        card.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(0)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initFooterYear() {
    const el = document.getElementById("footerYear");
    if (!el) return;
    const year = String(new Date().getFullYear());
    el.setAttribute("datetime", year);
    el.textContent = year;
  }

  function initAbbrTips() {
    const isCoarse =
      window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (!isCoarse) return;

    const abbrs = document.querySelectorAll("abbr[title]");
    if (!abbrs.length) return;

    const tip = document.createElement("div");
    tip.className = "abbr-tip";
    tip.id = "abbr-tip-live";
    tip.setAttribute("role", "tooltip");
    document.body.appendChild(tip);

    let activeAbbr = null;

    function hideTip() {
      tip.classList.remove("is-visible");
      if (activeAbbr) {
        activeAbbr.removeAttribute("aria-describedby");
        activeAbbr = null;
      }
    }

    function positionTip(abbr) {
      const rect = abbr.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      const margin = 16;
      const halfW = tipRect.width / 2;
      const left = Math.max(
        margin + halfW,
        Math.min(window.innerWidth - margin - halfW, rect.left + rect.width / 2)
      );

      tip.style.left = `${left}px`;
      tip.style.top = `${rect.top}px`;
    }

    function showTip(abbr) {
      const text = abbr.getAttribute("title");
      if (!text) return;

      if (activeAbbr === abbr && tip.classList.contains("is-visible")) {
        hideTip();
        return;
      }

      activeAbbr = abbr;
      tip.textContent = text;
      tip.classList.add("is-visible");
      abbr.setAttribute("aria-describedby", tip.id);
      requestAnimationFrame(() => positionTip(abbr));
    }

    abbrs.forEach((abbr) => {
      abbr.setAttribute("tabindex", "0");

      abbr.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        showTip(abbr);
      });

      abbr.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          showTip(abbr);
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("abbr[title]")) hideTip();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTip();
    });

    window.addEventListener(
      "scroll",
      () => {
        if (activeAbbr) hideTip();
      },
      { passive: true }
    );
  }

  initTheme();
  initAccent();
  initReveal();
  initCounter();
  initTilt();
  initFooterYear();
  initAbbrTips();
})();
