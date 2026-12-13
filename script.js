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
    var closeBtn = document.getElementById("chatbotClose");
    var clearBtn = document.getElementById("chatbotClear");
    var messagesEl = document.getElementById("chatbotMessages");
    var promptsEl = document.getElementById("chatbotPrompts");
    var form = document.getElementById("chatbotForm");
    var input = document.getElementById("chatbotInput");
    var sendBtn = document.getElementById("chatbotSend");

    if (!widget || !panel || !launcher || !messagesEl || !form || !input || !sendBtn) return;

    var launcherLabel = launcher.querySelector(".chatbot-launcher-label");
    var defaultLauncherLabel = launcherLabel ? launcherLabel.textContent : "AI SUPPORT";
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isOpen = false;
    var isReplying = false;
    var closeTimer = null;
    var replyTimer = null;
    var typingNode = null;
    var conversationEpoch = 0;
    var history = [];
    var sessionId = "chat-" + Math.random().toString(36).slice(2, 10);

    var TECH_CATALOG = [
      { key: "python", label: "Python", note: "Core language for AI agents, FastAPI backends, and CLI tooling (used in Agent MINI)." },
      { key: "fastapi", label: "FastAPI", note: "Used for building Python web APIs and AI service backends." },
      { key: "openai", label: "OpenAI API", note: "Used in Agent MINI for autonomous reasoning and tool calling." },
      { key: "groq", label: "Groq", note: "Used with LangGraph in Vishal's RAG learning and study assistant." },
      { key: "langgraph", label: "LangGraph", note: "Used for building his RAG-based learning and study assistant." },
      { key: "langchain", label: "LangChain", note: "Part of his Agentic AI and LLM application toolkit." },
      { key: "rag", label: "RAG", note: "Built a RAG-based learning and study assistant using LangGraph and Groq." },
      { key: "quantization", label: "Quantization", note: "Part of his applied LLM optimization skillset." },
      { key: "mcp", label: "MCP", note: "Model Context Protocol integration for agent tooling." },
      { key: "n8n", label: "n8n", note: "Used for AI automation workflows and connected to HOOKCHAT." },
      { key: "html", label: "HTML", note: "Used across web interfaces including HOOKCHAT and this portfolio." },
      { key: "css", label: "CSS", note: "Used for responsive layouts and Swiss editorial UI styling." },
      { key: "javascript", label: "JavaScript", note: "Used for interactive frontends such as HOOKCHAT and this portfolio." },
      { key: "figma", label: "Figma", note: "Used for UI/UX design." },
      { key: "docker", label: "Docker", note: "Used for containerizing Python services and developer tooling." },
      { key: "git", label: "Git", note: "Daily version control across all repositories." },
      { key: "github", label: "GitHub", note: "Hosts his open-source work at github.com/vishalulagu." },
      { key: "uv", label: "uv", note: "Fast Python packaging and environment management." }
    ];

    function getWebhookUrl() {
      var fromGlobal =
        window.PORTFOLIO_CHAT_CONFIG &&
        typeof window.PORTFOLIO_CHAT_CONFIG.webhookUrl === "string"
          ? window.PORTFOLIO_CHAT_CONFIG.webhookUrl
          : "";
      var fromAttr = widget.getAttribute("data-chat-webhook") || "";
      return (fromGlobal || fromAttr).trim();
    }

    function formatTime() {
      try {
        return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      } catch (err) {
        return "NOW";
      }
    }

    function scrollToBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function updateSendState() {
      sendBtn.disabled = isReplying || !input.value.trim();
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

    function createActionElement(action) {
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

    function appendMessage(sender, payload) {
      var wrapper = document.createElement("div");
      wrapper.className = "chatbot-msg chatbot-msg--" + sender;

      var meta = document.createElement("div");
      meta.className = "chatbot-msg-meta";
      meta.textContent = (sender === "bot" ? "VISHAL AI" : "YOU") + " · " + formatTime();
      wrapper.appendChild(meta);

      var bubble = document.createElement("div");
      bubble.className = "chatbot-bubble";

      if (typeof payload === "string") {
        var pSingle = document.createElement("p");
        pSingle.textContent = payload;
        bubble.appendChild(pSingle);
      } else {
        if (Array.isArray(payload.paragraphs)) {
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
            actionsWrap.appendChild(createActionElement(action));
          });
          bubble.appendChild(actionsWrap);
        }
      }

      wrapper.appendChild(bubble);
      messagesEl.appendChild(wrapper);
      scrollToBottom();
      return wrapper;
    }

    function showTypingIndicator() {
      removeTypingIndicator();
      var wrapper = document.createElement("div");
      wrapper.className = "chatbot-msg chatbot-msg--bot";
      wrapper.setAttribute("aria-label", "Assistant is typing");

      var meta = document.createElement("div");
      meta.className = "chatbot-msg-meta";
      meta.textContent = "VISHAL AI · TYPING";
      wrapper.appendChild(meta);

      var bubble = document.createElement("div");
      bubble.className = "chatbot-bubble";

      var dots = document.createElement("div");
      dots.className = "chatbot-typing";
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));
      dots.appendChild(document.createElement("span"));
      bubble.appendChild(dots);

      wrapper.appendChild(bubble);
      messagesEl.appendChild(wrapper);
      typingNode = wrapper;
      scrollToBottom();
    }

    function removeTypingIndicator() {
      if (typingNode && typingNode.parentNode) {
        typingNode.parentNode.removeChild(typingNode);
      }
      typingNode = null;
    }

    function detectMentionedTech(normalized) {
      var matches = [];
      TECH_CATALOG.forEach(function (item) {
        var escaped = item.key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        var regex = new RegExp("(?:^|\\b)" + escaped + "(?:\\b|$)", "i");
        if (regex.test(normalized)) {
          matches.push(item);
        }
      });
      return matches;
    }

    function hasAny(text, terms) {
      for (var i = 0; i < terms.length; i++) {
        if (text.indexOf(terms[i]) !== -1) return true;
      }
      return false;
    }

    function hasWord(text, words) {
      for (var i = 0; i < words.length; i++) {
        var escaped = words[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp("(?:^|\\b)" + escaped + "(?:\\b|$)", "i").test(text)) {
          return true;
        }
      }
      return false;
    }

    function generateLocalReply(rawQuery) {
      var text = rawQuery.toLowerCase().replace(/\s+/g, " ").trim();
      var mentionedTech = detectMentionedTech(text);

      // 1. Greetings (when short or purely a greeting)
      if (
        hasWord(text, ["hi", "hello", "hey", "hii", "helo", "vanakkam", "namaste", "howdy", "yo"]) &&
        text.split(" ").length <= 4 &&
        !hasAny(text, ["project", "skill", "contact", "resume", "education", "about", "hire"])
      ) {
        return {
          paragraphs: [
            "Hello! I'm Vishal's AI portfolio assistant. Ask me anything about his projects, AI/Python skills, education, certifications, or how to get in touch."
          ],
          actions: [
            { label: "Projects", type: "prompt", prompt: "Tell me about Vishal's projects" },
            { label: "Skills", type: "prompt", prompt: "What are Vishal's technical skills?" },
            { label: "Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" }
          ]
        };
      }

      // 2. Thanks / closing
      if (
        hasWord(text, ["thanks", "thank", "thx", "ty", "nandri", "bye", "goodbye", "cool", "awesome", "great"]) &&
        text.split(" ").length <= 5 &&
        !hasAny(text, ["project", "skill", "contact", "resume", "email"])
      ) {
        return {
          paragraphs: [
            "Glad to help! If you'd like to collaborate, discuss an AI/Python role, or review his resume, feel free to reach out anytime."
          ],
          actions: [
            { label: "Copy Email", type: "copy", value: "vishalulagu@gmail.com" },
            { label: "LinkedIn", type: "external", href: "https://www.linkedin.com/in/vishalulagu" }
          ]
        };
      }

      // 3. Specific project: Agent MINI
      if (hasAny(text, ["agent mini", "agent-mini", "cli assistant", "command-line", "command line", "pdf generation"])) {
        return {
          paragraphs: [
            "AGENT MINI (Sept 2026) is Vishal's Python-based autonomous command-line AI assistant built with the OpenAI API and Rich."
          ],
          bullets: [
            { label: "Tool Calling", text: "Web research, file management, code execution, terminal operations, and PDF generation." },
            { label: "Reliability", text: "Multi-provider LLM support, confirmation prompts for sensitive actions, session management, and error-recovery workflows." }
          ],
          actions: [
            { label: "Source Code", type: "external", href: "https://github.com/vishalulagu/Agent-MINI" },
            { label: "View Projects", type: "anchor", icon: "down", href: "#projects" }
          ]
        };
      }

      // 4. Specific project: HOOKCHAT
      if (hasAny(text, ["hookchat", "hook chat", "webhook", "vercel", "cors"])) {
        return {
          paragraphs: [
            "HOOKCHAT (May 2026) is a web-based chat dashboard Vishal built using HTML, CSS, and JavaScript to connect to and manage n8n AI webhook assistants."
          ],
          bullets: [
            { label: "Deployment", text: "Deployed live on Vercel with clean webhook integration, CORS handling, and request/response management." }
          ],
          actions: [
            { label: "Live Demo", type: "external", href: "https://hookchat-teal.vercel.app" },
            { label: "Source Code", type: "external", href: "https://github.com/vishal-ai-user/HOOKCHAT" }
          ]
        };
      }

      // 5. Current / In-progress AI builds (RAG, LangGraph, Student Portal)
      if (hasAny(text, ["student portal", "ocr", "currently building", "working on", "upcoming"]) ||
          (hasWord(text, ["rag", "langgraph", "groq"]) && !hasAny(text, ["skill", "skills", "stack"]))) {
        return {
          paragraphs: [
            "Alongside his shipped repositories, Vishal works on practical end-to-end AI systems:"
          ],
          bullets: [
            { label: "RAG Study Assistant", text: "Learning and study assistant built with LangGraph and Groq." },
            { label: "Fresher Student Portal", text: "Currently building an all-in-one portal with an AI support agent, CGPA and OCR tools, and a study assistant." }
          ],
          actions: [
            { label: "About Section", type: "anchor", href: "#about" },
            { label: "Shipped Projects", type: "prompt", prompt: "Tell me about Vishal's shipped projects" }
          ]
        };
      }

      // 6. All Projects
      if (hasAny(text, ["project", "projects", "built", "shipped", "demo", "portfolio work", "pannirukaru", "apps"])) {
        return {
          paragraphs: [
            "Vishal has shipped two highlighted end-to-end projects and is actively building AI student tooling:"
          ],
          bullets: [
            { label: "01 · AGENT MINI", text: "Autonomous Python CLI AI assistant (OpenAI API, Rich) with tool-calling for research, files, terminal, code execution, and PDFs." },
            { label: "02 · HOOKCHAT", text: "n8n AI webhook chat dashboard (HTML/CSS/JS) deployed on Vercel with CORS and request/response handling." },
            { label: "In Progress", text: "RAG study assistant (LangGraph + Groq) and a fresher student portal with AI support, CGPA, and OCR tools." }
          ],
          actions: [
            { label: "Jump to Projects", type: "anchor", href: "#projects" },
            { label: "HOOKCHAT Demo", type: "external", href: "https://hookchat-teal.vercel.app" },
            { label: "Agent MINI Repo", type: "external", href: "https://github.com/vishalulagu/Agent-MINI" }
          ]
        };
      }

      // 7. Resume / CV
      if (hasAny(text, ["resume", "cv", "download"])) {
        return {
          paragraphs: [
            "You can download Vishal's latest PDF resume directly below. It covers his B.E. CSE academics (7.5 CGPA), technical stack, AGENT MINI, HOOKCHAT, and certifications."
          ],
          actions: [
            { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" },
            { label: "Contact Section", type: "anchor", href: "#contact" }
          ]
        };
      }

      // 8. Hiring / Availability / Roles
      if (hasAny(text, ["hire", "hiring", "job", "jobs", "intern", "internship", "opportunity", "opportunities", "available", "availability", "open to", "fresher", "recruit", "role", "roles", "velai"])) {
        return {
          paragraphs: [
            "Yes — Vishal is open to AI Engineering, Python Developer, and AI Automation opportunities (internships and entry-level roles)."
          ],
          bullets: [
            { label: "Strengths", text: "End-to-end execution from Python/FastAPI backends and tool-calling agents to n8n workflows and clean UI/UX." },
            { label: "Location", text: "Ramanathapuram, Tamil Nadu (B.E. CSE Final Year, graduating July 2027)." }
          ],
          actions: [
            { label: "Copy Email", type: "copy", value: "vishalulagu@gmail.com" },
            { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" },
            { label: "LinkedIn", type: "external", href: "https://www.linkedin.com/in/vishalulagu" }
          ]
        };
      }

      // 9. Contact / Socials / Phone / Email
      if (hasAny(text, ["contact", "email", "mail", "gmail", "phone", "call", "number", "mobile", "reach", "linkedin", "socials", "connect", "talk"]) ||
          (hasWord(text, ["github"]) && !hasAny(text, ["skill", "skills", "tool"]))) {
        return {
          paragraphs: [
            "Here's how you can reach Vishal directly:"
          ],
          bullets: [
            { label: "Email", text: "vishalulagu@gmail.com" },
            { label: "Phone", text: "+91 72007 06872" },
            { label: "Location", text: "Ramanathapuram, Tamil Nadu — 623525" }
          ],
          actions: [
            { label: "Copy Email", type: "copy", value: "vishalulagu@gmail.com" },
            { label: "GitHub", type: "external", href: "https://github.com/vishalulagu" },
            { label: "LinkedIn", type: "external", href: "https://www.linkedin.com/in/vishalulagu" },
            { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" }
          ]
        };
      }

      // 10. Education & CGPA
      if (hasAny(text, ["education", "college", "university", "degree", "cgpa", "gpa", "dindigul", "graduation", "graduate", "2027", "academic", "study"]) ||
          hasWord(text, ["be", "b.e", "cse"])) {
        return {
          paragraphs: [
            "Vishal is a Final-Year Computer Science and Engineering student:"
          ],
          bullets: [
            { label: "Degree", text: "B.E. in Computer Science and Engineering (Aug 2023 – Jul 2027 Expected)" },
            { label: "Institution", text: "University College of Engineering, Dindigul" },
            { label: "CGPA", text: "7.5 / 10" }
          ],
          actions: [
            { label: "About Section", type: "anchor", href: "#about" },
            { label: "Certifications", type: "prompt", prompt: "What certifications does Vishal have?" }
          ]
        };
      }

      // 11. Certifications
      if (hasAny(text, ["cert", "certificate", "certificates", "certification", "certifications", "simplilearn", "novitech", "credential"])) {
        return {
          paragraphs: [
            "Vishal holds two verified certifications supporting both backend Python engineering and product UI/UX:"
          ],
          bullets: [
            { label: "CERT 01", text: "Programming with Python 3.X — Simplilearn" },
            { label: "CERT 02", text: "UI/UX Design — NoviTech" }
          ],
          actions: [
            { label: "Jump to Certifications", type: "anchor", href: "#certifications" }
          ]
        };
      }

      // 12. Specific tech question or general Skills
      if (mentionedTech.length > 0 && !hasAny(text, ["all skills", "technical skills"])) {
        var names = mentionedTech.map(function (t) { return t.label; }).join(", ");
        var techBullets = mentionedTech.slice(0, 4).map(function (t) {
          return { label: t.label, text: t.note };
        });
        return {
          paragraphs: [
            "Yes — Vishal works with " + names + "."
          ],
          bullets: techBullets,
          actions: [
            { label: "All 12 Skills", type: "anchor", href: "#skills" },
            { label: "View Projects", type: "anchor", href: "#projects" }
          ]
        };
      }

      if (hasAny(text, ["skill", "skills", "stack", "tech", "technologies", "tools", "languages", "expertise", "know", "frontend", "backend", "ui/ux", "design"])) {
        return {
          paragraphs: [
            "Vishal's stack spans 12 core portfolio skills across AI automation, web UI, and developer tooling:"
          ],
          bullets: [
            { label: "AI & Automation", text: "Python, FastAPI, LangChain, LangGraph, n8n (plus RAG, Quantization, MCP)." },
            { label: "Web & UI/UX", text: "HTML, CSS, JavaScript, Figma." },
            { label: "Tools & Platforms", text: "Docker, Git, GitHub, uv." }
          ],
          actions: [
            { label: "Jump to Skills", type: "anchor", href: "#skills" },
            { label: "See Projects", type: "prompt", prompt: "Tell me about Vishal's projects" }
          ]
        };
      }

      // 13. About / Bio / Location / DOB
      if (hasAny(text, ["who is", "about", "vishal", "bio", "background", "introduce", "profile", "where", "location", "ramanathapuram", "tamil nadu", "dob", "birth", "age"])) {
        return {
          paragraphs: [
            "Vishal U (born 27/08/2005) is a Final-Year B.E. CSE student and Python/AI developer from Ramanathapuram, Tamil Nadu.",
            "He focuses on taking AI ideas from architecture to working products—designing tool-calling agents, integrating LLMs, automating workflows with n8n, and shipping clean web interfaces."
          ],
          actions: [
            { label: "About Section", type: "anchor", href: "#about" },
            { label: "View Projects", type: "anchor", href: "#projects" },
            { label: "Contact", type: "prompt", prompt: "How can I contact Vishal?" }
          ]
        };
      }

      // 14. Help / Capabilities
      if (hasAny(text, ["help", "what can you", "options", "menu", "support"])) {
        return {
          paragraphs: [
            "I can answer questions about Vishal's portfolio in seconds. Try asking about:"
          ],
          bullets: [
            { label: "Projects", text: "AGENT MINI, HOOKCHAT live demo, or his LangGraph/RAG work." },
            { label: "Skills", text: "Python, FastAPI, n8n, Docker, LangGraph, Figma, or specific tools." },
            { label: "Background", text: "Education (7.5 CGPA), certifications, availability, or resume." }
          ],
          actions: [
            { label: "Projects", type: "prompt", prompt: "Tell me about Vishal's projects" },
            { label: "Skills", type: "prompt", prompt: "What are Vishal's technical skills?" },
            { label: "Contact", type: "prompt", prompt: "How can I contact Vishal?" }
          ]
        };
      }

      // 15. Smart Fallback
      return {
        paragraphs: [
          "I'm Vishal's portfolio support assistant, so I specialize in questions about his AI projects, Python/automation skills, education, certifications, and hiring contact details.",
          "Try one of the quick topics below, or reach out to Vishal directly."
        ],
        actions: [
          { label: "Projects", type: "prompt", prompt: "Tell me about Vishal's projects" },
          { label: "Skills", type: "prompt", prompt: "What are Vishal's technical skills?" },
          { label: "Copy Email", type: "copy", value: "vishalulagu@gmail.com" },
          { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" }
        ]
      };
    }

    function requestWebhookReply(query, webhookUrl) {
      var controller = typeof AbortController === "function" ? new AbortController() : null;
      var timeoutId = controller
        ? window.setTimeout(function () { controller.abort(); }, 12000)
        : null;

      return fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          sessionId: sessionId,
          history: history.slice(-8)
        }),
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error("Webhook HTTP " + res.status);
          return res.text();
        })
        .then(function (rawText) {
          var replyText = rawText;
          try {
            var json = JSON.parse(rawText);
            if (typeof json === "string") {
              replyText = json;
            } else if (json && typeof json === "object") {
              replyText =
                json.reply ||
                json.output ||
                json.response ||
                json.text ||
                json.message ||
                "";
            }
          } catch (e) {
            // Keep rawText if response was plain text
          }

          replyText = String(replyText || "").trim();
          if (!replyText) throw new Error("Empty webhook response");

          var parts = replyText
            .split(/\n{2,}/)
            .map(function (s) { return s.trim(); })
            .filter(Boolean);

          return { paragraphs: parts.length ? parts : [replyText] };
        })
        .finally(function () {
          if (timeoutId) window.clearTimeout(timeoutId);
        });
    }

    function renderWelcome() {
      messagesEl.innerHTML = "";
      history = [];
      appendMessage("bot", {
        paragraphs: [
          "Hi! I'm Vishal's AI Portfolio Assistant. Ask me about his AI agents, n8n automation work, technical skills, education, or resume."
        ],
        actions: [
          { label: "View Projects", type: "anchor", href: "#projects" },
          { label: "Download Resume", type: "download", href: "./VISHAL_Resume.pdf", filename: "VISHAL_Resume.pdf" }
        ]
      });
    }

    function submitUserMessage(rawText) {
      var query = (rawText || "").trim();
      if (!query || isReplying) return;

      if (!isOpen) setOpen(true, false);

      appendMessage("user", query);
      history.push({ role: "user", content: query });

      input.value = "";
      autoResizeInput();

      isReplying = true;
      updateSendState();
      showTypingIndicator();

      var webhookUrl = getWebhookUrl();
      var currentEpoch = conversationEpoch;
      if (webhookUrl) {
        requestWebhookReply(query, webhookUrl)
          .catch(function () {
            return generateLocalReply(query);
          })
          .then(function (replyPayload) {
            if (currentEpoch !== conversationEpoch) return;
            removeTypingIndicator();
            appendMessage("bot", replyPayload);
            if (replyPayload && Array.isArray(replyPayload.paragraphs)) {
              history.push({ role: "assistant", content: replyPayload.paragraphs.join(" ") });
            }
            isReplying = false;
            updateSendState();
          });
        return;
      }

      var delay = prefersReducedMotion ? 80 : (320 + Math.floor(Math.random() * 200));
      window.clearTimeout(replyTimer);
      replyTimer = window.setTimeout(function () {
        if (currentEpoch !== conversationEpoch) return;
        var replyPayload = generateLocalReply(query);
        removeTypingIndicator();
        appendMessage("bot", replyPayload);
        if (replyPayload && Array.isArray(replyPayload.paragraphs)) {
          history.push({ role: "assistant", content: replyPayload.paragraphs.join(" ") });
        }
        isReplying = false;
        updateSendState();
      }, delay);
    }

    function setOpen(open, restoreFocus) {
      if (open === isOpen) return;
      isOpen = open;
      window.clearTimeout(closeTimer);

      widget.classList.toggle("is-open", open);
      launcher.setAttribute("aria-expanded", String(open));
      launcher.setAttribute("aria-label", open ? "Close AI support chat" : "Open AI support chat");
      if (launcherLabel) launcherLabel.textContent = open ? "CLOSE" : defaultLauncherLabel;

      if (open) {
        panel.hidden = false;
        panel.setAttribute("aria-hidden", "false");
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            panel.classList.add("is-visible");
          });
        });
        scrollToBottom();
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
        window.clearTimeout(replyTimer);
        isReplying = false;
        removeTypingIndicator();
        renderWelcome();
        updateSendState();
        input.focus();
      });
    }

    if (promptsEl) {
      promptsEl.addEventListener("click", function (event) {
        var chip = event.target.closest("[data-chat-prompt]");
        if (!chip) return;
        submitUserMessage(chip.getAttribute("data-chat-prompt") || chip.textContent);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitUserMessage(input.value);
    });

    input.addEventListener("input", autoResizeInput);

    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        submitUserMessage(input.value);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen) {
        setOpen(false, true);
      }
    });

    renderWelcome();
    updateSendState();
  })();
})();
