/* ============================================================================
   UNIDESK 3D & INTERACTIVE GRAPHICS ENGINE
   1. Flush 11x3 Orthographic 3D Bauhaus & 3D Campus Symbol Mosaic (#ud-hero-3d)
      - Includes 3D Wi-Fi Signal, 3D Facilities Bolt/Wrench, 3D Hostel Arch,
        3D Safety Shield, and Central Rotating Loop Emblem.
   2. Orbiting Campus Topic Cluster (#ud-orbital-canvas)
   3. Tumbling Geometric Shapes SLA Clock (#ud-sla-clock)
   ============================================================================ */
window.Unidesk3D = (() => {
  let heroCleanup = null;
  let orbitalCleanup = null;
  let clockCleanup = null;
  let cycleTimer = null;

  const HEX = {
    sky: 0xbce6fb,
    lime: 0xc5f135,
    citron: 0xe3f45c,
    sage: 0xa4bba3,
    coral: 0xfa875a,
    apricot: 0xf0be78,
    ink: 0x0a0a0a,
    canvas: 0xefefed
  };

  /* ---------- 2D -> 3D Extruded Bauhaus Shape Helpers ---------- */
  function makeDomeShape(s) {
    const sh = new THREE.Shape();
    const h = s / 2;
    sh.moveTo(-h, -h);
    sh.lineTo(h, -h);
    sh.lineTo(h, 0);
    sh.absarc(0, 0, h, 0, Math.PI, false);
    sh.lineTo(-h, -h);
    return sh;
  }

  function makeNotchedSquare(s, corner) {
    // Square with a quarter-circle cutout at one corner
    const sh = new THREE.Shape();
    const h = s / 2;
    if (corner === 'br') {
      sh.moveTo(-h, -h);
      sh.lineTo(0, -h);
      sh.absarc(h, -h, h, Math.PI, Math.PI * 0.5, true);
      sh.lineTo(h, h);
      sh.lineTo(-h, h);
      sh.closePath();
    } else if (corner === 'tr') {
      sh.moveTo(-h, -h);
      sh.lineTo(h, -h);
      sh.lineTo(h, 0);
      sh.absarc(h, h, h, Math.PI * 1.5, Math.PI, true);
      sh.lineTo(-h, h);
      sh.closePath();
    } else {
      sh.moveTo(-h, h);
      sh.lineTo(-h, 0);
      sh.absarc(-h, -h, h, Math.PI * 0.5, 0, true);
      sh.lineTo(h, -h);
      sh.lineTo(h, h);
      sh.closePath();
    }
    return sh;
  }

  function makeTriangle(s, dir) {
    const sh = new THREE.Shape();
    const h = s / 2;
    if (dir === 'tr') {
      sh.moveTo(-h, h);
      sh.lineTo(h, h);
      sh.lineTo(h, -h);
    } else if (dir === 'tl') {
      sh.moveTo(-h, h);
      sh.lineTo(h, h);
      sh.lineTo(-h, -h);
    } else {
      sh.moveTo(-h, -h);
      sh.lineTo(h, -h);
      sh.lineTo(h, h);
    }
    sh.closePath();
    return sh;
  }

  function makeLeafShape(s) {
    const sh = new THREE.Shape();
    const h = s / 2;
    sh.moveTo(-h, -h);
    sh.quadraticCurveTo(h * 0.9, -h * 0.9, h, h);
    sh.quadraticCurveTo(-h * 0.9, h * 0.9, -h, -h);
    return sh;
  }

  /* ---------- 3D Campus Topic Symbols (Wi-Fi, Wrench/Gear, Hostel, Shield) ---------- */
  function build3DWifiSymbol(inkMat) {
    const g = new THREE.Group();
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), inkMat);
    dot.position.set(0, -0.22, 0);
    g.add(dot);

    [0.16, 0.28, 0.4].forEach((radius) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.034, 12, 28, Math.PI * 0.62),
        inkMat
      );
      arc.position.set(0, -0.22, 0);
      arc.rotation.z = Math.PI * 0.19;
      g.add(arc);
    });
    return g;
  }

  function build3DFacilitiesGear(inkMat) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 12, 24), inkMat);
    g.add(ring);
    for (let i = 0; i < 6; i++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.08), inkMat);
      const a = (i / 6) * Math.PI * 2;
      tooth.position.set(Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0);
      tooth.rotation.z = a + Math.PI / 2;
      g.add(tooth);
    }
    return g;
  }

  function build3DHostelBlock(inkMat) {
    const g = new THREE.Group();
    // Clean 3D architectural window frame + roof
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.07), inkMat);
    frame.position.y = -0.04;
    g.add(frame);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 4), inkMat);
    roof.position.y = 0.2;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    return g;
  }

  function build3DSafetyCross(inkMat) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.036, 12, 28), inkMat);
    g.add(ring);
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.26, 0.08), inkMat);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.085, 0.08), inkMat);
    g.add(vBar, hBar);
    return g;
  }

  /* ---------- 1. HERO FLUSH 11x3 3D MOSAIC ---------- */
  function mountHeroMosaic() {
    const canvas = document.getElementById('ud-hero-3d');
    if (!canvas || !window.THREE) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (err) {
      console.warn('WebGL context unavailable, skipping 3D mosaic:', err);
      return;
    }

    const COLS = 11;
    const ROWS = 3;
    const S = 1.0;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();

    // Orthographic camera framed tightly to 11x3 so tiles sit flush edge-to-edge inside the 4 crosshair pins
    const halfW = (COLS * S) / 2;
    const halfH = (ROWS * S) / 2;
    const camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 0.1, 50);
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);

    let lastW = 0;
    function resize() {
      const rawW = canvas.parentElement ? canvas.parentElement.clientWidth : 1140;
      const w = Math.max(280, rawW || 1140);
      if (w === lastW) return;
      lastW = w;
      const h = Math.max(90, Math.round(w * (ROWS / COLS)));
      canvas.style.height = h + 'px';
      renderer.setSize(w, h, false);
      if (window.ScrollTrigger) {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    }
    resize();

    let ro = null;
    if (window.ResizeObserver && canvas.parentElement) {
      ro = new ResizeObserver(() => resize());
      ro.observe(canvas.parentElement);
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.86));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.52);
    dirLight.position.set(5, 8, 12);
    scene.add(dirLight);

    const makeMat = (hex) => new THREE.MeshStandardMaterial({
      color: hex,
      roughness: 0.42,
      metalness: 0.04
    });
    const inkMat = makeMat(HEX.ink);

    // Exact 11x3 Bauhaus tile matrix (with empty architectural breathing slots & 3D campus symbols)
    const cells = [
      // Row 0 (top): cols 0..10
      ['box:wifi', 'sky'], ['notchBR', 'lime'], ['box', 'sage'], ['dome', 'coral'], null,
      ['box', 'sage'], ['circle', 'lime'], null, null, null, null,
      // Row 1 (middle): cols 0..10 (col 5 left open for the scroll-traveling Unidesk Campus Hub)
      ['triTR', 'sage'], ['dome', 'citron'], ['triTR', 'coral'], ['notchTR:gear', 'sage'], ['circle', 'lime'],
      null, ['box', 'sky'], ['circle', 'coral'], ['box:hostel', 'apricot'], ['notchTL', 'lime'], ['triTL', 'coral'],
      // Row 2 (bottom): cols 0..10
      null, null, ['domeInv', 'apricot'], ['leaf', 'coral'], ['box', 'sky'],
      ['leaf', 'sage'], ['box:safety', 'citron'], ['notchTR', 'sage'], ['dome', 'sky'], ['box', 'sage'], ['box', 'lime']
    ];

    const extrudeSettings = { depth: 0.34, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2 };
    const tiles = [];
    let centerLoop = null;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const spec = cells[r * COLS + c];
        if (!spec) continue;
        const [rawType, colorKey] = spec;
        const [type, badge] = rawType.split(':');
        const x = (c - (COLS - 1) / 2) * S;
        const y = ((ROWS - 1) / 2 - r) * S;

        const tileGroup = new THREE.Group();
        const mat = makeMat(HEX[colorKey]);
        let baseMesh;

        if (type === 'center') {
          baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(S * 0.495, S * 0.495, 0.38, 48), mat);
          baseMesh.rotation.x = Math.PI / 2;
          tileGroup.add(baseMesh);

          const loopGroup = new THREE.Group();
          const torus = new THREE.Mesh(
            new THREE.TorusGeometry(0.19, 0.045, 14, 36, Math.PI * 1.65),
            inkMat
          );
          loopGroup.add(torus);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 12), inkMat);
          tip.position.set(0.18, -0.04, 0);
          tip.rotation.z = -0.45;
          loopGroup.add(tip);
          loopGroup.position.z = 0.22;
          loopGroup.rotation.z = 0.35;
          tileGroup.add(loopGroup);
          centerLoop = loopGroup;
        } else if (type === 'circle') {
          baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(S * 0.495, S * 0.495, 0.36, 44), mat);
          baseMesh.rotation.x = Math.PI / 2;
          tileGroup.add(baseMesh);
        } else if (type === 'dome' || type === 'domeInv') {
          const geo = new THREE.ExtrudeGeometry(makeDomeShape(S * 0.995), extrudeSettings);
          geo.center();
          baseMesh = new THREE.Mesh(geo, mat);
          if (type === 'domeInv') baseMesh.rotation.z = Math.PI;
          tileGroup.add(baseMesh);
        } else if (type === 'notchBR' || type === 'notchTR' || type === 'notchTL') {
          const corner = type === 'notchBR' ? 'br' : type === 'notchTR' ? 'tr' : 'tl';
          const geo = new THREE.ExtrudeGeometry(makeNotchedSquare(S * 0.995, corner), extrudeSettings);
          geo.center();
          baseMesh = new THREE.Mesh(geo, mat);
          tileGroup.add(baseMesh);
        } else if (type === 'triTR' || type === 'triTL') {
          const geo = new THREE.ExtrudeGeometry(makeTriangle(S * 0.995, type === 'triTR' ? 'tr' : 'tl'), extrudeSettings);
          geo.center();
          baseMesh = new THREE.Mesh(geo, mat);
          tileGroup.add(baseMesh);
        } else if (type === 'leaf') {
          const geo = new THREE.ExtrudeGeometry(makeLeafShape(S * 0.995), extrudeSettings);
          geo.center();
          baseMesh = new THREE.Mesh(geo, mat);
          tileGroup.add(baseMesh);
        } else {
          baseMesh = new THREE.Mesh(new THREE.BoxGeometry(S * 0.996, S * 0.996, 0.36), mat);
          tileGroup.add(baseMesh);
        }

        // Attach 3D Campus Symbol Model on designated topic tiles
        if (badge) {
          let sym = null;
          if (badge === 'wifi') sym = build3DWifiSymbol(inkMat);
          else if (badge === 'gear') sym = build3DFacilitiesGear(inkMat);
          else if (badge === 'hostel') sym = build3DHostelBlock(inkMat);
          else if (badge === 'safety') sym = build3DSafetyCross(inkMat);
          if (sym) {
            sym.position.z = 0.22;
            sym.scale.setScalar(0.82);
            tileGroup.add(sym);
          }
        }

        tileGroup.position.set(x, y, 0);
        scene.add(tileGroup);

        tiles.push({
          group: tileGroup,
          x,
          y,
          z: 0,
          vz: 0,
          rx: 0,
          ry: 0,
          phase: (r * COLS + c) * 0.33
        });
      }
    }

    const ptr = { x: 0, y: 0, inside: false };
    let clickWave = 0;

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      ptr.x = (((e.clientX - rect.left) / rect.width) * 2 - 1) * halfW;
      ptr.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1) * halfH;
      ptr.inside = true;
    };
    const onLeave = () => { ptr.inside = false; };
    const onClick = () => {
      clickWave = 1;
      tiles.forEach((t, i) => {
        t.vz += 0.14 + Math.sin(i * 0.5) * 0.05;
      });
    };

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave, { passive: true });
    canvas.addEventListener('click', onClick);
    window.addEventListener('resize', resize);

    let rafId = null;
    const clock = new THREE.Clock();

    function tick() {
      rafId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      clickWave *= 0.92;

      for (let i = 0; i < tiles.length; i++) {
        const item = tiles[i];
        const dx = item.x - ptr.x;
        const dy = item.y - ptr.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const prox = ptr.inside ? Math.max(0, 1 - dist / 2.35) : 0;

        const targetZ = Math.sin(t * 1.15 + item.phase) * 0.05 + prox * 0.55;
        item.vz += (targetZ - item.z) * 0.14;
        item.vz *= 0.76;
        item.z += item.vz;

        item.group.position.z = item.z;
        const targetRY = prox * dx * 0.24;
        const targetRX = -prox * dy * 0.24;
        item.ry += (targetRY - item.ry) * 0.15;
        item.rx += (targetRX - item.rx) * 0.15;
        item.group.rotation.y = item.ry;
        item.group.rotation.x = item.rx;
      }

      if (centerLoop) {
        centerLoop.rotation.z = 0.35 - t * 0.85 - clickWave * 1.8;
      }

      renderer.render(scene, camera);
    }
    tick();

    heroCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', resize);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
          else o.material.dispose();
        }
      });
      renderer.dispose();
    };
  }

  /* ---------- 2. ORBITING CAMPUS TOPIC CLUSTER (#ud-orbital-canvas) ---------- */
  function drawTopicIcon(ctx, icon) {
    ctx.save();
    ctx.strokeStyle = '#0a0a0a';
    ctx.fillStyle = '#0a0a0a';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (icon === 'wifi') {
      // Crisp Wi-Fi arcs + dot
      [13, 8.5, 4.2].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 6, r, Math.PI * 1.22, Math.PI * 1.78);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(0, 7.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (icon === 'wrench') {
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.lineTo(3, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5, -5, 4, Math.PI * 0.15, Math.PI * 1.6);
      ctx.stroke();
    } else if (icon === 'hostel') {
      ctx.strokeRect(-6.5, -6.5, 13, 14);
      ctx.fillRect(-3.5, -3.5, 2.5, 2.5);
      ctx.fillRect(1, -3.5, 2.5, 2.5);
      ctx.fillRect(-1.5, 2.5, 3, 5);
    } else if (icon === 'av') {
      ctx.strokeRect(-7.5, -5.5, 15, 10);
      ctx.beginPath();
      ctx.arc(0, -0.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-4, 7.5);
      ctx.lineTo(4, 7.5);
      ctx.stroke();
    } else if (icon === 'safety') {
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(7, -5);
      ctx.lineTo(7, 1);
      ctx.quadraticCurveTo(7, 6.5, 0, 9);
      ctx.quadraticCurveTo(-7, 6.5, -7, 1);
      ctx.lineTo(-7, -5);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2.5, 0.5);
      ctx.lineTo(-0.5, 2.5);
      ctx.lineTo(3, -1.5);
      ctx.stroke();
    } else if (icon === 'sla') {
      ctx.beginPath();
      ctx.moveTo(-5, -7);
      ctx.lineTo(5, -7);
      ctx.lineTo(-5, 7);
      ctx.lineTo(5, 7);
      ctx.closePath();
      ctx.stroke();
    } else {
      // Chat / Thread
      ctx.beginPath();
      ctx.arc(0, -0.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c5f135';
      [-3, 0, 3].forEach(x => {
        ctx.beginPath();
        ctx.arc(x, -0.5, 1.1, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function mountOrbitalLoop() {
    const canvas = document.getElementById('ud-orbital-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const SIZE = 440;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    const CX = SIZE / 2;
    const CY = SIZE / 2;

    const satellites = [
      { shape: 'diamond', color: '#f0be78', icon: 'wifi', cat: 'IT & Wi-Fi', r: 34, dist: 144, baseAngle: -1.72 },
      { shape: 'circle', color: '#c5f135', icon: 'chat', cat: 'IT & Wi-Fi', r: 42, dist: 140, baseAngle: -0.95 },
      { shape: 'tiltSquare', color: '#a4bba3', icon: 'sla', cat: 'Facilities', r: 37, dist: 142, baseAngle: -0.18 },
      { shape: 'square', color: '#bce6fb', icon: 'wrench', cat: 'Facilities', r: 35, dist: 145, baseAngle: 0.54 },
      { shape: 'diamond', color: '#f0be78', icon: 'hostel', cat: 'Hostel & Mess', r: 35, dist: 144, baseAngle: 1.32 },
      { shape: 'circle', color: '#dff458', icon: 'safety', cat: 'Safety', r: 41, dist: 140, baseAngle: 2.08 },
      { shape: 'circle', color: '#9ac3d6', icon: 'av', cat: 'Classroom AV', r: 39, dist: 138, baseAngle: 2.86 },
      { shape: 'square', color: '#bce6fb', icon: 'wifi', cat: 'IT & Wi-Fi', r: 34, dist: 145, baseAngle: 3.62 }
    ];

    let rafId = null;
    let angleOffset = 0;
    let hoveredIdx = -1;

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * SIZE;
      const my = ((e.clientY - rect.top) / rect.height) * SIZE;
      hoveredIdx = -1;
      satellites.forEach((s, i) => {
        const a = s.baseAngle + angleOffset;
        const sx = CX + Math.cos(a) * s.dist;
        const sy = CY + Math.sin(a) * s.dist;
        if (Math.hypot(mx - sx, my - sy) < s.r + 6) hoveredIdx = i;
      });
    };

    const onClick = () => {
      if (hoveredIdx >= 0) {
        const cat = satellites[hoveredIdx].cat;
        location.hash = '#/report?cat=' + encodeURIComponent(cat);
      } else {
        location.hash = '#/report';
      }
    };

    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', () => { hoveredIdx = -1; }, { passive: true });
    canvas.addEventListener('click', onClick);

    function draw() {
      rafId = requestAnimationFrame(draw);
      angleOffset += hoveredIdx >= 0 ? 0.0008 : 0.0032;

      ctx.clearRect(0, 0, SIZE, SIZE);

      // Center large Coral Circle (#fa875a)
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, 78, 0, Math.PI * 2);
      ctx.fillStyle = '#fa875a';
      ctx.fill();

      // Center loop arrow mark
      ctx.translate(CX, CY);
      ctx.rotate(-angleOffset * 1.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 16, -0.55, 0.35, Math.PI * 1.9);
      ctx.strokeStyle = '#0a0a0a';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(17, 2);
      ctx.lineTo(25, 11);
      ctx.lineTo(13, 12);
      ctx.closePath();
      ctx.fillStyle = '#0a0a0a';
      ctx.fill();
      ctx.restore();

      // Orbiting topic satellites
      satellites.forEach((s, i) => {
        const a = s.baseAngle + angleOffset;
        const x = CX + Math.cos(a) * s.dist;
        const y = CY + Math.sin(a) * s.dist;
        const scale = hoveredIdx === i ? 1.1 : 1;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = s.color;

        if (s.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, s.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (s.shape === 'diamond') {
          ctx.save();
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-s.r * 0.85, -s.r * 0.85, s.r * 1.7, s.r * 1.7);
          ctx.restore();
        } else if (s.shape === 'tiltSquare') {
          ctx.save();
          ctx.rotate(0.24);
          ctx.fillRect(-s.r * 0.9, -s.r * 0.9, s.r * 1.8, s.r * 1.8);
          ctx.restore();
        } else {
          ctx.fillRect(-s.r * 0.9, -s.r * 0.9, s.r * 1.8, s.r * 1.8);
        }

        // Crisp upright campus symbol
        drawTopicIcon(ctx, s.icon);
        ctx.restore();
      });
    }
    draw();

    orbitalCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('click', onClick);
    };
  }

  /* ---------- 3. TUMBLING GEOMETRIC SHAPES SLA CLOCK (#ud-sla-clock) ---------- */
  function mountSlaClock() {
    const canvas = document.getElementById('ud-sla-clock');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const SIZE = 220;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    const CX = SIZE / 2;
    const CY = SIZE / 2;
    const R = 98;
    const SEC_LEN = 85;
    const GRAVITY = 520;
    const OMEGA = (Math.PI * 2) / 60;
    const COLORS = ['#c5f135', '#fa875a', '#bce6fb', '#a4bba3', '#f0be78'];
    const SHAPES = ['square', 'circle', 'tri', 'diamond', 'leaf', 'arch'];

    // 52 shapes with snug collision radii (colR = 0.72 * r) so shapes touch cleanly
    // and occupy ~33–36% of the clock face (strictly within 30–40%)
    const bodies = Array.from({ length: 52 }, (_, i) => {
      const ang = Math.random() * Math.PI; // start settled in lower half
      const rad = 16 + Math.random() * (R - 26);
      const r = 6.2 + (i % 4) * 0.9;
      return {
        x: CX + Math.cos(ang) * rad,
        y: CY + Math.sin(ang) * rad,
        vx: 0,
        vy: 0,
        r,
        colR: r * 0.72,
        rot: (i * 0.61803398875 * Math.PI * 2) % (Math.PI * 2),
        color: COLORS[i % COLORS.length],
        shape: SHAPES[i % SHAPES.length]
      };
    });

    const onClick = () => {
      bodies.forEach(b => {
        b.vx += (Math.random() - 0.5) * 230;
        b.vy -= 175 + Math.random() * 185;
      });
    };
    canvas.addEventListener('click', onClick);

    const getSecAngle = (date) => {
      const s = date.getSeconds() + date.getMilliseconds() / 1000;
      return (s / 60) * Math.PI * 2 - Math.PI / 2;
    };

    let prevSecA = getSecAngle(new Date());
    let lastTs = performance.now();
    let rafId = null;

    function stepPhysics(subDt, handA) {
      const damp = Math.pow(0.985, subDt * 60);
      const hx = Math.cos(handA);
      const hy = Math.sin(handA);
      const sweepX = -hy;
      const sweepY = hx;

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.vy += GRAVITY * subDt;
        b.vx *= damp;
        b.vy *= damp;
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;
      }

      // Resolve hand + body-body + outer rim constraints across 2 solver passes
      for (let iter = 0; iter < 2; iter++) {
        // 1. Rotating red second hand sweeps shapes
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const dx = b.x - CX;
          const dy = b.y - CY;
          const proj = Math.max(4, Math.min(SEC_LEN, dx * hx + dy * hy));
          const px = CX + hx * proj;
          const py = CY + hy * proj;
          const cx = b.x - px;
          const cy = b.y - py;
          const dist = Math.hypot(cx, cy);
          const minDist = b.colR + 1.4;
          if (dist < minDist) {
            const nx = dist > 0.001 ? cx / dist : sweepX;
            const ny = dist > 0.001 ? cy / dist : sweepY;
            const pen = minDist - dist;
            b.x += nx * pen;
            b.y += ny * pen;

            const handVx = sweepX * OMEGA * proj;
            const handVy = sweepY * OMEGA * proj;
            const relVn = (b.vx - handVx) * nx + (b.vy - handVy) * ny;
            if (relVn < 0) {
              b.vx -= 1.15 * relVn * nx;
              b.vy -= 1.15 * relVn * ny;
              const tx = -ny;
              const ty = nx;
              const relVt = (b.vx - handVx) * tx + (b.vy - handVy) * ty;
              b.vx -= 0.1 * relVt * tx;
              b.vy -= 0.1 * relVt * ty;
            }
          }
        }

        // 2. Body-body collisions (snug contact, no artificial gap)
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            const minD = a.colR + b.colR;
            if (d < minD && d > 0.001) {
              const nx = dx / d;
              const ny = dy / d;
              const ov = (minD - d) * 0.5;
              a.x -= nx * ov;
              a.y -= ny * ov;
              b.x += nx * ov;
              b.y += ny * ov;

              const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rvn < 0) {
                const imp = -1.16 * rvn * 0.5;
                a.vx -= imp * nx;
                a.vy -= imp * ny;
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
            }
          }
        }

        // 3. Outer circular clock wall (flush contact against inner rim)
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const dx = b.x - CX;
          const dy = b.y - CY;
          const dist = Math.hypot(dx, dy);
          const maxD = R - b.colR - 1.5;
          if (dist > maxD && dist > 0) {
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = CX + nx * maxD;
            b.y = CY + ny * maxD;
            const dot = b.vx * nx + b.vy * ny;
            if (dot > 0) {
              b.vx -= 1.2 * dot * nx;
              b.vy -= 1.2 * dot * ny;
            }
          }
        }
      }
    }

    function draw() {
      rafId = requestAnimationFrame(draw);
      const ts = performance.now();
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const now = new Date();
      const sec = now.getSeconds() + now.getMilliseconds() / 1000;
      const min = now.getMinutes() + sec / 60;
      const hr = (now.getHours() % 12) + min / 60;

      const secA = (sec / 60) * Math.PI * 2 - Math.PI / 2;
      const minA = (min / 60) * Math.PI * 2 - Math.PI / 2;
      const hrA = (hr / 12) * Math.PI * 2 - Math.PI / 2;

      let dA = secA - prevSecA;
      if (dA < -Math.PI) dA += Math.PI * 2;
      if (dA > Math.PI) dA -= Math.PI * 2;

      const SUBSTEPS = 4;
      const subDt = dt / SUBSTEPS;
      for (let s = 1; s <= SUBSTEPS; s++) {
        stepPhysics(subDt, prevSecA + (dA * s) / SUBSTEPS);
      }
      prevSecA = secA;

      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.clip();

      // Draw geometric elements (static orientation, snug touching fit)
      bodies.forEach(b => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        if (b.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, b.r * 0.88, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.shape === 'square') {
          ctx.fillRect(-b.r * 0.78, -b.r * 0.78, b.r * 1.56, b.r * 1.56);
        } else if (b.shape === 'diamond') {
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-b.r * 0.74, -b.r * 0.74, b.r * 1.48, b.r * 1.48);
        } else if (b.shape === 'leaf') {
          ctx.beginPath();
          ctx.moveTo(-b.r * 0.98, 0);
          ctx.quadraticCurveTo(0, -b.r * 0.95, b.r * 0.98, 0);
          ctx.quadraticCurveTo(0, b.r * 0.95, -b.r * 0.98, 0);
          ctx.fill();
        } else if (b.shape === 'arch') {
          ctx.beginPath();
          ctx.arc(0, -b.r * 0.25, b.r * 0.92, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -b.r * 1.02);
          ctx.lineTo(b.r * 1.0, b.r * 0.85);
          ctx.lineTo(-b.r * 1.0, b.r * 0.85);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });

      // Subtle inner bezel shadow for dial depth
      ctx.beginPath();
      ctx.arc(CX, CY, R - 1, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 10, 10, 0.06)';
      ctx.stroke();

      // 60 crisp minute & hour tick marks
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const maj = i % 5 === 0;
        const r1 = maj ? R - 11.5 : R - 6;
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1);
        ctx.lineTo(CX + Math.cos(a) * (R - 2), CY + Math.sin(a) * (R - 2));
        ctx.strokeStyle = maj ? '#0a0a0a' : 'rgba(10,10,10,0.38)';
        ctx.lineWidth = maj ? 1.8 : 1;
        ctx.stroke();
      }

      // Hour & minute hands with subtle lift shadow for contrast over shapes
      ctx.save();
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(10, 10, 10, 0.16)';
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.strokeStyle = '#0a0a0a';

      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + Math.cos(hrA) * 46, CY + Math.sin(hrA) * 46);
      ctx.stroke();

      ctx.lineWidth = 2.7;
      ctx.beginPath();
      ctx.moveTo(CX, CY);
      ctx.lineTo(CX + Math.cos(minA) * 68, CY + Math.sin(minA) * 68);
      ctx.stroke();
      ctx.restore();

      // Coral-red second hand with counterweight tail
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#fa683c';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(CX - Math.cos(secA) * 13, CY - Math.sin(secA) * 13);
      ctx.lineTo(CX + Math.cos(secA) * SEC_LEN, CY + Math.sin(secA) * SEC_LEN);
      ctx.stroke();

      // Center cap: coral ring + crisp black pin
      ctx.beginPath();
      ctx.arc(CX, CY, 4.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fa683c';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(CX, CY, 2.7, 0, Math.PI * 2);
      ctx.fillStyle = '#0a0a0a';
      ctx.fill();
      ctx.restore();

      // Crisp outer dial ring
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#0a0a0a';
      ctx.stroke();
    }
    draw();

    clockCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onClick);
    };
  }

  function mountHeadlineCycle() {
    const el = document.getElementById('ud-cycle-phrase');
    if (!el) return;
    const phrases = [
      'your campus Wi-Fi',
      'your hostel repairs',
      'your classroom AV',
      'your campus safety'
    ];
    let idx = 0;
    cycleTimer = setInterval(() => {
      idx = (idx + 1) % phrases.length;
      el.style.opacity = '0';
      setTimeout(() => {
        if (el) {
          el.textContent = phrases[idx];
          el.style.opacity = '1';
        }
      }, 180);
    }, 2800);
  }

  return {
    mountRoute() {
      this.unmountAll();
      mountHeroMosaic();
      mountOrbitalLoop();
      mountSlaClock();
      mountHeadlineCycle();
    },
    unmountAll() {
      if (heroCleanup) { heroCleanup(); heroCleanup = null; }
      if (orbitalCleanup) { orbitalCleanup(); orbitalCleanup = null; }
      if (clockCleanup) { clockCleanup(); clockCleanup = null; }
      if (cycleTimer) { clearInterval(cycleTimer); cycleTimer = null; }
    }
  };
})();
