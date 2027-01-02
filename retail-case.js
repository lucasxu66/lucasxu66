/* ==========================================================================
   AI for Retail Intelligence — case study interactions
   1. Scroll progress
   2. Reveal-on-scroll
   3. Scroll-triggered counters
   4. Card tilt + spotlight
   5. Hero pointer parallax
   6. Hero data-flow canvas
   ========================================================================== */

(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------------------------------------------------------------
     1. Scroll progress
     --------------------------------------------------------------------- */
  const progressBar = $(".case-progress i");
  let progressTicking = false;

  function updateProgress() {
    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    progressTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!progressTicking) {
        progressTicking = true;
        window.requestAnimationFrame(updateProgress);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateProgress);
  updateProgress();

  /* ---------------------------------------------------------------------
     2. Reveal-on-scroll
     --------------------------------------------------------------------- */
  const revealEls = $$(".reveal");

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.remove("reveal", "is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          observer.unobserve(el);

          const parent = el.parentElement;
          const siblings = parent
            ? Array.from(parent.children).filter((child) =>
                child.classList.contains("reveal")
              )
            : [];
          const index = Math.max(0, siblings.indexOf(el));
          const delay = Math.min(index * 85, 340);

          el.style.setProperty("--reveal-delay", `${delay}ms`);
          el.classList.add("is-visible");

          window.setTimeout(() => {
            el.classList.remove("reveal", "is-visible");
            el.style.removeProperty("--reveal-delay");
          }, 860 + delay);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------------------
     3. Scroll-triggered counters
     --------------------------------------------------------------------- */
  const counters = $$("[data-count]");
  const finalCounterText = new Map();

  function formatCounter(value, el) {
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    return `${prefix}${value.toFixed(decimals)}${suffix}`;
  }

  const countedHosts = new WeakSet();
  function markCounterHost(el) {
    const host = el.closest(".hero-stat, .impact-cell, .case-pillar__stats > div");
    if (host && !countedHosts.has(host)) {
      countedHosts.add(host);
      host.classList.add("is-counted");
    }
  }

  counters.forEach((el) => {
    const target = parseFloat(el.getAttribute("data-count"));
    if (Number.isNaN(target)) return;
    finalCounterText.set(el, formatCounter(target, el));
    if (!reducedMotion) el.textContent = formatCounter(0, el);
  });

  function runCounter(el) {
    const target = parseFloat(el.getAttribute("data-count"));
    const finalText = finalCounterText.get(el);
    if (Number.isNaN(target) || finalText === undefined) return;
    markCounterHost(el);

    if (reducedMotion) {
      el.textContent = finalText;
      return;
    }

    const duration = 1550;
    let startTime = null;

    function step(now) {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = formatCounter(target * eased, el);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = finalText;
      }
    }

    window.requestAnimationFrame(step);
  }

  if (counters.length) {
    if (reducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach((el) => {
        const finalText = finalCounterText.get(el);
        if (finalText !== undefined) el.textContent = finalText;
        markCounterHost(el);
      });
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            runCounter(entry.target);
          });
        },
        { threshold: 0.35, rootMargin: "0px 0px -5% 0px" }
      );
      counters.forEach((el) => {
        if (finalCounterText.has(el)) counterObserver.observe(el);
      });
    }
  }

  /* ---------------------------------------------------------------------
     4. Card tilt + spotlight
     --------------------------------------------------------------------- */
  if (!reducedMotion && finePointer) {
    $$(".tilt").forEach((el) => {
      let rect = null;
      let leaveAnimation = null;

      el.addEventListener("pointerenter", () => {
        if (el.classList.contains("reveal") && !el.classList.contains("is-visible")) {
          return;
        }
        if (leaveAnimation) {
          leaveAnimation.cancel();
          leaveAnimation = null;
        }
        rect = el.getBoundingClientRect();
        el.classList.add("is-tilting");
      });

      el.addEventListener("pointermove", (event) => {
        if (!rect) return;
        const x = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
        const y = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
        el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
        const rotateX = (0.5 - y) * 5.5;
        const rotateY = (x - 0.5) * 6.5;
        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
      });

      const resetTilt = () => {
        rect = null;
        el.classList.remove("is-tilting");
        const from = el.style.transform;
        if (!from) return;
        el.style.transform = "";
        if (typeof el.animate === "function") {
          leaveAnimation = el.animate(
            [{ transform: from }, { transform: "none" }],
            { duration: 320, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" }
          );
          leaveAnimation.onfinish = () => {
            leaveAnimation = null;
          };
        }
      };

      el.addEventListener("pointerleave", resetTilt);
      el.addEventListener("pointercancel", resetTilt);
    });
  }

  /* ---------------------------------------------------------------------
     5. Hero pointer parallax
     --------------------------------------------------------------------- */
  const hero = $(".case-hero");

  if (hero && !reducedMotion && finePointer) {
    hero.addEventListener("pointermove", (event) => {
      const rect = hero.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const py = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      hero.style.setProperty("--px", Math.min(Math.max(px, -1), 1).toFixed(3));
      hero.style.setProperty("--py", Math.min(Math.max(py, -1), 1).toFixed(3));
      hero.classList.add("is-parallax");
    });

    hero.addEventListener("pointerleave", () => {
      hero.classList.remove("is-parallax");
      hero.style.setProperty("--px", "0");
      hero.style.setProperty("--py", "0");
    });
  }

  /* ---------------------------------------------------------------------
     6. Hero data-flow canvas
     --------------------------------------------------------------------- */
  const heroCanvas = $(".case-hero__canvas");

  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    if (ctx) {
      let width = 0;
      let height = 0;
      let dpr = 1;
      let nodes = [];
      let edges = [];
      let packets = [];
      let rafId = 0;
      let startTime = 0;
      let elapsedBeforePause = 0;
      let isVisible = true;

      const rand = (seed) => {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
      };

      function buildScene() {
        const cols = Math.max(3, Math.ceil(width / 150) + 1);
        const rows = Math.max(2, Math.ceil(height / 120) + 1);

        nodes = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const seed = r * 31 + c * 17 + 5;
            nodes.push({
              x: (c / (cols - 1)) * (width + 80) - 40 + (rand(seed) - 0.5) * 70,
              y: (r / (rows - 1)) * (height + 60) - 30 + (rand(seed + 3) - 0.5) * 60,
              radius: 1 + rand(seed + 7) * 1.1,
              phase: rand(seed + 11) * Math.PI * 2,
            });
          }
        }

        edges = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (c < cols - 1) edges.push([i, i + 1]);
            if (r < rows - 1) edges.push([i, i + cols]);
            if (c < cols - 1 && r < rows - 1 && rand(i + 19) > 0.55) {
              edges.push([i, i + cols + 1]);
            }
          }
        }

        packets = [];
        const packetCount = Math.max(10, Math.min(24, Math.round(edges.length * 0.24)));
        for (let i = 0; i < packetCount; i++) {
          const edge = edges[Math.floor(rand(i * 7 + 2) * edges.length)];
          packets.push({
            from: edge[0],
            to: edge[1],
            offset: rand(i * 13 + 4),
            speed: 0.11 + rand(i * 5 + 6) * 0.15,
            size: 1.6 + rand(i * 3 + 8) * 1.4,
            color: i % 3 === 0 ? "122, 217, 232" : "255, 122, 74",
          });
        }
      }

      function draw(time) {
        ctx.clearRect(0, 0, width, height);

        ctx.lineWidth = 1;
        for (let i = 0; i < edges.length; i++) {
          const a = nodes[edges[i][0]];
          const b = nodes[edges[i][1]];
          const alpha = 0.05 + Math.sin(time * 0.35 + i * 0.4) * 0.02;
          ctx.strokeStyle = `rgba(244, 241, 234, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const pulse = 0.55 + Math.sin(time * 0.9 + node.phase) * 0.25;
          ctx.fillStyle = `rgba(244, 241, 234, ${(0.1 + pulse * 0.08).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let i = 0; i < packets.length; i++) {
          const packet = packets[i];
          const from = nodes[packet.from];
          const to = nodes[packet.to];
          if (!from || !to) continue;

          const t = (time * packet.speed + packet.offset) % 1;
          const x = from.x + (to.x - from.x) * t;
          const y = from.y + (to.y - from.y) * t;
          const fade = Math.sin(t * Math.PI);

          const tailT = Math.max(0, t - 0.09);
          const tx = from.x + (to.x - from.x) * tailT;
          const ty = from.y + (to.y - from.y) * tailT;
          const gradient = ctx.createLinearGradient(tx, ty, x, y);
          gradient.addColorStop(0, `rgba(${packet.color}, 0)`);
          gradient.addColorStop(1, `rgba(${packet.color}, ${(0.35 * fade).toFixed(3)})`);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(x, y);
          ctx.stroke();

          ctx.save();
          ctx.shadowColor = `rgba(${packet.color}, 0.8)`;
          ctx.shadowBlur = 10;
          ctx.fillStyle = `rgba(${packet.color}, ${(0.28 + fade * 0.6).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, packet.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      function resize() {
        const rect = heroCanvas.getBoundingClientRect();
        width = heroCanvas.clientWidth || rect.width;
        height = heroCanvas.clientHeight || rect.height;
        if (!width || !height) return;

        dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroCanvas.width = Math.round(width * dpr);
        heroCanvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildScene();

        if (reducedMotion) draw(0);
      }

      function loop(now) {
        if (!isVisible) {
          rafId = 0;
          return;
        }
        const time = elapsedBeforePause + (now - startTime) / 1000;
        draw(time);
        rafId = window.requestAnimationFrame(loop);
      }

      function startCanvas() {
        if (reducedMotion || rafId) return;
        startTime = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }

      function stopCanvas() {
        if (!rafId) return;
        elapsedBeforePause += (performance.now() - startTime) / 1000;
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      resize();

      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(() => {
          resize();
          if (reducedMotion) draw(0);
        }).observe(heroCanvas);
      } else {
        window.addEventListener("resize", resize);
      }

      if (!reducedMotion) {
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                isVisible = entry.isIntersecting;
                if (isVisible) startCanvas();
                else stopCanvas();
              });
            },
            { threshold: 0.02 }
          ).observe(heroCanvas);
        } else {
          startCanvas();
        }

        document.addEventListener("visibilitychange", () => {
          if (document.hidden) stopCanvas();
          else if (isVisible) startCanvas();
        });
      }
    }
  }
})();
