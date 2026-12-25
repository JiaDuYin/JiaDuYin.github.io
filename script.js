(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  var yearNode = document.querySelector("[data-year]");
  if (yearNode) yearNode.textContent = String(new Date().getFullYear());

  /* Theme */

  var themeToggle = document.querySelector(".theme-toggle");
  var themeColor = document.getElementById("theme-color");

  function syncThemeUI(theme) {
    var isDark = theme === "dark";
    root.dataset.theme = theme;
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    }
    if (themeColor) themeColor.setAttribute("content", isDark ? "#0f1d21" : "#fff0df");
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem("yaoshu-theme", theme);
    } catch (error) {}
  }

  function setTheme(theme, persist) {
    syncThemeUI(theme);
    if (persist) storeTheme(theme);
  }

  syncThemeUI(root.dataset.theme === "dark" ? "dark" : "light");

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      if (!document.startViewTransition || reducedMotion.matches) {
        setTheme(nextTheme, true);
        return;
      }
      document.startViewTransition(function () {
        setTheme(nextTheme, true);
      });
    });
  }

  var colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
  colorScheme.addEventListener("change", function (event) {
    var hasSavedTheme = false;
    try {
      hasSavedTheme = localStorage.getItem("yaoshu-theme") !== null;
    } catch (error) {}
    if (!hasSavedTheme) setTheme(event.matches ? "dark" : "light", false);
  });

  /* Mobile menu */

  var menuToggle = document.querySelector(".menu-toggle");
  var mobileMenu = document.getElementById("mobile-menu");
  var menuWasOpen = false;
  var focusBeforeMenu = null;

  function menuFocusables() {
    if (!mobileMenu) return [];
    return Array.from(mobileMenu.querySelectorAll('a[href], button:not([disabled])')).filter(function (element) {
      return element.offsetParent !== null;
    });
  }

  function openMenu() {
    if (!menuToggle || !mobileMenu) return;
    focusBeforeMenu = document.activeElement;
    menuWasOpen = true;
    root.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    mobileMenu.setAttribute("aria-hidden", "false");
    mobileMenu.removeAttribute("inert");
    var firstLink = mobileMenu.querySelector("a[href]");
    if (firstLink) {
      setTimeout(function () {
        if (menuWasOpen) firstLink.focus({ preventScroll: true });
      }, 40);
    }
  }

  function closeMenu(returnFocus) {
    if (!menuToggle || !mobileMenu || !menuWasOpen) return;
    if (returnFocus && mobileMenu.contains(document.activeElement)) {
      menuToggle.focus({ preventScroll: true });
    }
    menuWasOpen = false;
    root.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mobileMenu.setAttribute("aria-hidden", "true");
    mobileMenu.setAttribute("inert", "");
    if (returnFocus && focusBeforeMenu && typeof focusBeforeMenu.focus === "function") {
      focusBeforeMenu.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      if (menuWasOpen) closeMenu(true);
      else openMenu();
    });

    mobileMenu.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (link) closeMenu(false);
    });

    mobileMenu.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== "Tab") return;
      var focusables = menuFocusables();
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (!menuWasOpen || event.key !== "Escape") return;
      event.preventDefault();
      closeMenu(true);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeMenu(true);
    });
  }

  /* Product switchboard */

  var productSwitch = document.querySelector("[data-product-switch]");
  if (productSwitch) {
    var productTabs = Array.from(productSwitch.querySelectorAll("[data-product-tab]"));
    var productPanels = Array.from(productSwitch.querySelectorAll("[data-product-panel]"));
    var activeProduct = 0;

    productPanels.forEach(function (panel, index) {
      panel.inert = index !== activeProduct;
    });

    function selectProduct(nextIndex, focusTab) {
      if (nextIndex < 0 || nextIndex >= productTabs.length || nextIndex === activeProduct) return;
      var direction = nextIndex > activeProduct ? 1 : -1;
      var previousPanel = productPanels[activeProduct];
      var nextPanel = productPanels[nextIndex];
      var previousTab = productTabs[activeProduct];
      var nextTab = productTabs[nextIndex];

      productSwitch.style.setProperty("--product-shift", String(direction));
      previousPanel.style.setProperty("--panel-offset", String(-direction));
      nextPanel.style.setProperty("--panel-offset", String(direction));
      void productSwitch.offsetWidth;

      previousPanel.classList.remove("is-active");
      previousPanel.setAttribute("aria-hidden", "true");
      previousPanel.inert = true;
      previousTab.classList.remove("is-active");
      previousTab.setAttribute("aria-selected", "false");
      previousTab.tabIndex = -1;

      nextPanel.classList.add("is-active");
      nextPanel.removeAttribute("aria-hidden");
      nextPanel.inert = false;
      nextTab.classList.add("is-active");
      nextTab.setAttribute("aria-selected", "true");
      nextTab.tabIndex = 0;

      productSwitch.style.setProperty("--active-product", String(nextIndex));
      activeProduct = nextIndex;
      if (focusTab) nextTab.focus({ preventScroll: true });
    }

    productTabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        selectProduct(index, false);
      });
      tab.addEventListener("keydown", function (event) {
        var targetIndex = null;
        if (event.key === "ArrowRight" || event.key === "ArrowDown") targetIndex = (index + 1) % productTabs.length;
        if (event.key === "ArrowLeft" || event.key === "ArrowUp") targetIndex = (index - 1 + productTabs.length) % productTabs.length;
        if (event.key === "Home") targetIndex = 0;
        if (event.key === "End") targetIndex = productTabs.length - 1;
        if (targetIndex === null) return;
        event.preventDefault();
        if (targetIndex === activeProduct) {
          productTabs[targetIndex].focus({ preventScroll: true });
        } else {
          selectProduct(targetIndex, true);
        }
      });
    });
  }

  /* FAQ */

  var faqRoot = document.querySelector("[data-faq]");
  if (faqRoot) {
    var faqItems = Array.from(faqRoot.querySelectorAll(".faq-item"));
    var faqButtons = faqItems.map(function (item) {
      return item.querySelector(".faq-question");
    });

    function setFaqState(item, isOpen) {
      var button = item.querySelector(".faq-question");
      var answer = item.querySelector(".faq-answer");
      item.classList.toggle("is-open", isOpen);
      if (button) button.setAttribute("aria-expanded", String(isOpen));
      if (answer) {
        answer.setAttribute("aria-hidden", String(!isOpen));
        answer.inert = !isOpen;
      }
    }

    faqItems.forEach(function (item) {
      var button = item.querySelector(".faq-question");
      if (!button) return;
      setFaqState(item, item.classList.contains("is-open"));
      button.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");
        faqItems.forEach(function (otherItem) {
          setFaqState(otherItem, otherItem === item ? willOpen : false);
        });
      });
    });

    faqButtons.forEach(function (button, index) {
      if (!button) return;
      button.addEventListener("keydown", function (event) {
        var targetIndex = null;
        if (event.key === "ArrowDown") targetIndex = (index + 1) % faqButtons.length;
        if (event.key === "ArrowUp") targetIndex = (index - 1 + faqButtons.length) % faqButtons.length;
        if (event.key === "Home") targetIndex = 0;
        if (event.key === "End") targetIndex = faqButtons.length - 1;
        if (targetIndex === null) return;
        event.preventDefault();
        faqButtons[targetIndex].focus();
      });
    });
  }

  /* Score meter */

  var scorecard = document.querySelector("[data-scorecard]");
  if (scorecard) {
    if (!("IntersectionObserver" in window) || reducedMotion.matches) {
      scorecard.classList.add("is-visible");
    } else {
      var scoreObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          scorecard.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.36 });
      scoreObserver.observe(scorecard);
    }
  }

  /* Hero pointer depth */

  var heroStage = document.querySelector("[data-hero-stage]");
  if (heroStage && finePointer.matches && !reducedMotion.matches) {
    var pointerFrame = 0;
    var pointerX = 0;
    var pointerY = 0;

    var applyPointer = function () {
      pointerFrame = 0;
      heroStage.style.setProperty("--parallax-x", pointerX.toFixed(3));
      heroStage.style.setProperty("--parallax-y", pointerY.toFixed(3));
    };

    heroStage.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = heroStage.getBoundingClientRect();
      pointerX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointer);
    });

    heroStage.addEventListener("pointerleave", function () {
      pointerX = 0;
      pointerY = 0;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(applyPointer);
    });
  }

  /* Scroll-linked state */

  var header = document.getElementById("site-header");
  var navLinks = Array.from(document.querySelectorAll("[data-nav-link]"));
  var navSections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  });
  var journeyStepsRoot = document.querySelector("[data-journey]");
  var journeySteps = journeyStepsRoot ? Array.from(journeyStepsRoot.querySelectorAll("[data-journey-step]")) : [];
  var scrollFrame = 0;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function updateHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  function updateScrollProgress() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var progress = scrollable > 0 ? clamp(window.scrollY / scrollable, 0, 1) : 0;
    root.style.setProperty("--scroll-progress", progress.toFixed(4));
  }

  function updateActiveNav() {
    var anchor = window.innerHeight * 0.38;
    var currentIndex = -1;
    navSections.forEach(function (section, index) {
      if (!section) return;
      var rect = section.getBoundingClientRect();
      if (rect.top <= anchor && rect.bottom > anchor) currentIndex = index;
    });
    navLinks.forEach(function (link, index) {
      var isActive = index === currentIndex;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateJourney() {
    if (!journeyStepsRoot || !journeySteps.length) return;
    var anchor = window.innerHeight * 0.5;
    var firstRect = journeySteps[0].querySelector(".journey-step__index").getBoundingClientRect();
    var lastRect = journeySteps[journeySteps.length - 1].querySelector(".journey-step__index").getBoundingClientRect();
    var firstCenter = firstRect.top + firstRect.height / 2;
    var lastCenter = lastRect.top + lastRect.height / 2;
    var progress = lastCenter > firstCenter ? (anchor - firstCenter) / (lastCenter - firstCenter) : 0;
    journeyStepsRoot.style.setProperty("--journey-progress", clamp(progress, 0, 1).toFixed(4));

    var activeIndex = 0;
    journeySteps.forEach(function (step, index) {
      if (step.getBoundingClientRect().top <= anchor) activeIndex = index;
    });
    journeySteps.forEach(function (step, index) {
      step.classList.toggle("is-active", index === activeIndex);
    });
  }

  function runScrollUpdate() {
    scrollFrame = 0;
    updateHeader();
    updateScrollProgress();
    updateActiveNav();
    updateJourney();
  }

  function requestScrollUpdate() {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(runScrollUpdate);
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  window.addEventListener("load", requestScrollUpdate, { once: true });
  runScrollUpdate();
})();
