/* ============================================================================
   UNIDESK INTERACTIVE PIXEL-DISSOLVE FOOTER ENGINE
   - Slow bottom-to-top scroll-driven powder-blue pixel dissolve
   - Two real-time rotating 3D cross-stitch campus sculptures (left & right)
   - Interactive sage '+' cross-stitch & warm peach cursor effect (blue zone only)
   ============================================================================ */
window.UnideskFooterFX = (() => {
  const CELL = 11;
  let canvas = null;
  let ctx = null;
  let footer = null;

  let cols = 0;
  let rows = 0;
  let width = 0;
  let height = 0;

  let noiseGrid = null;
  let cursorGrid = null;
  let sprites = null;

  let targetProgress = 0;
  let currentProgress = 0;
  let isVisible = false;
  let rafId = null;
  let startTime = performance.now();

  let pointerActive = false;
  let pointerX = -999;
  let pointerY = -999;
  let lastStampX = -999;
  let lastStampY = -999;

  // Pre-build 3D voxel point clouds for Left (Wi-Fi Signal Tower) & Right (Campus Building & Beacon)
  const leftVoxels = [];
  const rightVoxels = [];

  function buildCampus3DVoxels() {
    leftVoxels.length = 0;
    rightVoxels.length = 0;

    // 1. LEFT: 3D Campus Wi-Fi Signal Tower & Tripod Desk (y from -14 to +14)
    // Tripod legs at bottom
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.4;
      for (let t = 0; t <= 8; t++) {
        const f = t / 8;
        leftVoxels.push({
          x: Math.cos(a) * (1.2 + f * 6.8),
          y: 7.5 + f * 6.5,
          z: Math.sin(a) * (1.2 + f * 6.8),
          peach: t >= 6
        });
      }
    }
    // Central vertical tower mast
    for (let y = -11; y <= 8; y++) {
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        const r = y > 2 ? 2.4 : 1.7;
        leftVoxels.push({
          x: Math.cos(ang) * r,
          y,
          z: Math.sin(ang) * r,
          peach: y >= -2 && y <= 2 && Math.sin(ang) > 0.3
        });
      }
    }
    // Angled Wi-Fi emitter dish / head at top
    for (let r = 1; r <= 6; r++) {
      const steps = Math.max(8, r * 5);
      for (let s = 0; s < steps; s++) {
        const ang = (s / steps) * Math.PI * 2;
        leftVoxels.push({
          x: Math.cos(ang) * r * 0.95,
          y: -10 + Math.sin(ang) * r * 0.55 - (6 - r) * 0.35,
          z: Math.sin(ang) * r * 0.7 + 1.5,
          peach: r <= 3
        });
      }
    }
    // Broadcast Wi-Fi signal rings orbiting top
    [4.5, 7.2].forEach((rad, ri) => {
      for (let s = 0; s < 14; s++) {
        const ang = -Math.PI * 0.35 + (s / 13) * Math.PI * 0.7;
        leftVoxels.push({
          x: Math.sin(ang) * rad,
          y: -14.5 - ri * 2.2 + Math.cos(ang) * 1.4,
          z: Math.cos(ang) * (rad * 0.35),
          peach: ri === 0
        });
      }
    });

    // 2. RIGHT: 3D Campus Operations Hub & Signal Dome
    // Pedestal base ring
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      for (let t = 0; t <= 7; t++) {
        const f = t / 7;
        rightVoxels.push({
          x: Math.cos(a) * (1.5 + f * 6.2),
          y: 8 + f * 5.8,
          z: Math.sin(a) * (1.5 + f * 6.2),
          peach: t >= 5
        });
      }
    }
    // Main campus building body (hollow 3D rounded architectural block)
    for (let y = -5; y <= 8; y++) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        const rx = 5.2;
        const rz = 3.8;
        const x = Math.cos(ang) * rx;
        const z = Math.sin(ang) * rz;
        // Peach sunlit front panel
        const isPeach = z > 1.8 && y >= -3 && y <= 4;
        rightVoxels.push({ x, y, z, peach: isPeach });
      }
    }
    // Campus Dome / Beacon Head on top
    for (let lat = 0; lat <= 6; lat++) {
      const phi = (lat / 6) * Math.PI;
      const r = Math.sin(phi) * 4.2;
      const y = -10.5 - Math.cos(phi) * 4.0;
      const count = Math.max(6, Math.round(r * 4));
      for (let s = 0; s < count; s++) {
        const theta = (s / count) * Math.PI * 2;
        rightVoxels.push({
          x: Math.cos(theta) * r,
          y,
          z: Math.sin(theta) * r,
          peach: lat <= 2 && Math.sin(theta) > 0
        });
      }
    }
  }

  function createSprites() {
    // 1. Woven Powder-Blue Dither Tile
    const blue = document.createElement('canvas');
    blue.width = CELL;
    blue.height = CELL;
    const bctx = blue.getContext('2d');
    bctx.fillStyle = '#b4d1fb';
    bctx.fillRect(0, 0, CELL, CELL);
    bctx.fillStyle = '#a0c3f7';
    for (let y = 0; y < CELL; y += 2) {
      for (let x = (y % 4 === 0 ? 0 : 1); x < CELL; x += 2) {
        bctx.fillRect(x, y, 1, 1);
      }
    }
    bctx.fillStyle = 'rgba(255,255,255,0.42)';
    bctx.fillRect(0, 0, 1, 1);
    bctx.fillRect(5, 5, 1, 1);

    // 2. Sage-Green Square with Crisp White '+' Crosshair
    const sage = document.createElement('canvas');
    sage.width = CELL;
    sage.height = CELL;
    const sctx = sage.getContext('2d');
    sctx.fillStyle = '#97b296';
    sctx.fillRect(0, 0, CELL, CELL);
    sctx.fillStyle = 'rgba(255,255,255,0.32)';
    sctx.fillRect(0, 0, CELL, 1);
    sctx.fillRect(0, 0, 1, CELL);
    const mid = Math.floor(CELL / 2);
    sctx.fillStyle = '#ffffff';
    sctx.fillRect(mid - 2, mid, 5, 1);
    sctx.fillRect(mid, mid - 2, 1, 5);

    // 3. Warm Peach Highlight Tile
    const peach = document.createElement('canvas');
    peach.width = CELL;
    peach.height = CELL;
    const pctx = peach.getContext('2d');
    pctx.fillStyle = '#f8be9d';
    pctx.fillRect(0, 0, CELL, CELL);

    return { blue, sage, peach };
  }

  // Deterministic fast hash for repeatable organic dither threshold
  function hash2D(x, y) {
    let n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function resize() {
    if (!canvas || !footer) return;
    width = footer.clientWidth || window.innerWidth;
    height = footer.clientHeight || 820;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cols = Math.ceil(width / CELL);
    rows = Math.ceil(height / CELL);

    const total = cols * rows;
    noiseGrid = new Float32Array(total);
    cursorGrid = new Float32Array(total);

    for (let r = 0; r < rows; r++) {
      const yNorm = r / Math.max(1, rows - 1);
      // Organic feathered top edge so small blue/white pixel boxes stay rich and never form a hard flat line
      const topFeather = yNorm < 0.22 ? (1 - yNorm / 0.22) * 0.48 : 0;
      for (let c = 0; c < cols; c++) {
        const n = hash2D(c, r);
        const cluster = hash2D(Math.floor(c / 2), Math.floor(r / 2));
        const organic = n * 0.68 + cluster * 0.32;
        noiseGrid[r * cols + c] = (1 - yNorm) * 0.86 + organic * 0.56 + topFeather * (0.4 + n * 0.9);
      }
    }
  }

  function stampCursor(px, py, strength) {
    if (!cursorGrid || !cols || !rows) return;
    const cx = Math.floor(px / CELL);
    const cy = Math.floor(py / CELL);
    const rad = 6;

    for (let dy = -rad; dy <= rad; dy++) {
      const r = cy + dy;
      if (r < 0 || r >= rows) continue;
      for (let dx = -rad; dx <= rad; dx++) {
        const c = cx + dx;
        if (c < 0 || c >= cols) continue;
        const dist = Math.hypot(dx, dy);
        // Organic ragged pixelated edge
        const jitter = (hash2D(c + Math.floor(px * 0.05), r + Math.floor(py * 0.05)) - 0.5) * 1.9;
        const effRad = rad + jitter;
        if (dist <= effRad) {
          const val = Math.max(0, (1 - dist / effRad) * strength);
          const idx = r * cols + c;
          if (val > cursorGrid[idx]) {
            cursorGrid[idx] = Math.min(1, val);
          }
        }
      }
    }
  }

  function draw3DModel(voxels, centerCol, centerRow, angle, reveal) {
    if (reveal < 0.12) return;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Simple Z-sort buffer per frame
    const projected = [];
    for (let i = 0; i < voxels.length; i++) {
      const v = voxels[i];
      const rx = v.x * cosA - v.z * sinA;
      const rz = v.x * sinA + v.z * cosA;
      const col = Math.round(centerCol + rx * 1.15);
      const row = Math.round(centerRow + v.y * 1.15);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;
      projected.push({ col, row, rz, peach: v.peach || rz > 3.6 });
    }
    projected.sort((a, b) => a.rz - b.rz);

    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];
      const idx = p.row * cols + p.col;
      // Pixel-by-pixel materialize synced with the scroll-dissolve threshold
      if (noiseGrid[idx] > reveal + 0.14) continue;
      ctx.drawImage(p.peach ? sprites.peach : sprites.sage, p.col * CELL, p.row * CELL);
    }
  }

  function renderFrame(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);

    // Smooth lerp toward GSAP scroll progress so dissolve is silky slow & responsive
    currentProgress += (targetProgress - currentProgress) * 0.14;
    if (Math.abs(targetProgress - currentProgress) < 0.001) {
      currentProgress = targetProgress;
    }

    if (footer) {
      footer.classList.toggle('is-filled', currentProgress > 0.56);
    }

    const t = (now - startTime) * 0.001;

    // Gentle continuous breathing aura if pointer hovers over the blue zone
    if (pointerActive && currentProgress > 0.2) {
      stampCursor(pointerX, pointerY, 0.72 + Math.sin(t * 4) * 0.12);
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Draw progressive scroll-dissolved powder-blue pixel field + decay cursor trail
    // Keeps rich organic pixel boxes while scrolling, then smoothly fills 100% solid blue at bottom
    const revealThreshold = 0.14 + currentProgress * 1.48 + Math.pow(currentProgress, 4) * 0.62;
    const total = cols * rows;

    for (let r = 0; r < rows; r++) {
      const y = r * CELL;
      const rowOff = r * cols;
      for (let c = 0; c < cols; c++) {
        const idx = rowOff + c;
        const isBlue = noiseGrid[idx] < revealThreshold;
        const cVal = cursorGrid[idx];

        if (isBlue) {
          ctx.drawImage(sprites.blue, c * CELL, y);
        }

        // Interactive cursor cross-stitch burst ONLY on revealed blue area cells!
        if (cVal > 0.02) {
          if (isBlue && cVal > 0.16) {
            ctx.drawImage(cVal > 0.62 ? sprites.peach : sprites.sage, c * CELL, y);
          }
          cursorGrid[idx] = cVal * 0.93;
          if (cursorGrid[idx] < 0.02) cursorGrid[idx] = 0;
        }
      }
    }

    // 2. Draw real-time rotating 3D cross-stitch campus sculptures (Left & Right on wide screens)
    if (width >= 1024 && total > 0) {
      const modelCenterRow = Math.round(rows * 0.56);
      const leftCol = Math.round(cols * 0.13);
      const rightCol = Math.round(cols * 0.87);
      draw3DModel(leftVoxels, leftCol, modelCenterRow, t * 0.55, revealThreshold);
      draw3DModel(rightVoxels, rightCol, modelCenterRow, -t * 0.48 + 0.8, revealThreshold);
    }
  }

  function startLoop() {
    if (!rafId && isVisible) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function init() {
    footer = document.getElementById('ud-dither-footer');
    canvas = document.getElementById('ud-footer-canvas');
    if (!footer || !canvas) return;
    ctx = canvas.getContext('2d');
    if (!ctx) return;

    sprites = createSprites();
    buildCampus3DVoxels();
    resize();

    // Pointer tracking scoped strictly to the BLUE area zone (ignores white CTA card & bottom bar)
    footer.addEventListener('pointermove', (e) => {
      const overCard = e.target.closest('.ud-pinned-cta-card, .ud-bottom-bar');
      if (overCard) {
        pointerActive = false;
        return;
      }
      const rect = footer.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointerX = x;
      pointerY = y;
      pointerActive = true;

      // Interpolate wake stamps between fast cursor jumps so trail is continuous
      if (lastStampX > -500) {
        const dist = Math.hypot(x - lastStampX, y - lastStampY);
        const steps = Math.min(8, Math.max(1, Math.ceil(dist / (CELL * 1.4))));
        for (let s = 1; s <= steps; s++) {
          const ix = lastStampX + ((x - lastStampX) * s) / steps;
          const iy = lastStampY + ((y - lastStampY) * s) / steps;
          stampCursor(ix, iy, 0.98);
        }
      } else {
        stampCursor(x, y, 0.98);
      }
      lastStampX = x;
      lastStampY = y;
    }, { passive: true });

    footer.addEventListener('pointerleave', () => {
      pointerActive = false;
      lastStampX = -999;
      lastStampY = -999;
    }, { passive: true });

    // Only run 60fps RAF loop when footer is within viewport
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver((entries) => {
        isVisible = entries[0] && entries[0].isIntersecting;
        if (isVisible) startLoop();
      }, { rootMargin: '250px 0px' });
      io.observe(footer);
    } else {
      isVisible = true;
      startLoop();
    }

    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(footer);
    }
    window.addEventListener('resize', resize, { passive: true });
  }

  return {
    init,
    setProgress(p) {
      targetProgress = Math.max(0, Math.min(1, p));
      if (footer && targetProgress >= 0.98) footer.classList.add('is-filled');
      if (footer && targetProgress <= 0.05) footer.classList.remove('is-filled');
      if (isVisible) startLoop();
    }
  };
})();
