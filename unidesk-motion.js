/* ============================================================================
   UNIDESK MOTION & WHOLE-PAGE SCROLL-ZOOM CHOREOGRAPHY ENGINE
   Powered by Lenis Smooth Scroll + GSAP ScrollTrigger
   - Scroll-traveling Coral Campus Hub (Hero center -> Orbital Ring center stop)
   - Scroll-blooming & scroll-rotating 8 custom Unidesk Campus Satellites
   - Whole-page bidirectional Zoom-In / Zoom-Out on scroll down & scroll up
   ============================================================================ */
window.UnideskMotion = (() => {
  let lenis = null;
  let routeCtx = null;
  let listCtx = null;
  let footerCtx = null;
  let navBound = false;
  let loaderDismissed = false;

  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function dismissLoader() {
    if (loaderDismissed) return;
    loaderDismissed = true;
    const loader = document.getElementById('ud-loader');
    if (!loader) return;
    requestAnimationFrame(() => {
      setTimeout(() => {
        loader.classList.add('is-ready');
      }, 140);
    });
  }

  function initSmoothScroll() {
    if (prefersReduced() || lenis) return;
    const LenisCtor = window.Lenis;
    if (!LenisCtor || !window.gsap) return;

    try {
      if (window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
      }

      lenis = new LenisCtor({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4
      });

      if (window.ScrollTrigger) {
        lenis.on('scroll', ScrollTrigger.update);
        // Keep Lenis' scroll limits in sync whenever ScrollTrigger re-measures the page (pins, fonts, resize)
        ScrollTrigger.addEventListener('refresh', () => {
          if (lenis) lenis.resize();
        });
      }

      gsap.ticker.add((time) => {
        if (lenis) lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } catch (err) {
      console.warn('Smooth scroll fallback to native:', err);
      lenis = null;
    }
  }

  function bindNavbarMorph() {
    if (navBound) return;
    navBound = true;
    const pill = document.querySelector('.ud-top-pill');
    if (!pill) return;

    const updateNav = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      pill.classList.toggle('is-scrolled', y > 64);
    };
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();
  }

  let footerFxInited = false;

  function mountFooterMotion() {
    if (footerCtx) {
      footerCtx.revert();
      footerCtx = null;
    }
    const footer = document.querySelector('.ud-dither-footer');
    if (!footer) return;

    if (window.UnideskFooterFX && !footerFxInited) {
      window.UnideskFooterFX.init();
      footerFxInited = true;
    }

    if (prefersReduced() || !window.gsap || !window.ScrollTrigger) {
      if (window.UnideskFooterFX) window.UnideskFooterFX.setProgress(1);
      return;
    }

    footerCtx = gsap.context(() => {
      const siteHeader = document.querySelector('.ud-site-header');
      const setFooterHeaderHidden = (hide) => {
        if (siteHeader) siteHeader.classList.toggle('is-hidden-footer', hide);
      };

      // Temporarily hide top bar when scrolling into the bottom blue footer so headline is 100% unobstructed
      // Guarded by scrollY > 140 so short subpages never hide the header while at the top of the page
      ScrollTrigger.create({
        trigger: footer,
        start: 'top 42%',
        end: 'bottom top',
        onEnter: () => setFooterHeaderHidden((window.scrollY || document.documentElement.scrollTop || 0) > 140),
        onUpdate: (self) => {
          const y = window.scrollY || document.documentElement.scrollTop || 0;
          setFooterHeaderHidden(self.isActive && y > 140);
        },
        onLeaveBack: () => setFooterHeaderHidden(false)
      });

      // Slow bottom-to-top blue pixel dissolve stretched across the entire footer scroll height
      ScrollTrigger.create({
        trigger: footer,
        start: 'top 96%',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          if (window.UnideskFooterFX) {
            window.UnideskFooterFX.setProgress(self.progress);
          }
        }
      });

      // Multi-speed vertical parallax on the 5 staggered footer words that settles cleanly in-frame at the bottom
      const startOffsets = [28, -10, -24, -8, 26];
      const endOffsets = [6, -2, -8, -2, 6];
      ['.ud-stagger-w1', '.ud-stagger-w2', '.ud-stagger-w3', '.ud-stagger-w4', '.ud-stagger-w5'].forEach((sel, i) => {
        const el = footer.querySelector(sel);
        if (!el) return;
        gsap.fromTo(
          el,
          { y: startOffsets[i], opacity: 0.55 },
          {
            y: endOffsets[i],
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top 95%',
              end: 'bottom bottom',
              scrub: 0.55
            }
          }
        );
      });

      // Pinned crosshair CTA box rises & zooms smoothly and finishes centered before the page bottom
      const ctaCard = footer.querySelector('.ud-pinned-cta-card');
      if (ctaCard) {
        gsap.fromTo(
          ctaCard,
          { y: 54, scale: 0.92 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top 85%',
              end: 'bottom bottom',
              scrub: 0.55
            }
          }
        );
      }
    }, footer);
  }

  function mountHomeAnimations(root) {
    // =========================================================================
    // 1. HERO ENTRANCE + HERO MOSAIC SCROLL-ZOOM + TRAVELING CORAL CAMPUS HUB
    // =========================================================================
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } });
    const h1 = root.querySelector('.ud-hero-h1');
    const lead = root.querySelector('.ud-hero-lead');
    const mosaicStage = root.querySelector('.ud-mosaic-stage');
    const heroToOrbital = root.querySelector('.ud-hero-to-orbital');
    const travelHub = root.querySelector('#ud-travel-hub');
    const hubEmblem = travelHub ? travelHub.querySelector('.ud-hub-emblem') : null;
    const heroAnchor = root.querySelector('#ud-hero-hub-anchor');
    const orbitalAnchor = root.querySelector('#ud-orbital-hub-anchor');
    const orbitalStage = root.querySelector('#ud-orbital-stage');
    const orbitalSection = root.querySelector('.ud-orbital-section');
    const orbitalCopy = root.querySelector('.ud-orbital-copy');
    const roseStatement = root.querySelector('.ud-rose-statement');
    const satEls = Array.from(root.querySelectorAll('.ud-sat'));

    if (h1) heroTl.from(h1, { y: 26, opacity: 0, duration: 0.58 });
    if (lead) heroTl.from(lead, { y: 18, opacity: 0, duration: 0.52 }, '-=0.42');
    if (mosaicStage) heroTl.from(mosaicStage, { scale: 0.96, opacity: 0, duration: 0.55 }, '-=0.38');

    // Measure pixel-accurate Hero center & Orbital landing center relative to .ud-hero-to-orbital
    const measureHubPath = () => {
      if (!heroToOrbital || !heroAnchor || !orbitalAnchor || !mosaicStage || !travelHub) {
        return { startX: 0, startY: 0, dx: 0, dy: 420, size: 100, endScale: 1.45 };
      }
      // Measure with layout offsets (not getBoundingClientRect) so the path is immune to the
      // scroll-scrubbed scale/translate currently applied to the mosaic and rose sections.
      const layoutCenter = (el) => {
        let x = 0;
        let y = 0;
        let node = el;
        while (node && node !== heroToOrbital) {
          x += node.offsetLeft;
          y += node.offsetTop;
          node = node.offsetParent;
        }
        return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
      };
      const hC = layoutCenter(heroAnchor);
      const oC = layoutCenter(orbitalAnchor);
      const stageW = mosaicStage.clientWidth || 1100;
      const tileSize = Math.max(54, Math.min(106, Math.round(stageW / 11)));

      travelHub.style.width = tileSize + 'px';
      travelHub.style.height = tileSize + 'px';

      const startX = hC.x - tileSize / 2;
      const startY = hC.y - tileSize / 2;
      const endX = oC.x - tileSize / 2;
      const endY = oC.y - tileSize / 2;

      const targetDiameter = window.innerWidth < 520 ? 116 : 154;
      const endScale = targetDiameter / tileSize;

      return { startX, startY, dx: endX - startX, dy: endY - startY, size: tileSize, endScale };
    };

    // Place #ud-travel-hub at its exact resting Hero center slot immediately
    let hubGeom = measureHubPath();
    if (travelHub) {
      gsap.set(travelHub, { left: hubGeom.startX, top: hubGeom.startY, x: 0, y: 0, scale: 1 });
    }

    // Position the 8 Campus Satellites along a circular orbit parameterized by progress (radius + angle)
    const orbitalState = { bloom: 0, spin: -26 };
    const shapeBaseRot = { diamond: 45, tilt: 14, square: 0, circle: 0 };

    const layoutSatellites = () => {
      if (!satEls.length) return;
      const maxRadius = window.innerWidth < 520 ? 116 : 148;
      const r = maxRadius * orbitalState.bloom;
      const scale = 0.16 + 0.84 * orbitalState.bloom;
      const opacity = Math.min(1, orbitalState.bloom * 1.45);

      satEls.forEach((el) => {
        const baseDeg = parseFloat(el.dataset.deg || '0');
        const angleRad = ((baseDeg + orbitalState.spin) * Math.PI) / 180;
        const x = Math.cos(angleRad) * r;
        const y = Math.sin(angleRad) * r;

        let baseRot = 0;
        if (el.classList.contains('ud-sat-diamond')) baseRot = shapeBaseRot.diamond;
        else if (el.classList.contains('ud-sat-tilt')) baseRot = shapeBaseRot.tilt;

        const tileRot = baseRot + orbitalState.spin * 0.25;
        gsap.set(el, { x, y, scale, opacity, rotation: tileRot });

        const inner = el.querySelector('.ud-sat-inner');
        if (inner) gsap.set(inner, { rotation: -tileRot });
      });
    };
    layoutSatellites();

    // Leg 1A: Hero 11x3 3D Mosaic ZOOMS OUTWARD & lifts smoothly as you scroll down out of Hero
    if (mosaicStage) {
      gsap.fromTo(
        mosaicStage,
        { scale: 1, y: 0 },
        {
          scale: 1.11,
          y: -36,
          ease: 'none',
          scrollTrigger: {
            trigger: '.ud-mosaic-band',
            start: 'top 38%',
            end: 'bottom top',
            scrub: 0.5
          }
        }
      );
    }

    // Leg 1B: TRAVELING CORAL CAMPUS HUB rides your scroll wheel down from Hero center
    //         and STOPS precisely at the center of the Orbital Ring in "What is Unidesk"!
    if (travelHub && heroToOrbital && orbitalStage) {
      const travelTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.ud-mosaic-band',
          start: 'center 56%',
          endTrigger: orbitalStage,
          end: 'center 58%',
          scrub: 0.45,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            gsap.set(travelHub, { x: 0, y: 0, scale: 1 });
            hubGeom = measureHubPath();
            gsap.set(travelHub, { left: hubGeom.startX, top: hubGeom.startY });
          }
        }
      });

      travelTl.fromTo(
        travelHub,
        { x: 0, y: 0, scale: 1 },
        {
          x: () => hubGeom.dx,
          y: () => hubGeom.dy,
          scale: () => hubGeom.endScale,
          ease: 'power1.inOut'
        },
        0
      );

      if (hubEmblem) {
        travelTl.fromTo(hubEmblem, { rotation: 0 }, { rotation: 270, ease: 'none' }, 0);
      }
    }

    // Leg 2: "What is Unidesk" Statement Zoom-In + 8 Custom Campus Satellites BLOOM & ROTATE with scroll wheel
    if (roseStatement) {
      gsap.fromTo(
        roseStatement,
        { y: 36, scale: 0.94, opacity: 0.45 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: roseStatement,
            start: 'top 92%',
            end: 'top 48%',
            scrub: 0.5
          }
        }
      );
    }

    if (orbitalStage) {
      const bloomTl = gsap.timeline({
        scrollTrigger: {
          trigger: orbitalStage,
          start: 'center 57%',
          end: 'bottom 20%',
          scrub: 0.55,
          onUpdate: layoutSatellites,
          onRefresh: layoutSatellites
        }
      });

      // Satellites bloom radially outward (0 -> 1) and spin smoothly with scroll wheel (reverses on scroll up!)
      bloomTl.to(orbitalState, { bloom: 1, duration: 0.46, ease: 'back.out(1.25)' }, 0);
      bloomTl.to(orbitalState, { spin: 56, duration: 1, ease: 'none' }, 0);

      if (hubEmblem) {
        bloomTl.fromTo(hubEmblem, { rotation: 270 }, { rotation: 450, duration: 1, ease: 'none', immediateRender: false }, 0);
      }

      if (orbitalCopy) {
        bloomTl.fromTo(
          orbitalCopy,
          { x: 28, scale: 0.94, opacity: 0.25 },
          { x: 0, scale: 1, opacity: 1, duration: 0.45, ease: 'power2.out' },
          0.1
        );
      }
    }

    // =========================================================================
    // 2. ROSE SECTION ZOOM-OUT + BLUR INTO FULL-SCREEN DARK CHARCOAL SECTION
    // =========================================================================
    const charcoalSection = root.querySelector('.ud-charcoal-section');
    const roseInner = root.querySelector('.ud-rose-inner');

    if (roseInner && charcoalSection) {
      gsap.fromTo(
        roseInner,
        { scale: 1, opacity: 1, filter: 'blur(0px)' },
        {
          scale: 0.9,
          opacity: 0.3,
          filter: 'blur(9px)',
          ease: 'none',
          scrollTrigger: {
            trigger: charcoalSection,
            start: 'top 95%',
            end: 'top 25%',
            scrub: 0.55
          }
        }
      );

      if (travelHub) {
        gsap.fromTo(
          travelHub,
          { opacity: 1, filter: 'blur(0px)' },
          {
            opacity: 0.25,
            filter: 'blur(8px)',
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: charcoalSection,
              start: 'top 95%',
              end: 'top 30%',
              scrub: 0.55
            }
          }
        );
      }
    }

    // =========================================================================
    // 3. FULL-SCREEN DARK CHARCOAL SECTION:
    //    Opening -> Pinned Crosshair & Pill-Cloud Zoom-In/Zoom-Out -> Closing
    // =========================================================================
    if (charcoalSection) {
      const stage = charcoalSection.querySelector('.ud-charcoal-stage');
      const topPill = document.querySelector('.ud-top-pill');
      const setDarkNav = (on) => {
        if (topPill) topPill.classList.toggle('is-over-dark', on);
      };

      const lineTop = charcoalSection.querySelector('.ud-ch-line-h.top');
      const lineBottom = charcoalSection.querySelector('.ud-ch-line-h.bottom');
      const lineLeft = charcoalSection.querySelector('.ud-ch-line-v.left');
      const lineRight = charcoalSection.querySelector('.ud-ch-line-v.right');
      const frame = charcoalSection.querySelector('.ud-ch-frame');
      const closedParens = charcoalSection.querySelector('.ud-ch-closed-parens');
      const pillCloud = charcoalSection.querySelector('#ud-pill-cloud');
      const pillRows = charcoalSection.querySelectorAll('.ud-pill-row');
      const isDesktop = window.innerWidth > 960;

      // Phase A: OPENING — expands from inset rounded card to full-screen edge-to-edge
      if (stage) {
        gsap.fromTo(
          stage,
          { scaleX: 0.955, borderTopLeftRadius: '22px', borderTopRightRadius: '22px' },
          {
            scaleX: 1,
            borderTopLeftRadius: '0px',
            borderTopRightRadius: '0px',
            ease: 'none',
            scrollTrigger: {
              trigger: charcoalSection,
              start: 'top 95%',
              end: 'top top',
              scrub: 0.5
            }
          }
        );
      }

      // Phase B & C: PINNED ZOOM-IN / ZOOM-OUT + CLOSING
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: charcoalSection,
          start: 'top top',
          end: '+=160%',
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onEnter: () => setDarkNav(true),
          onLeave: () => setDarkNav(false),
          onEnterBack: () => setDarkNav(true),
          onLeaveBack: () => setDarkNav(false)
        }
      });

      if (isDesktop && frame) {
        tl.fromTo(lineTop, { top: '29vh' }, { top: '12.5vh', duration: 0.52, ease: 'power2.inOut' }, 0);
        tl.fromTo(lineBottom, { bottom: '29vh' }, { bottom: '12.5vh', duration: 0.52, ease: 'power2.inOut' }, 0);
        tl.fromTo(lineLeft, { left: '18vw' }, { left: '2vw', duration: 0.52, ease: 'power2.inOut' }, 0);
        tl.fromTo(lineRight, { right: '18vw' }, { right: '2vw', duration: 0.52, ease: 'power2.inOut' }, 0);
        tl.fromTo(
          frame,
          { top: '29vh', bottom: '29vh', left: '18vw', right: '18vw' },
          { top: '12.5vh', bottom: '12.5vh', left: '2vw', right: '2vw', duration: 0.52, ease: 'power2.inOut' },
          0
        );
      }

      if (closedParens) {
        tl.fromTo(
          closedParens,
          { scale: 1, opacity: 1, letterSpacing: '0.14em' },
          { scale: 1.85, opacity: 0, letterSpacing: '0.85em', duration: 0.24, ease: 'power2.in' },
          0
        );
      }

      if (pillCloud) {
        tl.fromTo(
          pillCloud,
          { scale: 0.18, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.48, ease: 'power2.out' },
          0.08
        );
      }
      if (pillRows.length) {
        tl.fromTo(
          pillRows,
          { scale: 0.72, opacity: 0 },
          { scale: 1, opacity: 1, stagger: 0.04, duration: 0.34, ease: 'power2.out' },
          0.14
        );
      }

      if (pillCloud) {
        tl.to(pillCloud, { y: -12, duration: 0.28, ease: 'none' }, 0.58);
      }

      if (stage) {
        tl.to(
          stage,
          {
            scaleX: 0.96,
            borderBottomLeftRadius: '20px',
            borderBottomRightRadius: '20px',
            duration: 0.14,
            ease: 'power1.inOut'
          },
          0.86
        );
      }
    }

    // =========================================================================
    // 4. ACID-LIME MOSAIC + RISING & ZOOMING LIVE APP WINDOW + CTA DOCK
    // =========================================================================
    const limeSection = root.querySelector('.ud-lime-mosaic');
    if (limeSection) {
      const limeTitle = limeSection.querySelector('h2');
      const appWindow = limeSection.querySelector('.ud-app-window');
      const peekTabs = limeSection.querySelectorAll('.ud-peek-tab');

      if (limeTitle) {
        gsap.fromTo(
          limeTitle,
          { scale: 0.82, y: 36 },
          {
            scale: 1.04,
            y: -10,
            ease: 'none',
            scrollTrigger: {
              trigger: limeSection,
              start: 'top 92%',
              end: 'top 25%',
              scrub: 0.55
            }
          }
        );
      }

      if (appWindow) {
        gsap.fromTo(
          appWindow,
          { y: 84, scale: 0.87 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: appWindow,
              start: 'top 98%',
              end: 'top 38%',
              scrub: 0.55
            }
          }
        );
      }

      if (peekTabs.length) {
        peekTabs.forEach((tab, idx) => {
          const offsetX = idx === 0 ? -24 : idx === 2 ? 24 : 0;
          gsap.fromTo(
            tab,
            { y: 48, x: 0, scale: 0.9 },
            {
              y: -12,
              x: offsetX,
              scale: 1.03,
              ease: 'none',
              scrollTrigger: {
                trigger: appWindow || limeSection,
                start: 'top 96%',
                end: 'top 32%',
                scrub: 0.6
              }
            }
          );
        });
      }
    }

    const ctaDock = root.querySelector('.ud-cta-dock');
    if (ctaDock) {
      gsap.fromTo(
        ctaDock,
        { scale: 0.82, y: 26 },
        {
          scale: 1,
          y: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaDock,
            start: 'top 96%',
            end: 'top 68%',
            scrub: 0.5
          }
        }
      );
    }

    // =========================================================================
    // 5. STAGGERED CHECKERBOARD GRID: BIDIRECTIONAL ZOOM-IN / ZOOM-OUT
    // =========================================================================
    const checkerGrid = root.querySelector('.ud-checker-grid');
    if (checkerGrid) {
      const cards = checkerGrid.querySelectorAll('.ud-checker-card');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { scale: 0.84, y: 36 + (i % 3) * 10 },
          {
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 96%',
              end: 'top 62%',
              scrub: 0.55
            }
          }
        );
      });
    }
  }

  let tiltCleanups = [];
  let listTiltCleanups = [];

  function clearTiltListeners() {
    tiltCleanups.forEach((fn) => fn());
    tiltCleanups = [];
  }

  function clearListTiltListeners() {
    listTiltCleanups.forEach((fn) => fn());
    listTiltCleanups = [];
  }

  function attachTiltToElement(el, bucket, maxDeg) {
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const py = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      gsap.to(el, {
        rotateY: px * maxDeg * 2,
        rotateX: -py * maxDeg * 2,
        transformPerspective: 1000,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    };
    const onLeave = () => {
      gsap.to(el, {
        rotateY: 0,
        rotateX: 0,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto'
      });
    };
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    bucket.push(() => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      gsap.set(el, { clearProps: 'rotateX,rotateY,transformPerspective' });
    });
  }

  function bindCardTilt(root) {
    clearTiltListeners();
    if (prefersReduced() || window.innerWidth < 768) return;
    const targets = root.querySelectorAll('.ud-checker-card, .building-card, #cat-grid button, .ud-split-feature');
    targets.forEach((el) => {
      const maxDeg = el.classList.contains('ud-split-feature') ? 2.2 : 5.5;
      attachTiltToElement(el, tiltCleanups, maxDeg);
    });
  }

  // Dedicated dynamic Scroll-Zoom + 3D Tilt engine for live-filtered #req-list ticket dossiers
  function mountDynamicListMotion() {
    if (listCtx) {
      listCtx.revert();
      listCtx = null;
    }
    clearListTiltListeners();

    const listEl = document.getElementById('req-list');
    if (!listEl || prefersReduced() || !window.gsap || !window.ScrollTrigger) return;

    listCtx = gsap.context(() => {
      const cards = Array.from(listEl.querySelectorAll('[data-ud-list-card]'));
      const vh = window.innerHeight || 800;

      cards.forEach((card, i) => {
        const rect = card.getBoundingClientRect();
        const initiallyVisible = rect.top < vh * 0.92;

        if (initiallyVisible) {
          gsap.from(card, {
            y: 26,
            scale: 0.91,
            opacity: 0,
            duration: 0.5,
            delay: Math.min(i * 0.05, 0.25),
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          });
        } else {
          gsap.fromTo(
            card,
            { y: 38, scale: 0.89, opacity: 0.65 },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 98%',
                end: 'top 74%',
                scrub: 0.4
              }
            }
          );
        }

        // Smooth zoom-out as card exits past the very top edge (reverses cleanly on scroll up)
        gsap.fromTo(
          card,
          { scale: 1 },
          {
            scale: 0.93,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: card,
              start: 'bottom 14%',
              end: 'bottom -8%',
              scrub: 0.4
            }
          }
        );

        if (window.innerWidth >= 768) {
          attachTiltToElement(card, listTiltCleanups, 4.2);
        }
      });
    }, listEl);

    requestAnimationFrame(() => {
      if (window.ScrollTrigger) ScrollTrigger.refresh();
      if (lenis) lenis.resize();
    });
  }

  function mountSubpageAnimations(root, path) {
    const vh = window.innerHeight || 800;

    // 1. Subpage Architectural Crosshair Hero: Crisp Zoom Entrance + Clean Scroll-Out Scale (NO mid-scroll text blur!)
    const h1 = root.querySelector('h1');
    if (h1) {
      const heroBand = h1.closest('.ud-arch-band') || h1.closest('.border-b') || h1.parentElement;
      gsap.from(h1, {
        y: 26,
        scale: 0.94,
        opacity: 0,
        duration: 0.55,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      if (heroBand && heroBand !== root) {
        gsap.fromTo(
          heroBand,
          { scale: 1, opacity: 1 },
          {
            scale: 0.96,
            opacity: 0.65,
            ease: 'none',
            scrollTrigger: {
              trigger: heroBand,
              start: 'bottom 26%',
              end: 'bottom top',
              scrub: 0.45
            }
          }
        );
      }
    }

    // 2. Scroll-Driven Floating & Spinning Bauhaus Geometric Sculptures ([data-ud-float], [data-ud-spin])
    root.querySelectorAll('[data-ud-float]').forEach((el) => {
      const dist = parseFloat(el.dataset.udFloat || '-30');
      gsap.fromTo(
        el,
        { y: -dist * 0.5 },
        {
          y: dist,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55
          }
        }
      );
    });

    root.querySelectorAll('[data-ud-spin]').forEach((el) => {
      const deg = parseFloat(el.dataset.udSpin || '180');
      gsap.fromTo(
        el,
        { rotation: 0 },
        {
          rotation: deg,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.55
          }
        }
      );
    });

    // 3. Expanding & Contracting Architectural Portals ([data-ud-portal]) — Always crisp & theme-matched
    root.querySelectorAll('[data-ud-portal]').forEach((portal) => {
      gsap.fromTo(
        portal,
        { scale: 0.92, y: 28 },
        {
          scale: 1,
          y: 0,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: portal,
            start: 'top 97%',
            end: 'top 72%',
            scrub: 0.45
          }
        }
      );

      gsap.fromTo(
        portal,
        { scale: 1 },
        {
          scale: 0.94,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: portal,
            start: 'bottom 18%',
            end: 'bottom -6%',
            scrub: 0.45
          }
        }
      );
    });

    // 4. Alternating Knowledge-Base Chapter Spreads ([data-ud-chapter] / .ud-split-feature):
    //    Bidirectional Zoom-In -> Crisp Reading Hold -> Zoom-Out + Counter-Moving Inner Columns
    const chapters = root.querySelectorAll('[data-ud-chapter], .ud-split-feature');
    chapters.forEach((card) => {
      gsap.fromTo(
        card,
        { y: 42, scale: 0.89 },
        {
          y: 0,
          scale: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 97%',
            end: 'top 70%',
            scrub: 0.5
          }
        }
      );

      gsap.fromTo(
        card,
        { scale: 1 },
        {
          scale: 0.93,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: card,
            start: 'bottom 16%',
            end: 'bottom -8%',
            scrub: 0.45
          }
        }
      );
    });

    // 5. Universal Bidirectional Scroll Zoom-In / Zoom-Out Modules ([data-ud-zoom]) — Always 100% razor-sharp text
    const zoomBlocks = root.querySelectorAll('[data-ud-zoom]');
    zoomBlocks.forEach((blk, idx) => {
      const rect = blk.getBoundingClientRect();
      const isSticky = blk.classList.contains('lg:sticky') || getComputedStyle(blk).position === 'sticky';

      if (rect.top < vh * 0.88) {
        gsap.from(blk, {
          y: 22,
          scale: 0.94,
          opacity: 0,
          duration: 0.5,
          delay: Math.min(idx * 0.05, 0.18),
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      } else {
        gsap.fromTo(
          blk,
          { y: 36, scale: 0.9, opacity: 0.72 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: blk,
              start: 'top 98%',
              end: 'top 76%',
              scrub: 0.45
            }
          }
        );
      }

      if (!isSticky) {
        gsap.fromTo(
          blk,
          { scale: 1 },
          {
            scale: 0.94,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: blk,
              start: 'bottom 14%',
              end: 'bottom -8%',
              scrub: 0.45
            }
          }
        );
      }
    });

    // 6. Tactile Staggered Wave Entrance on Category Matrix & Asymmetric Zone Tiles
    const catBtns = root.querySelectorAll('#cat-grid button');
    if (catBtns.length) {
      gsap.from(catBtns, {
        y: 22,
        scale: 0.88,
        opacity: 0,
        stagger: 0.045,
        duration: 0.5,
        ease: 'back.out(1.3)',
        clearProps: 'transform,opacity'
      });
    }

    const zones = root.querySelectorAll('.building-card');
    if (zones.length) {
      gsap.from(zones, {
        y: 22,
        scale: 0.9,
        opacity: 0,
        stagger: 0.05,
        duration: 0.5,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    const pinnedCards = root.querySelectorAll('.ud-pinned-cta-card');
    if (pinnedCards.length) {
      gsap.from(pinnedCards, {
        y: 30,
        scale: 0.93,
        opacity: 0,
        filter: 'blur(5px)',
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'transform,opacity,filter'
      });
    }

    // 7. Staff Dashboard Semi-Circle Resolution Gauge + Category Bars Draw-In
    const gaugeArc = root.querySelector('svg path[stroke="#c5f135"]');
    if (gaugeArc) {
      const targetOffset = parseFloat(gaugeArc.getAttribute('stroke-dashoffset') || '0');
      gsap.fromTo(
        gaugeArc,
        { strokeDashoffset: 251.2 },
        { strokeDashoffset: targetOffset, duration: 1.05, ease: 'power3.out', delay: 0.12 }
      );
    }

    if (path === '/staff') {
      const bars = root.querySelectorAll('.h-2.rounded-full > div.h-2');
      bars.forEach((bar) => {
        const targetW = bar.style.width || '0%';
        gsap.fromTo(bar, { width: '0%' }, { width: targetW, duration: 0.9, ease: 'power3.out', delay: 0.2 });
      });
    }

    // 8. Interactive 3D Tilt on Subpage Cards
    bindCardTilt(root);
  }

  return {
    teardown() {
      // Called by the router BEFORE the old page DOM is replaced, so pins and triggers unwind cleanly
      if (listCtx) {
        listCtx.revert();
        listCtx = null;
      }
      clearListTiltListeners();
      if (listCtx) {
        listCtx.revert();
        listCtx = null;
      }
      clearListTiltListeners();
      if (routeCtx) {
        routeCtx.revert();
        routeCtx = null;
      }
      clearTiltListeners();
    },
    mountList() {
      mountDynamicListMotion();
    },
    mountRoute(path) {
      dismissLoader();
      initSmoothScroll();
      bindNavbarMorph();

      if (listCtx) {
        listCtx.revert();
        listCtx = null;
      }
      clearListTiltListeners();
      if (routeCtx) {
        routeCtx.revert();
        routeCtx = null;
      }
      clearTiltListeners();

      const topPill = document.querySelector('.ud-top-pill');
      if (topPill) topPill.classList.remove('is-over-dark');
      const siteHeader = document.querySelector('.ud-site-header');
      if (siteHeader) siteHeader.classList.remove('is-hidden-footer');

      if (lenis) {
        try {
          lenis.scrollTo(0, { immediate: true });
        } catch (e) {}
      }

      if (prefersReduced() || !window.gsap || !window.ScrollTrigger) return;

      try {
        gsap.registerPlugin(ScrollTrigger);
        const appEl = document.getElementById('app');
        if (!appEl) return;

        routeCtx = gsap.context(() => {
          if (path === '/') {
            mountHomeAnimations(appEl);
            bindCardTilt(appEl);
          } else {
            mountSubpageAnimations(appEl, path);
          }
        }, appEl);

        if (path === '/requests') {
          mountDynamicListMotion();
        }

        mountFooterMotion();

        requestAnimationFrame(() => {
          if (window.ScrollTrigger) ScrollTrigger.refresh();
        });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => {
            if (window.ScrollTrigger) ScrollTrigger.refresh();
          }).catch(() => {});
        }
      } catch (err) {
        console.warn('Motion setup skipped:', err);
      }
    },
    refresh() {
      requestAnimationFrame(() => {
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        if (lenis) lenis.resize();
      });
    }
  };
})();

