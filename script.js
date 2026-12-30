/* ==========================================================================
   Lucas — Personal Homepage interactions
   1. Header state, scroll progress, scrollspy
   2. Mobile menu
   3. Reveal-on-scroll
   4. Scroll-triggered animated counters
   5. Generative "Perception Field" canvas (hero)
   6. Copy email
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------------------
     1. Header, scroll progress, scrollspy
     --------------------------------------------------------------------- */
  const header = $("#siteHeader");
  const progressBar = $(".scroll-progress i");
  const navLinks = $$(".nav-links a[data-nav]");
  const navSections = navLinks
    .map((link) => $(link.getAttribute("href")))
    .filter(Boolean);

  let scrollTicking = false;

  function updateOnScroll() {
    const y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(y / docHeight, 0), 1) : 0;
      progressBar.style.transform = "scaleX(" + progress + ")";
    }

    if (navSections.length) {
      const probe = y + Math.min(window.innerHeight * 0.34, 320);
      let currentId = "";
      navSections.forEach((section) => {
        const top = section.getBoundingClientRect().top + y;
        if (top <= probe) currentId = section.id;
      });
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + currentId);
      });
    }

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateOnScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateOnScroll, { passive: true });
  updateOnScroll();

  /* ---------------------------------------------------------------------
     2. Mobile menu
     --------------------------------------------------------------------- */
  const menuToggle = $(".menu-toggle");
  const mobileMenu = $("#mobileMenu");

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    $$("a", mobileMenu).forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });

    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        header &&
        !header.contains(event.target)
      ) {
        setMenu(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------------------------------------------------------------------
     3. Reveal on scroll
     --------------------------------------------------------------------- */
  const revealEls = $$(".reveal");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        visible.forEach((entry, index) => {
          const delay = Math.min(index * 70, 280);
          entry.target.style.setProperty("--reveal-delay", delay + "ms");
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -5% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------------------------------------------------------------------
     4. Scroll-triggered animated counters
     --------------------------------------------------------------------- */
  const counters = $$("[data-count]");

  function formatCounter(value, el) {
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const formatted =
      el.dataset.commas === "true"
        ? value.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
          })
        : value.toFixed(decimals);
    return prefix + formatted + suffix;
  }

  function markCounted(el) {
    el.classList.remove("is-counting");
    el.classList.add("is-counted");
    el.dataset.counted = "true";
    const stat = el.closest(".stat");
    if (stat) stat.classList.add("is-counted");
  }

  function runCounter(el) {
    if (el.dataset.counted === "true") return;
    const target = parseFloat(el.dataset.count);
    if (isNaN(target)) {
      markCounted(el);
      return;
    }
    const startValue = parseFloat(el.dataset.from || "0");
    const duration = parseFloat(el.dataset.duration || "1700");

    if (prefersReducedMotion) {
      el.textContent = formatCounter(target, el);
      markCounted(el);
      return;
    }

    const startedAt = performance.now();
    el.classList.add("is-counting");

    function tick(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const value = startValue + (target - startValue) * eased;
      el.textContent = formatCounter(value, el);

      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = formatCounter(target, el);
        markCounted(el);
      }
    }

    window.requestAnimationFrame(tick);
  }

  if (counters.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach((el) => {
        const target = parseFloat(el.dataset.count);
        if (!isNaN(target)) el.textContent = formatCounter(target, el);
        markCounted(el);
      });
    } else {
      counters.forEach((el) => {
        const startValue = parseFloat(el.dataset.from || "0");
        el.textContent = formatCounter(startValue, el);
      });

      const counterObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => {
              const ra = a.target.getBoundingClientRect();
              const rb = b.target.getBoundingClientRect();
              return ra.top - rb.top || ra.left - rb.left;
            });

          visible.forEach((entry, index) => {
            counterObserver.unobserve(entry.target);
            window.setTimeout(() => runCounter(entry.target), Math.min(index * 85, 510));
          });
        },
        { threshold: 0.35, rootMargin: "0px 0px -6% 0px" }
      );

      counters.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ---------------------------------------------------------------------
     5. Generative hero canvas — "Perception Field"
     --------------------------------------------------------------------- */
  const canvas = $("#fieldCanvas");

  if (canvas) {
    const ctx = canvas.getContext("2d");

    if (ctx) {
      let W = 0;
      let H = 0;
      let rafId = null;
      let running = false;
      let elapsed = 0;
      let lastTime = performance.now();
      let pageVisible = !document.hidden;

      const LANES = [
        {
          pts: [[0.52, 1.06], [0.78, 0.82], [0.27, 0.62], [0.57, 0.36]],
          rgb: "255, 125, 82",
          count: 28,
          size: 2.5
        },
        {
          pts: [[0.1, 1.05], [0.4, 0.84], [0.3, 0.58], [0.51, 0.36]],
          rgb: "122, 217, 232",
          count: 16,
          size: 1.7
        },
        {
          pts: [[0.94, 1.05], [0.68, 0.84], [0.72, 0.58], [0.63, 0.36]],
          rgb: "122, 217, 232",
          count: 16,
          size: 1.7
        }
      ];

      const CLOUDS = [
        { cx: 0.74, cy: 0.24, sx: 0.16, sy: 0.1, n: 22, rgb: "122, 217, 232" },
        { cx: 0.26, cy: 0.37, sx: 0.15, sy: 0.09, n: 16, rgb: "244, 241, 234" },
        { cx: 0.84, cy: 0.62, sx: 0.11, sy: 0.16, n: 12, rgb: "255, 125, 82" },
        { cx: 0.14, cy: 0.7, sx: 0.11, sy: 0.15, n: 12, rgb: "122, 217, 232" }
      ];

      function makeRand(seed) {
        let s = seed % 2147483647;
        if (s <= 0) s += 2147483646;
        return function () {
          s = (s * 16807) % 2147483647;
          return (s - 1) / 2147483646;
        };
      }

      const particles = [];
      LANES.forEach((lane, laneIndex) => {
        const rnd = makeRand(101 + laneIndex * 137);
        for (let i = 0; i < lane.count; i++) {
          particles.push({
            lane: laneIndex,
            offset: rnd(),
            speed: 0.03 + rnd() * 0.042,
            size: 0.62 + rnd() * 0.85,
            alpha: 0.45 + rnd() * 0.5,
            wobble: rnd() * Math.PI * 2
          });
        }
      });

      const dust = [];
      CLOUDS.forEach((cloud, ci) => {
        const rnd = makeRand(509 + ci * 211);
        for (let i = 0; i < cloud.n; i++) {
          const nx = cloud.cx + (rnd() + rnd() - 1) * cloud.sx * 1.6;
          const ny = cloud.cy + (rnd() + rnd() - 1) * cloud.sy * 1.6;
          dust.push({
            x: Math.min(Math.max(nx, 0.04), 0.96),
            y: Math.min(Math.max(ny, 0.08), 0.9),
            r: 0.5 + rnd() * 1.3,
            alpha: 0.14 + rnd() * 0.38,
            rgb: cloud.rgb,
            phase: rnd() * Math.PI * 2,
            twinkle: 0.5 + rnd() * 1.2
          });
        }
      });

      function bez(pts, t) {
        const u = 1 - t;
        const a = u * u * u;
        const b = 3 * u * u * t;
        const c = 3 * u * t * t;
        const d = t * t * t;
        return {
          x: a * pts[0][0] + b * pts[1][0] + c * pts[2][0] + d * pts[3][0],
          y: a * pts[0][1] + b * pts[1][1] + c * pts[2][1] + d * pts[3][1]
        };
      }

      function traceCurve(pts) {
        const STEPS = 64;
        ctx.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const p = bez(pts, i / STEPS);
          const x = p.x * W;
          const y = p.y * H;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }

      function strokeLane(pts, rgb, width, alpha, dash) {
        ctx.save();
        traceCurve(pts);
        if (dash) ctx.setLineDash(dash);
        ctx.strokeStyle = "rgba(" + rgb + ", " + alpha + ")";
        ctx.lineWidth = width;
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      }

      function drawFloor(time) {
        const horizon = H * 0.36;
        ctx.save();

        // Converging grid lines
        for (let i = -10; i <= 10; i++) {
          const bottomX = W * 0.57 + i * W * 0.17;
          const topX = W * 0.57 + i * W * 0.022;
          const grad = ctx.createLinearGradient(0, horizon, 0, H);
          grad.addColorStop(0, "rgba(244, 241, 234, 0)");
          grad.addColorStop(0.42, "rgba(244, 241, 234, 0.028)");
          grad.addColorStop(1, "rgba(244, 241, 234, 0.07)");
          ctx.beginPath();
          ctx.moveTo(topX, horizon);
          ctx.lineTo(bottomX, H);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Perspective cross lines
        for (let k = 1; k <= 9; k++) {
          const f = k / 9;
          const y = horizon + (H - horizon) * Math.pow(f, 2.05);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.strokeStyle = "rgba(244, 241, 234, " + (0.022 + 0.06 * f) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Horizon hairline
        const horizonGrad = ctx.createLinearGradient(0, 0, W, 0);
        horizonGrad.addColorStop(0, "rgba(244, 241, 234, 0)");
        horizonGrad.addColorStop(0.5, "rgba(244, 241, 234, 0.16)");
        horizonGrad.addColorStop(1, "rgba(244, 241, 234, 0)");
        ctx.beginPath();
        ctx.moveTo(0, horizon);
        ctx.lineTo(W, horizon);
        ctx.strokeStyle = horizonGrad;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }

      function drawLidarRings(time) {
        const cx = W * 0.57;
        const cy = H * 0.64;
        ctx.save();

        for (let k = 0; k < 3; k++) {
          const phase = (time * 0.17 + k / 3) % 1;
          const rx = W * (0.1 + phase * 0.62);
          const ry = rx * 0.4;
          const alpha = (1 - phase) * 0.15;

          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(122, 217, 232, " + alpha + ")";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, -0.62 + phase, -0.1 + phase);
          ctx.strokeStyle = "rgba(122, 217, 232, " + alpha * 2.4 + ")";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        ctx.restore();
      }

      function drawDust(time) {
        for (let i = 0; i < dust.length; i++) {
          const p = dust[i];
          const twinkle = 0.62 + 0.38 * Math.sin(time * p.twinkle + p.phase);
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + p.rgb + ", " + p.alpha * twinkle + ")";
          ctx.fill();
        }
      }

      function drawLanes() {
        const center = LANES[0];
        const left = LANES[1];
        const right = LANES[2];

        // Soft glow underlays
        strokeLane(center.pts, center.rgb, 10, 0.055);
        strokeLane(left.pts, left.rgb, 7, 0.035);
        strokeLane(right.pts, right.rgb, 7, 0.035);

        // Side lanes
        strokeLane(left.pts, left.rgb, 1.05, 0.32);
        strokeLane(right.pts, right.rgb, 1.05, 0.24, [2, 6]);

        // Main driving path with vertical fade
        ctx.save();
        traceCurve(center.pts);
        const grad = ctx.createLinearGradient(0, H, 0, H * 0.34);
        grad.addColorStop(0, "rgba(255, 125, 82, 0.9)");
        grad.addColorStop(0.55, "rgba(255, 125, 82, 0.46)");
        grad.addColorStop(1, "rgba(255, 125, 82, 0.14)");
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(255, 107, 61, 0.55)";
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();

        // Dashed lane ticks beside the main path
        strokeLane(center.pts, "244, 241, 234", 5.5, 0.045, [1, 14]);
      }

      function drawParticles(time) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const lane = LANES[p.lane];
          const u = ((p.offset + time * p.speed) % 1 + 1) % 1;

          const fade = Math.min(1, u * 9) * Math.min(1, (1 - u) * 9);
          if (fade <= 0.01) continue;

          for (let k = 2; k >= 0; k--) {
            const uk = u - k * 0.011;
            if (uk <= 0) continue;

            const t = 1 - uk;
            const pos = bez(lane.pts, t);
            const depth = 1 - uk * 0.7;
            const wobble =
              Math.sin(uk * 9 + p.wobble + time * 1.4) * (1.2 + uk * 3.2) * (1 - k * 0.2);

            const x = pos.x * W + wobble;
            const y = pos.y * H;
            const radius = Math.max(0.35, lane.size * p.size * depth * (k === 0 ? 1 : 0.62));
            const alpha =
              p.alpha * fade * (0.55 + 0.45 * depth) * (k === 0 ? 1 : k === 1 ? 0.3 : 0.14);

            if (k === 0) {
              // Halo
              ctx.beginPath();
              ctx.arc(x, y, radius * 3.2, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(" + lane.rgb + ", " + alpha * 0.11 + ")";
              ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + lane.rgb + ", " + alpha + ")";
            ctx.fill();
          }
        }
      }

      function drawVanishingPoint(time) {
        const vp = bez(LANES[0].pts, 1);
        const vx = vp.x * W;
        const vy = vp.y * H;
        const pulse = (Math.sin(time * 1.9) + 1) / 2;

        ctx.save();

        const glow = ctx.createRadialGradient(vx, vy, 0, vx, vy, 78);
        glow.addColorStop(0, "rgba(255, 125, 82, 0.34)");
        glow.addColorStop(0.42, "rgba(255, 107, 61, 0.12)");
        glow.addColorStop(1, "rgba(255, 107, 61, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(vx, vy, 78, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(vx, vy, 22 + pulse * 9, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 125, 82, " + (0.3 - pulse * 0.14) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(vx, vy, 9, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 154, 119, 0.85)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#FFB594";
        ctx.shadowColor = "rgba(255, 107, 61, 0.95)";
        ctx.shadowBlur = 16;
        ctx.fill();

        ctx.restore();
      }

      function draw(time) {
        if (!W || !H) return;
        ctx.clearRect(0, 0, W, H);

        // Ambient top glow inside the canvas
        const topGlow = ctx.createRadialGradient(W * 0.76, H * 0.12, 0, W * 0.76, H * 0.12, W * 0.72);
        topGlow.addColorStop(0, "rgba(255, 107, 61, 0.16)");
        topGlow.addColorStop(1, "rgba(255, 107, 61, 0)");
        ctx.fillStyle = topGlow;
        ctx.fillRect(0, 0, W, H);

        drawFloor(time);
        drawLidarRings(time);
        drawDust(time);
        drawLanes();
        drawParticles(time);
        drawVanishingPoint(time);
      }

      function resize() {
        const rect = canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = rect.width;
        H = rect.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw(prefersReducedMotion ? 0 : elapsed);
      }

      function tick(now) {
        if (!running) return;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        elapsed += dt;
        draw(elapsed);
        rafId = window.requestAnimationFrame(tick);
      }

      function start() {
        if (prefersReducedMotion) {
          draw(0);
          return;
        }
        if (rafId !== null) return;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }

      function stop() {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      // Initial paint (also acts as a static fallback when motion is reduced)
      resize();
      draw(prefersReducedMotion ? 0 : 0);

      if ("ResizeObserver" in window) {
        const resizeObserver = new ResizeObserver(() => {
          resize();
        });
        resizeObserver.observe(canvas);
      } else {
        window.addEventListener("resize", resize, { passive: true });
      }

      if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        running = !prefersReducedMotion;
        start();
      } else {
        const canvasObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            running = entry.isIntersecting && pageVisible;
            if (running) start();
            else stop();
          },
          { threshold: 0.02 }
        );
        canvasObserver.observe(canvas);

        document.addEventListener("visibilitychange", () => {
          pageVisible = !document.hidden;
          if (!pageVisible) {
            running = false;
            stop();
          } else if (canvas.getBoundingClientRect().bottom > 0) {
            running = true;
            start();
          }
        });
      }
    }
  }

  /* ---------------------------------------------------------------------
     6. Copy email
     --------------------------------------------------------------------- */
  const copyBtn = $("#copyEmail");
  const toast = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  if (copyBtn) {
    const label = $("span", copyBtn);
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "xulu0620@gmail.com";
      let copied = false;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
          copied = true;
        } else {
          copied = fallbackCopy(email);
        }
      } catch (err) {
        copied = fallbackCopy(email);
      }

      if (copied) {
        showToast("Email copied to clipboard");
        if (label) {
          label.textContent = "Copied";
          window.setTimeout(() => {
            label.textContent = "Copy email";
          }, 2200);
        }
      } else {
        showToast("Copy failed — xulu0620@gmail.com");
      }
    });
  }
})();
