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
})();
