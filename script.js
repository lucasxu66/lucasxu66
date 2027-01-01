/* ==========================================================================
   Lucas — Personal Homepage interactions
   1. Header state, scroll progress, scrollspy
   2. Mobile menu
   3. Reveal-on-scroll
   4. Scroll-triggered animated counters
   5. Domain-specific project animations (LLM, embeddings, autonomous vehicle)
   6. Generative "Perception Field" canvas (hero)
   7. Hero ambient data-flow mesh
   8. Copy email
   9. WeChat QR modal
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
     5. Domain-specific project animations
     --------------------------------------------------------------------- */
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function pathRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawVehicle(ctx, x, y, angle, length, width, time, opts) {
    const options = opts || {};
    const accent = options.accent || "255, 125, 82";
    const glass = options.glass || "122, 217, 232";
    const haloRadius = length * 0.92;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Sensor halo
    const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius);
    halo.addColorStop(0, "rgba(" + accent + ", 0.17)");
    halo.addColorStop(1, "rgba(" + accent + ", 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
    ctx.fill();

    // Wheels
    const wheelW = length * 0.19;
    const wheelH = Math.max(3, width * 0.14);
    ctx.fillStyle = "#04070B";
    [
      [-length * 0.27, -width / 2 - 1.5],
      [-length * 0.27, width / 2 - wheelH + 1.5],
      [length * 0.25, -width / 2 - 1.5],
      [length * 0.25, width / 2 - wheelH + 1.5]
    ].forEach(([wx, wy]) => {
      pathRoundRect(ctx, wx - wheelW / 2, wy, wheelW, wheelH, wheelH / 2);
      ctx.fill();
    });

    // Body
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    const body = ctx.createLinearGradient(0, -width / 2, 0, width / 2);
    body.addColorStop(0, "#1D2835");
    body.addColorStop(0.52, "#101720");
    body.addColorStop(1, "#080C12");
    ctx.fillStyle = body;
    pathRoundRect(ctx, -length / 2, -width / 2, length, width, width * 0.32);
    ctx.fill();
    ctx.restore();

    // Outline
    ctx.strokeStyle = "rgba(244, 241, 234, 0.72)";
    ctx.lineWidth = 1;
    pathRoundRect(ctx, -length / 2, -width / 2, length, width, width * 0.32);
    ctx.stroke();

    // Windshield
    ctx.fillStyle = "rgba(" + glass + ", 0.26)";
    pathRoundRect(ctx, length * 0.04, -width * 0.33, length * 0.22, width * 0.66, width * 0.16);
    ctx.fill();
    ctx.strokeStyle = "rgba(" + glass + ", 0.42)";
    ctx.stroke();

    // Rear glass
    ctx.fillStyle = "rgba(5, 9, 14, 0.78)";
    pathRoundRect(ctx, -length * 0.33, -width * 0.28, length * 0.15, width * 0.56, width * 0.12);
    ctx.fill();

    // Roof sensor
    ctx.save();
    ctx.fillStyle = "rgba(" + accent + ", 0.96)";
    ctx.shadowColor = "rgba(" + accent + ", 0.85)";
    ctx.shadowBlur = 9 + Math.sin(time * 3.2) * 3;
    ctx.beginPath();
    ctx.arc(length * 0.01, 0, Math.max(1.3, width * 0.075), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Headlights
    ctx.save();
    ctx.fillStyle = "rgba(210, 246, 255, 0.96)";
    ctx.shadowColor = "rgba(122, 217, 232, 0.9)";
    ctx.shadowBlur = 9;
    const lightR = Math.max(1.2, width * 0.065);
    ctx.beginPath();
    ctx.arc(length * 0.45, -width * 0.29, lightR, 0, Math.PI * 2);
    ctx.arc(length * 0.45, width * 0.29, lightR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Taillights
    ctx.save();
    ctx.fillStyle = "#FF7D52";
    ctx.shadowColor = "rgba(255, 107, 61, 0.85)";
    ctx.shadowBlur = 8;
    const tailR = Math.max(1.1, width * 0.055);
    ctx.beginPath();
    ctx.arc(-length * 0.47, -width * 0.29, tailR, 0, Math.PI * 2);
    ctx.arc(-length * 0.47, width * 0.29, tailR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // --- TrafficVLM: token stream through transformer layers -----------------
  const llmInputs = [];
  const llmOutputs = [];
  const llmPulses = [];

  (function buildLlmScene() {
    const rnd = seededRandom(911);
    for (let i = 0; i < 8; i++) {
      llmInputs.push({
        y: rnd(),
        offset: rnd(),
        speed: 0.14 + rnd() * 0.1,
        node: Math.floor(rnd() * 5),
        color: i % 3
      });
    }
    for (let i = 0; i < 5; i++) {
      llmOutputs.push({
        y: rnd(),
        offset: rnd(),
        speed: 0.12 + rnd() * 0.08,
        node: Math.floor(rnd() * 5),
        color: i % 2
      });
    }
    for (let i = 0; i < 14; i++) {
      const a = Math.floor(rnd() * 5);
      const b = Math.min(4, Math.max(0, a + Math.floor(rnd() * 3) - 1));
      const c = Math.min(4, Math.max(0, b + Math.floor(rnd() * 3) - 1));
      llmPulses.push({
        a,
        b,
        c,
        offset: rnd(),
        speed: 0.11 + rnd() * 0.09,
        color: i % 3,
        yIn: rnd(),
        yOut: rnd()
      });
    }
  })();

  function drawLlmScene(ctx, W, H, time) {
    const top = 13;
    const bottom = H - 27;
    const span = Math.max(20, bottom - top);
    const nodeY = (i) => top + (span * i) / 4;
    const layers = [W * 0.34, W * 0.48, W * 0.62];
    const colors = ["255, 125, 82", "122, 217, 232", "244, 241, 234"];

    // Translucent transformer layer slabs
    layers.forEach((lx, l) => {
      pathRoundRect(ctx, lx - 13, top - 4, 26, span + 8, 9);
      ctx.fillStyle = l === 1 ? "rgba(255, 107, 61, 0.055)" : "rgba(122, 217, 232, 0.04)";
      ctx.fill();
      ctx.strokeStyle = "rgba(244, 241, 234, 0.075)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Attention connections between adjacent layers
    for (let l = 0; l < layers.length - 1; l++) {
      for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 5; j++) {
          if (Math.abs(i - j) > 1) continue;
          ctx.beginPath();
          ctx.moveTo(layers[l], nodeY(i));
          ctx.lineTo(layers[l + 1], nodeY(j));
          ctx.strokeStyle = i === j ? "rgba(244, 241, 234, 0.14)" : "rgba(244, 241, 234, 0.06)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    // Input tokens flowing into layer 0
    llmInputs.forEach((token) => {
      const u = ((token.offset + time * token.speed) % 1 + 1) % 1;
      const x = -10 + u * (W * 0.22);
      const yStart = top + span * token.y;
      const yEnd = nodeY(token.node);
      const ease = u * u * (3 - 2 * u);
      const y = yStart + (yEnd - yStart) * ease;
      const alpha = Math.sin(Math.PI * u) * 0.85;
      const rgb = colors[token.color];
      ctx.save();
      ctx.shadowColor = "rgba(" + rgb + ", 0.6)";
      ctx.shadowBlur = 6;
      pathRoundRect(ctx, x - 5, y - 2, 10, 4, 2);
      ctx.fillStyle = "rgba(" + rgb + ", " + alpha + ")";
      ctx.fill();
      ctx.restore();
    });

    // Transformer layer nodes
    layers.forEach((lx, l) => {
      for (let i = 0; i < 5; i++) {
        const y = nodeY(i);
        const pulse = 0.5 + 0.5 * Math.sin(time * 1.8 + l * 1.2 + i * 0.8);
        const rgb = l === 1 ? "255, 125, 82" : "122, 217, 232";
        ctx.beginPath();
        ctx.arc(lx, y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = "#0A0F16";
        ctx.fill();
        ctx.strokeStyle = "rgba(" + rgb + ", " + (0.4 + pulse * 0.45) + ")";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (pulse > 0.72) {
          ctx.beginPath();
          ctx.arc(lx, y, 6 + pulse * 2, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(" + rgb + ", 0.16)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    });

    // Output / reasoning tokens leaving layer 2
    llmOutputs.forEach((token) => {
      const u = ((token.offset + time * token.speed) % 1 + 1) % 1;
      const x = layers[2] + u * (W * 0.92 - layers[2]);
      const yStart = nodeY(token.node);
      const yEnd = top + span * token.y;
      const ease = u * u * (3 - 2 * u);
      const y = yStart + (yEnd - yStart) * ease;
      const alpha = Math.sin(Math.PI * Math.min(1, u * 1.06)) * 0.9;
      const rgb = colors[token.color === 0 ? 0 : 1];
      ctx.save();
      ctx.shadowColor = "rgba(" + rgb + ", 0.55)";
      ctx.shadowBlur = 7;
      pathRoundRect(ctx, x - 4, y - 2, 8, 4, 2);
      ctx.fillStyle = "rgba(" + rgb + ", " + alpha + ")";
      ctx.fill();
      ctx.restore();
    });

    // Pulses traversing layers
    llmPulses.forEach((pulse) => {
      const p = ((pulse.offset + time * pulse.speed) % 1 + 1) % 1;
      const xs = [W * 0.2, layers[0], layers[1], layers[2], W * 0.92];
      const ys = [
        top + span * pulse.yIn,
        nodeY(pulse.a),
        nodeY(pulse.b),
        nodeY(pulse.c),
        top + span * pulse.yOut
      ];
      const rgb = colors[pulse.color];
      const fade = Math.sin(Math.PI * Math.min(1, Math.max(0, p))) * 0.9;

      const paint = (progress, alpha, radius) => {
        if (alpha <= 0.01) return;
        const scaled = progress * (xs.length - 1);
        const idx = Math.min(xs.length - 2, Math.floor(scaled));
        const frac = scaled - idx;
        const curve = Math.sin(frac * Math.PI) * (idx % 2 === 0 ? 4 : -4);
        const x = xs[idx] + (xs[idx + 1] - xs[idx]) * frac;
        const y = ys[idx] + (ys[idx + 1] - ys[idx]) * frac + curve;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + rgb + ", " + alpha + ")";
        ctx.fill();
      };

      if (p > 0.03) paint(p - 0.03, fade * 0.25, 1.4);
      ctx.save();
      ctx.shadowColor = "rgba(" + rgb + ", 0.8)";
      ctx.shadowBlur = 8;
      paint(p, fade, 2.2);
      ctx.restore();
    });
  }

  // --- ApollOME: embedding clusters & top-k retrieval ----------------------
  const embedClusters = [
    { cx: 0.2, cy: 0.2, rgb: "255, 107, 61", count: 18 },
    { cx: 0.8, cy: 0.2, rgb: "42, 151, 174", count: 18 },
    { cx: 0.2, cy: 0.8, rgb: "42, 151, 174", count: 18 },
    { cx: 0.8, cy: 0.8, rgb: "11, 14, 20", count: 17 }
  ];
  const embedPoints = [];
  const embedLinks = [];

  embedClusters.forEach((cluster, ci) => {
    const rnd = seededRandom(317 + ci * 173);
    const start = embedPoints.length;
    for (let i = 0; i < cluster.count; i++) {
      const angle = rnd() * Math.PI * 2;
      const radius = Math.sqrt(rnd()) * 0.11;
      embedPoints.push({
        cluster: ci,
        nx: cluster.cx + Math.cos(angle) * radius * 0.9,
        ny: cluster.cy + Math.sin(angle) * radius * 1.05,
        size: 1.3 + rnd() * 1.6,
        alpha: 0.42 + rnd() * 0.4,
        phase: rnd() * Math.PI * 2,
        drift: 0.55 + rnd() * 0.9
      });
    }
    for (let i = start; i < embedPoints.length; i++) {
      for (let j = i + 1; j < embedPoints.length; j++) {
        const dx = (embedPoints[i].nx - embedPoints[j].nx) * 0.9;
        const dy = embedPoints[i].ny - embedPoints[j].ny;
        if (dx * dx + dy * dy < 0.0076) embedLinks.push({ a: i, b: j, cluster: ci });
      }
    }
  });

  function drawEmbedScene(ctx, W, H, time) {
    const pts = embedPoints.map((p) => ({
      x: (p.nx + Math.sin(time * 0.35 * p.drift + p.phase) * 0.011) * W,
      y: (p.ny + Math.cos(time * 0.3 * p.drift + p.phase * 1.3) * 0.012) * H
    }));

    // Intra-cluster similarity links
    embedLinks.forEach((link) => {
      const a = pts[link.a];
      const b = pts[link.b];
      const rgb = embedClusters[link.cluster].rgb;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = "rgba(" + rgb + ", 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Moving query vector and its nearest neighbours
    const qx = W * 0.5 + Math.cos(time * 0.42) * W * 0.34;
    const qy = H * 0.5 + Math.sin(time * 0.42) * H * 0.32;
    const nearest = embedPoints
      .map((p, i) => ({ i, d: Math.hypot(pts[i].x - qx, pts[i].y - qy) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);

    nearest.forEach((item, idx) => {
      const pt = pts[item.i];
      const rgb = embedClusters[embedPoints[item.i].cluster].rgb;
      ctx.beginPath();
      ctx.moveTo(qx, qy);
      ctx.lineTo(pt.x, pt.y);
      ctx.strokeStyle = "rgba(" + rgb + ", " + (0.3 - idx * 0.07) + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Embedding points
    embedPoints.forEach((p, i) => {
      const pt = pts[i];
      const rgb = embedClusters[p.cluster].rgb;
      const twinkle = 0.72 + 0.28 * Math.sin(time * 1.1 + p.phase);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + rgb + ", " + p.alpha * twinkle + ")";
      ctx.fill();
    });

    // Highlight top-k matches
    nearest.forEach((item, idx) => {
      const pt = pts[item.i];
      const rgb = embedClusters[embedPoints[item.i].cluster].rgb;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6 + Math.sin(time * 2 + idx) * 1.2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(" + rgb + ", " + (0.5 - idx * 0.12) + ")";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + rgb + ", 0.95)";
      ctx.fill();
    });

    // Query node
    ctx.save();
    ctx.shadowColor = "rgba(255, 107, 61, 0.65)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(qx, qy, 3.4, 0, Math.PI * 2);
    ctx.fillStyle = "#FF6B3D";
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(qx, qy, 9 + Math.sin(time * 2.4) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255, 107, 61, 0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // --- Hybrid Reasoning VLA: autonomous vehicle planning scene -------------
  function drawVlaScene(ctx, W, H, time) {
    const scale = Math.min(1, H / 172);
    const roadCenter = (x) => H * 0.55 + Math.sin((x / W) * Math.PI * 1.15 + 0.35) * H * 0.045;
    const laneOffset = H * 0.115;
    const edgeOffset = H * 0.24;
    const upperY = (x) => roadCenter(x) - laneOffset;
    const lowerY = (x) => roadCenter(x) + laneOffset;
    const samples = 40;

    // Road surface
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * W;
      const y = roadCenter(x) - edgeOffset;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = samples; i >= 0; i--) {
      const x = (i / samples) * W;
      ctx.lineTo(x, roadCenter(x) + edgeOffset);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(244, 241, 234, 0.042)";
    ctx.fill();

    // Road edges
    ctx.lineWidth = 1;
    [-edgeOffset, edgeOffset].forEach((offset) => {
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = (i / samples) * W;
        const y = roadCenter(x) + offset;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(244, 241, 234, 0.19)";
      ctx.stroke();
    });

    // Scrolling lane divider
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * W;
      const y = roadCenter(x);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = time * 34;
    ctx.strokeStyle = "rgba(244, 241, 234, 0.28)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    const carLen = 46 * scale;
    const carW = 24 * scale;
    const carX = W * 0.24;
    const carY = lowerY(carX) + Math.sin(time * 1.1) * 2.2 * scale;
    const slope = (lowerY(carX + 12) - lowerY(carX - 12)) / 24;
    const carAngle = Math.atan(slope) + Math.sin(time * 0.8) * 0.025;
    const obstacleX = W * 0.66;
    const obstacleY = lowerY(obstacleX);

    // Ghost baseline path (straight through lower lane)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(carX + carLen * 0.55, carY);
    ctx.lineTo(W * 0.95, lowerY(W * 0.95) + 2);
    ctx.setLineDash([2, 7]);
    ctx.strokeStyle = "rgba(244, 241, 234, 0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // Planned lane-change trajectory around the obstacle
    const startX = carX + carLen * 0.56;
    const startY = carY;
    const laneUpMid = upperY(W * 0.58);
    const planned = new Path2D();
    planned.moveTo(startX, startY);
    planned.bezierCurveTo(W * 0.4, startY - 2, W * 0.4, laneUpMid, W * 0.56, laneUpMid);
    planned.bezierCurveTo(W * 0.72, laneUpMid, W * 0.8, laneUpMid + 2, W * 0.96, upperY(W * 0.96) + 3);
    ctx.save();
    ctx.setLineDash([2.5, 7]);
    ctx.lineDashOffset = -time * 26;
    ctx.strokeStyle = "rgba(255, 125, 82, 0.9)";
    ctx.lineWidth = 1.8;
    ctx.shadowColor = "rgba(255, 107, 61, 0.65)";
    ctx.shadowBlur = 9;
    ctx.stroke(planned);
    ctx.restore();

    // LiDAR range arcs & directional scan beam
    const sensorX = carX + carLen * 0.42;
    const sensorY = carY;
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const phase = (time * 0.32 + k / 3) % 1;
      const radius = 20 * scale + phase * 132 * scale;
      const alpha = (1 - phase) * 0.42;
      ctx.beginPath();
      ctx.arc(sensorX, sensorY, radius, -0.82, 0.82);
      ctx.strokeStyle = "rgba(122, 217, 232, " + alpha + ")";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    const sweep = Math.sin(time * 0.85) * 0.52;
    const beam = ctx.createLinearGradient(sensorX, sensorY, sensorX + 160 * scale, sensorY);
    beam.addColorStop(0, "rgba(122, 217, 232, 0.34)");
    beam.addColorStop(1, "rgba(122, 217, 232, 0)");
    ctx.beginPath();
    ctx.moveTo(sensorX, sensorY);
    ctx.lineTo(sensorX + Math.cos(sweep - 0.16) * 160 * scale, sensorY + Math.sin(sweep - 0.16) * 160 * scale);
    ctx.lineTo(sensorX + Math.cos(sweep + 0.16) * 160 * scale, sensorY + Math.sin(sweep + 0.16) * 160 * scale);
    ctx.closePath();
    ctx.fillStyle = beam;
    ctx.fill();
    ctx.restore();

    // Detected obstacle in the lower lane
    const pulse = (Math.sin(time * 3.1) + 1) * 0.5;
    const ow = 24 * scale;
    const oh = 20 * scale;
    ctx.save();
    ctx.shadowColor = "rgba(255, 107, 61, " + (0.35 + pulse * 0.3) + ")";
    ctx.shadowBlur = 10 + pulse * 8;
    ctx.fillStyle = "rgba(255, 107, 61, 0.2)";
    pathRoundRect(ctx, obstacleX - ow / 2, obstacleY - oh / 2, ow, oh, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 125, 82, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.save();
    pathRoundRect(ctx, obstacleX - ow / 2, obstacleY - oh / 2, ow, oh, 4);
    ctx.clip();
    ctx.strokeStyle = "rgba(255, 196, 158, 0.55)";
    ctx.lineWidth = 3;
    for (let sx = -ow - 4; sx < ow + 4; sx += 10) {
      ctx.beginPath();
      ctx.moveTo(obstacleX + sx, obstacleY + oh / 2 + 2);
      ctx.lineTo(obstacleX + sx + 16, obstacleY - oh / 2 - 2);
      ctx.stroke();
    }
    ctx.restore();
    const bx = ow / 2 + 7 + pulse * 2;
    const by = oh / 2 + 6 + pulse * 1.5;
    const bl = 5;
    ctx.strokeStyle = "rgba(255, 125, 82, " + (0.55 + pulse * 0.35) + ")";
    ctx.lineWidth = 1;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(obstacleX + sx * bx - sx * bl, obstacleY + sy * by);
      ctx.lineTo(obstacleX + sx * bx, obstacleY + sy * by);
      ctx.lineTo(obstacleX + sx * bx, obstacleY + sy * by - sy * bl);
      ctx.stroke();
    });
    ctx.restore();

    // Ego autonomous vehicle
    drawVehicle(ctx, carX, carY, carAngle, carLen, carW, time, { accent: "255, 125, 82", glass: "122, 217, 232" });
  }

  // --- Li Auto: HDMap-free urban NOA scene --------------------------------
  function drawNoaScene(ctx, W, H, time) {
    const s = Math.max(0.72, Math.min(1, W / 440));
    const crossX = W * 0.55;
    const crossY = H * 0.44;
    const vHalf = W * 0.16;
    const hHalf = H * 0.165;
    const lane = vHalf * 0.46;
    const hLane = hHalf * 0.44;
    const egoX = crossX + lane;
    const egoY = H * 0.83 + Math.sin(time * 1.05) * 1.5 * s;

    // Faint city map grid
    ctx.save();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.045)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const x = (i / 6) * W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (i % 2 ? 14 : -12), H);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j++) {
      const y = (j / 4) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y + (j % 2 ? 9 : -9));
      ctx.stroke();
    }
    ctx.restore();

    // Road surfaces
    ctx.fillStyle = "rgba(244, 241, 234, 0.045)";
    ctx.fillRect(crossX - vHalf, 0, vHalf * 2, H);
    ctx.fillRect(0, crossY - hHalf, W, hHalf * 2);
    ctx.fillStyle = "rgba(244, 241, 234, 0.028)";
    ctx.fillRect(crossX - vHalf, crossY - hHalf, vHalf * 2, hHalf * 2);

    // Road edges interrupted at the intersection
    ctx.strokeStyle = "rgba(244, 241, 234, 0.18)";
    ctx.lineWidth = 1;
    [-vHalf, vHalf].forEach((dx) => {
      ctx.beginPath();
      ctx.moveTo(crossX + dx, 0);
      ctx.lineTo(crossX + dx, crossY - hHalf);
      ctx.moveTo(crossX + dx, crossY + hHalf);
      ctx.lineTo(crossX + dx, H);
      ctx.stroke();
    });
    [-hHalf, hHalf].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(0, crossY + dy);
      ctx.lineTo(crossX - vHalf, crossY + dy);
      ctx.moveTo(crossX + vHalf, crossY + dy);
      ctx.lineTo(W, crossY + dy);
      ctx.stroke();
    });

    // Center dashed lane dividers
    ctx.save();
    ctx.setLineDash([8, 10]);
    ctx.lineDashOffset = time * 26;
    ctx.strokeStyle = "rgba(244, 241, 234, 0.2)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(crossX, 0);
    ctx.lineTo(crossX, crossY - hHalf);
    ctx.moveTo(crossX, crossY + hHalf);
    ctx.lineTo(crossX, H);
    ctx.moveTo(0, crossY);
    ctx.lineTo(crossX - vHalf, crossY);
    ctx.moveTo(crossX + vHalf, crossY);
    ctx.lineTo(W, crossY);
    ctx.stroke();
    ctx.restore();

    // Zebra crosswalks
    ctx.fillStyle = "rgba(244, 241, 234, 0.14)";
    const stripes = 6;
    for (let i = 0; i < stripes; i++) {
      const sx = crossX - vHalf + 8 + (i * (vHalf * 2 - 16)) / (stripes - 1);
      ctx.fillRect(sx - 2, crossY + hHalf + 6, 4, 12);
      ctx.fillRect(sx - 2, crossY - hHalf - 18, 4, 12);
    }
    for (let i = 0; i < stripes; i++) {
      const sy = crossY - hHalf + 7 + (i * (hHalf * 2 - 14)) / (stripes - 1);
      ctx.fillRect(crossX - vHalf - 20, sy - 2, 14, 4);
      ctx.fillRect(crossX + vHalf + 6, sy - 2, 14, 4);
    }

    // Online lane topology + flow pulses
    ctx.save();
    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = "rgba(122, 217, 232, 0.42)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(egoX, H);
    ctx.lineTo(egoX, 0);
    ctx.moveTo(crossX - lane, H);
    ctx.lineTo(crossX - lane, 0);
    ctx.moveTo(0, crossY + hLane);
    ctx.lineTo(W, crossY + hLane);
    ctx.moveTo(0, crossY - hLane);
    ctx.lineTo(W, crossY - hLane);
    ctx.stroke();
    ctx.restore();

    const topoNodes = [
      [egoX, crossY + hHalf + 12],
      [egoX, crossY - hHalf - 12],
      [crossX - lane, crossY + hHalf + 12],
      [crossX - lane, crossY - hHalf - 12],
      [crossX + vHalf + 12, crossY + hLane],
      [crossX + vHalf + 12, crossY - hLane],
      [crossX - vHalf - 12, crossY + hLane],
      [crossX - vHalf - 12, crossY - hLane]
    ];
    topoNodes.forEach(([nx, ny], idx) => {
      const pulse = 0.5 + 0.5 * Math.sin(time * 2 + idx * 0.9);
      ctx.beginPath();
      ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(122, 217, 232, " + (0.55 + pulse * 0.4) + ")";
      ctx.fill();
      if (pulse > 0.65) {
        ctx.beginPath();
        ctx.arc(nx, ny, 5 + pulse * 2.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(122, 217, 232, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    for (let i = 0; i < 4; i++) {
      const p = ((time * 0.18 + i * 0.27) % 1 + 1) % 1;
      const side = i % 2 === 0 ? egoX : crossX - lane;
      const y = crossY + hHalf + 20 - p * (crossY + hHalf + 50);
      ctx.beginPath();
      ctx.arc(side, y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(122, 217, 232, " + Math.sin(Math.PI * p) * 0.8 + ")";
      ctx.fill();
    }

    // Cross traffic in the upper lane (heading left)
    for (let i = 0; i < 2; i++) {
      const offset = i * (W * 0.58) + 70;
      const x = W + 46 - ((time * 46 * s + offset) % (W + 96));
      drawVehicle(ctx, x, crossY - hLane, Math.PI, 32 * s, 17 * s, time + i * 1.4, {
        accent: "122, 217, 232",
        glass: "244, 241, 234"
      });
    }

    // Planned right-turn trajectory
    const turnY = crossY + hLane;
    const startY = egoY - 26 * s;
    const turnRadius = 32 * s;
    const anchorY = crossY + hHalf * 0.82;
    const planned = new Path2D();
    planned.moveTo(egoX, startY);
    planned.lineTo(egoX, anchorY);
    planned.quadraticCurveTo(egoX, turnY, egoX + turnRadius, turnY);
    planned.lineTo(W * 0.96, turnY);
    ctx.save();
    ctx.setLineDash([2.5, 7]);
    ctx.lineDashOffset = -time * 26;
    ctx.strokeStyle = "rgba(255, 125, 82, 0.92)";
    ctx.lineWidth = 1.9;
    ctx.shadowColor = "rgba(255, 107, 61, 0.65)";
    ctx.shadowBlur = 9;
    ctx.stroke(planned);
    ctx.restore();

    // Ego LiDAR arcs
    const sensorX = egoX;
    const sensorY = egoY - 20 * s;
    ctx.save();
    for (let k = 0; k < 3; k++) {
      const phase = (time * 0.3 + k / 3) % 1;
      const radius = (26 + phase * 138) * s;
      const alpha = (1 - phase) * 0.42;
      ctx.beginPath();
      ctx.arc(sensorX, sensorY, radius, -Math.PI / 2 - 0.8, -Math.PI / 2 + 0.8);
      ctx.strokeStyle = "rgba(122, 217, 232, " + alpha + ")";
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    ctx.restore();

    // Ego vehicle
    drawVehicle(
      ctx,
      egoX,
      egoY,
      -Math.PI / 2 + Math.sin(time * 0.7) * 0.02,
      44 * s,
      23 * s,
      time,
      { accent: "255, 125, 82", glass: "122, 217, 232" }
    );
  }

  // --- Alibaba: lane-level construction event scene ------------------------
  function drawEventScene(ctx, W, H, time) {
    const s = Math.max(0.72, Math.min(1, W / 440));
    const roadCenter = (x) => H * 0.56 + Math.sin((x / W) * Math.PI * 1.1 + 0.3) * H * 0.04;
    const laneOffset = H * 0.115;
    const edgeOffset = H * 0.245;
    const upperY = (x) => roadCenter(x) - laneOffset;
    const lowerY = (x) => roadCenter(x) + laneOffset;
    const samples = 36;

    // Subtle map grid
    ctx.save();
    ctx.strokeStyle = "rgba(244, 241, 234, 0.04)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const x = (i / 6) * W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (i % 2 ? 12 : -10), H);
      ctx.stroke();
    }
    for (let j = 1; j < 4; j++) {
      const y = (j / 4) * H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y + (j % 2 ? 8 : -8));
      ctx.stroke();
    }
    ctx.restore();

    // Road surface
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * W;
      const y = roadCenter(x) - edgeOffset;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = samples; i >= 0; i--) {
      const x = (i / samples) * W;
      ctx.lineTo(x, roadCenter(x) + edgeOffset);
    }
    ctx.closePath();
    ctx.fillStyle = "rgba(244, 241, 234, 0.04)";
    ctx.fill();

    // Road edges
    ctx.strokeStyle = "rgba(244, 241, 234, 0.18)";
    ctx.lineWidth = 1;
    [-edgeOffset, edgeOffset].forEach((offset) => {
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = (i / samples) * W;
        const y = roadCenter(x) + offset;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    // Scrolling lane divider
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = (i / samples) * W;
      const y = roadCenter(x);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.setLineDash([9, 12]);
    ctx.lineDashOffset = time * 34;
    ctx.strokeStyle = "rgba(244, 241, 234, 0.25)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();

    // Moving traffic in the open upper lane (heading left)
    for (let i = 0; i < 2; i++) {
      const offset = i * (W * 0.55) + 40;
      const x = W + 42 - ((time * 40 * s + offset) % (W + 90));
      drawVehicle(ctx, x, upperY(x), Math.PI, 34 * s, 18 * s, time + i * 1.7, {
        accent: "122, 217, 232",
        glass: "244, 241, 234"
      });
    }

    // Lane-level construction zone in the lower lane
    const zoneStart = W * 0.44;
    const zoneEnd = W * 0.76;
    const zoneMid = (zoneStart + zoneEnd) / 2;
    const zoneW = zoneEnd - zoneStart;
    const zoneY = lowerY(zoneMid);
    const zoneH = 34 * s;
    const pulse = (Math.sin(time * 2.8) + 1) * 0.5;

    ctx.save();
    ctx.fillStyle = "rgba(255, 107, 61, 0.07)";
    pathRoundRect(ctx, zoneStart - 26 * s, zoneY - zoneH / 2, zoneW + 38 * s, zoneH, 10);
    ctx.fill();
    ctx.restore();

    // Barrier strip with hazard stripes
    const barX = zoneStart + 10 * s;
    const barW = zoneW - 10 * s;
    const barH = 15 * s;
    ctx.save();
    ctx.shadowColor = "rgba(255, 107, 61, " + (0.35 + pulse * 0.3) + ")";
    ctx.shadowBlur = 10 + pulse * 8;
    ctx.fillStyle = "rgba(255, 107, 61, 0.22)";
    pathRoundRect(ctx, barX, zoneY - barH / 2, barW, barH, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 125, 82, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.save();
    pathRoundRect(ctx, barX, zoneY - barH / 2, barW, barH, 4);
    ctx.clip();
    ctx.strokeStyle = "rgba(255, 196, 158, 0.5)";
    ctx.lineWidth = 3;
    for (let sx = -10; sx < barW + 20; sx += 11) {
      ctx.beginPath();
      ctx.moveTo(barX + sx, zoneY + barH / 2 + 2);
      ctx.lineTo(barX + sx + barH, zoneY - barH / 2 - 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // Cones tapering into the closed lane
    for (let i = 0; i < 4; i++) {
      const cx = zoneStart - (3 - i) * 9 * s;
      const cy = zoneY + (i - 1.5) * 3.2 * s;
      ctx.save();
      ctx.fillStyle = "rgba(255, 125, 82, 0.9)";
      ctx.shadowColor = "rgba(255, 107, 61, 0.6)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4.2 * s);
      ctx.lineTo(cx + 3.4 * s, cy + 3.4 * s);
      ctx.lineTo(cx - 3.4 * s, cy + 3.4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(244, 241, 234, 0.65)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 1.5 * s, cy + 0.6 * s);
      ctx.lineTo(cx + 1.5 * s, cy + 0.6 * s);
      ctx.stroke();
    }

    // Detection brackets
    ctx.save();
    const bx = zoneW / 2 + 20 * s;
    const by = zoneH / 2 + 9 * s;
    const bl = 7;
    ctx.strokeStyle = "rgba(255, 125, 82, " + (0.5 + pulse * 0.4) + ")";
    ctx.lineWidth = 1.1;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const cx = zoneMid + sx * bx;
      const cy = zoneY + sy * by;
      ctx.beginPath();
      ctx.moveTo(cx - sx * bl, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy - sy * bl);
      ctx.stroke();
    });
    ctx.restore();

    // Event marker pulse
    const markerY = zoneY - 26 * s;
    ctx.save();
    ctx.fillStyle = "#FF7D52";
    ctx.shadowColor = "rgba(255, 107, 61, 0.85)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(zoneMid, markerY, 3 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (let k = 0; k < 2; k++) {
      const p = (time * 0.55 + k * 0.5) % 1;
      ctx.beginPath();
      ctx.arc(zoneMid, markerY, (7 + p * 16) * s, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 125, 82, " + (1 - p) * 0.4 + ")";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(zoneMid, markerY + 4 * s);
    ctx.lineTo(zoneMid, markerY + 18 * s);
    ctx.strokeStyle = "rgba(255, 125, 82, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Scan sweep across the construction zone
    const scanX = zoneStart + ((time * 0.34) % 1) * zoneW;
    const scanGrad = ctx.createLinearGradient(0, zoneY - zoneH, 0, zoneY + zoneH);
    scanGrad.addColorStop(0, "rgba(122, 217, 232, 0)");
    scanGrad.addColorStop(0.5, "rgba(122, 217, 232, 0.42)");
    scanGrad.addColorStop(1, "rgba(122, 217, 232, 0)");
    ctx.save();
    ctx.strokeStyle = scanGrad;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(scanX, zoneY - zoneH);
    ctx.lineTo(scanX, zoneY + zoneH);
    ctx.stroke();
    ctx.restore();
  }

  function mountAmbientScene(canvas, drawScene) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let rafId = null;
    let running = false;
    let elapsed = 0;
    let last = performance.now();
    let pageVisible = !document.hidden;

    function render(time) {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      drawScene(ctx, W, H, time);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const width = canvas.clientWidth || rect.width;
      const height = canvas.clientHeight || rect.height;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = width;
      H = height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render(prefersReducedMotion ? 0 : elapsed);
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      render(elapsed);
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      if (rafId !== null) return;
      last = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();

    if ("ResizeObserver" in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener("resize", resize, { passive: true });
    }

    if (prefersReducedMotion) return;

    if (!("IntersectionObserver" in window)) {
      running = true;
      start();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        running = entry.isIntersecting && pageVisible;
        if (running) start();
        else stop();
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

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

  mountAmbientScene($("#llmCanvas"), drawLlmScene);
  mountAmbientScene($("#embedCanvas"), drawEmbedScene);
  mountAmbientScene($("#vlaCanvas"), drawVlaScene);
  mountAmbientScene($("#noaCanvas"), drawNoaScene);
  mountAmbientScene($("#eventCanvas"), drawEventScene);

  /* ---------------------------------------------------------------------
     6. Generative hero canvas — "Perception Field"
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
        const anchor = bez(LANES[0].pts, 0.7);
        const cx = anchor.x * W;
        const cy = anchor.y * H;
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

      function drawHeroCar(time) {
        const anchor = bez(LANES[0].pts, 0.7);
        const ahead = bez(LANES[0].pts, 0.73);
        const behind = bez(LANES[0].pts, 0.67);
        const heading = Math.atan2(ahead.y - behind.y, ahead.x - behind.x);
        const x = anchor.x * W + Math.sin(time * 0.55) * 2.2;
        const y = anchor.y * H + Math.cos(time * 0.55) * 1.1;
        drawVehicle(
          ctx,
          x,
          y,
          heading + Math.sin(time * 0.5) * 0.025,
          52,
          28,
          time,
          { accent: "255, 125, 82", glass: "122, 217, 232" }
        );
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
        drawHeroCar(time);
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
     7. Hero ambient data-flow mesh (synced with the retail case page)
     --------------------------------------------------------------------- */
  const heroFlowCanvas = $("#heroFlowCanvas");

  if (heroFlowCanvas) {
    const flowCtx = heroFlowCanvas.getContext("2d");

    if (flowCtx) {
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

      const flowRand = (seed) => {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
      };

      function buildFlowScene() {
        const cols = Math.max(3, Math.ceil(width / 150) + 1);
        const rows = Math.max(2, Math.ceil(height / 120) + 1);

        nodes = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const seed = r * 31 + c * 17 + 5;
            nodes.push({
              x: (c / (cols - 1)) * (width + 80) - 40 + (flowRand(seed) - 0.5) * 70,
              y: (r / (rows - 1)) * (height + 60) - 30 + (flowRand(seed + 3) - 0.5) * 60,
              radius: 1 + flowRand(seed + 7) * 1.1,
              phase: flowRand(seed + 11) * Math.PI * 2
            });
          }
        }

        edges = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const i = r * cols + c;
            if (c < cols - 1) edges.push([i, i + 1]);
            if (r < rows - 1) edges.push([i, i + cols]);
            if (c < cols - 1 && r < rows - 1 && flowRand(i + 19) > 0.55) {
              edges.push([i, i + cols + 1]);
            }
          }
        }

        packets = [];
        const packetCount = Math.max(10, Math.min(24, Math.round(edges.length * 0.24)));
        for (let i = 0; i < packetCount; i++) {
          const edge = edges[Math.floor(flowRand(i * 7 + 2) * edges.length)];
          packets.push({
            from: edge[0],
            to: edge[1],
            offset: flowRand(i * 13 + 4),
            speed: 0.11 + flowRand(i * 5 + 6) * 0.15,
            size: 1.6 + flowRand(i * 3 + 8) * 1.4,
            color: i % 3 === 0 ? "122, 217, 232" : "255, 122, 74"
          });
        }
      }

      function drawFlow(time) {
        flowCtx.clearRect(0, 0, width, height);

        flowCtx.lineWidth = 1;
        for (let i = 0; i < edges.length; i++) {
          const a = nodes[edges[i][0]];
          const b = nodes[edges[i][1]];
          const alpha = 0.05 + Math.sin(time * 0.35 + i * 0.4) * 0.02;
          flowCtx.strokeStyle = `rgba(244, 241, 234, ${alpha.toFixed(3)})`;
          flowCtx.beginPath();
          flowCtx.moveTo(a.x, a.y);
          flowCtx.lineTo(b.x, b.y);
          flowCtx.stroke();
        }

        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];
          const pulse = 0.55 + Math.sin(time * 0.9 + node.phase) * 0.25;
          flowCtx.fillStyle = `rgba(244, 241, 234, ${(0.1 + pulse * 0.08).toFixed(3)})`;
          flowCtx.beginPath();
          flowCtx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
          flowCtx.fill();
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
          const gradient = flowCtx.createLinearGradient(tx, ty, x, y);
          gradient.addColorStop(0, `rgba(${packet.color}, 0)`);
          gradient.addColorStop(1, `rgba(${packet.color}, ${(0.35 * fade).toFixed(3)})`);
          flowCtx.strokeStyle = gradient;
          flowCtx.lineWidth = 1.2;
          flowCtx.beginPath();
          flowCtx.moveTo(tx, ty);
          flowCtx.lineTo(x, y);
          flowCtx.stroke();

          flowCtx.save();
          flowCtx.shadowColor = `rgba(${packet.color}, 0.8)`;
          flowCtx.shadowBlur = 10;
          flowCtx.fillStyle = `rgba(${packet.color}, ${(0.28 + fade * 0.6).toFixed(3)})`;
          flowCtx.beginPath();
          flowCtx.arc(x, y, packet.size, 0, Math.PI * 2);
          flowCtx.fill();
          flowCtx.restore();
        }
      }

      function resizeFlow() {
        const rect = heroFlowCanvas.getBoundingClientRect();
        width = heroFlowCanvas.clientWidth || rect.width;
        height = heroFlowCanvas.clientHeight || rect.height;
        if (!width || !height) return;

        dpr = Math.min(window.devicePixelRatio || 1, 2);
        heroFlowCanvas.width = Math.round(width * dpr);
        heroFlowCanvas.height = Math.round(height * dpr);
        flowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildFlowScene();

        if (prefersReducedMotion) drawFlow(0);
      }

      function flowLoop(now) {
        if (!isVisible) {
          rafId = 0;
          return;
        }
        const time = elapsedBeforePause + (now - startTime) / 1000;
        drawFlow(time);
        rafId = window.requestAnimationFrame(flowLoop);
      }

      function startFlow() {
        if (prefersReducedMotion || rafId) return;
        startTime = performance.now();
        rafId = window.requestAnimationFrame(flowLoop);
      }

      function stopFlow() {
        if (!rafId) return;
        elapsedBeforePause += (performance.now() - startTime) / 1000;
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      resizeFlow();

      if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(() => {
          resizeFlow();
          if (prefersReducedMotion) drawFlow(0);
        }).observe(heroFlowCanvas);
      } else {
        window.addEventListener("resize", resizeFlow);
      }

      if (!prefersReducedMotion) {
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                isVisible = entry.isIntersecting;
                if (isVisible) startFlow();
                else stopFlow();
              });
            },
            { threshold: 0.02 }
          ).observe(heroFlowCanvas);
        } else {
          startFlow();
        }

        document.addEventListener("visibilitychange", () => {
          if (document.hidden) stopFlow();
          else if (isVisible) startFlow();
        });
      }
    }
  }

  /* ---------------------------------------------------------------------
     8. Copy email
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

  /* ---------------------------------------------------------------------
     9. WeChat QR modal
     --------------------------------------------------------------------- */
  const wechatBtn = $("#wechatBtn");
  const wechatModal = $("#wechatModal");

  if (wechatBtn && wechatModal) {
    const wechatCloseEls = $$("[data-wechat-close]", wechatModal);
    const wechatCloseBtn = $(".wechat-modal__close", wechatModal);
    let wechatLastFocus = null;

    const isWechatOpen = () => wechatModal.classList.contains("is-open");

    function setWechatModal(open) {
      wechatModal.classList.toggle("is-open", open);
      wechatModal.setAttribute("aria-hidden", String(!open));
      wechatBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("modal-open", open);

      if (open) {
        wechatLastFocus =
          document.activeElement && document.activeElement !== document.body
            ? document.activeElement
            : wechatBtn;
        window.setTimeout(() => {
          if (wechatCloseBtn && isWechatOpen()) wechatCloseBtn.focus();
        }, 60);
      } else if (wechatLastFocus && typeof wechatLastFocus.focus === "function") {
        wechatLastFocus.focus();
        wechatLastFocus = null;
      }
    }

    wechatBtn.addEventListener("click", () => setWechatModal(true));
    wechatCloseEls.forEach((el) => {
      el.addEventListener("click", () => setWechatModal(false));
    });

    document.addEventListener("keydown", (event) => {
      if (!isWechatOpen()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setWechatModal(false);
      } else if (event.key === "Tab") {
        event.preventDefault();
        if (wechatCloseBtn) wechatCloseBtn.focus();
      }
    });
  }
})();
