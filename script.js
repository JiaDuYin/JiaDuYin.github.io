(function () {
  "use strict";

  var root = document.documentElement;
  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reduceMotion = function () { return reduceQuery.matches; };

  /* Theme */
  var themeButton = document.querySelector(".theme-toggle");
  var themeColor = document.getElementById("theme-color");
  var themeColors = { light: "#fff7ee", dark: "#1a100b" };
  var storedTheme = null;

  try {
    storedTheme = localStorage.getItem("bacheng-theme");
  } catch (error) {
    storedTheme = null;
  }

  function syncTheme() {
    var dark = root.dataset.theme === "dark";
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(dark));
      themeButton.setAttribute("aria-label", dark ? "切换到浅色模式" : "切换到深色模式");
    }
    if (themeColor) {
      themeColor.setAttribute("content", dark ? themeColors.dark : themeColors.light);
    }
  }

  syncTheme();

  function commitTheme(next, persist) {
    root.dataset.theme = next;
    if (persist) {
      storedTheme = next;
      try {
        localStorage.setItem("bacheng-theme", next);
      } catch (error) {}
    }
    syncTheme();
  }

  function changeTheme(next, persist) {
    if (document.startViewTransition && !reduceMotion()) {
      document.startViewTransition(function () {
        commitTheme(next, persist);
      });
    } else {
      commitTheme(next, persist);
    }
  }

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      changeTheme(next, true);
    });
  }

  var systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  var onSystemThemeChange = function (event) {
    if (storedTheme) return;
    changeTheme(event.matches ? "dark" : "light", false);
  };
  if (systemTheme.addEventListener) {
    systemTheme.addEventListener("change", onSystemThemeChange);
  } else if (systemTheme.addListener) {
    systemTheme.addListener(onSystemThemeChange);
  }

  /* Mobile menu */
  var menu = document.getElementById("mobile-menu");
  var menuToggle = document.querySelector(".menu-toggle");
  var menuLinks = menu ? Array.prototype.slice.call(menu.querySelectorAll("a")) : [];
  var menuOpen = false;

  function menuFocusables() {
    if (!menu) return [];
    return [menuToggle].concat(menuLinks).filter(function (item) {
      return item && !item.hasAttribute("disabled") && item.offsetParent !== null;
    });
  }

  function closeMenu(returnFocus) {
    if (!menuOpen || !menu || !menuToggle) return;
    menuOpen = false;
    menu.classList.remove("is-open");
    menu.setAttribute("aria-hidden", "true");
    menu.inert = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "打开菜单");
    document.body.classList.remove("menu-open");
    if (returnFocus !== false) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  function openMenu() {
    if (menuOpen || !menu || !menuToggle) return;
    menuOpen = true;
    menu.classList.add("is-open");
    menu.setAttribute("aria-hidden", "false");
    menu.inert = false;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "关闭菜单");
    document.body.classList.add("menu-open");
    window.setTimeout(function () {
      if (menuOpen && menuLinks[0]) {
        menuLinks[0].focus({ preventScroll: true });
      }
    }, reduceMotion() ? 0 : 80);
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (menuOpen) closeMenu(true);
      else openMenu();
    });

    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!menuOpen) return;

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
  }

  /* Header, reading progress, and return-to-top */
  var header = document.getElementById("site-header");
  var progressBar = document.querySelector(".scroll-progress span");
  var backToTop = document.querySelector(".back-to-top");
  var maxScroll = 1;
  var scrollFrame = 0;

  function measureScrollRange() {
    maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  }

  function paintScrollState() {
    scrollFrame = 0;
    var scrollY = window.scrollY || window.pageYOffset || 0;
    var progress = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
    }
    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 14);
    }
    if (backToTop) {
      var visible = scrollY > 620;
      backToTop.classList.toggle("is-visible", visible);
      backToTop.style.setProperty("--progress", progress.toFixed(4));
      backToTop.tabIndex = visible ? 0 : -1;
      backToTop.inert = !visible;
    }
  }

  function requestScrollPaint() {
    if (!scrollFrame) {
      scrollFrame = window.requestAnimationFrame(paintScrollState);
    }
  }

  measureScrollRange();
  paintScrollState();
  window.addEventListener("scroll", requestScrollPaint, { passive: true });
  window.addEventListener("resize", function () {
    measureScrollRange();
    requestScrollPaint();
    if (window.innerWidth > 960 && menuOpen) closeMenu(false);
  }, { passive: true });

  if ("ResizeObserver" in window) {
    var pageObserver = new ResizeObserver(function () {
      measureScrollRange();
      requestScrollPaint();
    });
    pageObserver.observe(document.body);
  }

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    });
  }

  /* Active navigation section */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-link]"));
  var trackedSections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute("href"));
  }).filter(Boolean);

  function setActiveNav(id) {
    navLinks.forEach(function (link) {
      var active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length) {
    var visibleSections = new Set();
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) visibleSections.add(entry.target.id);
        else visibleSections.delete(entry.target.id);
      });

      var activeId = "";
      trackedSections.forEach(function (section) {
        if (visibleSections.has(section.id)) activeId = section.id;
      });
      setActiveNav(activeId);
    }, { rootMargin: "-34% 0px -53% 0px", threshold: 0 });
    trackedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* Metrics that explain the shift once, when they enter view */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function animateCounter(element) {
    var target = Number(element.getAttribute("data-count"));
    var suffix = element.getAttribute("data-suffix") || "";
    if (!Number.isFinite(target)) return;

    var start = null;
    var duration = target > 100 ? 1180 : 920;

    function tick(now) {
      if (start === null) start = now;
      var progress = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 4);
      element.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) window.requestAnimationFrame(tick);
    }

    if (reduceMotion()) {
      element.textContent = target + suffix;
    } else {
      window.requestAnimationFrame(tick);
    }
  }

  if ("IntersectionObserver" in window && counters.length) {
    var counterObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -18% 0px", threshold: .45 });
    counters.forEach(function (counter) {
      counterObserver.observe(counter);
    });
  } else {
    counters.forEach(function (counter) {
      counter.textContent = counter.getAttribute("data-count") + (counter.getAttribute("data-suffix") || "");
    });
  }

  /* Footprint map: one coordinated state change makes the routes legible */
  var map = document.querySelector("[data-draw-map]");
  if (map) {
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      map.classList.add("is-drawn");
    } else {
      var mapObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-drawn");
          observer.unobserve(entry.target);
        });
      }, { threshold: .32 });
      mapObserver.observe(map);
    }
  }

  /* Interruptible hero depth */
  var hero = document.querySelector(".hero");
  var heroVisual = document.querySelector(".hero__visual");

  if (hero && heroVisual && finePointerQuery.matches && !reduceMotion()) {
    var heroTarget = { x: 0, y: 0 };
    var heroCurrent = { x: 0, y: 0 };
    var heroFrame = 0;
    var heroBounds = null;

    function runHeroParallax() {
      heroCurrent.x += (heroTarget.x - heroCurrent.x) * .13;
      heroCurrent.y += (heroTarget.y - heroCurrent.y) * .13;
      heroVisual.style.setProperty("--mx", heroCurrent.x.toFixed(4));
      heroVisual.style.setProperty("--my", heroCurrent.y.toFixed(4));

      var delta = Math.abs(heroTarget.x - heroCurrent.x) + Math.abs(heroTarget.y - heroCurrent.y);
      if (delta > .0015) {
        heroFrame = window.requestAnimationFrame(runHeroParallax);
      } else {
        heroFrame = 0;
      }
    }

    function requestHeroParallax() {
      if (!heroFrame) heroFrame = window.requestAnimationFrame(runHeroParallax);
    }

    heroVisual.addEventListener("pointerenter", function () {
      heroBounds = heroVisual.getBoundingClientRect();
    });

    heroVisual.addEventListener("pointermove", function (event) {
      if (!heroBounds) heroBounds = heroVisual.getBoundingClientRect();
      var x = ((event.clientX - heroBounds.left) / heroBounds.width - .5) * 2;
      var y = ((event.clientY - heroBounds.top) / heroBounds.height - .5) * 2;
      heroTarget.x = Math.max(-1, Math.min(1, x));
      heroTarget.y = Math.max(-1, Math.min(1, y));
      requestHeroParallax();
    });

    heroVisual.addEventListener("pointerleave", function () {
      heroTarget.x = 0;
      heroTarget.y = 0;
      heroBounds = null;
      requestHeroParallax();
    });
  }

  /* Product image follows the pointer while hovering, then settles back */
  var zoomAreas = Array.prototype.slice.call(document.querySelectorAll("[data-zoom]"));
  if (finePointerQuery.matches && !reduceMotion()) {
    zoomAreas.forEach(function (area) {
      var bounds = null;
      var targetX = 0;
      var targetY = 0;
      var pointerFrame = 0;

      function paintPointer() {
        pointerFrame = 0;
        area.style.setProperty("--zx", targetX.toFixed(3));
        area.style.setProperty("--zy", targetY.toFixed(3));
      }

      area.addEventListener("pointerenter", function () {
        bounds = area.getBoundingClientRect();
        area.classList.add("is-zooming");
      });

      area.addEventListener("pointermove", function (event) {
        if (!bounds) bounds = area.getBoundingClientRect();
        targetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - .5) * 2));
        targetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - .5) * 2));
        if (!pointerFrame) pointerFrame = window.requestAnimationFrame(paintPointer);
      });

      area.addEventListener("pointerleave", function () {
        bounds = null;
        targetX = 0;
        targetY = 0;
        if (pointerFrame) {
          window.cancelAnimationFrame(pointerFrame);
          pointerFrame = 0;
        }
        area.classList.remove("is-zooming");
        area.style.setProperty("--zx", "0");
        area.style.setProperty("--zy", "0");
      });
    });
  }
})();
