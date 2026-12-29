(function () {
  "use strict";

  var root = document.documentElement;
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var themeToggle = document.getElementById("theme-toggle");
  var srStatus = document.getElementById("sr-status");
  var copyEmailBtn = document.getElementById("copy-email-btn");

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
      metaTheme.setAttribute("content", isLight ? "#F5F2E9" : "#0A0A0A");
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

  function toggleTheme() {
    setTheme(getTheme() === "dark" ? "light" : "dark", true);
  }

  syncThemeUI(getTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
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
  });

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
      document.body.removeChild(ta);
    } catch (e) {
      ok = false;
    }
    return ok;
  }

  function showCopiedFeedback(button, email) {
    if (!button) return;
    button.textContent = "Copied!";
    announce("Email address copied to clipboard: " + email);
    if (copyTimer) window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      button.textContent = "Copy email";
    }, 2000);
  }

  copyEmailBtn.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      if (!fallbackCopy(email)) {
        clearTimeout(copyTimer);
        const range = document.createRange();
        const node = document.querySelector(".email").firstChild;
        const start = node.data.indexOf(email);
        range.setStart(node, start);
        range.setEnd(node, start + email.length);
        getSelection().removeAllRanges();
        getSelection().addRange(range);
        copyEmailBtn.textContent = "Copy failed — copy the selected address";
        announce(copyEmailBtn.textContent);
        return;
      }
    }
    showCopiedFeedback(copyEmailBtn, email);
  });

  const cover = document.querySelector(".cover");
  const canvas = cover.querySelector("canvas");
  const context = canvas.getContext("2d");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Fixed star positions across visits. Draw only when the sky changes size.
  function sky() {
    let state = 731;
    function random() {
      state = (state * 16807) % 2147483647;
      return state / 2147483647;
    }
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    for (let i = 0; i < (width * height) / 1260; i++) {
      const x = random() * width,
        y = random() * height,
        size = random() ** 6;
      context.fillStyle = `rgba(255,255,245,${0.18 + size * 0.7})`;
      context.beginPath();
      context.arc(x, y, 0.33 + size * 0.68, 0, Math.PI * 2);
      context.fill();
      if (size > 0.93) {
        context.fillStyle = "rgba(255,255,245,.45)";
        context.fillRect(x - 3, y - 0.3, 6, 0.6);
        context.fillRect(x - 0.3, y - 3, 0.6, 6);
      }
    }
  }
  new ResizeObserver(sky).observe(canvas);

  // The nearest ridge has the greatest displacement. No idle animation loop.
  const layers = Array.from(cover.querySelectorAll(".moon,img"));
  let x = 0,
    y = 0,
    scheduled = false;
  function position() {
    scheduled = false;
    const scroll = Math.min(scrollY, cover.offsetHeight);
    layers.forEach((layer, i) => {
      const dx = x * (i + 1) * 3;
      const dy = y * i * 2 + scroll * [0.32, 0.2, 0.105, 0.02][i];
      layer.style.transform = motion.matches ? "" : `translate3d(${dx}px,${dy}px,0)`;
    });
  }
  function update() {
    if (!scheduled) requestAnimationFrame(position);
    scheduled = true;
  }
  cover.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || motion.matches) return;
    x = e.clientX / innerWidth - 0.5;
    y = e.clientY / innerHeight - 0.5;
    update();
  });
  cover.addEventListener("pointerleave", () => {
    x = y = 0;
    update();
  });
  addEventListener("scroll", update, { passive: true });
  motion.addEventListener("change", update);
  update();
})();
