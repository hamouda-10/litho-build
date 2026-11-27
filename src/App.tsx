import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  ASSET_URLS,
  COPY,
  CRAFT_COLUMNS,
  GUILD_ROWS,
  SELECTED_WORKS,
  type ArchitecturalWork,
  type CraftService,
  type GuildMember,
} from './data/lithoData';
import { imagePositions, shufflePositions } from './webgl/particleSampler';
import { LithoScene } from './webgl/LithoScene';
import { BlueprintSvg } from './components/BlueprintSvg';
import { StudioOverlays } from './components/StudioOverlays';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

const SECTION_IDS = ['home', 'craft', 'guild', 'works', 'contact'] as const;

export default function App() {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const [activeSection, setActiveSection] = useState<string>('home');
  const [introDone, setIntroDone] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  // Interactive studio overlays
  const [activeService, setActiveService] = useState<CraftService | null>(null);
  const [activeMember, setActiveMember] = useState<GuildMember | null>(null);
  const [activeWork, setActiveWork] = useState<ArchitecturalWork | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryPreset, setInquiryPreset] = useState('');

  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<LithoScene | null>(null);
  const smootherRef = useRef<ScrollSmoother | null>(null);
  const menuTlRef = useRef<gsap.core.Timeline | null>(null);
  const menuOpenRef = useRef(false);
  const introPlayedRef = useRef(false);
  const splitInstancesRef = useRef<SplitText[]>([]);

  const t = COPY[lang];
  const isAr = lang === 'ar';

  const fitTitle = useCallback(() => {
    const titleEl = document.getElementById('main-title');
    const container = titleEl?.parentElement;
    if (!titleEl || !container) return;

    const style = window.getComputedStyle(container);
    const padX =
      (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0);
    const availableWidth = Math.max(240, container.clientWidth - padX);

    const prevDisplay = titleEl.style.display;
    titleEl.style.display = 'inline-block';
    titleEl.style.fontSize = '100px';

    const measured = titleEl.getBoundingClientRect().width || 1;
    const fitted = Math.min((100 * availableWidth) / measured, window.innerHeight * 0.26);

    titleEl.style.fontSize = '';
    titleEl.style.display = prevDisplay;
    titleEl.style.setProperty('--fit', `${Math.max(28, fitted).toFixed(2)}px`);
  }, []);

  const scrollToHash = useCallback((hash: string) => {
    const target = document.querySelector(hash) as HTMLElement | null;
    if (!target) return;

    if (smootherRef.current) {
      smootherRef.current.scrollTo(hash, true);
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  // Sync document direction & refit single-line hero title when language toggles
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    const raf = window.requestAnimationFrame(() => {
      fitTitle();
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [lang, isAr, fitTitle]);

  // Pause ScrollSmoother while any drawer or modal is open
  useEffect(() => {
    const anyOpen = Boolean(activeService || activeMember || activeWork || inquiryOpen);
    if (smootherRef.current) {
      smootherRef.current.paused(anyOpen);
    }
    document.body.style.overflowY = anyOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflowY = '';
    };
  }, [activeService, activeMember, activeWork, inquiryOpen]);

  // Main WebGL + GSAP lifecycle (runs once)
  useEffect(() => {
    const mountEl = webglMountRef.current;
    if (!mountEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 768;
    const particleCount = isMobile ? 25000 : 60000;

    const lithoScene = new LithoScene(mountEl, prefersReduced);
    lithoScene.setCursorElement(cursorRef.current);
    sceneRef.current = lithoScene;

    let disposed = false;
    let built = false;

    const gsapCtx = gsap.context(() => {
      // ScrollSmoother (disabled when reduced motion is preferred)
      if (!prefersReduced) {
        smootherRef.current = ScrollSmoother.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 1.5,
          speed: 1,
          smoothTouch: 0.2,
          effects: true,
          onUpdate: (self) => {
            const vel = self.getVelocity();
            lithoScene.setScrollVelocity(vel / 1200);
          },
        });
        smootherRef.current.scrollTo(0, false);
      }

      // Active section tracking for elevation rail
      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });

      // Dropdown menu paused timeline
      const dropdown = document.querySelector<HTMLElement>('.dropdown');
      const dropdownItems = document.querySelectorAll<HTMLElement>('.dropdown li');
      if (dropdown && dropdownItems.length) {
        const tl = gsap.timeline({
          paused: true,
          onStart: () => {
            gsap.set(dropdown, { autoAlpha: 1 });
          },
          onReverseComplete: () => {
            gsap.set(dropdown, { autoAlpha: 0 });
          },
        });

        if (window.innerWidth < 1024) {
          tl.fromTo(
            dropdown,
            { backgroundColor: 'rgba(12, 10, 7, 0)' },
            { backgroundColor: 'rgba(12, 10, 7, 0.94)', duration: 0.35, ease: 'power2.out' },
            0,
          );
        }

        tl.from(
          dropdownItems,
          {
            duration: 0.5,
            ease: 'back.out(1.7)',
            autoAlpha: 0,
            y: -50,
            stagger: { amount: 0.2 },
          },
          0,
        );

        menuTlRef.current = tl;
      }

      // Infinite marquees (.strip) with smooth hover slow-down (1 -> 0.15)
      const strips = document.querySelectorAll<HTMLElement>('.strip');
      strips.forEach((strip) => {
        const duration = Number(strip.dataset.duration || 30);
        const reverse = strip.dataset.direction === 'reverse';
        const tween = gsap.to(strip, {
          keyframes: { xPercent: reverse ? [-25, 0] : [0, -25] },
          duration,
          repeat: -1,
          ease: 'none',
          paused: prefersReduced,
        });

        if (!prefersReduced) {
          const slowDown = gsap.to(tween, {
            timeScale: 0.15,
            duration: 0.5,
            ease: 'power3.out',
            paused: true,
          });

          const onEnter = () => slowDown.play();
          const onLeave = () => slowDown.reverse();
          strip.addEventListener('mouseenter', onEnter);
          strip.addEventListener('mouseleave', onLeave);
        }
      });

      // Background dust full-page 2*PI rotation
      gsap.to(lithoScene.dust.rotation, {
        x: Math.PI * 2,
        y: Math.PI * 2,
        ease: 'none',
        scrollTrigger: {
          trigger: '#content',
          start: 'top top',
          end: 'bottom bottom',
          scrub: prefersReduced ? true : 1,
        },
      });

      // Craft column horizontal divider draw animation
      const craftCols = document.querySelectorAll<HTMLElement>('.craft-col h3');
      craftCols.forEach((h3, idx) => {
        gsap.fromTo(
          h3,
          { '--rule-scale': 0 },
          {
            '--rule-scale': 1,
            duration: 0.9,
            delay: idx * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: h3,
              start: isMobile ? 'top 75%' : 'top 90%',
              once: true,
            },
          },
        );
      });

      // Selected works kinetic row entrance
      const workRows = document.querySelectorAll<HTMLElement>('.work-row');
      workRows.forEach((row) => {
        gsap.fromTo(
          row,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      // Fade out hero scroll cue as user starts scrolling
      const scrollCue = document.querySelector('.hero-scroll-cue');
      if (scrollCue && !prefersReduced) {
        gsap.to(scrollCue, {
          autoAlpha: 0,
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: '#home',
            start: 'top top',
            end: '+=240',
            scrub: true,
          },
        });
      }
    });

    // Helper: set up SplitText reveals on .words-splitted blocks
    const setupTextReveals = () => {
      if (prefersReduced) return;
      const blocks = document.querySelectorAll<HTMLElement>('.words-splitted');
      blocks.forEach((block) => {
        const amount = parseFloat(block.dataset.amount || '1');
        const targets = block.classList.contains('craft-col')
          ? block.querySelectorAll<HTMLElement>('h3, .craft-item-label')
          : block;
        const split = new SplitText(targets, {
          type: 'words,chars',
          wordsClass: 'split-word-mask',
        });
        splitInstancesRef.current.push(split);

        gsap.set(split.chars, { autoAlpha: 0, y: 100 });
        gsap.to(split.chars, {
          y: 0,
          rotate: 0,
          autoAlpha: 1,
          duration: 0.85,
          ease: 'power3.out',
          stagger: { amount: amount / 2 },
          scrollTrigger: {
            trigger: block,
            start: window.innerWidth <= 768 ? 'top 60%' : 'top 90%',
            once: true,
          },
        });
      });
    };

    // Helper: set up morph and object path ScrollTriggers after cloud is built
    const setupCloudScroll = () => {
      if (!lithoScene.cloud) return;
      const mobileNow = window.innerWidth <= 768;
      const sectionH = window.innerHeight * (mobileNow ? 1.3 : 1.5);
      const stopScale = mobileNow ? 0.5 : 1;

      // Exact morph: pavilion (0) -> dome (0.5) -> column (1.0)
      gsap.to(lithoScene.sharedUniforms.uProgress, {
        value: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#content',
          scrub: prefersReduced ? true : 1,
          start: 'top top',
          end: `+=${sectionH * 2}`,
        },
      });

      // Exact object path Ql: (0, 2.45, 0) -> (0, -1.1, 0) -> (5.3, -0.4, 0)
      const ql = gsap.timeline({
        scrollTrigger: {
          trigger: '#content',
          scrub: prefersReduced ? true : 1,
          start: 'top top',
          end: `+=${(sectionH * 2 * 7) / 6}`,
        },
      });

      ql.to(lithoScene.cloud.position, {
        x: 0,
        y: -1.1 * stopScale,
        z: 0,
        duration: 1,
        ease: prefersReduced ? 'none' : 'power3.inOut',
      }).to(lithoScene.cloud.position, {
        x: 5.3 * stopScale,
        y: -0.4 * stopScale,
        z: 0,
        duration: 1,
        ease: prefersReduced ? 'none' : 'power3.inOut',
      });

      // Subtle ambient continuation for Works & Contact sections so the sculpture frames them gracefully
      const worksEl = document.getElementById('works');
      if (worksEl) {
        gsap.to(lithoScene.cloud.position, {
          x: (mobileNow ? 1.2 : 3.6) * stopScale,
          y: -0.6 * stopScale,
          z: -2.2,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger: worksEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: prefersReduced ? true : 1.2,
          },
        });
      }

      ScrollTrigger.refresh();
    };

    const forceRevealAll = () => {
      gsap.set('#loader', { display: 'none' });
      gsap.set(['#main-header', '#content', '#main-title', '#main-description'], {
        opacity: 1,
        autoAlpha: 1,
        y: 0,
      });
      gsap.set('.hero-scroll-cue', { autoAlpha: 1 });
      lithoScene.sharedUniforms.uIntro.value = 1;
      lithoScene.grainPass.uniforms.uIntro.value = 1;
      lithoScene.camera.position.z = 12;
      setIntroDone(true);
    };

    const playIntro = () => {
      if (introPlayedRef.current || disposed) return;
      introPlayedRef.current = true;

      if (prefersReduced) {
        forceRevealAll();
        return;
      }

      const introTl = gsap.timeline({
        onComplete: () => {
          setIntroDone(true);
        },
      });

      // t = 0: Loader characters drop away
      const loaderInner = document.querySelector<HTMLElement>('#loader .loader-inner');
      if (loaderInner) {
        const loaderSplit = new SplitText(loaderInner, { type: 'chars' });
        splitInstancesRef.current.push(loaderSplit);
        introTl.to(
          loaderSplit.chars,
          {
            y: 200,
            autoAlpha: 0,
            duration: 0.8,
            ease: 'back.in(1.7)',
            stagger: { amount: 0.5 },
            onComplete: () => {
              gsap.set('#loader', { display: 'none' });
            },
          },
          0,
        );
      } else {
        gsap.set('#loader', { display: 'none' });
      }

      // t = 0.5: #content autoAlpha 1
      introTl.to('#content', { autoAlpha: 1, duration: 0.5 }, 0.5);

      // t = 0.5: Camera flies from z=60 to z=12
      introTl.to(
        lithoScene.camera.position,
        { z: 12, duration: 3, ease: 'power4.out' },
        0.5,
      );

      // t = 1.3: Particles and grain fade in
      introTl.to(
        [lithoScene.sharedUniforms.uIntro, lithoScene.grainPass.uniforms.uIntro],
        { value: 1, duration: 3, ease: 'power4.out' },
        1.3,
      );

      // t = 1.75: Title words rise into view
      const titleEl = document.getElementById('main-title');
      if (titleEl) {
        const titleSplit = new SplitText(titleEl, {
          type: 'words,lines',
          linesClass: 'split-line-mask',
        });
        splitInstancesRef.current.push(titleSplit);
        gsap.set(titleSplit.words, { display: 'inline-block' });

        introTl.fromTo(
          titleSplit.words,
          { y: 200, rotate: 15 },
          {
            y: 0,
            rotate: 0,
            duration: 1,
            stagger: 0.1,
            ease: 'power4.out',
            onStart: () => {
              gsap.set(titleEl, { opacity: 1 });
            },
          },
          1.75,
        );
      }

      // t = 2.0: Description characters reveal
      const descEl = document.getElementById('main-description');
      if (descEl) {
        const descSplit = new SplitText(descEl, { type: 'chars' });
        splitInstancesRef.current.push(descSplit);
        introTl.fromTo(
          descSplit.chars,
          { y: 50, rotate: 15, opacity: 0 },
          {
            y: 0,
            rotate: 0,
            opacity: 1,
            duration: 0.5,
            stagger: { amount: 0.5 },
            ease: 'power4.out',
            onStart: () => {
              gsap.set(descEl, { opacity: 1 });
            },
          },
          2.0,
        );
      }

      // t = 2.0: Header slides down
      introTl.fromTo(
        '#main-header',
        { opacity: 0, y: -50 },
        { opacity: 1, y: 0, duration: 1, ease: 'power4.out' },
        2.0,
      );

      // t = 2.55: Hero scroll cue fades in gently
      introTl.to('.hero-scroll-cue', { autoAlpha: 1, duration: 0.8, ease: 'power2.out' }, 2.55);
    };

    const stepCounter = (value: number, onDone?: () => void) => {
      if (disposed) return;
      if (prefersReduced) {
        const counter = document.getElementById('counter');
        if (counter) counter.textContent = String(value);
        if (onDone) onDone();
        return;
      }
      gsap.to('#counter', {
        duration: 1,
        innerText: value,
        snap: { innerText: 1 },
        ease: 'power1.out',
        overwrite: 'auto',
        onComplete: onDone,
      });
    };

    // Staged loading sequence (25% -> 50% -> 75% -> 100%)
    const runLoadingSequence = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Proceed even if fonts promise rejects
      }
      if (disposed) return;

      fitTitle();
      stepCounter(25);

      const pos1 = await imagePositions('pavilion', ASSET_URLS.pavilion, particleCount);
      if (disposed) return;
      shufflePositions(pos1, particleCount);
      stepCounter(50);

      const pos2 = await imagePositions('dome', ASSET_URLS.dome, particleCount);
      if (disposed) return;
      stepCounter(75);

      const pos3 = await imagePositions('column', ASSET_URLS.column, particleCount);
      if (disposed) return;

      lithoScene.buildParticleCloud(pos1, pos2, pos3, particleCount);
      setupCloudScroll();
      setupTextReveals();
      built = true;

      stepCounter(100, () => {
        playIntro();
      });
    };

    runLoadingSequence();

    // Failsafe: if page is still hidden 9s after load and everything is built, reveal immediately
    const failsafeTimer = window.setTimeout(() => {
      if (disposed) return;
      const contentEl = document.getElementById('content');
      const headerEl = document.getElementById('main-header');
      const contentHidden = contentEl && parseFloat(getComputedStyle(contentEl).opacity) < 0.9;
      const headerHidden = headerEl && parseFloat(getComputedStyle(headerEl).opacity) < 0.9;
      if (built && (contentHidden || headerHidden)) {
        forceRevealAll();
      }
    }, 9000);

    // Mouse, pointer, cursor delegation & click shockwave listeners
    const onMouseMove = (e: MouseEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      lithoScene.setMouseNdc((2 * e.clientX) / w - 1, (-2 * e.clientY) / h + 1);

      if (cursorRef.current) {
        cursorRef.current.style.left = `${e.clientX}px`;
        cursorRef.current.style.top = `${e.clientY}px`;
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      if (target) {
        const size = Number(target.dataset.cursor) || 16;
        lithoScene.setCursorHover(size, 0);
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      if (!target) return;
      const next = (e.relatedTarget as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      if (!next) {
        lithoScene.setCursorHover(16, 1);
      } else if (next !== target) {
        const size = Number(next.dataset.cursor) || 16;
        lithoScene.setCursorHover(size, 0);
      }
    };

    const onCanvasShockClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      // Don't trigger shockwave when clicking inside overlays or interactive controls
      if (target.closest('.overlay-scrim, a, button, input, textarea')) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      lithoScene.triggerShockwave((2 * e.clientX) / w - 1, (-2 * e.clientY) / h + 1);
    };

    const onResize = () => {
      fitTitle();
      lithoScene.resize();
      ScrollTrigger.refresh();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseover', onMouseOver);
    document.addEventListener('mouseout', onMouseOut);
    window.addEventListener('click', onCanvasShockClick);
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseover', onMouseOver);
      document.removeEventListener('mouseout', onMouseOut);
      window.removeEventListener('click', onCanvasShockClick);
      window.removeEventListener('resize', onResize);

      splitInstancesRef.current.forEach((s) => s.revert());
      splitInstancesRef.current = [];
      smootherRef.current?.kill();
      smootherRef.current = null;
      gsapCtx.revert();
      lithoScene.dispose();
      sceneRef.current = null;
    };
  }, [fitTitle]);

  // Menu interaction handlers
  const handleMenuMouseEnter = () => {
    if (window.innerWidth >= 1024) {
      menuOpenRef.current = true;
      menuTlRef.current?.play();
    }
  };

  const handleMenuMouseLeave = () => {
    if (window.innerWidth >= 1024) {
      menuOpenRef.current = false;
      menuTlRef.current?.reverse();
    }
  };

  const handleBurgerClick = () => {
    if (window.innerWidth < 1024) {
      menuOpenRef.current = !menuOpenRef.current;
      if (menuOpenRef.current) menuTlRef.current?.play();
      else menuTlRef.current?.reverse();
    }
  };

  const handleDropdownLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    menuOpenRef.current = false;
    menuTlRef.current?.reverse();
    scrollToHash(hash);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    e.preventDefault();
    scrollToHash(hash);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText('studio@litho.light');
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2600);
    } catch {
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2600);
    }
  };

  const handleOpenInquiry = (preset = '') => {
    setInquiryPreset(preset);
    setInquiryOpen(true);
  };

  const handleToggleLang = () => {
    // Revert SplitText DOM wrappers cleanly before React re-renders translated nodes
    splitInstancesRef.current.forEach((s) => s.revert());
    splitInstancesRef.current = [];
    gsap.set(['#main-title', '#main-description', '.words-splitted'], {
      opacity: 1,
      autoAlpha: 1,
      y: 0,
      rotate: 0,
    });
    setLang((prev) => (prev === 'en' ? 'ar' : 'en'));
  };

  return (
    <>
      {/* Fixed WebGL Particle & Grain Canvas */}
      <div id="webgl-mount" ref={webglMountRef} aria-hidden="true" />

      {/* Fixed Header */}
      <header id="main-header">
        <nav aria-label="Primary navigation">
          <a
            href="#home"
            data-cursor="400"
            className="logo"
            aria-label="Litho home"
            onClick={(e) => handleAnchorClick(e, '#home')}
          >
            LITH<i aria-hidden="true" />
          </a>

          <ul className="nav-list">
            <li>
              <a
                href="#contact"
                data-cursor="100"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenInquiry();
                }}
              >
                {t.navTalk}
              </a>
            </li>
            <li>
              <button
                type="button"
                data-cursor="100"
                aria-label="Switch language between English and Arabic"
                onClick={handleToggleLang}
              >
                {t.navLang}
              </button>
            </li>
            <li
              className="has-dropdown"
              onMouseEnter={handleMenuMouseEnter}
              onMouseLeave={handleMenuMouseLeave}
            >
              <button
                type="button"
                className="burger"
                data-cursor="100"
                aria-label="Menu"
                onClick={handleBurgerClick}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>

              <ul className="dropdown">
                <li>
                  <a
                    href="#home"
                    data-cursor="100"
                    onClick={(e) => handleDropdownLinkClick(e, '#home')}
                  >
                    {t.navHome}
                  </a>
                </li>
                <li>
                  <a
                    href="#craft"
                    data-cursor="100"
                    onClick={(e) => handleDropdownLinkClick(e, '#craft')}
                  >
                    {t.navCraft}
                  </a>
                </li>
                <li>
                  <a
                    href="#guild"
                    data-cursor="100"
                    onClick={(e) => handleDropdownLinkClick(e, '#guild')}
                  >
                    {t.navGuild}
                  </a>
                </li>
                <li>
                  <a
                    href="#works"
                    data-cursor="100"
                    onClick={(e) => handleDropdownLinkClick(e, '#works')}
                  >
                    {t.navWorks}
                  </a>
                </li>
                <li>
                  <a
                    href="#contact"
                    data-cursor="100"
                    onClick={(e) => handleDropdownLinkClick(e, '#contact')}
                  >
                    {t.navContact}
                  </a>
                </li>
                <li className="close">
                  <button
                    type="button"
                    onClick={() => {
                      menuOpenRef.current = false;
                      menuTlRef.current?.reverse();
                    }}
                  >
                    <span>{t.navClose}</span>
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </header>

      {/* Fixed Loader */}
      <div id="loader" aria-live="polite">
        <div className="loader-inner">
          <h3>LITHO</h3>
          <span id="counter">0</span>
          <span>%</span>
        </div>
      </div>

      {/* Fixed Difference-Blend Cursor Dot (desktop >= 1024px) */}
      <div id="cursor" ref={cursorRef} aria-hidden="true" />

      {/* Desktop Architectural Elevation Progress Rail */}
      <aside
        className={`elevation-rail ${introDone ? 'visible' : ''}`}
        aria-label="Page sections"
      >
        {SECTION_IDS.map((id, idx) => (
          <button
            key={id}
            type="button"
            data-cursor="60"
            className={`rail-item ${activeSection === id ? 'active' : ''}`}
            onClick={() => scrollToHash(`#${id}`)}
          >
            <span>
              0{idx + 1} · {t.rail[idx]}
            </span>
            <span className="rail-bar" aria-hidden="true" />
          </button>
        ))}
      </aside>

      {/* ScrollSmoother Container */}
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="content">
            {/* SECTION 1: HERO (Pavilion Particle Object) */}
            <section id="home">
              <div className="container">
                <h1 id="main-title" className="title">
                  {t.heroWord1} <span className="text-outline">{t.heroWord2}</span> {t.heroWord3}
                </h1>

                <div className="hero-bottom-row">
                  <p
                    id="main-description"
                    className="subtitle"
                    dangerouslySetInnerHTML={{ __html: t.heroDesc }}
                  />

                  <a
                    href="#craft"
                    data-cursor="80"
                    className="hero-scroll-cue"
                    onClick={(e) => handleAnchorClick(e, '#craft')}
                  >
                    <span>{t.scrollCue}</span>
                    <span className="scroll-line-track" aria-hidden="true">
                      <span className="scroll-line-thumb" />
                    </span>
                  </a>
                </div>
              </div>
            </section>

            {/* SECTION 2: EXPERTISE / CRAFT (Ribbed Dome Particle Object) */}
            <section id="craft">
              <div className="ov">
                <h3 className="marquee strip" data-duration="30">
                  {[0, 1, 2, 3].map((copy) => (
                    <React.Fragment key={copy}>
                      <span className="text-outline">{t.craftMarquee}</span>
                      <span>{t.craftMarquee}</span>
                    </React.Fragment>
                  ))}
                </h3>
              </div>

              <div className="container">
                <div className="cols">
                  {CRAFT_COLUMNS.map((col) => (
                    <div key={col.id} className="craft-col words-splitted" data-amount="1">
                      <h3>{isAr ? col.titleAr : col.title}</h3>
                      <ul>
                        {col.items.map((item) => (
                          <li key={item.id}>
                            <div>
                              <button
                                type="button"
                                data-cursor="80"
                                className="craft-item-trigger"
                                onClick={() => setActiveService(item)}
                              >
                                <span className="craft-item-label">
                                  {isAr ? item.labelAr : item.label}
                                </span>
                                <span className="craft-item-arrow" aria-hidden="true">
                                  ↗
                                </span>
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 3: TEAM / GUILD (Ionic Column Particle Object) */}
            <section id="guild">
              <div className="container">
                <div className="guild-copy words-splitted" data-amount="3">
                  <h2 className="title">
                    {t.guildLine1}
                    <br />
                    <span className="text-outline">{t.guildLine2}</span>
                    <br />
                    {t.guildLine3}
                  </h2>
                  <p
                    className="subtitle"
                    dangerouslySetInnerHTML={{ __html: t.guildDesc }}
                  />
                </div>
              </div>
            </section>

            {/* NAME MARQUEES */}
            <div className="ov" aria-label="Litho guild members">
              {GUILD_ROWS.map((row) => (
                <h3
                  key={row.id}
                  className={`strip-row strip ${row.first ? 'first' : ''}`}
                  data-duration={row.duration}
                  data-direction={row.reverse ? 'reverse' : undefined}
                >
                  {[0, 1, 2, 3].map((copy) => (
                    <React.Fragment key={copy}>
                      {row.members.map((member) => (
                        <span key={`${copy}-${member.id}`} className="member">
                          <span className="who">
                            <button
                              type="button"
                              data-cursor="80"
                              className={`name ${member.outlined ? 'text-outline' : ''}`}
                              onClick={() => setActiveMember(member)}
                            >
                              {member.name}
                            </button>
                            <span className="role">
                              {isAr ? member.roleAr : member.role}
                            </span>
                            <a
                              href="#guild"
                              className="in"
                              data-cursor="60"
                              aria-label={`${member.name} profile`}
                              onClick={(e) => {
                                e.preventDefault();
                                setActiveMember(member);
                              }}
                            >
                              in
                            </a>
                          </span>
                        </span>
                      ))}
                    </React.Fragment>
                  ))}
                </h3>
              ))}
            </div>

            {/* SECTION 4: SELECTED ARCHITECTURAL COMMISSIONS */}
            <section id="works">
              <div className="container">
                <div className="works-header">
                  <div className="words-splitted" data-amount="1.4">
                    <h2 className="title mb-0">
                      {t.worksTitle1}{' '}
                      <span className="text-outline">{t.worksTitle2}</span>
                    </h2>
                  </div>
                  <p
                    className="subtitle max-w-md"
                    dangerouslySetInnerHTML={{ __html: t.worksSub }}
                  />
                </div>

                <div>
                  {SELECTED_WORKS.map((work) => (
                    <article
                      key={work.id}
                      className="work-row"
                      role="button"
                      tabIndex={0}
                      data-cursor="100"
                      onClick={() => setActiveWork(work)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActiveWork(work);
                        }
                      }}
                    >
                      <span className="work-index">{work.index}</span>

                      <div>
                        <h3 className="work-title">
                          {isAr ? work.titleAr : work.title}
                        </h3>
                        <p className="work-meta mt-2">
                          <span>{isAr ? work.locationAr : work.location}</span>
                          <span aria-hidden="true">·</span>
                          <span>{isAr ? work.typologyAr : work.typology}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{work.year}</span>
                        </p>
                      </div>

                      <div className="flex flex-col gap-1.5 text-sm text-[#d9ccb9]">
                        <span>{isAr ? work.deliverableAr : work.deliverable}</span>
                        <span className="text-xs uppercase tracking-[0.14em] text-[#d9b892] inline-flex items-center gap-1.5">
                          <span>{t.inspectWork}</span>
                          <ArrowUpRight size={13} />
                        </span>
                      </div>

                      <div className="work-blueprint-wrap" aria-hidden="true">
                        <BlueprintSvg type={work.blueprintType} mode="golden" />
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* SECTION 5: CONTACT / COMMISSION FINALE */}
            <section id="contact">
              <div className="container">
                <div className="contact-grid">
                  <div>
                    <div className="words-splitted" data-amount="2">
                      <h2 className="title">
                        {t.contactTitle1}{' '}
                        <span className="text-outline">{t.contactTitle2}</span>{' '}
                        {t.contactTitle3}
                      </h2>
                    </div>
                    <p className="subtitle max-w-xl mt-4">{t.contactSub}</p>

                    <div className="flex flex-wrap items-center gap-4 mt-8">
                      <button
                        type="button"
                        data-cursor="120"
                        className="litho-btn"
                        onClick={() => handleOpenInquiry()}
                      >
                        <span>{t.launchBrief}</span>
                        <ArrowUpRight size={16} />
                      </button>

                      <button
                        type="button"
                        data-cursor="100"
                        className="litho-btn secondary"
                        onClick={handleCopyEmail}
                      >
                        {emailCopied ? <Check size={15} /> : <Copy size={15} />}
                        <span>{emailCopied ? t.copiedEmail : t.copyEmail}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-6 text-sm text-[#b9a993]">
                    <div className="border-t border-[rgba(244,236,226,0.14)] pt-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-[#d9b892] mb-1.5">
                        {t.studiosLabel}
                      </p>
                      <p className="text-base text-[#f4ece2]">{t.studiosList}</p>
                    </div>

                    <div className="border-t border-[rgba(244,236,226,0.14)] pt-4 flex items-center justify-between gap-4">
                      <span>{t.clickPulseHint}</span>
                      <button
                        type="button"
                        data-cursor="80"
                        onClick={() => sceneRef.current?.triggerShockwave(0, 0)}
                        className="text-xs uppercase tracking-[0.16em] text-[#d9b892] hover:text-[#f4ece2] transition-colors whitespace-nowrap"
                      >
                        {isAr ? 'نبضة ضوء' : 'Pulse light'}
                      </button>
                    </div>
                  </div>
                </div>

                <footer className="studio-footer">
                  <div className="flex items-center gap-3">
                    <span>© 2026 LITHO</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.studiosList}</span>
                  </div>

                  <button
                    type="button"
                    data-cursor="80"
                    onClick={() => scrollToHash('#home')}
                    className="text-xs uppercase tracking-[0.16em] text-[#f4ece2] hover:text-[#d9b892] transition-colors"
                  >
                    {t.backTop} ↑
                  </button>
                </footer>
              </div>
            </section>

            <div id="end" aria-hidden="true" />
          </main>
        </div>
      </div>

      {/* Interactive Drawers & Modals (outside #smooth-wrapper so position:fixed works cleanly) */}
      <StudioOverlays
        lang={lang}
        activeService={activeService}
        activeMember={activeMember}
        activeWork={activeWork}
        inquiryOpen={inquiryOpen}
        inquiryPreset={inquiryPreset}
        onCloseService={() => setActiveService(null)}
        onCloseMember={() => setActiveMember(null)}
        onCloseWork={() => setActiveWork(null)}
        onCloseInquiry={() => setInquiryOpen(false)}
        onOpenInquiry={handleOpenInquiry}
      />
    </>
  );
}
