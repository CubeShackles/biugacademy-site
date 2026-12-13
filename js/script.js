/**
 * BIU.G Academy — navigation and language selector.
 *
 * Option A (applications not open): this script does NOT bind, collect, store or
 * send any form data. The first-cohort intake handler and the support widget
 * (previously sending data to the Academy API) have been removed.
 */

(function () {
  "use strict";

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (!toggle || !links) return;
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    function closeNav() {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeNav);
    });
    return closeNav;
  }

  function languageInPath(pathname) {
    var match = String(pathname || "").match(/(?:^|\/)(pt|en|fr)(?:\/|$)/i);
    return match ? match[1].toLowerCase() : "";
  }

  function detectActiveLanguage(pathname) {
    return languageInPath(pathname) || "pt";
  }

  function initLanguageSelector() {
    var selectors = document.querySelectorAll(".language-switcher, .lang-switcher");
    if (!selectors.length) return;
    var activeLang = detectActiveLanguage(window.location.pathname || "/");
    selectors.forEach(function (selector) {
      selector.querySelectorAll("a").forEach(function (link) {
        var lang = (link.getAttribute("data-lang") || "").toLowerCase();
        if (!lang) {
          var href = link.getAttribute("href") || "";
          lang = languageInPath(href);
        }
        link.classList.toggle("is-active", lang === activeLang);
      });
    });
  }

  function initAcademyMotion() {
    if (!("IntersectionObserver" in window)) return;
    if (!window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    var targets = document.querySelectorAll(
      ".academy-reading article, .academy-chapters article, .lesson-practice, .course-areas .tile"
    );
    if (!targets.length) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("academy-in-view");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (element) { observer.observe(element); });
  }

  function initDiscovery(closeNav) {
    var root = document.querySelector("[data-catalog]");
    if (!root) return;
    var tools = root.querySelector("[data-catalog-tools]");
    var input = root.querySelector("[type=search]");
    var empty = root.querySelector("[data-catalog-empty]");
    var reset = root.querySelector("[data-catalog-reset]");
    var filters = Array.from(root.querySelectorAll("[data-catalog-filter]"));
    var cards = Array.from(root.querySelectorAll("[data-catalog-topic]"));
    if (!tools || !input || !empty || !reset || !filters.length || !cards.length) return;
    tools.hidden = false;
    var selected = "all";
    function fold(s) {
      return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    }
    function applyFilters() {
      var tokens = fold(input.value.trim()).split(/\s+/).filter(Boolean);
      var count = 0;
      cards.forEach(function (card) {
        var terms = fold(card.textContent + " " + card.getAttribute("data-catalog-keywords"));
        var hit = (selected === "all" || card.getAttribute("data-catalog-topic") === selected) &&
          tokens.every(function (token) { return terms.includes(token); });
        card.hidden = !hit;
        if (hit) count += 1;
      });
      empty.hidden = count !== 0;
      filters.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-catalog-filter") === selected));
      });
    }
    var shortcut = document.querySelector(".disc-nav-search");
    if (shortcut) shortcut.addEventListener("click", function (event) {
      if (event.defaultPrevented || event.button !== 0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      if (closeNav) closeNav();
      if (root.id && window.location.hash !== "#" + root.id) {
        window.history.pushState(null, "", "#" + root.id);
      }
      root.scrollIntoView({ block: "start" });
      input.focus({ preventScroll: true });
    });
    input.addEventListener("input", applyFilters);
    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { input.value = ""; applyFilters(); }
    });
    filters.forEach(function (button) {
      button.addEventListener("click", function () {
        selected = button.getAttribute("data-catalog-filter");
        applyFilters();
      });
    });
    reset.addEventListener("click", function () {
      input.value = "";
      selected = "all";
      applyFilters();
      input.focus();
    });
    function openTopic() {
      var hash = window.location.hash;
      if (!/^#tema-[a-z]+$/.test(hash)) return;
      var detail = document.getElementById(hash.slice(1));
      if (detail && detail.tagName === "DETAILS") detail.open = true;
    }
    window.addEventListener("hashchange", openTopic);
    openTopic();
  }

  function initPromotions() {
    var rail = document.querySelector("[data-promo-rail]");
    if (!rail) return;
    var links = Array.from(rail.parentElement.querySelectorAll(".disc-promo-controls a"));
    var slides = Array.from(rail.children);
    if (slides.length !== links.length) return;
    function select(index) {
      links.forEach(function (link, i) {
        if (i === index) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }
    links.forEach(function (link, index) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        rail.scrollTo({
          left: slides[index].offsetLeft - slides[0].offsetLeft,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        });
        select(index);
      });
    });
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio >= 0.65) select(slides.indexOf(entry.target));
        });
      }, { root: rail, threshold: 0.65 });
      slides.forEach(function (slide) { observer.observe(slide); });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var closeNav = initNav();
    initLanguageSelector();
    initAcademyMotion();
    initDiscovery(closeNav);
    initPromotions();
  });
})();