// Interactive Cursor-Lit Rose Grid Spotlight (.ud-rose-grid) — tracks pointer + scroll
(function initRoseGridSpotlight() {
  let mx = -9999;
  let my = -9999;
  let active = false;
  let rafPending = false;
  const MARGIN = 180;

  function paintGrids() {
    rafPending = false;
    const grids = document.querySelectorAll('.ud-rose-grid');
    if (!grids.length) return;
    for (let i = 0; i < grids.length; i++) {
      const el = grids[i];
      if (!active) {
        el.style.setProperty('--grid-glow-opacity', '0');
        continue;
      }
      const rect = el.getBoundingClientRect();
      const inBounds =
        mx >= rect.left - MARGIN &&
        mx <= rect.right + MARGIN &&
        my >= rect.top - MARGIN &&
        my <= rect.bottom + MARGIN;
      if (inBounds) {
        el.style.setProperty('--grid-mx', `${(mx - rect.left).toFixed(1)}px`);
        el.style.setProperty('--grid-my', `${(my - rect.top).toFixed(1)}px`);
        el.style.setProperty('--grid-glow-opacity', '1');
      } else {
        el.style.setProperty('--grid-glow-opacity', '0');
      }
    }
  }

  function schedulePaint() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(paintGrids);
    }
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    mx = e.clientX;
    my = e.clientY;
    active = true;
    schedulePaint();
  }, { passive: true });

  window.addEventListener('scroll', () => {
    if (active) schedulePaint();
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    active = false;
    schedulePaint();
  }, { passive: true });

  window.addEventListener('blur', () => {
    active = false;
    schedulePaint();
  });
})();
