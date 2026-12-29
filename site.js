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
      metaTheme.setAttribute("content", isLight ? "#FAFAFA" : "#0A0A0A");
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

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", function () {
      var email = copyEmailBtn.getAttribute("data-copy-email") || "hello@shanukumawat.com";
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(email).then(
          function () {
            showCopiedFeedback(copyEmailBtn, email);
          },
          function () {
            if (fallbackCopy(email)) {
              showCopiedFeedback(copyEmailBtn, email);
            } else {
              document.getElementById("contact").scrollIntoView();
              document.querySelector(".email").focus();
              announce("Copy failed. Select the email address below.");
            }
          },
        );
      } else if (fallbackCopy(email)) {
        showCopiedFeedback(copyEmailBtn, email);
      } else {
        document.getElementById("contact").scrollIntoView();
        document.querySelector(".email").focus();
        announce("Copy failed. Select the email address below.");
      }
    });
  }

  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });
  const updateTime = () => (document.querySelector("time").textContent = clock.format(new Date()));
  updateTime();
  setInterval(updateTime, 10000);

  // Small monochrome studies of each project's subject.
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const studies = [
    repeat(5, (i) => `<path d="M${60 + i * 60} 162 L180 35 L${60 + i * 60} 162 M${60 + i * 60} 162 H300"/>`) +
      repeat(5, (i) => `<circle cx="${60 + i * 60}" cy="162" r="6" fill="var(--bg)"/>`) +
      '<circle cx="180" cy="35" r="7" fill="var(--accent)"/>',
    repeat(
      8,
      (i) =>
        `<rect x="${50 + i * 15}" y="${24 + i * 8}" width="150" height="94" fill="var(--hover-bg)"/><path d="M${50 + i * 15} ${38 + i * 8}h150"/>`,
    ),
    repeat(24, (i) => `<path transform="rotate(${i * 15} 180 100)" d="M180 27v30l18 15"/>`),
    repeat(7, (i) => `<ellipse cx="180" cy="${48 + i * 17}" rx="94" ry="25"/>`),
    repeat(10, (i) => `<path d="M65 ${38 + i * 14}h${120 + 32 * (i % 4)}"/>`) +
      `<path d="M111 24v155" stroke="var(--accent)"/>`,
    repeat(
      13,
      (i) =>
        `<path transform="translate(${i * 7} ${i * 3})" d="M70 60l98-36 54 42v72l-98 36-54-42zM70 60l54 42 98-36m-98 36v72"/>`,
    ),
    repeat(24, (i) => `<ellipse cx="180" cy="100" rx="83" ry="32" transform="rotate(${i * 7.5} 180 100)"/>`),
  ];
  document.querySelectorAll(".work-trigger").forEach((button, i) => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const content = panel.querySelector(".work-panel-content");
    const tags = button.querySelector(".work-tags");
    tags.className = "stack";
    content.firstElementChild.append(tags, content.querySelector(".work-links"));
    content.insertAdjacentHTML(
      "beforeend",
      `<svg class="diagram" aria-hidden="true" viewBox="0 0 360 200" fill="none" stroke="currentColor">${studies[i]}</svg>`,
    );
    const preview = content.querySelector(".diagram").cloneNode(true);
    preview.setAttribute("class", "preview");
    button.append(preview);
    button.onclick = () => {
      const open = panel.inert;
      button.setAttribute("aria-expanded", String(open));
      button.querySelector(".work-sign").textContent = open ? "−" : "+";
      panel.inert = !open;
      panel.dataset.open = String(open);
    };
  });
  const links = [...document.querySelectorAll("nav a")];
  function markSection() {
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const active = links
      .filter((link) => document.querySelector(link.hash).getBoundingClientRect().top < 110)
      .pop();
    links.forEach((link) => {
      if (link === (atEnd ? links.at(-1) : active)) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  addEventListener("scroll", markSection, { passive: true });
  markSection();
})();
