/* ==========================================================================
   VISHAL U — portfolio interactions
   Vanilla JavaScript. No dependencies.
   ========================================================================== */

(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var menuToggle = document.querySelector(".menu-toggle");
  var drawer = document.getElementById("mobile-menu");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav]"));
  var sectionIds = ["about", "skills", "projects", "certifications", "contact"];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var toast = document.querySelector(".toast");
  var toastTimer = null;

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */

  function menuIsOpen() {
    return !!(drawer && drawer.classList.contains("is-open"));
  }

  function setMenu(open, restoreFocus) {
    if (!menuToggle || !drawer) return;
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    drawer.classList.toggle("is-open", open);
    if (restoreFocus) menuToggle.focus();
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener("click", function () {
      setMenu(!menuIsOpen());
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuIsOpen()) {
        setMenu(false, true);
      }
    });

    document.addEventListener("click", function (event) {
      if (menuIsOpen() && header && !header.contains(event.target)) {
        setMenu(false);
      }
    });

    var wideQuery = window.matchMedia("(min-width: 921px)");
    var handleWide = function (event) {
      if (event.matches) setMenu(false);
    };
    if (typeof wideQuery.addEventListener === "function") {
      wideQuery.addEventListener("change", handleWide);
    } else if (typeof wideQuery.addListener === "function") {
      wideQuery.addListener(handleWide);
    }
  }

  /* ------------------------------------------------------------------------
     Scroll-spy navigation
     ------------------------------------------------------------------------ */

  var spyTicking = false;
  var cachedHeaderHeight = 0;
  var cachedSectionTops = [];
  var cachedScrollHeight = 0;

  function measureSections() {
    cachedHeaderHeight = header ? header.offsetHeight : 0;
    cachedSectionTops = sections.map(function (section) {
      return { id: section.id, top: section.offsetTop };
    });
    cachedScrollHeight = document.documentElement.scrollHeight;
  }

  function setActiveSection(remeasure) {
    if (!sections.length) return;
    if (remeasure === true || !cachedSectionTops.length) {
      measureSections();
    }

    var scrollY = window.scrollY;
    var line = scrollY + cachedHeaderHeight + 140;
    var current = "";

    cachedSectionTops.forEach(function (entry) {
      if (entry.top <= line) current = entry.id;
    });

    var atBottom =
      window.innerHeight + scrollY >=
      cachedScrollHeight - 4;

    if (atBottom) current = cachedSectionTops[cachedSectionTops.length - 1].id;

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + current;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    if (spyTicking) return;
    spyTicking = true;
    window.requestAnimationFrame(function () {
      setActiveSection(false);
      spyTicking = false;
    });
  }

  function onResizeSpy() {
    window.requestAnimationFrame(function () {
      setActiveSection(true);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResizeSpy, { passive: true });
  window.addEventListener("load", function () {
    window.requestAnimationFrame(function () {
      setActiveSection(true);
    });
  });
  window.requestAnimationFrame(function () {
    setActiveSection(true);
  });

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Copy email to clipboard
     ------------------------------------------------------------------------ */

  var emailButtons = Array.prototype.slice.call(
    document.querySelectorAll("[data-copy-email]")
  );
  var originalMarkup = new Map();
  var copyTimers = new Map();

  emailButtons.forEach(function (button) {
    originalMarkup.set(button, button.innerHTML);
  });

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } finally {
      document.body.removeChild(area);
    }

    if (!copied) throw new Error("Clipboard copy failed");
  }

  function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopy(text);
      });
    }
    try {
      fallbackCopy(text);
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error);
    }
  }

  function markCopied() {
    emailButtons.forEach(function (button) {
      window.clearTimeout(copyTimers.get(button));
      button.classList.add("is-copied");
      button.innerHTML = 'Copied <span aria-hidden="true">✓</span>';
      button.setAttribute("aria-label", "Email address copied to clipboard");

      copyTimers.set(
        button,
        window.setTimeout(function () {
          button.classList.remove("is-copied");
          button.innerHTML = originalMarkup.get(button);
          button.setAttribute(
            "aria-label",
            "Copy email address vishalulagu@gmail.com to clipboard"
          );
        }, 1600)
      );
    });
  }

  emailButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var email = button.getAttribute("data-copy-email") || "vishalulagu@gmail.com";
      writeClipboard(email)
        .then(function () {
          markCopied();
          showToast("EMAIL COPIED TO CLIPBOARD");
        })
        .catch(function () {
          showToast("COPY FAILED — EMAIL: " + email);
        });
    });
  });

  /* ------------------------------------------------------------------------
     Tactile press feedback for every button and skill tile
     ------------------------------------------------------------------------ */

  var flashTimers = new WeakMap();

  function flashPressed(element) {
    element.classList.add("is-clicked");
    window.clearTimeout(flashTimers.get(element));
    flashTimers.set(
      element,
      window.setTimeout(function () {
        element.classList.remove("is-clicked");
      }, 250)
    );
  }

  document.addEventListener(
    "pointerdown",
    function (event) {
      var target = event.target.closest(".btn, .skill-tile");
      if (target) flashPressed(target);
    },
    { passive: true }
  );

  document.addEventListener("click", function (event) {
    if (event.detail !== 0) return;
    var target = event.target.closest(".btn, .skill-tile");
    if (target) flashPressed(target);
  });

  /* ------------------------------------------------------------------------
     Skill category filtering
     ------------------------------------------------------------------------ */

  var filterButtons = Array.prototype.slice.call(
    document.querySelectorAll("[data-filter]")
  );
  var skillTiles = Array.prototype.slice.call(
    document.querySelectorAll(".skill-tile")
  );
  var skillCount = document.querySelector("[data-skill-count]");
  var totalSkills = skillTiles.length;

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter") || "all";
      var shown = 0;

      filterButtons.forEach(function (other) {
        var selected = other === button;
        other.classList.toggle("is-active", selected);
        other.setAttribute("aria-pressed", String(selected));
      });

      skillTiles.forEach(function (tile) {
        var categories = (tile.getAttribute("data-cats") || "").split(/\s+/);
        var visible = filter === "all" || categories.indexOf(filter) !== -1;
        tile.hidden = !visible;
        if (visible) shown += 1;
      });

      if (skillCount) {
        var pad = function (value) {
          return String(value).padStart(2, "0");
        };
        skillCount.textContent = pad(shown) + " / " + pad(totalSkills);
        skillCount.setAttribute(
          "aria-label",
          "Showing " + shown + " of " + totalSkills + " skills"
        );
      }
      window.requestAnimationFrame(measureSections);
    });
  });

  /* ------------------------------------------------------------------------
     Interactive ID Badge & Lanyard Elastic Physics
     ------------------------------------------------------------------------ */

  (function initIdBadgePhysics() {
    var idBadge = document.getElementById("idBadge");
    var cardFlipper = document.getElementById("cardFlipper");
    var strapLeft = document.getElementById("strapLeft");
    var stitchLeft = document.getElementById("stitchLeft");
    var strapRight = document.getElementById("strapRight");
    var stitchRight = document.getElementById("stitchRight");
    var portraitLanyard = document.querySelector(".portrait-lanyard");

    if (!idBadge || !cardFlipper) return;

    // Physics coordinates & velocities
    var x = 0, y = 0;
    var vx = 0, vy = 0;
    var rotZ = 0, vRotZ = 0;
    var rotX = 0;
    var rotY = 0, vRotY = 0;
    var targetRotY = 0;

    var isDragging = false;
    var startPointerX = 0, startPointerY = 0;
    var lastPointerX = 0, lastPointerY = 0;
    var lastMoveTime = 0;
    var pointerVelX = 0, pointerVelY = 0;
    var totalDragDist = 0;

    var isRunning = false;

    // Lively, free rubber elasticity constants
    var STIFFNESS = 0.058;   // Natural elastic rubber tension
    var DAMPING = 0.83;      // Bouncy, lively oscillation
    var ROT_STIFFNESS = 0.052;
    var ROT_DAMPING = 0.80;
    var FLIP_STIFFNESS = 0.075;
    var FLIP_DAMPING = 0.76;

    var lanyardWidth = 260;
    var lanyardHeight = 120;

    function measureLanyard() {
      if (!portraitLanyard) return;
      var rect = portraitLanyard.getBoundingClientRect();
      if (rect.width > 0) lanyardWidth = rect.width;
      if (rect.height > 0) lanyardHeight = rect.height;
    }

    window.requestAnimationFrame(measureLanyard);
    window.addEventListener("resize", function () {
      window.requestAnimationFrame(measureLanyard);
    }, { passive: true });

    function renderLanyard(cardX, cardY, angleZ) {
      if (!strapLeft || !strapRight || !portraitLanyard) return;

      var scaleX = 260 / (lanyardWidth || 260);
      var scaleY = 120 / (lanyardHeight || 120);

      var svgDx = cardX * scaleX;
      var svgDy = cardY * scaleY;

      // The buckle apex in SVG viewBox space
      var curApexX = 130 + svgDx;
      var curApexY = 102 + svgDy;

      var axStr = curApexX.toFixed(2);
      var ayStr = curApexY.toFixed(2);

      // Left strap polygon & stitch line (stays anchored to navbar at y=0)
      strapLeft.setAttribute(
        "points",
        "15,0 47,0 " + (curApexX + 10).toFixed(2) + "," + ayStr + " " + (curApexX - 14).toFixed(2) + "," + ayStr
      );
      if (stitchLeft) {
        stitchLeft.setAttribute("x2", (curApexX - 2).toFixed(2));
        stitchLeft.setAttribute("y2", ayStr);
      }

      // Right strap polygon & stitch line (stays anchored to navbar at y=0)
      strapRight.setAttribute(
        "points",
        "245,0 213,0 " + (curApexX - 10).toFixed(2) + "," + ayStr + " " + (curApexX + 14).toFixed(2) + "," + ayStr
      );
      if (stitchRight) {
        stitchRight.setAttribute("x2", (curApexX + 2).toFixed(2));
        stitchRight.setAttribute("y2", ayStr);
      }
    }

    // Entrance Drop Animation from top (behind navbar)
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hasDropped = false;

    function triggerBadgeDrop() {
      if (hasDropped) return;
      hasDropped = true;
      if (prefersReducedMotion) return;
      y = -360;
      rotZ = -8;
      cardFlipper.style.transform = "translate3d(0, -360px, 0) rotateZ(-8deg)";
      renderLanyard(0, -360, -8);

      vy = 5;
      vRotZ = 2;
      startPhysics();
    }

    if (!prefersReducedMotion) {
      y = -360;
      rotZ = -8;
      cardFlipper.style.transform = "translate3d(0, -360px, 0) rotateZ(-8deg)";
      renderLanyard(0, -360, -8);

      // Listen for intro reveal event when curtains split
      window.addEventListener("reveal-hero", triggerBadgeDrop, { once: true });
      // Safety fallback in case intro overlay was removed or skipped
      window.setTimeout(triggerBadgeDrop, 7000);
    }

    function step() {
      if (!isDragging) {
        // Hooke's law spring: F = -k * displacement
        var fx = -STIFFNESS * x;
        var fy = -STIFFNESS * y;
        vx = (vx + fx) * DAMPING;
        vy = (vy + fy) * DAMPING;
        x += vx;
        y += vy;

        // Angular tilt spring
        var fRotZ = -ROT_STIFFNESS * rotZ;
        vRotZ = (vRotZ + fRotZ) * ROT_DAMPING;
        rotZ += vRotZ;

        // RotX spring to 0
        rotX += (0 - rotX) * 0.16;
      }

      // RotY spring (flip front/back: 0 or 180)
      var fRotY = -FLIP_STIFFNESS * (rotY - targetRotY);
      vRotY = (vRotY + fRotY) * FLIP_DAMPING;
      rotY += vRotY;

      // Apply 3D transform to card flipper
      cardFlipper.style.transform =
        "translate3d(" + x.toFixed(2) + "px, " + y.toFixed(2) + "px, 0) " +
        "rotateZ(" + rotZ.toFixed(2) + "deg) " +
        "rotateY(" + rotY.toFixed(2) + "deg) " +
        "rotateX(" + rotX.toFixed(2) + "deg)";

      var isFlipped = (Math.abs(rotY % 360) > 90 && Math.abs(rotY % 360) < 270);
      idBadge.classList.toggle("is-flipped", isFlipped);

      // Update the flexible lanyard ribbon
      renderLanyard(x, y, rotZ);

      // Check if settled to rest
      var atRest =
        !isDragging &&
        Math.abs(x) < 0.08 && Math.abs(vx) < 0.04 &&
        Math.abs(y) < 0.08 && Math.abs(vy) < 0.04 &&
        Math.abs(rotZ) < 0.08 && Math.abs(vRotZ) < 0.04 &&
        Math.abs(rotY - targetRotY) < 0.08 && Math.abs(vRotY) < 0.04;

      if (!atRest) {
        window.requestAnimationFrame(step);
      } else {
        x = 0; y = 0; vx = 0; vy = 0;
        rotZ = 0; vRotZ = 0;
        rotX = 0; rotY = targetRotY; vRotY = 0;
        cardFlipper.style.transform =
          "translate3d(0, 0, 0) rotateZ(0deg) rotateY(" + targetRotY + "deg) rotateX(0deg)";
        renderLanyard(0, 0, 0);
        isRunning = false;
      }
    }

    function startPhysics() {
      if (!isRunning) {
        isRunning = true;
        window.requestAnimationFrame(step);
      }
    }

    // Pointer Drag & Toss Events
    idBadge.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      measureLanyard();
      isDragging = true;
      idBadge.classList.add("is-dragging");
      try {
        idBadge.setPointerCapture(e.pointerId);
      } catch (err) {}

      startPointerX = e.clientX;
      startPointerY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      lastMoveTime = performance.now();
      pointerVelX = 0;
      pointerVelY = 0;
      totalDragDist = 0;

      vx = 0;
      vy = 0;
      vRotZ = 0;
      startPhysics();
    });

    window.addEventListener("pointermove", function (e) {
      if (!isDragging) return;

      var now = performance.now();
      var dt = Math.max(1, now - lastMoveTime);
      lastMoveTime = now;

      pointerVelX = ((e.clientX - lastPointerX) / dt) * 16.6;
      pointerVelY = ((e.clientY - lastPointerY) / dt) * 16.6;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      var rawDx = e.clientX - startPointerX;
      var rawDy = e.clientY - startPointerY;
      var dist = Math.hypot(rawDx, rawDy);
      totalDragDist = Math.max(totalDragDist, dist);

      // Free, lightweight rubber drag resistance (natural 1:1 feel near resting pos)
      var resistance = 1 / (1 + Math.max(0, dist - 70) * 0.0009);
      x = rawDx * resistance;
      y = rawDy * resistance;

      // Free swinging pendulum tilt & dynamic 3D perspective tilt
      rotZ = (x / 140) * 26;
      rotX = -(y / 180) * 16;

      startPhysics();
    });

    function endDrag(e) {
      if (!isDragging) return;
      isDragging = false;
      idBadge.classList.remove("is-dragging");

      try {
        idBadge.releasePointerCapture(e.pointerId);
      } catch (err) {}

      // If clicked/tapped with minimal movement, flip the card!
      if (totalDragDist < 8) {
        targetRotY = targetRotY === 0 ? 180 : 0;
      } else {
        // High-energy toss & release inertia
        vx = Math.max(-42, Math.min(42, pointerVelX * 0.82));
        vy = Math.max(-42, Math.min(42, pointerVelY * 0.82));
        vRotZ = vx * 0.5;
      }

      startPhysics();
    }

    function toggleFlip() {
      targetRotY = targetRotY === 0 ? 180 : 0;
      startPhysics();
    }

    idBadge.flipCard = toggleFlip;
    idBadge.setAttribute("tabindex", "0");
    idBadge.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });

    idBadge.addEventListener("pointerup", endDrag);
    idBadge.addEventListener("pointercancel", endDrag);
  })();

  /* ------------------------------------------------------------------------
     Intro Splash Animation (Hello! Professionals -> Center Split Reveal)
     ------------------------------------------------------------------------ */

  (function initIntroAnimation() {
    var introOverlay = document.getElementById("introOverlay");
    var introText = document.getElementById("introText");
    if (!introOverlay || !introText) return;

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var targetHash = window.location.hash;
    var hasSectionHash = !!(targetHash && targetHash !== "#top" && document.querySelector(targetHash));
    if (prefersReducedMotion || hasSectionHash) {
      document.body.classList.remove("intro-active");
      introOverlay.setAttribute("aria-hidden", "true");
      introOverlay.style.display = "none";
      window.dispatchEvent(new CustomEvent("reveal-hero"));
      return;
    }

    // Lock scrolling during intro without hiding scrollbar or shifting viewport layout width
    function preventScroll(e) {
      e.preventDefault();
    }
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });

    var phrase = "Hello! Professionals";
    var index = 0;
    var isDone = false;
    var timeouts = [];

    function clearAllTimeouts() {
      for (var i = 0; i < timeouts.length; i++) {
        clearTimeout(timeouts[i]);
      }
      timeouts = [];
    }

    function onKey(event) {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        if (event.key === " ") event.preventDefault();
        finishAndSplit();
      }
    }

    function finishAndSplit() {
      if (isDone) return;
      isDone = true;
      clearAllTimeouts();
      window.removeEventListener("keydown", onKey);
      introOverlay.setAttribute("aria-hidden", "true");

      // Step 1: Smoothly fade out handwriting words
      introOverlay.classList.add("is-fading");

      // Step 2: Split background (top slides up, bottom slides down)
      var splitTimer = window.setTimeout(function () {
        introOverlay.classList.add("is-split");

        // Step 3: Curtains have fully cleared screen -> now drop the ID badge!
        var cleanupTimer = window.setTimeout(function () {
          window.removeEventListener("wheel", preventScroll);
          window.removeEventListener("touchmove", preventScroll);
          document.body.classList.remove("intro-active");
          introOverlay.style.display = "none";

          // Full reveal is complete: now trigger the ID card entrance drop
          window.dispatchEvent(new CustomEvent("reveal-hero"));
        }, 680);
        timeouts.push(cleanupTimer);
      }, 260);
      timeouts.push(splitTimer);
    }

    // Click anywhere or press Escape / Enter / Space to skip
    introOverlay.addEventListener("click", finishAndSplit);
    window.addEventListener("keydown", onKey);

    // Step 0: Fluid handwriting letter-by-letter typing
    function typeNextChar() {
      if (isDone) return;
      if (index < phrase.length) {
        introText.textContent += phrase.charAt(index);
        index++;

        var char = phrase.charAt(index - 1);
        // Natural handwriting pacing with subtle jitter
        var delay = (char === "!" || char === " ") ? 80 : (36 + Math.random() * 22);
        var t = window.setTimeout(typeNextChar, delay);
        timeouts.push(t);
      } else {
        // Finished writing -> brief pause before reveal
        var waitT = window.setTimeout(function () {
          finishAndSplit();
        }, 750);
        timeouts.push(waitT);
      }
    }

    // Wait briefly for preloaded Caveat font before writing first character
    function startTypingWhenFontReady() {
      if (document.fonts && document.fonts.load) {
        Promise.race([
          document.fonts.load('700 32px Caveat'),
          new Promise(function (resolve) { window.setTimeout(resolve, 250); })
        ]).then(function () {
          if (!isDone) {
            var t = window.setTimeout(typeNextChar, 90);
            timeouts.push(t);
          }
        }).catch(function () {
          if (!isDone) {
            var t = window.setTimeout(typeNextChar, 90);
            timeouts.push(t);
          }
        });
      } else {
        var startT = window.setTimeout(typeNextChar, 120);
        timeouts.push(startT);
      }
    }

    startTypingWhenFontReady();
  })();

  /* ------------------------------------------------------------------------
     AI Support Chatbot Overlay
     ------------------------------------------------------------------------ */

  (function initChatbot() {
    var widget = document.getElementById("chatbotWidget");
    var panel = document.getElementById("chatbotPanel");
    var launcher = document.getElementById("chatbotLauncher");
    var launcherAvatar = document.getElementById("chatbotLauncherAvatar");
    var greetingEl = document.getElementById("chatbotGreeting");
    var closeBtn = document.getElementById("chatbotClose");
    var clearBtn = document.getElementById("chatbotClear");
    var messagesEl = document.getElementById("chatbotMessages");
    var promptsEl = document.getElementById("chatbotPrompts");
    var form = document.getElementById("chatbotForm");
    var input = document.getElementById("chatbotInput");
    var sendBtn = document.getElementById("chatbotSend");
    var statusEl = document.getElementById("chatbotStatus");
    var statusTextEl = document.getElementById("chatbotStatusText");

    if (!widget || !panel || !launcher || !messagesEl || !form || !input || !sendBtn) return;

    var DEFAULT_API_BASE_URL = "https://mrhit.go.altare.global";
    var THREAD_STORAGE_KEY = "mr_hit_thread_id";
    var REQUEST_TIMEOUT_MS = 90000;
    var HEALTH_TIMEOUT_MS = 15000;
    var GREETING_SHOW_MS = 2000;
    var GREETING_GAP_MS = 30000;
    var IDLE_AVATAR_SRC = "./public/mrhit-idle.gif";
    var WORKING_AVATAR_SRC = "./public/mrhit-working.gif";

    var workingAvatarPreload = new Image();
    workingAvatarPreload.src = WORKING_AVATAR_SRC;

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var promptChips = promptsEl
      ? Array.prototype.slice.call(promptsEl.querySelectorAll("[data-chat-prompt]"))
      : [];

    var isOpen = false;
    var isReplying = false;
    var closeTimer = null;
    var activeRequestController = null;
    var activeHealthController = null;
    var healthEpoch = 0;
    var conversationEpoch = 0;
    var memoryThreadId = "";
    var greetingTimer = null;
    var greetingStarted = false;

    function getApiBaseUrl() {
      var globalConfigUrl =
        window.PORTFOLIO_CHAT_CONFIG &&
        typeof window.PORTFOLIO_CHAT_CONFIG.apiUrl === "string"
          ? window.PORTFOLIO_CHAT_CONFIG.apiUrl
          : "";
      var envObject = window.__ENV__ || {};
      var windowEnvUrl =
        envObject.VITE_API_URL ||
        envObject.NEXT_PUBLIC_API_URL ||
        window.VITE_API_URL ||
        window.NEXT_PUBLIC_API_URL ||
        "";
      var processEnvUrl =
        typeof process !== "undefined" &&
        process &&
        process.env &&
        (process.env.VITE_API_URL || process.env.NEXT_PUBLIC_API_URL)
          ? (process.env.VITE_API_URL || process.env.NEXT_PUBLIC_API_URL)
          : "";
      var metaEl = document.querySelector('meta[name="mr-hit-api-url"]');
      var metaUrl = metaEl ? (metaEl.getAttribute("content") || "") : "";
      var attrUrl = widget.getAttribute("data-api-url") || "";

      var resolved = (
        globalConfigUrl ||
        windowEnvUrl ||
        processEnvUrl ||
        metaUrl ||
        attrUrl ||
        DEFAULT_API_BASE_URL
      ).trim();

      return resolved.replace(/\/+$/, "");
    }

    function generateThreadId() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0;
        var v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    }

    function readStoredThreadId() {
      try {
        return window.sessionStorage.getItem(THREAD_STORAGE_KEY) || "";
      } catch (err) {
        return memoryThreadId;
      }
    }

    function writeStoredThreadId(id) {
      memoryThreadId = id;
      try {
        window.sessionStorage.setItem(THREAD_STORAGE_KEY, id);
      } catch (err) {
        // Ignore storage errors in restricted contexts
      }
    }

    function getOrCreateThreadId() {
      var existing = readStoredThreadId().trim();
      if (existing) {
        memoryThreadId = existing;
        return existing;
      }
      var freshId = generateThreadId();
      writeStoredThreadId(freshId);
      return freshId;
    }

    function resetThreadId() {
      var freshId = generateThreadId();
      writeStoredThreadId(freshId);
      return freshId;
    }

    function isLoopbackApiUrl(url) {
      return /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(String(url || "").trim());
    }

    function isLocalOrigin() {
      var host = (window.location && window.location.hostname) || "";
      return !host || host === "localhost" || host === "127.0.0.1" || host === "::1";
    }

    function shouldSkipBackgroundHealthProbe() {
      return !isLocalOrigin() && isLoopbackApiUrl(getApiBaseUrl());
    }

    function setHealthStatus(state) {
      if (!statusEl || !statusTextEl) return;
      statusEl.classList.toggle("is-offline", state === "offline");
      if (state === "online") {
        statusTextEl.textContent = "ONLINE";
      } else if (state === "offline") {
        statusTextEl.textContent = "OFFLINE";
      } else {
        statusTextEl.textContent = "CHECKING...";
      }
    }

    function checkBackendHealth(forceChecking) {
      var apiBaseUrl = getApiBaseUrl();
      healthEpoch += 1;
      var currentHealthEpoch = healthEpoch;

      if (activeHealthController) {
        activeHealthController.abort();
        activeHealthController = null;
      }

      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timeoutId = controller
        ? window.setTimeout(function () { controller.abort(); }, HEALTH_TIMEOUT_MS)
        : null;

      activeHealthController = controller;

      if (forceChecking || (statusTextEl && statusTextEl.textContent !== "ONLINE")) {
        setHealthStatus("checking");
      }

      return fetch(apiBaseUrl + "/health", {
        method: "GET",
        cache: "no-store",
        headers: { "Accept": "application/json" },
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error("Health HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (currentHealthEpoch !== healthEpoch) return false;
          if (data && data.health === "200 OK") {
            setHealthStatus("online");
            return true;
          }
          setHealthStatus("offline");
          return false;
        })
        .catch(function (err) {
          if (currentHealthEpoch !== healthEpoch) return false;
          if (err && err.name === "AbortError" && activeHealthController !== controller) {
            return false;
          }
          setHealthStatus("offline");
          return false;
        })
        .finally(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
          if (activeHealthController === controller) {
            activeHealthController = null;
          }
        });
    }

    function formatTime() {
      try {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      } catch (err) {
        return "NOW";
      }
    }

    function scrollToBottom() {
      if (!isOpen || panel.hidden) return;
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function updateSendState() {
      sendBtn.disabled = isReplying || !input.value.trim();
      promptChips.forEach(function (chip) {
        chip.disabled = isReplying;
      });
    }

    function autoResizeInput() {
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 96) + "px";
      updateSendState();
    }

    function createArrowIcon(kind) {
      var ns = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("width", "12");
      svg.setAttribute("height", "12");
      svg.setAttribute("fill", "none");
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.9");
      svg.setAttribute("stroke-linecap", "square");
      svg.setAttribute("stroke-linejoin", "miter");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", "chatbot-action-icon");

      if (kind === "down") {
        var p1 = document.createElementNS(ns, "path");
        p1.setAttribute("d", "M8 3v9.5");
        var p2 = document.createElementNS(ns, "path");
        p2.setAttribute("d", "m4 9 4 4 4-4");
        svg.appendChild(p1);
        svg.appendChild(p2);
      } else {
        var d1 = document.createElementNS(ns, "path");
        d1.setAttribute("d", "M4.5 11.5 11.5 4.5");
        var d2 = document.createElementNS(ns, "path");
        d2.setAttribute("d", "M5.5 4.5h6v6");
        svg.appendChild(d1);
        svg.appendChild(d2);
      }
      return svg;
    }

    function createActionElement(action, messageWrapper) {
      if (action.type === "retry") {
        var retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "chatbot-action-btn";
        retryBtn.textContent = action.label || "Retry";
        retryBtn.addEventListener("click", function () {
          if (isReplying) return;
          if (messageWrapper && messageWrapper.parentNode) {
            messageWrapper.parentNode.removeChild(messageWrapper);
          }
          dispatchChatRequest(action.prompt);
        });
        return retryBtn;
      }

      if (action.type === "copy") {
        var copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "chatbot-action-btn";
        copyBtn.textContent = action.label;
        copyBtn.addEventListener("click", function () {
          var value = action.value || "vishalulagu@gmail.com";
          writeClipboard(value)
            .then(function () {
              copyBtn.textContent = "COPIED ✓";
              showToast("EMAIL COPIED TO CLIPBOARD");
              window.setTimeout(function () {
                copyBtn.textContent = action.label;
              }, 1600);
            })
            .catch(function () {
              showToast("COPY FAILED — EMAIL: " + value);
            });
        });
        return copyBtn;
      }

      if (action.type === "prompt") {
        var promptBtn = document.createElement("button");
        promptBtn.type = "button";
        promptBtn.className = "chatbot-action-btn";
        promptBtn.textContent = action.label;
        promptBtn.addEventListener("click", function () {
          submitUserMessage(action.prompt || action.label);
        });
        return promptBtn;
      }

      var link = document.createElement("a");
      link.className = "chatbot-action-btn";
      link.href = action.href;
      link.appendChild(document.createTextNode(action.label));

      var iconKind = action.icon || (action.type === "external" ? "up-right" : (action.type === "download" ? "down" : ""));
      if (iconKind) {
        link.appendChild(createArrowIcon(iconKind));
      }

      if (action.type === "external") {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else if (action.type === "download") {
        link.setAttribute("download", action.filename || "VISHAL_Resume.pdf");
      } else if (action.type === "anchor") {
        link.addEventListener("click", function () {
          if (window.innerWidth <= 560) {
            setOpen(false, false);
          }
        });
      }

      return link;
    }

    function isSafeMarkdownUrl(rawUrl) {
      var trimmed = String(rawUrl || "").trim();
      if (!trimmed) return false;
      if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return true;
      if (trimmed.charAt(0) === "#" || trimmed.slice(0, 2) === "./") return true;
      if (trimmed.charAt(0) === "/" && trimmed.charAt(1) !== "/") return true;
      return false;
    }

    function appendInlineMarkdown(parent, text, inLink) {
      var str = String(text || "");
      var i = 0;
      var textBuf = "";

      function flushText() {
        if (textBuf) {
          parent.appendChild(document.createTextNode(textBuf));
          textBuf = "";
        }
      }

      while (i < str.length) {
        var rest = str.slice(i);

        // 0. Explicit HTML line break inside Markdown (e.g. inside table cells)
        if (str.charAt(i) === "<") {
          var brMatch = rest.match(/^<br\s*\/?>/i);
          if (brMatch) {
            flushText();
            parent.appendChild(document.createElement("br"));
            i += brMatch[0].length;
            continue;
          }
        }

        // 1. Inline code: `code`
        if (str.charAt(i) === "`") {
          var codeMatch = rest.match(/^`([^`\n]+)`/);
          if (codeMatch) {
            flushText();
            var codeEl = document.createElement("code");
            codeEl.className = "chatbot-inline-code";
            codeEl.textContent = codeMatch[1];
            parent.appendChild(codeEl);
            i += codeMatch[0].length;
            continue;
          }
        }

        // 2. Markdown link: [label](url)
        if (!inLink && str.charAt(i) === "[") {
          var linkMatch = rest.match(/^\[([^\]]+)\]\(([^)\s]+)\)/);
          if (linkMatch) {
            var labelText = linkMatch[1];
            var hrefUrl = linkMatch[2];
            if (isSafeMarkdownUrl(hrefUrl)) {
              flushText();
              var a = document.createElement("a");
              a.className = "chatbot-md-link";
              a.href = hrefUrl;
              if (/^https?:/i.test(hrefUrl)) {
                a.target = "_blank";
                a.rel = "noopener noreferrer";
              }
              appendInlineMarkdown(a, labelText, true);
              parent.appendChild(a);
              i += linkMatch[0].length;
              continue;
            }
          }
        }

        // 3. Bare http(s) URL
        if (!inLink && (rest.slice(0, 7) === "http://" || rest.slice(0, 8) === "https://")) {
          var urlMatch = rest.match(/^https?:\/\/[^\s<>()]+/);
          if (urlMatch) {
            var cleanUrl = urlMatch[0].replace(/[.,;:!?]+$/, "");
            if (isSafeMarkdownUrl(cleanUrl)) {
              flushText();
              var autoA = document.createElement("a");
              autoA.className = "chatbot-md-link";
              autoA.href = cleanUrl;
              autoA.target = "_blank";
              autoA.rel = "noopener noreferrer";
              autoA.textContent = cleanUrl;
              parent.appendChild(autoA);
              i += cleanUrl.length;
              continue;
            }
          }
        }

        // 4. Bold + Italic: ***text*** or ___text___
        if (rest.slice(0, 3) === "***") {
          var biStar = rest.match(/^\*\*\*([^*\n]+?)\*\*\*/);
          if (biStar) {
            flushText();
            var strongBI = document.createElement("strong");
            var emBI = document.createElement("em");
            appendInlineMarkdown(emBI, biStar[1], inLink);
            strongBI.appendChild(emBI);
            parent.appendChild(strongBI);
            i += biStar[0].length;
            continue;
          }
        }

        // 5. Bold: **text** or __text__ (with word-boundary guard for underscores)
        if (rest.slice(0, 2) === "**") {
          var boldStar = rest.match(/^\*\*([^*\n]+?)\*\*/);
          if (boldStar) {
            flushText();
            var strongEl = document.createElement("strong");
            appendInlineMarkdown(strongEl, boldStar[1], inLink);
            parent.appendChild(strongEl);
            i += boldStar[0].length;
            continue;
          }
        }

        if (rest.slice(0, 2) === "__" && (i === 0 || !/[a-zA-Z0-9]/.test(str.charAt(i - 1)))) {
          var boldUnder = rest.match(/^__([^_\n]+?)__(?![a-zA-Z0-9])/);
          if (boldUnder) {
            flushText();
            var strongUnder = document.createElement("strong");
            appendInlineMarkdown(strongUnder, boldUnder[1], inLink);
            parent.appendChild(strongUnder);
            i += boldUnder[0].length;
            continue;
          }
        }

        // 6. Strikethrough: ~~text~~
        if (rest.slice(0, 2) === "~~") {
          var delMatch = rest.match(/^~~([^~\n]+?)~~/);
          if (delMatch) {
            flushText();
            var delEl = document.createElement("del");
            appendInlineMarkdown(delEl, delMatch[1], inLink);
            parent.appendChild(delEl);
            i += delMatch[0].length;
            continue;
          }
        }

        // 7. Italic: *text* or _text_
        if (str.charAt(i) === "*" && str.charAt(i + 1) !== "*") {
          var emStar = rest.match(/^\*([^\s*](?:[^*\n]*?[^\s*])?)\*/);
          if (emStar) {
            flushText();
            var emEl = document.createElement("em");
            appendInlineMarkdown(emEl, emStar[1], inLink);
            parent.appendChild(emEl);
            i += emStar[0].length;
            continue;
          }
        }

        if (str.charAt(i) === "_" && str.charAt(i + 1) !== "_" && (i === 0 || !/[a-zA-Z0-9]/.test(str.charAt(i - 1)))) {
          var emUnder = rest.match(/^_([^\s_](?:[^_\n]*?[^\s_])?)_(?![a-zA-Z0-9])/);
          if (emUnder) {
            flushText();
            var emUnderEl = document.createElement("em");
            appendInlineMarkdown(emUnderEl, emUnder[1], inLink);
            parent.appendChild(emUnderEl);
            i += emUnder[0].length;
            continue;
          }
        }

        textBuf += str.charAt(i);
        i += 1;
      }

      flushText();
    }

    function splitTableRow(line) {
      var trimmed = String(line || "").trim();
      if (!trimmed || trimmed.indexOf("|") === -1) return null;

      if (trimmed.charAt(0) === "|") {
        trimmed = trimmed.slice(1);
      }
      if (trimmed.length > 0 && trimmed.charAt(trimmed.length - 1) === "|") {
        var backslashes = 0;
        for (var b = trimmed.length - 2; b >= 0 && trimmed.charAt(b) === "\\"; b -= 1) {
          backslashes += 1;
        }
        if (backslashes % 2 === 0) {
          trimmed = trimmed.slice(0, -1);
        }
      }

      var cells = [];
      var current = "";
      var inCode = false;
      var i = 0;

      while (i < trimmed.length) {
        var ch = trimmed.charAt(i);
        if (ch === "\\" && i + 1 < trimmed.length && trimmed.charAt(i + 1) === "|") {
          current += "|";
          i += 2;
          continue;
        }
        if (ch === "`") {
          if (inCode) {
            inCode = false;
          } else if (trimmed.indexOf("`", i + 1) !== -1) {
            inCode = true;
          }
          current += ch;
          i += 1;
          continue;
        }
        if (ch === "|" && !inCode) {
          cells.push(current.trim());
          current = "";
          i += 1;
          continue;
        }
        current += ch;
        i += 1;
      }

      cells.push(current.trim());
      return cells;
    }

    function parseTableAlignments(line) {
      var trimmed = String(line || "").trim();
      if (!trimmed || trimmed.indexOf("|") === -1) return null;
      var cells = splitTableRow(trimmed);
      if (!cells || !cells.length) return null;

      var alignments = [];
      for (var i = 0; i < cells.length; i += 1) {
        var cell = cells[i];
        if (!/^:?-{1,}:?$/.test(cell)) {
          return null;
        }
        var startsColon = cell.charAt(0) === ":";
        var endsColon = cell.charAt(cell.length - 1) === ":";
        if (startsColon && endsColon) {
          alignments.push("center");
        } else if (endsColon) {
          alignments.push("right");
        } else if (startsColon) {
          alignments.push("left");
        } else {
          alignments.push("");
        }
      }
      return alignments;
    }

    function isTableStart(lines, idx) {
      if (!lines || idx + 1 >= lines.length) return false;
      var headerCells = splitTableRow(lines[idx]);
      if (!headerCells || !headerCells.length) return false;
      var alignments = parseTableAlignments(lines[idx + 1]);
      return !!(alignments && alignments.length === headerCells.length);
    }

    function isBlockStarter(line, idx, lines) {
      return (
        /^```/.test(line) ||
        /^#{1,6}\s+/.test(line) ||
        /^(?:---+|___+|\*\*\*+)\s*$/.test(line) ||
        /^>\s?/.test(line) ||
        /^\s*[-*+]\s+/.test(line) ||
        /^\s*\d+[.)]\s+/.test(line) ||
        (lines ? isTableStart(lines, idx) : false)
      );
    }

    function renderMarkdownInto(container, markdownText) {
      var lines = String(markdownText || "").replace(/\r\n?/g, "\n").split("\n");
      var idx = 0;

      while (idx < lines.length) {
        var line = lines[idx];

        if (!line.trim()) {
          idx += 1;
          continue;
        }

        // Fenced code block
        if (/^```/.test(line)) {
          idx += 1;
          var codeLines = [];
          while (idx < lines.length && !/^```\s*$/.test(lines[idx])) {
            codeLines.push(lines[idx]);
            idx += 1;
          }
          if (idx < lines.length && /^```\s*$/.test(lines[idx])) {
            idx += 1;
          }
          var pre = document.createElement("pre");
          pre.className = "chatbot-code-block";
          var code = document.createElement("code");
          code.textContent = codeLines.join("\n");
          pre.appendChild(code);
          container.appendChild(pre);
          continue;
        }

        // Heading
        var headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
        if (headingMatch) {
          var h = document.createElement("h4");
          h.className = "chatbot-md-h";
          appendInlineMarkdown(h, headingMatch[2].trim());
          container.appendChild(h);
          idx += 1;
          continue;
        }

        // Horizontal rule
        if (/^(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
          var hr = document.createElement("hr");
          hr.className = "chatbot-md-hr";
          container.appendChild(hr);
          idx += 1;
          continue;
        }

        // Blockquote
        if (/^>\s?/.test(line)) {
          var quoteLines = [];
          while (idx < lines.length && /^>\s?/.test(lines[idx])) {
            quoteLines.push(lines[idx].replace(/^>\s?/, ""));
            idx += 1;
          }
          var bq = document.createElement("blockquote");
          bq.className = "chatbot-md-quote";
          var qp = document.createElement("p");
          appendInlineMarkdown(qp, quoteLines.join("\n").trim());
          bq.appendChild(qp);
          container.appendChild(bq);
          continue;
        }

        // Unordered list
        if (/^\s*[-*+]\s+/.test(line)) {
          var ul = document.createElement("ul");
          while (idx < lines.length && /^\s*[-*+]\s+/.test(lines[idx])) {
            var ulItemText = lines[idx].replace(/^\s*[-*+]\s+/, "");
            idx += 1;
            var ulLi = document.createElement("li");
            appendInlineMarkdown(ulLi, ulItemText);
            ul.appendChild(ulLi);
          }
          container.appendChild(ul);
          continue;
        }

        // Ordered list
        if (/^\s*\d+[.)]\s+/.test(line)) {
          var ol = document.createElement("ol");
          ol.className = "chatbot-md-ol";
          while (idx < lines.length && /^\s*\d+[.)]\s+/.test(lines[idx])) {
            var olItemText = lines[idx].replace(/^\s*\d+[.)]\s+/, "");
            idx += 1;
            var olLi = document.createElement("li");
            appendInlineMarkdown(olLi, olItemText);
            ol.appendChild(olLi);
          }
          container.appendChild(ol);
          continue;
        }

        // Markdown table (header row + delimiter row + body rows)
        if (isTableStart(lines, idx)) {
          var headerCells = splitTableRow(lines[idx]);
          var alignments = parseTableAlignments(lines[idx + 1]);
          idx += 2;

          var tableWrap = document.createElement("div");
          tableWrap.className = "chatbot-table-wrap";

          var table = document.createElement("table");
          table.className = "chatbot-md-table";

          var thead = document.createElement("thead");
          var headRow = document.createElement("tr");
          headerCells.forEach(function (cellText, colIdx) {
            var th = document.createElement("th");
            th.setAttribute("scope", "col");
            if (alignments[colIdx]) {
              th.style.textAlign = alignments[colIdx];
            }
            appendInlineMarkdown(th, cellText);
            headRow.appendChild(th);
          });
          thead.appendChild(headRow);
          table.appendChild(thead);

          var tbody = document.createElement("tbody");
          while (idx < lines.length && lines[idx].trim()) {
            if (/^```/.test(lines[idx]) ||
                /^#{1,6}\s+/.test(lines[idx]) ||
                /^(?:---+|___+|\*\*\*+)\s*$/.test(lines[idx]) ||
                /^>\s?/.test(lines[idx]) ||
                /^\s*[-*+]\s+/.test(lines[idx]) ||
                /^\s*\d+[.)]\s+/.test(lines[idx])) {
              break;
            }
            var rowCells = splitTableRow(lines[idx]);
            if (!rowCells) break;

            var tr = document.createElement("tr");
            for (var c = 0; c < alignments.length; c += 1) {
              var td = document.createElement("td");
              if (alignments[c]) {
                td.style.textAlign = alignments[c];
              }
              var value = c < rowCells.length ? rowCells[c] : "";
              if (value) {
                appendInlineMarkdown(td, value);
              }
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
            idx += 1;
          }

          if (tbody.childNodes.length) {
            table.appendChild(tbody);
          }

          tableWrap.appendChild(table);
          container.appendChild(tableWrap);
          continue;
        }

        // Paragraph
        var paraLines = [];
        while (idx < lines.length && lines[idx].trim() && !isBlockStarter(lines[idx], idx, lines)) {
          paraLines.push(lines[idx]);
          idx += 1;
        }
        var p = document.createElement("p");
        appendInlineMarkdown(p, paraLines.join("\n"));
        container.appendChild(p);
      }
    }

    function populateBubble(bubble, payload, wrapper) {
      if (typeof payload === "string") {
        var pSingle = document.createElement("p");
        pSingle.textContent = payload;
        bubble.appendChild(pSingle);
        return;
      }

      if (typeof payload.markdown === "string" && payload.markdown.trim()) {
        renderMarkdownInto(bubble, payload.markdown);
      } else if (Array.isArray(payload.paragraphs)) {
        payload.paragraphs.forEach(function (text) {
          if (!text) return;
          var p = document.createElement("p");
          p.textContent = text;
          bubble.appendChild(p);
        });
      }

      if (Array.isArray(payload.bullets) && payload.bullets.length) {
        var ul = document.createElement("ul");
        payload.bullets.forEach(function (item) {
          var li = document.createElement("li");
          if (typeof item === "string") {
            li.textContent = item;
          } else {
            if (item.label) {
              var strong = document.createElement("strong");
              strong.textContent = item.label + ": ";
              li.appendChild(strong);
            }
            li.appendChild(document.createTextNode(item.text || ""));
          }
          ul.appendChild(li);
        });
        bubble.appendChild(ul);
      }

      if (Array.isArray(payload.actions) && payload.actions.length) {
        var actionsWrap = document.createElement("div");
        actionsWrap.className = "chatbot-msg-actions";
        payload.actions.forEach(function (action) {
          actionsWrap.appendChild(createActionElement(action, wrapper));
        });
        bubble.appendChild(actionsWrap);
      }
    }

    function appendMessage(sender, payload) {
      var wrapper = document.createElement("div");
      wrapper.className = "chatbot-msg chatbot-msg--" + sender;

      var meta = document.createElement("div");
      meta.className = "chatbot-msg-meta";
      var senderLabel = sender === "user" ? "YOU" : (sender === "error" ? "MR.HIT · ERROR" : "MR.HIT");
      meta.textContent = senderLabel + " · " + formatTime();
      wrapper.appendChild(meta);

      var bubble = document.createElement("div");
      bubble.className = "chatbot-bubble";
      populateBubble(bubble, payload, wrapper);

      wrapper.appendChild(bubble);
      messagesEl.appendChild(wrapper);
      scrollToBottom();
      return wrapper;
    }

    function createTypingDots() {
      var dots = document.createElement("div");
      dots.className = "chatbot-typing";
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));
      return dots;
    }

    function createPendingBotMessage() {
      var wrapper = document.createElement("div");
      wrapper.className = "chatbot-msg chatbot-msg--bot";

      var meta = document.createElement("div");
      meta.className = "chatbot-msg-meta";
      meta.textContent = "MR.HIT · " + formatTime();
      wrapper.appendChild(meta);

      var bubble = document.createElement("div");
      bubble.className = "chatbot-bubble";
      bubble.appendChild(createTypingDots());

      wrapper.appendChild(bubble);
      messagesEl.appendChild(wrapper);
      scrollToBottom();

      return {
        wrapper: wrapper,
        meta: meta,
        bubble: bubble
      };
    }

    function renderBubbleContent(wrapper, meta, bubble, sender, payload) {
      wrapper.className = "chatbot-msg chatbot-msg--" + sender;
      meta.textContent = (sender === "error" ? "MR.HIT · ERROR" : "MR.HIT") + " · " + formatTime();
      bubble.innerHTML = "";
      populateBubble(bubble, payload, wrapper);
      scrollToBottom();
    }

    function buildHttpError(res) {
      return res.text().then(function (errText) {
        var detail = "";
        try {
          var errJson = JSON.parse(errText);
          detail = errJson.detail || errJson.message || errJson.error || "";
        } catch (parseErr) {
          detail = errText;
        }
        var apiErr = new Error(
          detail
            ? "API error (" + res.status + "): " + String(detail).trim()
            : "API error (HTTP " + res.status + ")"
        );
        apiErr.isHttpError = true;
        if (res.status === 502 || res.status === 503 || res.status === 504) {
          apiErr.isNetworkError = true;
          setHealthStatus("offline");
        }
        return apiErr;
      });
    }

    function normalizeRequestError(err, timedOut, apiBaseUrl) {
      if (err && err.isStreamErrorEvent) return err;
      if (err && err.name === "AbortError") {
        if (timedOut) {
          var timeoutErr = new Error(
            "Request timed out while waiting for Mr.HIT. Please try again."
          );
          timeoutErr.isTimeout = true;
          return timeoutErr;
        }
        return err;
      }
      if (!err || !err.isHttpError) {
        setHealthStatus("offline");
        var netErr = new Error(
          "Unable to reach Mr.HIT at " + apiBaseUrl + ". Make sure the FastAPI server is running."
        );
        netErr.isNetworkError = true;
        return netErr;
      }
      return err;
    }

    function streamChatReply(prompt, threadId, callbacks) {
      var apiBaseUrl = getApiBaseUrl();
      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timedOut = false;
      var timeoutId = null;

      function refreshTimeout() {
        if (timeoutId) window.clearTimeout(timeoutId);
        if (!controller) return;
        timeoutId = window.setTimeout(function () {
          timedOut = true;
          controller.abort();
        }, REQUEST_TIMEOUT_MS);
      }

      activeRequestController = controller;
      refreshTimeout();

      return fetch(apiBaseUrl + "/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "text/event-stream, application/json"
        },
        body: JSON.stringify({
          prompt: prompt,
          thread_id: threadId
        }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) {
            return buildHttpError(res).then(function (apiErr) {
              throw apiErr;
            });
          }
          if (!res.body || typeof res.body.getReader !== "function") {
            throw new Error("Streaming response body is unavailable.");
          }

          var reader = res.body.getReader();
          var decoder = typeof TextDecoder === "function" ? new TextDecoder("utf-8") : null;
          if (!decoder) {
            throw new Error("TextDecoder is unavailable.");
          }

          var buffer = "";
          var fullText = "";
          var receivedAnyToken = false;
          var streamDone = false;

          function processEventBlock(block) {
            if (!block) return;
            var lines = block.split(/\r?\n/);
            for (var i = 0; i < lines.length; i += 1) {
              var line = lines[i];
              if (!line || line.charAt(0) === ":") continue;
              if (line.indexOf("data:") !== 0) continue;

              var rawJson = line.slice(5).trim();
              if (!rawJson || rawJson === "[DONE]") continue;

              var evt;
              try {
                evt = JSON.parse(rawJson);
              } catch (parseErr) {
                continue;
              }
              if (!evt || typeof evt !== "object") continue;

              if (typeof evt.error === "string") {
                var sseErr = new Error(evt.error || "Something went wrong while contacting Mr.HIT.");
                sseErr.isStreamErrorEvent = true;
                throw sseErr;
              }

              if (typeof evt.token === "string" && evt.token.length > 0) {
                setHealthStatus("online");
                receivedAnyToken = true;
                fullText += evt.token;
                if (typeof callbacks.onToken === "function") {
                  callbacks.onToken(evt.token, fullText);
                }
              }

              if (evt.done === true) {
                streamDone = true;
                setHealthStatus("online");
                if (typeof callbacks.onDone === "function") {
                  callbacks.onDone(fullText);
                }
                return;
              }
            }
          }

          function pump() {
            return reader.read().then(function (result) {
              if (typeof callbacks.shouldAbort === "function" && callbacks.shouldAbort()) {
                return reader.cancel().catch(function () {});
              }

              if (result.value) {
                refreshTimeout();
                buffer += decoder.decode(result.value, { stream: true });
                var events = buffer.split(/\r?\n\r?\n/);
                buffer = events.pop() || "";
                for (var j = 0; j < events.length; j += 1) {
                  processEventBlock(events[j]);
                  if (streamDone) break;
                }
              }

              if (streamDone) {
                if (result.done) return;
                // Allow the server a brief moment to close the HTTP stream naturally after {"done": true}
                // so Chrome DevTools records a clean 200 completion instead of net::ERR_ABORTED.
                return new Promise(function (resolve) {
                  var drainTimer = window.setTimeout(function () {
                    reader.cancel().catch(function () {}).then(resolve);
                  }, 300);
                  reader.read().then(function (tailResult) {
                    window.clearTimeout(drainTimer);
                    if (tailResult && !tailResult.done) {
                      return reader.cancel().catch(function () {}).then(resolve);
                    }
                    resolve();
                  }).catch(function () {
                    window.clearTimeout(drainTimer);
                    resolve();
                  });
                });
              }

              if (result.done) {
                buffer += decoder.decode();
                if (buffer.trim()) {
                  var tailEvents = buffer.split(/\r?\n\r?\n/);
                  for (var k = 0; k < tailEvents.length; k += 1) {
                    processEventBlock(tailEvents[k]);
                    if (streamDone) break;
                  }
                }
                if (!receivedAnyToken) {
                  throw new Error("Stream ended before any token arrived.");
                }
                if (!streamDone) {
                  streamDone = true;
                  setHealthStatus("online");
                  if (typeof callbacks.onDone === "function") {
                    callbacks.onDone(fullText);
                  }
                }
                return;
              }

              return pump();
            });
          }

          return pump().catch(function (streamErr) {
            return reader.cancel().catch(function () {}).then(function () {
              throw streamErr;
            });
          });
        })
        .catch(function (err) {
          throw normalizeRequestError(err, timedOut, apiBaseUrl);
        })
        .finally(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
          if (activeRequestController === controller) {
            activeRequestController = null;
          }
        });
    }

    function requestChatReply(prompt, threadId) {
      var apiBaseUrl = getApiBaseUrl();
      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timedOut = false;
      var timeoutId = controller
        ? window.setTimeout(function () {
            timedOut = true;
            controller.abort();
          }, REQUEST_TIMEOUT_MS)
        : null;

      activeRequestController = controller;

      return fetch(apiBaseUrl + "/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt,
          thread_id: threadId
        }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) {
            return buildHttpError(res).then(function (apiErr) {
              throw apiErr;
            });
          }
          return res.json();
        })
        .then(function (data) {
          var replyText = data && typeof data.response === "string"
            ? data.response.trim()
            : "";

          if (!replyText) {
            var emptyErr = new Error("Received an empty or invalid response from Mr.HIT.");
            emptyErr.isHttpError = true;
            throw emptyErr;
          }

          setHealthStatus("online");

          return { markdown: replyText };
        })
        .catch(function (err) {
          throw normalizeRequestError(err, timedOut, apiBaseUrl);
        })
        .finally(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
          if (activeRequestController === controller) {
            activeRequestController = null;
          }
        });
    }

    function renderWelcome() {
      messagesEl.innerHTML = "";
      appendMessage("bot", {
        paragraphs: [
          "Hi! I'm Mr.HIT, Vishal's AI Portfolio Assistant. Ask me about his AI agents, n8n automation work, technical skills, education, or resume."
        ],
        actions: [
          { label: "View Projects", type: "anchor", href: "#projects" },
          { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" }
        ]
      });
    }

    function setLauncherWorking(working) {
      launcher.classList.toggle("is-working", !!working);
      if (launcherAvatar) {
        var targetSrc = working ? WORKING_AVATAR_SRC : IDLE_AVATAR_SRC;
        if (launcherAvatar.getAttribute("src") !== targetSrc) {
          launcherAvatar.setAttribute("src", targetSrc);
        }
      }
    }

    function dispatchChatRequest(query) {
      var threadId = getOrCreateThreadId();
      var currentEpoch = conversationEpoch;
      var pending = createPendingBotMessage();
      var streamP = null;
      var streamedText = "";
      var hasTokens = false;
      var didFinish = false;

      isReplying = true;
      setLauncherWorking(true);
      messagesEl.setAttribute("aria-busy", "true");
      updateSendState();

      function appendStreamToken(token) {
        if (!streamP) {
          pending.bubble.innerHTML = "";
          streamP = document.createElement("p");
          streamP.className = "chatbot-stream-text";
          streamP.style.whiteSpace = "pre-wrap";
          pending.bubble.appendChild(streamP);
        }
        streamP.appendChild(document.createTextNode(token));
        scrollToBottom();
      }

      function renderFinalBotMarkdown(text) {
        if (didFinish) return;
        didFinish = true;
        var clean = String(text || "").trim();
        renderBubbleContent(
          pending.wrapper,
          pending.meta,
          pending.bubble,
          "bot",
          clean ? { markdown: clean } : { paragraphs: ["No response received."] }
        );
      }

      function handleFailure(err, retryPrompt) {
        if (currentEpoch !== conversationEpoch) return;
        if (err && err.name === "AbortError" && !err.isTimeout) return;

        if (err && err.isStreamErrorEvent) {
          var errMsg = err.message || "Something went wrong while contacting Mr.HIT.";
          if (hasTokens && streamedText.trim()) {
            renderFinalBotMarkdown(streamedText);
            var errNote = document.createElement("p");
            errNote.textContent = errMsg;
            pending.bubble.appendChild(errNote);
            scrollToBottom();
          } else {
            renderBubbleContent(pending.wrapper, pending.meta, pending.bubble, "bot", {
              paragraphs: [errMsg]
            });
          }
          return;
        }

        if (hasTokens && streamedText.trim()) {
          renderFinalBotMarkdown(streamedText);
          var partialNote = document.createElement("p");
          partialNote.textContent = (err && err.message) || "Response stream was interrupted.";
          pending.bubble.appendChild(partialNote);
          scrollToBottom();
          return;
        }

        if (err && err.isNetworkError) {
          renderBubbleContent(pending.wrapper, pending.meta, pending.bubble, "bot", {
            markdown:
              "Sorry, I'm having trouble connecting right now. Please try again in a moment, or contact Vishal directly at [vishalulagu@gmail.com](mailto:vishalulagu@gmail.com)."
          });
          return;
        }

        renderBubbleContent(pending.wrapper, pending.meta, pending.bubble, "error", {
          paragraphs: [
            (err && err.message) || "Something went wrong while contacting Mr.HIT."
          ],
          actions: [
            { label: "Retry", type: "retry", prompt: retryPrompt }
          ]
        });
      }

      streamChatReply(query, threadId, {
        onToken: function (token, accumulated) {
          if (currentEpoch !== conversationEpoch) return;
          hasTokens = true;
          streamedText = accumulated;
          appendStreamToken(token);
        },
        onDone: function (accumulated) {
          if (currentEpoch !== conversationEpoch) return;
          streamedText = accumulated;
          renderFinalBotMarkdown(streamedText);
        },
        shouldAbort: function () {
          return currentEpoch !== conversationEpoch;
        }
      })
        .catch(function (streamErr) {
          if (currentEpoch !== conversationEpoch) return;
          if (streamErr && streamErr.name === "AbortError" && !streamErr.isTimeout) {
            throw streamErr;
          }
          if (streamErr && streamErr.isStreamErrorEvent) {
            handleFailure(streamErr, query);
            return;
          }
          if (!hasTokens) {
            return requestChatReply(query, threadId)
              .then(function (replyPayload) {
                if (currentEpoch !== conversationEpoch) return;
                renderBubbleContent(pending.wrapper, pending.meta, pending.bubble, "bot", replyPayload);
              })
              .catch(function (fallbackErr) {
                handleFailure(fallbackErr, query);
              });
          }
          handleFailure(streamErr, query);
        })
        .catch(function (abortErr) {
          if (abortErr && abortErr.name === "AbortError" && !abortErr.isTimeout) return;
          handleFailure(abortErr, query);
        })
        .finally(function () {
          if (currentEpoch !== conversationEpoch) return;
          isReplying = false;
          setLauncherWorking(false);
          messagesEl.removeAttribute("aria-busy");
          updateSendState();
        });
    }

    function submitUserMessage(rawText) {
      var query = (rawText || "").trim();
      if (!query || isReplying) return;

      if (!isOpen) setOpen(true, false);

      appendMessage("user", query);

      input.value = "";
      autoResizeInput();

      dispatchChatRequest(query);
    }

    function setOpen(open, restoreFocus) {
      if (open === isOpen) return;
      isOpen = open;
      window.clearTimeout(closeTimer);

      widget.classList.toggle("is-open", open);
      launcher.setAttribute("aria-expanded", String(open));
      launcher.setAttribute("aria-label", open ? "Close AI support chat" : "Open AI support chat");

      if (open) {
        clearGreetingTimer();
        hideGreeting();
        panel.hidden = false;
        panel.setAttribute("aria-hidden", "false");
        window.requestAnimationFrame(function () {
          scrollToBottom();
          window.requestAnimationFrame(function () {
            panel.classList.add("is-visible");
          });
        });
        if (!isReplying) {
          if (shouldSkipBackgroundHealthProbe()) {
            setHealthStatus("offline");
          } else {
            checkBackendHealth();
          }
        }
        window.setTimeout(function () {
          if (isOpen) input.focus({ preventScroll: true });
        }, prefersReducedMotion ? 10 : 120);
      } else {
        if (restoreFocus || panel.contains(document.activeElement)) {
          launcher.focus({ preventScroll: true });
        }
        panel.setAttribute("aria-hidden", "true");
        panel.classList.remove("is-visible");
        closeTimer = window.setTimeout(
          function () {
            if (!isOpen) panel.hidden = true;
          },
          prefersReducedMotion ? 10 : 220
        );
        if (greetingStarted) {
          scheduleNextGreeting(GREETING_GAP_MS);
        }
      }
    }

    launcher.addEventListener("click", function () {
      setOpen(!isOpen, false);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        setOpen(false, true);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        conversationEpoch += 1;
        if (activeRequestController) {
          activeRequestController.abort();
          activeRequestController = null;
        }
        isReplying = false;
        setLauncherWorking(false);
        messagesEl.removeAttribute("aria-busy");
        resetThreadId();
        renderWelcome();
        updateSendState();
        checkBackendHealth(true);
        input.focus();
      });
    }

    if (promptsEl) {
      promptsEl.addEventListener("click", function (event) {
        var chip = event.target.closest("[data-chat-prompt]");
        if (!chip || chip.disabled) return;
        submitUserMessage(chip.getAttribute("data-chat-prompt") || chip.textContent);
        if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          input.focus({ preventScroll: true });
        }
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitUserMessage(input.value);
      input.focus({ preventScroll: true });
    });

    var blockNextEnterNewline = false;

    input.addEventListener("input", function () {
      if (blockNextEnterNewline) {
        blockNextEnterNewline = false;
        if (input.value === "\n" || input.value === "\r\n") {
          input.value = "";
        }
      }
      autoResizeInput();
    });

    input.addEventListener("beforeinput", function (event) {
      if (blockNextEnterNewline && event.inputType === "insertLineBreak") {
        event.preventDefault();
        blockNextEnterNewline = false;
      }
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        blockNextEnterNewline = true;
        submitUserMessage(input.value);
        window.setTimeout(function () {
          blockNextEnterNewline = false;
        }, 50);
      } else {
        blockNextEnterNewline = false;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen) {
        setOpen(false, true);
      }
    });

    function clearGreetingTimer() {
      if (greetingTimer !== null) {
        window.clearTimeout(greetingTimer);
        greetingTimer = null;
      }
    }

    function hideGreeting() {
      if (greetingEl) greetingEl.classList.remove("is-visible");
    }

    function scheduleNextGreeting(delayMs) {
      clearGreetingTimer();
      if (!greetingEl) return;
      greetingTimer = window.setTimeout(runGreetingCycle, delayMs);
    }

    function runGreetingCycle() {
      clearGreetingTimer();
      if (!greetingEl) return;

      if (isOpen || document.hidden || document.body.classList.contains("intro-active")) {
        hideGreeting();
        scheduleNextGreeting(GREETING_GAP_MS);
        return;
      }

      greetingEl.classList.add("is-visible");
      greetingTimer = window.setTimeout(function () {
        hideGreeting();
        scheduleNextGreeting(GREETING_GAP_MS);
      }, GREETING_SHOW_MS);
    }

    function startGreetingLoop() {
      if (!greetingEl || greetingStarted) return;
      greetingStarted = true;
      scheduleNextGreeting(450);
    }

    if (greetingEl) {
      greetingEl.addEventListener("click", function () {
        setOpen(true, false);
      });
      window.addEventListener("pagehide", function () {
        clearGreetingTimer();
        hideGreeting();
      });
      window.addEventListener("pageshow", function (event) {
        if (event && event.persisted && greetingStarted && !isOpen) {
          scheduleNextGreeting(450);
        }
      });
    }

    var openTriggers = Array.prototype.slice.call(
      document.querySelectorAll("[data-open-chatbot]")
    );
    openTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        setOpen(true, false);
      });
    });

    getOrCreateThreadId();
    renderWelcome();
    updateSendState();
    if (shouldSkipBackgroundHealthProbe()) {
      setHealthStatus("offline");
    } else {
      checkBackendHealth();
    }
    if (!document.body.classList.contains("intro-active")) {
      startGreetingLoop();
    } else {
      window.addEventListener("reveal-hero", startGreetingLoop, { once: true });
    }
  })();

  /* ------------------------------------------------------------------------
     Project Card Image Slideshow & Click-to-View Lightbox
     ------------------------------------------------------------------------ */

  (function initProjectSlideshows() {
    var containers = Array.prototype.slice.call(
      document.querySelectorAll("[data-slideshow]")
    );
    if (!containers.length) return;

    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    var lightboxEl = document.getElementById("projectLightbox");
    var lightboxImg = document.getElementById("lightboxImg");
    var lightboxTitle = document.getElementById("lightboxTitle");
    var lightboxCounter = document.getElementById("lightboxCounter");
    var lightboxCaption = document.getElementById("lightboxCaption");
    var lightboxDots = document.getElementById("lightboxDots");
    var lightboxPrev = document.getElementById("lightboxPrev");
    var lightboxNext = document.getElementById("lightboxNext");
    var lightboxClose = document.getElementById("lightboxClose");
    var lightboxCloseTargets = lightboxEl
      ? Array.prototype.slice.call(lightboxEl.querySelectorAll("[data-lightbox-close]"))
      : [];

    var lightboxState = {
      isOpen: false,
      slides: [],
      index: 0,
      title: "",
      triggerEl: null,
      onSync: null,
      onClose: null,
      closeTimer: null
    };

    function padTwo(num) {
      return String(num).padStart(2, "0");
    }

    function renderLightboxSlide(nextIndex) {
      if (!lightboxEl || !lightboxState.slides.length) return;
      var total = lightboxState.slides.length;
      lightboxState.index = ((nextIndex % total) + total) % total;
      var item = lightboxState.slides[lightboxState.index];

      if (lightboxImg) {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt;
      }
      if (lightboxTitle) {
        lightboxTitle.textContent = lightboxState.title || "PROJECT PREVIEW";
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = padTwo(lightboxState.index + 1) + " / " + padTwo(total);
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = item.alt;
      }
      if (lightboxDots) {
        var dotBtns = Array.prototype.slice.call(lightboxDots.children);
        dotBtns.forEach(function (dot, idx) {
          var active = idx === lightboxState.index;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
      }
      if (typeof lightboxState.onSync === "function") {
        lightboxState.onSync(lightboxState.index);
      }
    }

    function openLightbox(options) {
      if (!lightboxEl || !options || !options.slides || !options.slides.length) return;
      window.clearTimeout(lightboxState.closeTimer);

      lightboxState.isOpen = true;
      lightboxState.slides = options.slides;
      lightboxState.title = options.title || "PROJECT PREVIEW";
      lightboxState.triggerEl = options.triggerEl || null;
      lightboxState.onSync = options.onSync || null;
      lightboxState.onClose = options.onClose || null;

      if (lightboxDots) {
        lightboxDots.innerHTML = "";
        options.slides.forEach(function (_, idx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "project-slide-dot";
          btn.setAttribute("aria-label", "View slide " + (idx + 1) + " of " + options.slides.length);
          btn.setAttribute("aria-pressed", "false");
          var mark = document.createElement("span");
          mark.className = "project-slide-dot-mark";
          mark.setAttribute("aria-hidden", "true");
          btn.appendChild(mark);
          btn.addEventListener("click", function () {
            renderLightboxSlide(idx);
          });
          lightboxDots.appendChild(btn);
        });
      }

      renderLightboxSlide(options.index || 0);

      document.documentElement.classList.add("lightbox-open");
      lightboxEl.hidden = false;
      lightboxEl.setAttribute("aria-hidden", "false");
      window.requestAnimationFrame(function () {
        lightboxEl.classList.add("is-visible");
      });
      if (lightboxClose) {
        lightboxClose.focus({ preventScroll: true });
      }
    }

    function closeLightbox(restoreFocus) {
      if (!lightboxEl || !lightboxState.isOpen) return;
      lightboxState.isOpen = false;
      window.clearTimeout(lightboxState.closeTimer);

      document.documentElement.classList.remove("lightbox-open");
      lightboxEl.classList.remove("is-visible");
      lightboxEl.setAttribute("aria-hidden", "true");

      var prevTrigger = lightboxState.triggerEl;
      var onCloseCb = lightboxState.onClose;
      lightboxState.onSync = null;
      lightboxState.onClose = null;

      lightboxState.closeTimer = window.setTimeout(
        function () {
          if (!lightboxState.isOpen) {
            lightboxEl.hidden = true;
          }
        },
        motionQuery.matches ? 10 : 210
      );

      if (typeof onCloseCb === "function") {
        onCloseCb();
      }
      if (restoreFocus !== false && prevTrigger && typeof prevTrigger.focus === "function") {
        prevTrigger.focus({ preventScroll: true });
      }
    }

    if (lightboxEl) {
      if (lightboxClose) {
        lightboxClose.addEventListener("click", function () {
          closeLightbox(true);
        });
      }
      lightboxCloseTargets.forEach(function (el) {
        el.addEventListener("click", function () {
          closeLightbox(true);
        });
      });
      if (lightboxPrev) {
        lightboxPrev.addEventListener("click", function () {
          renderLightboxSlide(lightboxState.index - 1);
        });
      }
      if (lightboxNext) {
        lightboxNext.addEventListener("click", function () {
          renderLightboxSlide(lightboxState.index + 1);
        });
      }
      document.addEventListener("keydown", function (event) {
        if (!lightboxState.isOpen) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopImmediatePropagation();
          closeLightbox(true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          renderLightboxSlide(lightboxState.index - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          renderLightboxSlide(lightboxState.index + 1);
        }
      }, true);
    }

    containers.forEach(function (container) {
      var slides = Array.prototype.slice.call(
        container.querySelectorAll("[data-slide]")
      );
      var dots = Array.prototype.slice.call(
        container.querySelectorAll("[data-slide-dot]")
      );
      var openTrigger = container.querySelector("[data-slide-open]");
      if (slides.length < 2) return;

      var intervalMs = parseInt(container.getAttribute("data-interval"), 10) || 2500;
      var activeIndex = 0;
      var timerId = null;
      var isHovered = false;
      var isModalPaused = false;
      var isDestroyed = false;

      var cardEl = container.closest(".project-card");
      var titleEl = cardEl ? cardEl.querySelector(".project-title") : null;
      var projectTitle = titleEl ? titleEl.textContent.trim() : "PROJECT PREVIEW";
      var slideData = slides.map(function (img) {
        return {
          src: img.getAttribute("src") || "",
          alt: img.getAttribute("alt") || ""
        };
      });

      function goToSlide(nextIndex) {
        if (isDestroyed) return;
        activeIndex = ((nextIndex % slides.length) + slides.length) % slides.length;

        slides.forEach(function (slide, idx) {
          slide.classList.toggle("is-active", idx === activeIndex);
        });

        dots.forEach(function (dot, idx) {
          var active = idx === activeIndex;
          dot.classList.toggle("is-active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
      }

      function stopTimer() {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }

      function startTimer() {
        stopTimer();
        if (isDestroyed || isHovered || isModalPaused || motionQuery.matches) return;
        timerId = window.setInterval(function () {
          if (!document.body.contains(container)) {
            destroy();
            return;
          }
          goToSlide(activeIndex + 1);
        }, intervalMs);
      }

      function resetTimer() {
        stopTimer();
        startTimer();
      }

      function handlePointerEnter(event) {
        if (event && event.pointerType === "touch") return;
        isHovered = true;
        stopTimer();
      }

      function handlePointerLeave(event) {
        if (event && event.pointerType === "touch") return;
        isHovered = false;
        startTimer();
      }

      function handleDotClick(event) {
        var idx = parseInt(event.currentTarget.getAttribute("data-slide-dot"), 10);
        if (isNaN(idx)) return;
        goToSlide(idx);
        resetTimer();
      }

      function handleOpenClick() {
        if (isDestroyed) return;
        isModalPaused = true;
        stopTimer();
        openLightbox({
          slides: slideData,
          index: activeIndex,
          title: projectTitle,
          triggerEl: openTrigger,
          onSync: function (syncedIdx) {
            goToSlide(syncedIdx);
          },
          onClose: function () {
            isModalPaused = false;
            startTimer();
          }
        });
      }

      function handleMotionChange() {
        if (motionQuery.matches) {
          stopTimer();
        } else {
          startTimer();
        }
      }

      function handlePageHide() {
        stopTimer();
      }

      function handlePageShow(event) {
        if (event && event.persisted && !isDestroyed) {
          startTimer();
        }
      }

      var usePointerEvents = "PointerEvent" in window;
      if (usePointerEvents) {
        container.addEventListener("pointerenter", handlePointerEnter);
        container.addEventListener("pointerleave", handlePointerLeave);
      } else {
        container.addEventListener("mouseenter", handlePointerEnter);
        container.addEventListener("mouseleave", handlePointerLeave);
      }

      dots.forEach(function (dot) {
        dot.addEventListener("click", handleDotClick);
      });

      if (openTrigger) {
        openTrigger.addEventListener("click", handleOpenClick);
      }

      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotionChange);
      } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(handleMotionChange);
      }

      window.addEventListener("pagehide", handlePageHide);
      window.addEventListener("pageshow", handlePageShow);

      var observer = null;
      if (typeof MutationObserver === "function" && document.body) {
        observer = new MutationObserver(function () {
          if (!document.body.contains(container)) {
            destroy();
          }
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }

      function destroy() {
        if (isDestroyed) return;
        isDestroyed = true;
        stopTimer();

        if (lightboxState.isOpen && lightboxState.triggerEl === openTrigger) {
          closeLightbox(false);
        }

        if (usePointerEvents) {
          container.removeEventListener("pointerenter", handlePointerEnter);
          container.removeEventListener("pointerleave", handlePointerLeave);
        } else {
          container.removeEventListener("mouseenter", handlePointerEnter);
          container.removeEventListener("mouseleave", handlePointerLeave);
        }

        dots.forEach(function (dot) {
          dot.removeEventListener("click", handleDotClick);
        });

        if (openTrigger) {
          openTrigger.removeEventListener("click", handleOpenClick);
        }

        if (typeof motionQuery.removeEventListener === "function") {
          motionQuery.removeEventListener("change", handleMotionChange);
        } else if (typeof motionQuery.removeListener === "function") {
          motionQuery.removeListener(handleMotionChange);
        }

        window.removeEventListener("pagehide", handlePageHide);
        window.removeEventListener("pageshow", handlePageShow);

        if (observer) {
          observer.disconnect();
          observer = null;
        }
      }

      container.destroySlideshow = destroy;
      goToSlide(0);
      startTimer();
    });
  })();

  /* ------------------------------------------------------------------------
     Mobile Project Bullet Points Toggle
     ------------------------------------------------------------------------ */

  (function initProjectDetailsToggles() {
    var toggles = Array.prototype.slice.call(
      document.querySelectorAll("[data-project-details-toggle]")
    );
    if (!toggles.length) return;

    toggles.forEach(function (button) {
      var card = button.closest(".project-card");
      if (!card) return;

      button.addEventListener("click", function () {
        var expanded = !card.classList.contains("is-details-open");
        card.classList.toggle("is-details-open", expanded);
        button.setAttribute("aria-expanded", String(expanded));
        window.requestAnimationFrame(measureSections);
      });
    });
  })();
})();
