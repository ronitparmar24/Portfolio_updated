/* A lightweight, original motion layer. No animation frameworks or external services.
   Native scrolling stays native; canvas rendering sleeps when offscreen or hidden. */
(() => {
  'use strict';
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const motionAllowed = () => !reduce.matches && !html.classList.contains('motion-paused');
  html.classList.add('motion-enhanced');
  if (motionAllowed()) html.classList.add('entrance-ready');

  // Keep the animation switch in reach, not buried below the fold: in the header on
  // larger screens, and inside the menu on phones, where the header has no room for it.
  const motionControl = document.querySelector('.motion-toggle');
  if (motionControl) {
    motionControl.classList.add('motion-switch');
    const phone = matchMedia('(max-width: 620px)');
    const mobileNav = document.querySelector('#mobile-nav');
    const placeMotionControl = () => {
      if (phone.matches && mobileNav) mobileNav.append(motionControl);
      else document.querySelector('.nav-actions').prepend(motionControl);
    };
    placeMotionControl();
    phone.addEventListener('change', placeMotionControl);
    const respectSystem = () => {
      motionControl.disabled = reduce.matches;
      motionControl.title = reduce.matches ? 'Reduced motion is enabled in your device settings' : 'Pause or enable decorative animations';
      if (reduce.matches) {
        motionControl.textContent = 'Motion: reduced';
        motionControl.setAttribute('aria-pressed', 'false');
        motionControl.setAttribute('aria-label', 'Animations reduced by your device settings');
      }
    };
    respectSystem();
    reduce.addEventListener('change', respectSystem);
  }

  const progress = document.querySelector('.reading-progress > span');
  const manifesto = document.querySelector('.manifesto');
  const storyLines = [...document.querySelectorAll('.ink-line')];
  const heroArt = document.querySelector('.hero-art');
  // The scroll effect moves the line wrappers, not the inner spans: the spans keep their
  // entrance animation's final state, which would override any transform set here.
  const heroLines = document.querySelectorAll('.hero h1 .hero-line');

  setTimeout(() => {
    document.querySelectorAll('.hero-line').forEach(el => { el.style.overflow = 'visible'; });
  }, 1400);

  let scrollPending = false;
  let lastStoryPhase = -1, lastGridShift = -1;
  function updateScroll() {
    scrollPending = false;
    // Read layout first, then write. Reading a rect after setting styles in the same
    // frame forces an extra style and layout pass on every scroll frame.
    const range = document.documentElement.scrollHeight - innerHeight;
    const allowed = motionAllowed();
    const r = allowed ? manifesto.getBoundingClientRect() : null;
    const heroBottom = allowed ? heroArt.getBoundingClientRect().bottom : 0;
    progress.style.transform = `scaleX(${range > 0 ? clamp(scrollY / range, 0, 1) : 0})`;
    if (!allowed) {
      heroLines.forEach(line => { line.style.transform = ''; line.style.opacity = ''; });
      lastStoryPhase = lastGridShift = -1;
      return;
    }

    if (scrollY < 800) {
      const heroPhase = clamp(scrollY / 450, 0, 1);
      // Transform and opacity only: both run on the compositor, so scrolling never re-lays out the headline.
      if (heroLines[0]) heroLines[0].style.transform = `translate3d(${-heroPhase * 16}px,0,0)`;
      if (heroLines[1]) {
        heroLines[1].style.transform = `translate3d(${heroPhase * 38}px,0,0)`;
        heroLines[1].style.opacity = `${1 - heroPhase * 0.35}`;
      }
    }

    // The phase clamps to 0 or 1 away from the manifesto, so skipping unchanged values
    // means these custom properties (which restyle the section) are only written while
    // it is actually on screen.
    const phase = clamp((innerHeight * .91 - r.top) / (innerHeight * .6 + r.height * .1), 0, 1);
    if (phase !== lastStoryPhase) {
      lastStoryPhase = phase;
      storyLines.forEach((line, i) => line.style.setProperty('--ink-fill', `${clamp((phase - i * .2) * 1.7, 0, 1) * 100}%`));
      manifesto.style.setProperty('--story-turn', `${phase * 150}deg`);
      manifesto.style.setProperty('--story-arrow', `${(1 - phase) * -24}deg`);
    }
    const gridShift = clamp(scrollY * .07, 0, 50);
    if (heroBottom > 0 && gridShift !== lastGridShift) {
      lastGridShift = gridShift;
      heroArt.style.setProperty('--grid-shift', `${gridShift}px`);
    }
  }
  function scheduleScroll() { if (!scrollPending) { scrollPending = true; requestAnimationFrame(updateScroll); } }
  addEventListener('scroll', scheduleScroll, { passive: true });
  addEventListener('resize', scheduleScroll, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(scheduleScroll).observe(document.body);
  updateScroll();

  const halo = document.querySelector('.pointer-halo');
  let cursorX = 0, cursorY = 0, pointerPending = false;
  const paintPointer = () => {
    pointerPending = false;
    halo.style.transform = `translate3d(${cursorX}px,${cursorY}px,0) translate(-50%,-50%)`;
  };
  document.addEventListener('pointermove', e => {
    if (!fine.matches || !motionAllowed() || e.pointerType === 'touch') return;
    cursorX = e.clientX; cursorY = e.clientY;
    halo.classList.toggle('is-visible', !document.querySelector('dialog[open]'));
    if (!pointerPending) { pointerPending = true; requestAnimationFrame(paintPointer); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    if (!fine.matches || !motionAllowed()) return;
    const visual = e.target.closest('.project-visual');
    const repo = e.target.closest('.repo-row');
    halo.classList.toggle('is-viewing', Boolean(visual || repo));
    halo.classList.toggle('is-link', !visual && !repo && Boolean(e.target.closest('a,button,summary')));
    halo.textContent = visual ? 'VIEW' : repo ? 'CODE' : '';
  }, { passive: true });
  document.addEventListener('pointerleave', () => halo.classList.remove('is-visible'));
  document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') halo.classList.remove('is-visible'); });

  document.querySelectorAll('.hero-buttons .button,.contact-circle').forEach(button => {
    button.addEventListener('pointermove', e => {
      if (!fine.matches || !motionAllowed() || e.pointerType === 'touch') return;
      const r = button.getBoundingClientRect();
      button.style.translate = `${clamp((e.clientX - r.left - r.width / 2) * .12, -9, 9)}px ${clamp((e.clientY - r.top - r.height / 2) * .18, -7, 7)}px`;
    }, { passive: true });
    button.addEventListener('pointerleave', () => { button.style.translate = '0px 0px'; });
  });
  document.querySelectorAll('.project-visual,.toolkit-card').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (!fine.matches || !motionAllowed() || e.pointerType === 'touch') return;
      const r = card.getBoundingClientRect();
      const x = clamp((e.clientX - r.left) / r.width, 0, 1), y = clamp((e.clientY - r.top) / r.height, 0, 1);
      card.style.setProperty('--shine-x', `${x * 100}%`);
      card.style.setProperty('--shine-y', `${y * 100}%`);
      card.style.setProperty('--tilt-x', `${(y - .5) * -5}deg`);
      card.style.setProperty('--tilt-y', `${(x - .5) * 5}deg`);
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });

  // Pause decorative CSS loops (floating labels, rotating stars, the skills ribbon) while
  // their section is off-screen, so they stop costing paint time nobody can see.
  if ('IntersectionObserver' in window) {
    const loopObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
    }, { rootMargin: '120px 0px' });
    document.querySelectorAll('.hero, .skill-ribbon, .about-art, .contact-section').forEach(el => loopObserver.observe(el));
  }

  // A parametric (2,3) torus-knot sculpture, shaded and projected in Canvas 2D.
  // The geometry is authored here; no models, images, or code are taken from the reference.
  //
  // Performance notes: geometry lives in flat typed arrays that are reused every frame
  // (no per-frame object allocation), and faces turned away from the camera are skipped.
  // The knot is a closed tube, so back faces are always hidden behind front faces and
  // skipping them does not change the picture, while roughly halving the work.
  const canvas = document.querySelector('#kinetic-canvas');
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return; // The CSS orbital artwork remains as the fallback.
  const TAU = Math.PI * 2;
  const compact = matchMedia('(max-width: 620px)').matches;
  // Fewer polygons on phones, low-core devices and data-saver mode; the shape reads the same.
  const lowPower = compact || (navigator.hardwareConcurrency || 8) <= 4 || Boolean(navigator.connection && navigator.connection.saveData);
  const rings = lowPower ? 112 : 168, sides = lowPower ? 14 : 22, tube = .32;
  // Those devices also draw fewer pixels (DPR capped at 1.25 rather than 1.6) and fewer
  // frames (20fps rather than 30); the knot turns slowly, so it still reads as smooth.
  const maxDpr = lowPower ? 1.25 : 1.6;
  let frameMs = lowPower ? 50 : 33.3;
  // Adaptive pacing: the knot times its own drawing, and if that takes more than about a
  // third of a 30fps frame on this device, it steps down to 20fps so scrolling and input
  // keep their headroom. Fast machines keep 30fps and look exactly the same.
  let drawCost = 0, drawSamples = 0;
  const CAMERA_Z = 7.7;
  const count = rings * sides;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const normalize = a => { const length = Math.hypot(...a) || 1; return a.map(v => v / length); };
  const center = t => [(1.9 + .67 * Math.cos(3 * t)) * Math.cos(2 * t), (1.9 + .67 * Math.cos(3 * t)) * Math.sin(2 * t), .83 * Math.sin(3 * t)];

  // Vertex positions and normals.
  const PX = new Float32Array(count), PY = new Float32Array(count), PZ = new Float32Array(count);
  const NX = new Float32Array(count), NY = new Float32Array(count), NZ = new Float32Array(count);
  for (let i = 0; i < rings; i++) {
    const t = i / rings * TAU, c = center(t), next = center(t + .001), prev = center(t - .001);
    const tangent = normalize(next.map((v, j) => v - prev[j]));
    const normal = normalize(cross(tangent, [0, 0, 1]));
    const binormal = normalize(cross(tangent, normal));
    for (let j = 0; j < sides; j++) {
      const v = j / sides * TAU, k = i * sides + j;
      const n = normal.map((q, m) => q * Math.cos(v) + binormal[m] * Math.sin(v));
      PX[k] = c[0] + n[0] * tube; PY[k] = c[1] + n[1] * tube; PZ[k] = c[2] + n[2] * tube;
      NX[k] = n[0]; NY[k] = n[1]; NZ[k] = n[2];
    }
  }

  // Quads: 4 vertex ids, an averaged normal and a base colour per face.
  const FI = new Uint32Array(count * 4);
  const FN = new Float32Array(count * 3);
  const FC = new Float32Array(count * 3);
  const purple = [179, 159, 228], lime = [208, 244, 117];
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const f = i * sides + j;
      const ids = [i * sides + j, ((i + 1) % rings) * sides + j, ((i + 1) % rings) * sides + (j + 1) % sides, i * sides + (j + 1) % sides];
      FI.set(ids, f * 4);
      const n = normalize([
        ids.reduce((s, id) => s + NX[id], 0) / 4,
        ids.reduce((s, id) => s + NY[id], 0) / 4,
        ids.reduce((s, id) => s + NZ[id], 0) / 4
      ]);
      FN.set(n, f * 3);
      // One warm chartreuse ribbon dissolves into a lavender-metal body.
      const blend = Math.pow(Math.max(0, Math.sin(i / rings * TAU + .65)), 5);
      FC.set(purple.map((v, k) => v * (1 - blend) + lime[k] * blend), f * 3);
    }
  }

  // Per-frame scratch buffers, allocated once.
  const TX = new Float32Array(count), TY = new Float32Array(count), TZ = new Float32Array(count);
  const SX = new Float32Array(count), SY = new Float32Array(count);
  const RN = new Float32Array(count * 3);
  const depth = new Float32Array(count);
  const order = new Uint32Array(count);
  const byDepth = (a, b) => depth[a] - depth[b];

  let width = 1, height = 1, dpr = 1, phase = .3;
  let pointer = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  let visible = true, running = false, frame = 0, last = 0;
  let lightTheme = html.dataset.theme === 'light';
  function rotation(x, y, z) {
    const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    return v => {
      const y1 = v[1] * cx - v[2] * sx, z1 = v[1] * sx + v[2] * cx;
      const x2 = v[0] * cy + z1 * sy, z2 = -v[0] * sy + z1 * cy;
      return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
    };
  }
  const lamp = normalize([-.5, -.8, 1.2]);
  const halfway = normalize([lamp[0], lamp[1], lamp[2] + 1]);
  // Each quad is grown about half a pixel around its centre so neighbours overlap and
  // no anti-aliasing seams show. This replaces a hairline stroke() on every quad, which
  // doubled the rasterizing work per frame.
  const GROW = .55;
  function quadVertex(v, qx, qy, first) {
    const dx = SX[v] - qx, dy = SY[v] - qy, k = 1 + GROW / (Math.sqrt(dx * dx + dy * dy) || 1); // sqrt: much cheaper than Math.hypot
    if (first) ctx.moveTo(qx + dx * k, qy + dy * k);
    else ctx.lineTo(qx + dx * k, qy + dy * k);
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    // The rotation is linear, so applying it to the three basis vectors gives its matrix.
    const turn = rotation(-.65 + Math.sin(phase * .37) * .2 + eased.y * .27, phase * .3 + eased.x * .45, -.30 + Math.sin(phase * .22) * .14);
    const [r00, r01, r02] = turn([1, 0, 0]), [r10, r11, r12] = turn([0, 1, 0]), [r20, r21, r22] = turn([0, 0, 1]);
    const scale = Math.min(width * .88, height * 1.13);
    const cxScreen = width * .5, cyScreen = height * .47;
    for (let k = 0; k < count; k++) {
      const x = PX[k], y = PY[k], z = PZ[k];
      const tx = x * r00 + y * r10 + z * r20, ty = x * r01 + y * r11 + z * r21, tz = x * r02 + y * r12 + z * r22;
      const projection = scale / (CAMERA_Z - tz);
      TX[k] = tx; TY[k] = ty; TZ[k] = tz;
      SX[k] = cxScreen + tx * projection; SY[k] = cyScreen + ty * projection;
    }
    let shown = 0;
    for (let f = 0; f < count; f++) {
      const a = FI[f * 4], b = FI[f * 4 + 1], c = FI[f * 4 + 2], d = FI[f * 4 + 3];
      const mx = (TX[a] + TX[b] + TX[c] + TX[d]) * .25, my = (TY[a] + TY[b] + TY[c] + TY[d]) * .25, mz = (TZ[a] + TZ[b] + TZ[c] + TZ[d]) * .25;
      const fx = FN[f * 3], fy = FN[f * 3 + 1], fz = FN[f * 3 + 2];
      const nx = fx * r00 + fy * r10 + fz * r20, ny = fx * r01 + fy * r11 + fz * r21, nz = fx * r02 + fy * r12 + fz * r22;
      // Back-face test against the vector from the face to the camera.
      if (-nx * mx - ny * my + nz * (CAMERA_Z - mz) <= 0) continue;
      RN[f * 3] = nx; RN[f * 3 + 1] = ny; RN[f * 3 + 2] = nz;
      depth[f] = mz;
      order[shown++] = f;
    }
    const ordered = order.subarray(0, shown).sort(byDepth);
    const shadow = ctx.createRadialGradient(width * .5, height * .88, 3, width * .5, height * .88, width * .29);
    shadow.addColorStop(0, lightTheme ? 'rgba(60,40,86,.16)' : 'rgba(0,0,0,.3)');
    shadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.translate(0, height * .7); ctx.scale(1, .23);
    ctx.fillStyle = shadow; ctx.fillRect(0, 0, width, height * 2); ctx.restore();
    for (let i = 0; i < shown; i++) {
      const f = ordered[i];
      const nx = RN[f * 3], ny = RN[f * 3 + 1], nz = RN[f * 3 + 2];
      const diffuse = Math.max(0, nx * lamp[0] + ny * lamp[1] + nz * lamp[2]);
      const specular = Math.pow(Math.max(0, nx * halfway[0] + ny * halfway[1] + nz * halfway[2]), 30);
      const rim = Math.pow(1 - Math.abs(nz), 3) * .18;
      const shade = .26 + diffuse * .70 + rim, glint = specular * 91;
      const color = `rgb(${Math.min(255, Math.round(FC[f * 3] * shade + glint))},${Math.min(255, Math.round(FC[f * 3 + 1] * shade + glint))},${Math.min(255, Math.round(FC[f * 3 + 2] * shade + glint))})`;
      const a = FI[f * 4], b = FI[f * 4 + 1], c = FI[f * 4 + 2], d = FI[f * 4 + 3];
      const qx = (SX[a] + SX[b] + SX[c] + SX[d]) * .25, qy = (SY[a] + SY[b] + SY[c] + SY[d]) * .25;
      ctx.beginPath();
      quadVertex(a, qx, qy, true); quadVertex(b, qx, qy, false); quadVertex(c, qx, qy, false); quadVertex(d, qx, qy, false);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function tick(now) {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    // Keep decorative rendering bounded (30fps, or 20fps on low-power devices), including
    // on high-refresh-rate displays.
    if (now - last < frameMs) return;
    const dt = last ? Math.min((now - last) / 1000, .07) : .033;
    last = now;
    phase += dt * .43;
    eased.x += (pointer.x - eased.x) * .065;
    eased.y += (pointer.y - eased.y) * .065;
    const started = performance.now();
    draw();
    const cost = performance.now() - started;
    // Average over recent frames, skipping the first few (warm-up and JIT compilation).
    if (++drawSamples > 8) drawCost = drawCost ? drawCost * .9 + cost * .1 : cost;
    if (frameMs < 50 && drawSamples > 30 && drawCost > 11) frameMs = 50;
  }
  function sync() {
    const shouldRun = visible && !document.hidden && motionAllowed();
    if (shouldRun && !running) { running = true; last = 0; frame = requestAnimationFrame(tick); }
    else if (!shouldRun && running) { running = false; cancelAnimationFrame(frame); }
    if (!running && visible && !document.hidden) draw();
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    dpr = Math.min(devicePixelRatio || 1, maxDpr);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    draw();
  }
  heroArt.addEventListener('pointermove', e => {
    if (!fine.matches || !motionAllowed() || e.pointerType === 'touch') return;
    const r = heroArt.getBoundingClientRect();
    pointer = { x: clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), y: clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1) };
    heroArt.style.setProperty('--art-x', `${pointer.x * 12}px`);
    heroArt.style.setProperty('--art-y', `${pointer.y * 10}px`);
    heroArt.style.setProperty('--card-x', `${pointer.x * -6}px`);
    heroArt.style.setProperty('--card-y', `${pointer.y * -5}px`);
  }, { passive: true });
  heroArt.addEventListener('pointerleave', () => {
    pointer = { x: 0, y: 0 };
    ['--art-x','--art-y','--card-x','--card-y'].forEach(key => heroArt.style.setProperty(key, '0px'));
  });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }, { threshold: .01 }).observe(heroArt);
  new MutationObserver(() => { lightTheme = html.dataset.theme === 'light'; sync(); scheduleScroll(); }).observe(html, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  reduce.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  resize();
  heroArt.classList.add('kinetic-ready');
  sync();
})();
