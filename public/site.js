(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var themeToggle = document.getElementById("theme-toggle");
  var srStatus = document.getElementById("sr-status");
  var copyEmailBtn = document.getElementById("copy-email-btn");
  const menu = document.querySelector(".menu");
  if (menu) {
    matchMedia("(max-width: 700px)").addEventListener("change", () => {
      menu.open = false;
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.open) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
    const dismiss = (event) => {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    };
    document.addEventListener("focusin", dismiss);
    document.addEventListener("click", dismiss);
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) menu.open = false;
    });
  }

  /* ----------------------------------------------------------------------
         Helper: Screen-reader live announcement
         ---------------------------------------------------------------------- */
  function announce(message) {
    if (!srStatus) return;
    srStatus.textContent = "";
    window.setTimeout(function () {
      if (srStatus) srStatus.textContent = message;
    }, 20);
  }

  /* ----------------------------------------------------------------------
         1. Theme Management & Keyboard Shortcut ('I')
         ---------------------------------------------------------------------- */

  function getTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function syncThemeUI(theme) {
    var isLight = theme === "light";
    if (themeToggle) {
      themeToggle.title = isLight ? "Use dark theme (I)" : "Use light theme (I)";
      themeToggle.setAttribute("aria-pressed", String(isLight));
    }
    if (metaTheme) {
      metaTheme.setAttribute("content", isLight ? "#F5F5F5" : "#0A0A0A");
    }
  }

  function setTheme(theme, persist) {
    var next = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    if (persist) {
      try {
        localStorage.setItem("sk-theme", next);
      } catch (e) {}
    }
    syncThemeUI(next);
    announce(next === "light" ? "Light theme enabled" : "Dark theme enabled");
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const quiet = () => reduced.matches || root.hasAttribute("data-paused");
  const controls = document.querySelectorAll(".motion-switch");
  function syncMotion() {
    if (quiet()) {
      root.setAttribute("data-settled", "");
      document.querySelectorAll(".entered").forEach((el) => el.classList.remove("entered"));
    }
    for (const button of controls) {
      button.hidden = reduced.matches;
      button.title = quiet() ? "Resume motion" : "Pause motion";
      button.setAttribute("aria-label", button.title);
    }
    document.dispatchEvent(new Event("motionchange"));
  }
  for (const button of controls) {
    button.addEventListener("click", () => {
      const value = root.toggleAttribute("data-paused");
      try {
        localStorage.setItem("sk-pause", value ? "1" : "0");
      } catch {}
      syncMotion();
    });
  }
  reduced.addEventListener("change", syncMotion);
  syncMotion();
  let transition;
  function toggleTheme() {
    const next = (transition?.target ?? getTheme()) === "dark" ? "light" : "dark";
    if (transition) {
      transition.target = next;
      transition.effect.skipTransition();
      setTheme(next, true);
      return;
    }
    if (quiet() || !document.startViewTransition) {
      setTheme(next, true);
      return;
    }
    const rect = themeToggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = Math.max(0, rect.top + rect.height / 2);
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const state = { target: next };
    transition = state;
    state.effect = document.startViewTransition(() => {
      if (getTheme() !== state.target) setTheme(state.target, true);
    });
    state.effect.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 520, easing: "cubic-bezier(.4,0,.16,1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    state.effect.finished.finally(() => {
      transition = null;
    });
  }

  syncThemeUI(getTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || e.isComposing || e.defaultPrevented || !keys)
      return;
    var active = document.activeElement;
    if (
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.isContentEditable)
    ) {
      return;
    }
    if (e.key === "i" || e.key === "I") {
      toggleTheme();
    }
    if (e.key.toLowerCase() === "g" && document.getElementById("surface")) {
      toggleGrid();
    }
  });

  const grid = document.querySelector("#grid");
  function toggleGrid() {
    const enabled = root.toggleAttribute("data-wire");
    grid?.setAttribute("aria-pressed", String(enabled));
    announce(enabled ? "Wireframe view" : "Shaded view");
    document.dispatchEvent(new Event("surfacechange"));
  }
  grid?.addEventListener("click", toggleGrid);
  const shortcuts = document.querySelector("#shortcuts");
  let keys = true;
  try {
    keys = localStorage.getItem("sk-keys") !== "off";
  } catch {}
  if (shortcuts) {
    shortcuts.checked = keys;
    shortcuts.addEventListener("change", () => {
      keys = shortcuts.checked;
      try {
        localStorage.setItem("sk-keys", keys ? "on" : "off");
      } catch {}
    });
  }
  function restorePreferences() {
    try {
      keys = localStorage.getItem("sk-keys") !== "off";
    } catch {}
    if (shortcuts) shortcuts.checked = keys;
    try {
      root.toggleAttribute("data-paused", localStorage.getItem("sk-pause") === "1");
      syncMotion();
      const saved = localStorage.getItem("sk-theme");
      if (saved === "light" || saved === "dark") {
        root.dataset.theme = saved;
        syncThemeUI(saved);
      }
    } catch {}
  }
  addEventListener("pageshow", restorePreferences);
  addEventListener("storage", restorePreferences);
  document.getElementById("print")?.addEventListener("click", () => window.print());

  /* ----------------------------------------------------------------------
         2. Copy Email (Clipboard API with execCommand fallback)
         ---------------------------------------------------------------------- */
  var copyTimer = null;

  function fallbackCopy(text) {
    var ok = false;
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    } finally {
      ta?.remove();
      copyEmailBtn.focus({ preventScroll: true });
    }
    return ok;
  }

  copyEmailBtn?.addEventListener("click", async () => {
    const address = document.querySelector(".email span");
    const status = document.querySelector("#copy-status");
    const email = address.textContent;
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = fallbackCopy(email);
    }
    clearTimeout(copyTimer);
    if (!copied) {
      address.classList.add("manual");
      getSelection().selectAllChildren(address);
      status.textContent = "Copy the selected address manually.";
      return;
    }
    address.classList.remove("manual");
    status.textContent = "Email copied";
    copyTimer = setTimeout(() => (status.textContent = ""), 2200);
  });

  // Keep native fragment navigation and history independent of reading position.
  const outline = document.querySelector(".outline");
  if (outline) {
    const links = [...outline.querySelectorAll("a")];
    const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
    const copy = document.querySelector(".essay .copy");
    let active, frame;
    function locate() {
      frame = 0;
      const line = Math.max(80, innerHeight * .24);
      const index = copy.getBoundingClientRect().bottom <= innerHeight * .85
        ? links.length - 1
        : headings.findLastIndex(heading => heading?.getBoundingClientRect().top <= line);
      if (links[index] === active) return;
      active?.removeAttribute("aria-current");
      active = links[index];
      active?.setAttribute("aria-current", "location");
    }
    function scheduleLocation() {
      if (!frame) frame = requestAnimationFrame(locate);
    }
    function measure() {
      outline.classList.toggle("fits", outline.offsetHeight + 96 <= innerHeight);
      scheduleLocation();
    }
    addEventListener("scroll", scheduleLocation, { passive: true });
    addEventListener("resize", measure);
    addEventListener("pageshow", measure);
    const observer = new ResizeObserver(measure);
    observer.observe(outline);
    observer.observe(copy);
    measure();
  }

  for (const row of document.querySelectorAll(".log-row")) {
    row.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "touch" || quiet()) return;
      const rect = row.getBoundingClientRect();
      row.style.setProperty("--from", event.clientY < rect.top + rect.height / 2 ? "top" : "bottom");
    });
  }

  // Accents enhance visible content once. Observe the graphic itself in tall figures.
  if (!root.hasAttribute("data-settled") && "IntersectionObserver" in window) {
    const reveals = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        if (!isIntersecting) continue;
        reveals.unobserve(target);
        if (boundingClientRect.top < 0 || target.matches(":focus-within, :target")) continue;
        if (!root.hasAttribute("data-settled")) target.classList.add("entered");
      }
    }, { rootMargin: "0px 0px -6% 0px" });
    const accents = [
      ".spread h2", ".work-list article", ".spread .log-row", ".email",
      ".opening", ".biography", ".prose h2", ".setup", ".ledger", ".contributions",
      "[data-project] section.passage:has(.date)", "[data-project] figure img", ".demo svg",
      ".bytes", ".payment", ".specimen", ".keys", ".directory",
    ];
    document.querySelectorAll(accents.join(",")).forEach(el => reveals.observe(el));
    function finishGroup({ target }) {
      const group = target.closest("figure, .entered");
      if (!group) return;
      group.classList.remove("entered");
      group.querySelectorAll(".entered").forEach(el => el.classList.remove("entered"));
    }
    document.addEventListener("focusin", finishGroup);
    document.addEventListener("pointerdown", finishGroup);
    function settle() {
      root.setAttribute("data-settled", "");
      reveals.disconnect();
      document.querySelectorAll(".entered").forEach(el => el.classList.remove("entered"));
    }
    addEventListener("pagehide", settle, { once: true });
    addEventListener("hashchange", settle, { once: true });
    document.addEventListener("motionchange", () => { if (quiet()) settle(); });
  }

  const projects = [...document.querySelectorAll(".work-list article")];
  if (!projects.length) return;
  const contactTop = document.querySelector(".contact-top");
  if (contactTop && "IntersectionObserver" in window) {
    let footerVisible = false;
    function syncTopLink() {
      contactTop.hidden = footerVisible && document.activeElement !== contactTop;
    }
    contactTop.addEventListener("blur", syncTopLink);
    new IntersectionObserver(([entry]) => {
      footerVisible = entry.intersectionRatio >= .75;
      syncTopLink();
    }, { threshold: .75 }).observe(document.querySelector(".imprint a"));
  }
  for (const link of document.querySelectorAll(".study-link")) {
    link.addEventListener("click", (e) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey)
        history.replaceState({ ...history.state, study: link.closest("article").id }, "");
    });
  }
  addEventListener("pageshow", (e) => {
    if (!e.persisted && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") return;
    const id = history.state?.study;
    if (!id) return;
    // WebKit may focus the fragment target before restoring scroll position.
    document.fonts.ready.then(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const active = document.activeElement;
          const link = document.getElementById(id)?.querySelector(".study-link");
          if (!link) return;
          if (active !== link && active !== document.body && !active.matches(":target[tabindex='-1']"))
            return;
          link.focus({ preventScroll: true });
          const rect = link.getBoundingClientRect();
          if (rect.bottom <= 0 || rect.top >= innerHeight)
            link.scrollIntoView({ block: "center", behavior: "instant" });
        }),
      ),
    );
  });
  const meter = document.createElement("div");
  meter.className = "reading";
  meter.setAttribute("aria-hidden", "true");
  meter.innerHTML = `<span></span><i></i>${String(projects.length).padStart(2, "0")}`;
  document.querySelector(".preface").append(meter);
  let current = -1,
    queued = false;
  function update() {
    queued = false;
    let next = projects.length - 1;
    while (next > 0 && projects[next].getBoundingClientRect().top >= innerHeight * 0.43) next--;
    if (next === current) return;
    projects[current]?.classList.remove("current");
    current = next;
    projects[current].classList.add("current");
    meter.firstElementChild.textContent = String(next + 1).padStart(2, "0");
    meter.style.setProperty("--progress", (next + 1) / projects.length);
  }
  function schedule() {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("pageshow", schedule);
  document.fonts.ready.then(schedule);
})();
