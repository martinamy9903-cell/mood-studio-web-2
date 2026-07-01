/* =============================================================
   Mood — Design Studio
   Motion: reveal-on-scroll and parallax. Kept separate from the
   core app logic so it can be disabled on its own. All hidden
   states live in CSS under .anim, so nothing is lost if this
   script never runs.
   ============================================================= */

(() => {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Progressive hooks
     Hover affordances and reveal tags applied to lower sections
     that live below the fold, so no markup duplication is needed.
     --------------------------------------------------------- */
  function enhance() {
    document.querySelectorAll(".price-card, .service-card").forEach(function (el) {
      el.classList.add("hov-card");
    });
    document.querySelectorAll(".price-btn, .submit, .nav__pill--cta").forEach(function (el) {
      el.classList.add("hov-btn");
    });

    function tag(el, variant, i) {
      if (!el || el.hasAttribute("data-reveal")) return;
      el.setAttribute("data-reveal", variant);
      if (i != null) el.style.setProperty("--i", i);
    }

    tag(document.querySelector("#pricing > h2"), "up");
    document.querySelectorAll("#pricing .grid > div").forEach(function (el, i) {
      tag(el, "up", i % 4);
    });

    tag(document.querySelector("#faq > h2"), "up");
    document.querySelectorAll("#faq .faq-item").forEach(function (el, i) {
      tag(el, "up", i);
    });

    tag(document.querySelector("#contact > h2"), "up");
    tag(document.querySelector("#contact form"), "up", 1);
  }

  /* ---------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------- */
  function initReveal() {
    var targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length || reduce || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0 },
    );

    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------------------------------------------------------
     Parallax
     Each target moves a fraction of its distance from the
     viewport centre. Updates are throttled with rAF.
     --------------------------------------------------------- */
  function initParallax() {
    var items = [].slice.call(document.querySelectorAll("[data-parallax]"));
    if (!items.length || reduce) return;

    var ticking = false;

    function update() {
      var mid = window.innerHeight / 2;
      items.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
        var offset = rect.top + rect.height / 2 - mid;
        el.style.setProperty("--py", (-offset * speed).toFixed(1) + "px");
      });
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------------------------------------------------------
     Boot
     Reveals wait for the loading screen to finish so the hero
     intro is actually seen; parallax can start right away.
     --------------------------------------------------------- */
  function start() {
    enhance();
    initReveal();
  }

  initParallax();

  if (document.documentElement.classList.contains("loaded")) {
    start();
  } else {
    var started = false;
    var run = function () {
      if (started) return;
      started = true;
      start();
    };
    window.addEventListener("mood:loaded", run);
    // Fallback in case the loaded event never fires.
    setTimeout(run, 6500);
  }
})();
