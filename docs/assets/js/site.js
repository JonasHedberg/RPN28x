/* RPN 28x — website script. No dependencies, no tracking, no cookies. */

/* ==========================================================================
   THE ONE PLACE TO EDIT: paste the App Store link here when the app is live,
   e.g. "https://apps.apple.com/app/rpn-28x/id1234567890".
   While it is empty, every App Store button reads "Coming Soon".
   ========================================================================== */
const APP_STORE_URL = "https://apps.apple.com/se/app/rpn-28x/id6848662737";

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.remove("no-js");

  /* ---------- App Store buttons ---------- */

  $$("[data-appstore]").forEach((el) => {
    if (APP_STORE_URL) {
      el.href = APP_STORE_URL;
      el.rel = "noopener";
    } else {
      el.classList.add("is-soon");
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      const small = $("small", el);
      if (small) small.textContent = "Coming soon to the";
    }
  });

  /* ---------- Header ---------- */

  const header = $(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = $(".nav-toggle");
  const links = $(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- "Also" menu ---------- */

  // Opens on click; closes on a second click, a click elsewhere or Escape.
  const moreBtn = $(".nav-more-btn");
  const moreMenu = $(".nav-sub");
  if (moreBtn && moreMenu) {
    const setOpen = (open) => {
      moreMenu.classList.toggle("open", open);
      moreBtn.setAttribute("aria-expanded", String(open));
    };
    moreBtn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!moreMenu.classList.contains("open")); });
    document.addEventListener("click", (e) => { if (!e.target.closest(".nav-more")) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && moreMenu.classList.contains("open")) { setOpen(false); moreBtn.focus(); }
    });
  }

  /* ---------- Reveal on scroll ---------- */

  // Elements fade in once they come into view. A plain position check on
  // load, scroll and resize is used so that content can never stay hidden.
  let reveals = $$(".reveal");
  if (reducedMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    let queued = false;
    const check = () => {
      queued = false;
      const limit = window.innerHeight * 0.94;
      reveals = reveals.filter((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < limit && r.bottom > 0 || r.bottom < 0) { el.classList.add("in"); return false; }
        return true;
      });
      if (!reveals.length) {
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", queue);
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("load", check);
    check();
  }

  /* ---------- Tabs ---------- */

  $$("[role=tablist]").forEach((list) => {
    const tabs = $$("[role=tab]", list);
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        const next = tabs[(i + d + tabs.length) % tabs.length];
        next.focus();
        select(next);
      });
    });
  });

  /* ---------- Lightbox ---------- */

  const lightbox = $("#lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    const img = $("img", lightbox);
    const cap = $(".lb-cap", lightbox);
    let group = [];
    let index = 0;

    const show = (i) => {
      index = (i + group.length) % group.length;
      const item = group[index];
      img.src = item.dataset.full;
      img.alt = item.dataset.caption || "";
      cap.textContent = item.dataset.caption || "";
    };

    $$("[data-full]").forEach((item) => {
      item.addEventListener("click", () => {
        group = $$("[data-full]", item.closest("[data-gallery]") || document);
        show(group.indexOf(item));
        lightbox.showModal();
      });
    });

    $(".lb-close", lightbox).addEventListener("click", () => lightbox.close());
    $(".lb-prev", lightbox).addEventListener("click", () => show(index - 1));
    $(".lb-next", lightbox).addEventListener("click", () => show(index + 1));
    lightbox.addEventListener("click", (e) => { if (e.target.classList.contains("stage")) lightbox.close(); });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") show(index + 1);
      if (e.key === "ArrowLeft") show(index - 1);
    });
    lightbox.addEventListener("close", () => { img.removeAttribute("src"); });
  }

  /* ---------- Help page: platform switch ---------- */

  const platformButtons = $$("[data-set-platform]");
  if (platformButtons.length) {
    const KEY = "rpn28x-platform";
    const detect = () => {
      const ua = navigator.userAgent;
      const isMac = /Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) < 2;
      return isMac ? "mac" : "ios";
    };
    const fromQuery = new URLSearchParams(location.search).get("platform");
    let stored = null;
    try { stored = localStorage.getItem(KEY); } catch (_) { /* private mode */ }
    const apply = (p, save) => {
      document.body.dataset.platform = p;
      platformButtons.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.setPlatform === p)));
      if (save) { try { localStorage.setItem(KEY, p); } catch (_) { /* ignore */ } }
      document.dispatchEvent(new CustomEvent("platformchange"));
    };
    apply(["ios", "mac"].includes(fromQuery) ? fromQuery : stored || detect(), false);
    platformButtons.forEach((b) => b.addEventListener("click", () => apply(b.dataset.setPlatform, true)));
  }

  /* ---------- Docs: search filter and table of contents ---------- */

  const docs = $(".docs-main");
  const toc = $(".toc");
  if (docs && toc) {
    const sections = $$(":scope > section[id]", docs);
    const tocLinks = new Map($$("a[href^='#']", toc).map((a) => [a.getAttribute("href").slice(1), a]));

    const search = $("#help-search");
    const empty = $(".no-results");
    if (search) {
      const run = () => {
        const q = search.value.trim().toLowerCase();
        let shown = 0;
        sections.forEach((s) => {
          const hit = !q || s.textContent.toLowerCase().includes(q);
          s.hidden = !hit;
          const a = tocLinks.get(s.id);
          if (a) a.hidden = !hit;
          if (hit) shown++;
        });
        if (empty) empty.classList.toggle("show", shown === 0);
      };
      search.addEventListener("input", run);
      search.addEventListener("keydown", (e) => { if (e.key === "Escape") { search.value = ""; run(); } });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          tocLinks.forEach((a) => a.classList.remove("active"));
          const a = tocLinks.get(entry.target.id);
          if (a) a.classList.add("active");
        });
      }, { rootMargin: "-90px 0px -70% 0px" });
      sections.forEach((s) => io.observe(s));
    }
  }
})();
