/* VISION ARCHIVE — shared behaviour */
(function () {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- file:// notice ---------- */
  if (location.protocol === "file:") {
    const note = document.createElement("div");
    note.className = "file-warning";
    note.innerHTML = '<span>本地直接双击打开时，浏览器会限制 Canvas 读取像素。请用 <code>python -m http.server</code> 或线上地址访问，以启用全部交互。</span><button type="button" aria-label="关闭提示">×</button>';
    document.body.appendChild(note);
    note.querySelector("button").addEventListener("click", () => note.remove());
  }

  /* ---------- theme ---------- */
  const THEME_KEY = "va-theme";
  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0b0f10" : "#f2efe6");
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", theme === "dark" ? "切换到亮室模式" : "切换到暗房模式");
      btn.setAttribute("title", theme === "dark" ? "亮室 / LIGHT" : "暗房 / DARK");
    });
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) {}
  const forcedTheme = new URLSearchParams(location.search).get("theme");
  applyTheme(forcedTheme === "dark" || forcedTheme === "light" ? forcedTheme : (savedTheme === "dark" ? "dark" : "light"));
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.hasAttribute("data-theme") ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  });

  /* ---------- mobile menu ---------- */
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.classList.remove("is-open");
        document.body.style.overflow = "";
      });
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        mobileMenu.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.classList.remove("is-open");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- scroll progress ---------- */
  const progress = document.querySelector("[data-scroll-progress]");
  if (progress) {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, window.scrollY / h) : 0;
      progress.style.width = (p * 100).toFixed(2) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* ---------- clock ---------- */
  const clocks = document.querySelectorAll("[data-clock]");
  if (clocks.length) {
    const tick = () => {
      const d = new Date();
      const p = (n) => String(n).padStart(2, "0");
      clocks.forEach((el) => { el.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- reveal ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
      reveals.forEach((el) => io.observe(el));
      // Fallback: never leave content invisible if the observer is skipped.
      window.setTimeout(() => {
        reveals.forEach((el) => el.classList.add("is-visible"));
      }, 1800);
    }
  }

  /* ---------- counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    const animate = (el) => {
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimals || "0", 10);
      const duration = 1100;
      const start = performance.now();
      const from = 0;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const value = from + (target - from) * eased;
        el.textContent = value.toFixed(decimals);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.45 });
    counters.forEach((el) => io.observe(el));
  }

  /* ---------- generic tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach((tabs) => {
    const buttons = Array.from(tabs.querySelectorAll("[data-tab]"));
    const panels = Array.from(tabs.querySelectorAll("[data-panel]"));
    buttons.forEach((btn) => {
      btn.setAttribute("role", "tab");
      btn.addEventListener("click", () => {
        const id = btn.dataset.tab;
        buttons.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
          b.tabIndex = on ? 0 : -1;
        });
        panels.forEach((p) => {
          p.classList.toggle("is-active", p.dataset.panel === id);
          p.hidden = p.dataset.panel !== id;
        });
      });
    });
  });

  /* ---------- before / after compare ---------- */
  document.querySelectorAll("[data-compare]").forEach((box) => {
    const input = box.querySelector('input[type="range"]');
    if (!input) return;
    const label = input.getAttribute("aria-label") || "拖动对比";
    const set = () => {
      const v = Number(input.value);
      box.style.setProperty("--pos", v + "%");
      input.setAttribute("aria-valuetext", `${v}% — ${label}`);
    };
    input.addEventListener("input", set);
    set();
  });

  /* ---------- lab section nav ---------- */
  const labNav = document.querySelector(".lab-nav");
  if (labNav && "IntersectionObserver" in window) {
    const links = Array.from(labNav.querySelectorAll("a"));
    const sections = links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);
    const setActive = (id) => {
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
    };
    const io = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: "-20% 0px -62% 0px", threshold: [0.01, 0.2, 0.5] });
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- current year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
