/* =============================================================
   Mood — Design Studio
   App logic: builds the cube and the project rows, wires the
   accordion, filters and contact form. Everything is grouped
   into small init functions called once the DOM is ready.
   ============================================================= */

(() => {
  "use strict";

  /* ---------------------------------------------------------
     Assets
     When an inline asset map is provided it wins; otherwise we
     fall back to files under assets/img.
     --------------------------------------------------------- */
  const inline = window.MOOD_ASSETS || null;

  const TILE_COUNT = 27;
  const TILES = inline
    ? inline.tiles
    : Array.from(
        { length: TILE_COUNT },
        (_, i) => `assets/img/tile-${String(i).padStart(2, "0")}.jpg`,
      );

  /* Tiles that are flat illustrations are skipped in the rows so
     the cropped marquee only shows photographic mockups. */
  const PHOTO = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 18, 19, 20, 22, 23, 24,
  ];

  /* ---------------------------------------------------------
     Project data — rendered from a template, no repeated markup
     --------------------------------------------------------- */
  const PROJECTS = [
    {
      tags: ["Brand identity", "Editorial", "Packaging"],
      title:
        "Avant-Garde Territory: visual language for telling the story of Ural's Avant-garde architecture in a modern way.",
      body: [
        "Avant-Garde Territory is a cultural project dedicated to preserving and promoting the Ural region's constructivist architecture. The project aims to reimagine the perception of the Avant-garde movement, giving it a modern look and turning this cultural legacy into a key tourist attraction.",
        "We created a flexible identity that merges Avant-garde principles with a modern approach, combining bold colors, geometric forms, and neo-grotesque typography. At its center stands the region's iconic constructivist building, reimagined as a graphic symbol of cultural continuity.",
      ],
      tiles: PHOTO.slice(0, 7),
    },
    {
      tags: ["Brand identity", "Illustration"],
      title:
        "Open Office: a friendly identity for the platform where businesses meet, share, and grow together.",
      body: [
        "Open Office is a leading project for business tours, guest visits, and partner meetings. The company values experience exchange as a driver of growth, while keeping a clear focus on key business metrics. At its core are trust, confidentiality, and genuine long-term relationships.",
        "The identity was crafted to invite openness and authentic dialogue. The office becomes more than a space — it's a place for dialogue, sharing, and passion for work. Serif and sans typography mix with smooth shapes, while lively office-life illustrations and a bold palette add energy.",
      ],
      tiles: PHOTO.slice(7, 14),
    },
    {
      tags: ["Brand identity", "Illustration"],
      title:
        "Open Office: a friendly identity for the platform where businesses meet, share, and grow together.",
      body: [
        "Open Office is a leading project for business tours, guest visits, and partner meetings. The company values experience exchange as a driver of growth, while keeping a clear focus on key business metrics. At its core are trust, confidentiality, and genuine long-term relationships.",
        "The identity was crafted to invite openness and authentic dialogue. The office becomes more than a space — it's a place for dialogue, sharing, and passion for work. Serif and sans typography mix with smooth shapes, while lively office-life illustrations and a bold palette add energy.",
      ],
      tiles: PHOTO.slice(14, 20),
    },
  ];

  /* ---------------------------------------------------------
     Photo cube
     --------------------------------------------------------- */
  const FACES = ["front", "back", "right", "left", "top", "bottom"];

  function buildCube() {
    const cube = document.getElementById("cube");
    if (!cube) return;

    FACES.forEach((name, faceIndex) => {
      const face = document.createElement("div");
      face.className = `cube__face cube__face--${name}`;
      for (let i = 0; i < 9; i++) {
        const img = document.createElement("img");
        img.src = TILES[(faceIndex * 7 + i * 5 + faceIndex * 2) % TILES.length];
        img.alt = "";
        face.appendChild(img);
      }
      cube.appendChild(face);
    });
  }

  function initCubeInteraction() {
    const cube = document.getElementById("cube");
    const stage = document.getElementById("cube-stage");
    if (!cube || !stage) return;

    let rotX = -22;
    let rotY = 32;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let autoplay = true;

    const render = () => {
      cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    };

    const tick = () => {
      if (autoplay) {
        rotY += 0.14;
        render();
      }
      requestAnimationFrame(tick);
    };

    const start = (x, y) => {
      dragging = true;
      autoplay = false;
      lastX = x;
      lastY = y;
    };
    const move = (x, y) => {
      if (!dragging) return;
      rotY += (x - lastX) * 0.5;
      rotX -= (y - lastY) * 0.5;
      rotX = Math.max(-90, Math.min(90, rotX));
      lastX = x;
      lastY = y;
      render();
    };
    const end = () => {
      dragging = false;
    };

    stage.addEventListener("mousedown", (e) => start(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("mouseup", end);
    stage.addEventListener(
      "touchstart",
      (e) => {
        const t = e.touches[0];
        start(t.clientX, t.clientY);
      },
      { passive: true },
    );
    window.addEventListener(
      "touchmove",
      (e) => {
        const t = e.touches[0];
        move(t.clientX, t.clientY);
      },
      { passive: true },
    );
    window.addEventListener("touchend", end);

    render();
    tick();
  }

  /* ---------------------------------------------------------
     Projects — render from data + scroll-driven image height
     --------------------------------------------------------- */
  function buildProjects() {
    const list = document.getElementById("projects");
    const template = document.getElementById("project-template");
    if (!list || !template) return;

    PROJECTS.forEach((project) => {
      const node = template.content.cloneNode(true);

      const tagWrap = node.querySelector("[data-tags]");
      project.tags.forEach((label, i) => {
        const pill = document.createElement("span");
        pill.className =
          "pill border border-white/35 rounded-full px-6 py-2.5 font-medium" +
          (i === 0 ? " is-active" : " text-white/85");
        pill.textContent = label;
        tagWrap.appendChild(pill);
      });

      node.querySelector("[data-title]").textContent = project.title;
      const bodyWrap = node.querySelector("[data-body]");
      bodyWrap.querySelectorAll("p").forEach((p, i) => {
        p.textContent = project.body[i] || "";
      });

      const track = node.querySelector("[data-track]");
      const set = project.tiles.map((t) => TILES[t]);
      [...set, ...set].forEach((src) => {
        const img = document.createElement("img");
        img.src = src;
        img.alt = "";
        track.appendChild(img);
      });

      list.appendChild(node);
    });
  }

  function initProjectStretch() {
    const marquees = [...document.querySelectorAll(".marquee")];
    if (!marquees.length) return;

    const MIN = 180;
    const MAX = 330;
    let ticking = false;

    const update = () => {
      const vh = window.innerHeight;
      marquees.forEach((row) => {
        const rect = row.getBoundingClientRect();
        let progress = (vh - rect.top) / (vh + rect.height);
        progress = Math.max(0, Math.min(1, progress));
        row.style.setProperty(
          "--row-h",
          `${(MIN + progress * (MAX - MIN)).toFixed(1)}px`,
        );
      });
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------------------------------------------------------
     FAQ accordion (single panel open at a time)
     --------------------------------------------------------- */
  function initFaq() {
    document.querySelectorAll(".faq-item__trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".faq-item");
        const wasOpen = item.classList.contains("is-open");
        document
          .querySelectorAll(".faq-item")
          .forEach((i) => i.classList.remove("is-open"));
        if (!wasOpen) item.classList.add("is-open");
      });
    });
  }

  /* ---------------------------------------------------------
     Contact form (demo: no network request)
     --------------------------------------------------------- */
  function initForm() {
    const form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      document.getElementById("form-note").classList.add("is-visible");
      form.reset();
    });
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  function boot() {
    buildCube();
    initCubeInteraction();
    buildProjects();
    initProjectStretch();
    initFaq();
    initForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
