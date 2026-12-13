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
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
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

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initLanguageSelector();
    initAcademyMotion();
  });
})();
