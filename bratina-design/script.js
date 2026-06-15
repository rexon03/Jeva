/* ============================================================
   Bratina Design — interaction layer
   Scroll reveals · parallax · 3D tilt · drag rail · cursor glow
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* -------------------------------------------------- */
  /* Scroll reveals (staggered)                         */
  /* -------------------------------------------------- */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const groups = new Map();
    revealEls.forEach((el) => {
      const parent = el.closest(".story__grid, .rail__track, .hero, .shop__inner") || el.parentElement;
      if (!groups.has(parent)) groups.set(parent, 0);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const parent = el.closest(".story__grid, .rail__track, .hero, .shop__inner") || el.parentElement;
          const order = groups.get(parent) || 0;
          el.style.setProperty("--reveal-delay", (order * 0.09) + "s");
          groups.set(parent, order + 1);
          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* -------------------------------------------------- */
  /* Progress rail + sticky nav                         */
  /* -------------------------------------------------- */
  const railFill = document.querySelector(".progress-rail__fill");
  const nav = document.querySelector(".nav");
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (railFill) railFill.style.width = (p * 100) + "%";
      nav.classList.toggle("is-stuck", window.scrollY > 40);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* -------------------------------------------------- */
  /* Cursor glow                                        */
  /* -------------------------------------------------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && isFinePointer && !reduceMotion) {
    let gx = window.innerWidth / 2, gy = window.innerHeight / 2;
    let tx = gx, ty = gy;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX; ty = e.clientY;
      glow.style.opacity = "1";
    });
    (function follow() {
      gx = lerp(gx, tx, 0.12);
      gy = lerp(gy, ty, 0.12);
      glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
      requestAnimationFrame(follow);
    })();
  }

  /* -------------------------------------------------- */
  /* Atmosphere + hero parallax (mouse + scroll)        */
  /* -------------------------------------------------- */
  const depthEls = Array.from(document.querySelectorAll("[data-depth]"));
  const floatEls = Array.from(document.querySelectorAll("[data-float]"));
  const stage = document.getElementById("stage");
  const tilt = document.querySelector("[data-tilt]");

  let pointerX = 0, pointerY = 0;   // -1..1
  let curX = 0, curY = 0;

  if (isFinePointer && !reduceMotion) {
    window.addEventListener("mousemove", (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  function animateParallax() {
    curX = lerp(curX, pointerX, 0.06);
    curY = lerp(curY, pointerY, 0.06);
    const scrollY = window.scrollY;

    depthEls.forEach((el) => {
      const d = parseFloat(el.dataset.depth) || 0;
      el.style.transform = `translate3d(${curX * d * 600}px, ${curY * d * 400 + scrollY * d}px, 0)`;
    });

    floatEls.forEach((el) => {
      const i = parseInt(el.dataset.float, 10) || 1;
      const d = 0.4 + i * 0.18;
      el.style.transform = `translate3d(${curX * d * 22}px, ${curY * d * 18}px, 0)`;
    });

    // 3D tilt of the phone toward the cursor
    if (tilt) {
      const ry = curX * 14;
      const rx = -curY * 12;
      tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    }

    requestAnimationFrame(animateParallax);
  }

  if (!reduceMotion) {
    if (stage) stage.style.perspective = "1100px";
    requestAnimationFrame(animateParallax);
  }

  /* -------------------------------------------------- */
  /* Hero fade on scroll                                */
  /* -------------------------------------------------- */
  const hero = document.getElementById("hero");
  if (hero && !reduceMotion) {
    window.addEventListener(
      "scroll",
      () => {
        const t = Math.min(window.scrollY / window.innerHeight, 1);
        const stageEl = document.getElementById("stage");
        if (stageEl) {
          stageEl.style.opacity = String(1 - t * 0.85);
          stageEl.style.filter = `blur(${t * 6}px)`;
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------- */
  /* Feature card pointer glow (spotlight follows)      */
  /* -------------------------------------------------- */
  if (isFinePointer) {
    document.querySelectorAll(".feature").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
      });
    });
  }

  /* -------------------------------------------------- */
  /* Collection rail — drag to scroll                   */
  /* -------------------------------------------------- */
  const rail = document.getElementById("rail");
  if (rail) {
    let down = false, startX = 0, startScroll = 0, moved = false;

    rail.addEventListener("pointerdown", (e) => {
      down = true; moved = false;
      startX = e.clientX;
      startScroll = rail.scrollLeft;
      rail.classList.add("is-dragging");
      rail.setPointerCapture(e.pointerId);
    });
    rail.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      rail.scrollLeft = startScroll - dx;
    });
    const end = (e) => {
      down = false;
      rail.classList.remove("is-dragging");
      if (e.pointerId != null && rail.hasPointerCapture && rail.hasPointerCapture(e.pointerId)) {
        rail.releasePointerCapture(e.pointerId);
      }
    };
    rail.addEventListener("pointerup", end);
    rail.addEventListener("pointercancel", end);
    // prevent accidental navigation after a drag
    rail.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", (e) => { if (moved) e.preventDefault(); })
    );
    // vertical wheel -> horizontal scroll over the rail
    rail.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          rail.scrollLeft += e.deltaY;
          e.preventDefault();
        }
      },
      { passive: false }
    );
  }

  /* -------------------------------------------------- */
  /* Smooth anchor scrolling                            */
  /* -------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      }
    });
  });
})();
