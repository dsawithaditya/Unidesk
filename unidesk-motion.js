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
      // Slow bottom-to-top blue pixel dissolve synced directly to scroll wheel!
      ScrollTrigger.create({
        trigger: footer,
        start: 'top 98%',
        end: 'top 12%',
        scrub: true,
        onUpdate: (self) => {
          if (window.UnideskFooterFX) {
            window.UnideskFooterFX.setProgress(self.progress);
          }
        }
      });

      // Multi-speed vertical parallax on the 5 staggered footer words
      const offsets = [42, -16, -44, -8, 40];
      ['.ud-stagger-w1', '.ud-stagger-w2', '.ud-stagger-w3', '.ud-stagger-w4', '.ud-stagger-w5'].forEach((sel, i) => {
        const el = footer.querySelector(sel);
        if (!el) return;
        gsap.fromTo(
          el,
          { y: offsets[i] },
          {
            y: -offsets[i] * 0.5,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              end: 'center center',
              scrub: 0.65
            }
          }
        );
      });

      // Pinned white crosshair CTA box rises & zooms smoothly over the blue pixel field
      const ctaCard = footer.querySelector('.ud-pinned-cta-card');
      if (ctaCard) {
        gsap.fromTo(
          ctaCard,
          { y: 76, scale: 0.9 },
          {
            y: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: ctaCard,
              start: 'top 98%',
              end: 'top 52%',
              scrub: 0.6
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
      const wrapRect = heroToOrbital.getBoundingClientRect();
      const hRect = heroAnchor.getBoundingClientRect();
      const oRect = orbitalAnchor.getBoundingClientRect();
      const stageW = mosaicStage.clientWidth || 1100;
      const tileSize = Math.max(54, Math.min(106, Math.round(stageW / 11)));

      travelHub.style.width = tileSize + 'px';
      travelHub.style.height = tileSize + 'px';

      const startX = (hRect.left - wrapRect.left) - tileSize / 2;
      const startY = (hRect.top - wrapRect.top) - tileSize / 2;
      const endX = (oRect.left - wrapRect.left) - tileSize / 2;
      const endY = (oRect.top - wrapRect.top) - tileSize / 2;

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
          onUpdate: layoutSatellites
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

  function mountSubpageAnimations(root) {
    const h1 = root.querySelector('h1');
    if (h1) {
      gsap.from(h1, { y: 18, scale: 0.97, opacity: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' });
    }

    // Bidirectional subtle zoom-in / zoom-out on multi-page split cards (/help, /staff)
    const splits = root.querySelectorAll('.ud-split-feature');
    splits.forEach((card) => {
      gsap.fromTo(
        card,
        { y: 36, scale: 0.93 },
        {
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top 95%',
            end: 'top 58%',
            scrub: 0.5
          }
        }
      );
    });

    // Staff Dashboard Semi-Circle Resolution Gauge draw-in
    const gaugeArc = root.querySelector('svg path[stroke="#c5f135"]');
    if (gaugeArc) {
      const targetOffset = parseFloat(gaugeArc.getAttribute('stroke-dashoffset') || '0');
      gsap.fromTo(
        gaugeArc,
        { strokeDashoffset: 251.2 },
        { strokeDashoffset: targetOffset, duration: 1.0, ease: 'power3.out', delay: 0.1 }
      );
    }
  }

  return {
    mountRoute(path) {
      dismissLoader();
      initSmoothScroll();
      bindNavbarMorph();

      if (routeCtx) {
        routeCtx.revert();
        routeCtx = null;
      }

      const topPill = document.querySelector('.ud-top-pill');
      if (topPill) topPill.classList.remove('is-over-dark');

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
          } else {
            mountSubpageAnimations(appEl);
          }
        }, appEl);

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
      if (window.ScrollTrigger) {
        requestAnimationFrame(() => window.ScrollTrigger.refresh());
      }
    }
  };
})();
