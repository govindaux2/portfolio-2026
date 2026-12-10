import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { Nav } from '../components/Nav';
import { InlineHtmlDoc, prefetchInlineHtml } from '../components/InlineHtmlDoc';
import { SeatPlantFlowMap } from '../playbook/SeatPlantFlowMap';
import {
  manufacturingArchiveChapters,
  manufacturingTldrSlides,
  type TldrSlide,
} from '../data/manufacturingTldr';
import './work-project.css';

const manufacturingTldrByName = new Map(manufacturingTldrSlides.map((slide) => [slide.name, slide]));
const CASE_SRC = '/preview/qad-manufacturing.html?embed=1';

function CopyBlocks({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n\n+/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block) => (
          <p key={block.slice(0, 48)}>{block}</p>
        ))}
    </>
  );
}

const projects = {
  manufacturing: {
    title: 'Manufacturing Intelligence',
    client: 'QAD',
    image: '/work/manufacturing.jpg?v=8',
    logo: '/logos/qad.svg',
    alt: 'A manufacturing worker holding a tablet and talking with an AI, over a factory traced in red',
    video: 'https://www.youtube-nocookie.com/embed/1OZxW5licUI',
    tldr: true as const,
    docs: [
      {
        id: 'archive',
        label: 'Overview · archive',
        src: '',
        note: 'Previous overview rail — The signal, Why it matters, The next move. Kept so nothing is lost.',
        mode: 'overview' as const,
      },
      {
        id: 'case',
        label: 'Case study',
        src: '/preview/qad-manufacturing.html?embed=1',
        note: 'The full written case from mid-June through the September events.',
        mode: 'html' as const,
      },
      {
        id: 'case-iframe',
        label: 'Case study · iframe check',
        src: '/preview/qad-manufacturing.html?embed=1',
        note: 'Old iframe shell — cross-check styles and content against the inline case study.',
        mode: 'iframe' as const,
      },
      {
        id: 'system',
        label: 'Design system',
        src: '/preview/qad-manufacturing2.html?embed=1',
        note: 'MIP components board — themes, rail, and controls. Always available from this rail.',
        mode: 'html' as const,
        pin: true as const,
      },
      {
        id: 'system-iframe',
        label: 'Design system · iframe check',
        src: '/preview/qad-manufacturing2.html?embed=1',
        note: 'Iframe cross-check for the design system. Always available from this rail.',
        mode: 'iframe' as const,
        pin: true as const,
      },
      {
        id: 'playbook',
        label: 'Seat plant playbook',
        src: '/preview/qad-seat-playbook/',
        note: 'One-flow Stage Cutout map — selectable in the page (no iframe).',
        artifact: true,
        mode: 'playbook' as const,
      },
    ],
    chapters: manufacturingTldrSlides.map((slide) => ({ name: slide.name, copy: slide.copy })),
  },
  illumine: {
    title: 'Illumine AI Assistant',
    client: 'Illumine',
    image: '/work/illumine.jpg?v=15',
    logo: '/logos/illumine.svg',
    alt: 'A teacher with a phone, sitting with young children in a preschool',
    flip: true,
    chapters: [
      {
        name: 'The question',
        copy: 'A teacher with a phone, sitting with young children in a preschool.',
      },
      {
        name: 'Prototype',
        copy: 'A place for the prototype screens. Write them in the case file; this slide shows that section.',
        bake: { src: '/preview/illumine/case.html', id: 'prototype' },
      },
      {
        name: 'The answer',
        copy: 'The assistant stays with the work in front of them, instead of sending them off to find a document.',
      },
      {
        name: 'The handoff',
        copy: 'When the answer is enough, the next person can pick it up without starting the search again.',
      },
    ],
  },
  banking: {
    title: 'Small Business Banking on Mobile.',
    client: 'Wells Fargo',
    image: '/work/banking.jpg?v=6',
    logo: '/logos/wells-fargo.svg',
    alt: 'A smiling customer looking at her phone over a banking desk',
    tile: true,
    flip: true,
    chapters: [
      {
        name: 'The task',
        copy: 'A smiling customer looking at her phone over a banking desk.',
      },
      {
        name: 'NDLA',
        image: '/work/banking-ndla.png',
        title: 'New Digital Lending Application',
        role: 'Active design role, 2-week sprint',
        points: [
          'Faster processing for a small-business line of credit, cutting the delay by 3 to 4 days.',
          'A simpler way to fill in the application.',
        ],
        note: 'These screens are refurbished. The real designs are not shown, for NDA reasons.',
      },
      {
        name: 'The confirmation',
        copy: 'She can see what was done, and what is still hers to decide, before she leaves the screen.',
      },
    ],
  },
  mountfinder: {
    title: 'MountFinder Pro',
    client: 'Trelleborg',
    image: '/preview/mountfinder/cover.png',
    logo: '/logos/trelleborg.svg',
    alt: 'MountFinder Pro on a phone and a laptop, showing anti-vibration mounts',
    docs: [
      {
        id: 'case',
        label: 'Case study',
        src: '/preview/mountfinder.html?embed=1',
        note: 'The MountFinder Pro case. Research, the old journey, and the rebuild.',
        mode: 'html' as const,
      },
    ],
    chapters: [
      {
        name: 'Case study',
        copy: 'The MountFinder Pro case.',
      },
    ],
  },
} as const;

type ProjectSlug = keyof typeof projects;

const shortCases: Record<string, { slug: ProjectSlug; doc?: string }> = {
  '/manufacturing': { slug: 'manufacturing', doc: 'case-iframe' },
  '/banking': { slug: 'banking' },
  '/mountfinder': { slug: 'mountfinder', doc: 'case' },
  '/illumine': { slug: 'illumine' },
};

function RailIcon({ name }: { name: string }) {
  const common = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg className="work-project-rail-icon" viewBox="0 0 20 20" aria-hidden="true">
      {name === 'overview' && (
        <>
          <rect x="3.5" y="3.5" width="5.5" height="5.5" rx="1" {...common} />
          <rect x="11" y="3.5" width="5.5" height="5.5" rx="1" {...common} />
          <rect x="3.5" y="11" width="5.5" height="5.5" rx="1" {...common} />
          <rect x="11" y="11" width="5.5" height="5.5" rx="1" {...common} />
        </>
      )}
      {name === 'case' && (
        <>
          <path d="M6 3.5h5.2L16 8.2V16.5H6Z" {...common} />
          <path d="M11 3.8V8h4.2" {...common} />
        </>
      )}
      {name === 'system' && (
        <>
          <circle cx="6" cy="6" r="2" {...common} />
          <circle cx="14" cy="8" r="2" {...common} />
          <circle cx="8" cy="14" r="2" {...common} />
        </>
      )}
      {name === 'artifact' && (
        <>
          <path d="M3.5 7.2 10 4l6.5 3.2L10 10.4Z" {...common} />
          <path d="M3.5 10.2 10 13.4l6.5-3.2" {...common} />
          <path d="M3.5 13.2 10 16.4l6.5-3.2" {...common} />
        </>
      )}
      {(name === 'archive' || name === 'case-iframe' || name === 'system-iframe') && (
        <>
          <rect x="4" y="3.5" width="12" height="13" rx="1.5" {...common} />
          <path d="M7 7.5h6M7 10.5h6M7 13.5h4" {...common} />
        </>
      )}
    </svg>
  );
}

function TldrStage({ slide, showCopy }: { slide: TldrSlide; showCopy?: boolean }) {
  if (slide.stage === 'bake') {
    return (
      <div className="work-tldr-stage work-tldr-stage--bake" aria-label={slide.name}>
        <InlineHtmlDoc
          src={CASE_SRC}
          title={slide.name}
          select={`[data-id="${slide.id}"]`}
          /* Always keep full section DOM — expanded mode hides copy via CSS (no remount storm). */
          hideCopy={false}
        />
      </div>
    );
  }
  if (slide.stage === 'empty') {
    if (showCopy) {
      return (
        <div className="work-tldr-stage work-tldr-stage--copy">
          <h2>{slide.name}</h2>
          <CopyBlocks text={slide.copy} />
        </div>
      );
    }
    return <div className="work-tldr-stage work-tldr-stage--empty" aria-hidden="true" />;
  }
  return null;
}

/**
 * Once a stage body has been shown (or warmed), keep it mounted.
 * Unmounting bake InlineHtmlDoc was the post-cut flicker.
 * Inactive scenes stay mounted under visibility:hidden — never opacity.
 */
function FadeKeep({ on, warm, children }: { on: boolean; warm?: boolean; children: ReactNode }) {
  const [seen, setSeen] = useState(on);
  useEffect(() => {
    if (on || warm) setSeen(true);
  }, [on, warm]);
  if (!seen) return null;
  return children;
}

/** Archived /work shell. Keeps the side rail. Current pages use WorkProjectPage. */
export function ArchiveWorkPage({
  slug: slugProp,
  doc: docProp,
}: {
  slug?: string;
  doc?: string;
} = {}) {
  const params = useParams();
  const { pathname } = useLocation();
  const short = shortCases[pathname];
  const slug = slugProp ?? params.slug ?? short?.slug;
  const docId = docProp ?? params.doc ?? short?.doc;
  const stageRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const dotsRef = useRef<HTMLElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const activeIndexRef = useRef(0);
  const visibleCountRef = useRef(0);
  const visibleRef = useRef<{ name: string }[]>([]);
  const jumpRef = useRef<(index: number) => void>(() => {});
  /** Wheel lock timestamp — shared so clicks and swipes don't fight. */
  const wheelLockUntilRef = useRef(0);
  const crossingTimerRef = useRef(0);
  /** Ignore scroll-spy briefly after a dot jump (collapsed continuous scroll). */
  const scrollSpyIgnoreUntilRef = useRef(0);
  const project = slug && slug in projects ? projects[slug as ProjectSlug] : null;
  const docs = project && 'docs' in project ? project.docs : [];
  const activeDoc = docs.find((item) => item.id === docId) ?? null;
  const isArchiveOverview = Boolean(
    project && 'tldr' in project && activeDoc && 'mode' in activeDoc && activeDoc.mode === 'overview',
  );
  const isTldrOverview = Boolean(project && 'tldr' in project && !activeDoc);
  const isReelView = !activeDoc || isArchiveOverview;
  const reelChapters = isArchiveOverview
    ? manufacturingArchiveChapters
    : project
      ? project.chapters
      : [];
  const video = project && 'video' in project ? project.video : null;
  const names = reelChapters.map((chapter) => chapter.name);
  const [videoOpen, setVideoOpen] = useState(false);
  const [activeName, setActiveName] = useState<string>(() => names[0] ?? '');
  const [pagesOpen, setPagesOpen] = useState(false);
  const [devMenuOpen, setDevMenuOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(() => {
    try {
      return localStorage.getItem('work.rail.v1') !== 'closed';
    } catch {
      return true;
    }
  });

  const visible = project && isReelView ? [...reelChapters] : [];
  const visibleKey = visible.map((chapter) => chapter.name).join('|');
  const active = Math.max(
    0,
    visible.findIndex((chapter) => chapter.name === activeName),
  );
  const activeChapter = visible[active];
  activeIndexRef.current = active;
  visibleCountRef.current = visible.length;
  visibleRef.current = visible;

  useEffect(() => {
    if (!project || !slug) return;
    setVideoOpen(false);
    setDevMenuOpen(Boolean(activeDoc));
    setPagesOpen(Boolean(activeDoc));
    const nextNames = reelChapters.map((chapter) => chapter.name);
    setActiveName(nextNames[0] ?? '');
  }, [slug, docId, isArchiveOverview]);

  /**
   * Story TL;DR wheel:
   * • Rail / dots → change slides (expanded) or scroll-spy target (collapsed)
   * • Expanded left → never advances slides
   * • Collapsed left → continuous reel scroll; nested panels (bay-rail) keep their wheel
   */
  useEffect(() => {
    if (!isTldrOverview) return;

    const DELTA_MIN = 10;
    const LOCK_MS = 480;
    const collapsed = !railOpen;

    const advanceFromWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      if (Math.abs(event.deltaY) < DELTA_MIN) return;
      const now = performance.now();
      if (now < wheelLockUntilRef.current) return;
      const next = activeIndexRef.current + (event.deltaY > 0 ? 1 : -1);
      if (next < 0 || next >= visibleCountRef.current) return;
      wheelLockUntilRef.current = Math.max(wheelLockUntilRef.current, now + LOCK_MS);
      jumpRef.current(next);
    };

    const onRailWheel = (event: WheelEvent) => {
      advanceFromWheel(event);
    };

    const onStageWheel = (event: WheelEvent) => {
      if (collapsed) {
        // Continuous scroll mode — never steal wheel from reel / bay-rail / map.
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };

    const stage = stageRef.current;
    const rail = railRef.current;
    const dots = dotsRef.current;
    rail?.addEventListener('wheel', onRailWheel, { passive: false, capture: true });
    dots?.addEventListener('wheel', onRailWheel, { passive: false, capture: true });
    stage?.addEventListener('wheel', onStageWheel, { passive: false });
    return () => {
      rail?.removeEventListener('wheel', onRailWheel, true);
      dots?.removeEventListener('wheel', onRailWheel, true);
      stage?.removeEventListener('wheel', onStageWheel);
    };
  }, [isTldrOverview, visibleKey, railOpen]);

  useEffect(() => {
    if (!isTldrOverview) return;
    prefetchInlineHtml(CASE_SRC);
  }, [isTldrOverview]);

  /** Collapsed: dots follow reel scroll — no veil, no remount flash. */
  useEffect(() => {
    if (!isTldrOverview || railOpen) return;
    const reel = reelRef.current;
    if (!reel) return;

    const syncFromScroll = () => {
      if (performance.now() < scrollSpyIgnoreUntilRef.current) return;
      const scenes = [...reel.querySelectorAll<HTMLElement>('.work-project-scene')];
      if (!scenes.length) return;
      const mid = reel.scrollTop + reel.clientHeight * 0.35;
      let best = 0;
      let bestDist = Infinity;
      scenes.forEach((scene, index) => {
        const top = scene.offsetTop;
        const center = top + Math.min(scene.offsetHeight, reel.clientHeight) * 0.35;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      const chapter = visibleRef.current[best];
      if (!chapter) return;
      if (best === activeIndexRef.current) return;
      activeIndexRef.current = best;
      setActiveName(chapter.name);
    };

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        syncFromScroll();
      });
    };

    reel.addEventListener('scroll', onScroll, { passive: true });
    syncFromScroll();
    return () => {
      reel.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, [isTldrOverview, railOpen, visibleKey]);

  useEffect(() => {
    if (!isTldrOverview) return;
    const t = window.setTimeout(() => {
      if (railOpen) {
        stageRef.current
          ?.querySelectorAll<HTMLElement>(
            '.work-project-scene.is-on .work-tldr-stage, .work-project-scene.is-on .work-project-inline-doc',
          )
          .forEach((node) => {
            node.scrollTop = 0;
          });
      }
      dotsRef.current
        ?.querySelector('button.is-active')
        ?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }, 120);
    return () => window.clearTimeout(t);
  }, [activeName, isTldrOverview, railOpen]);

  /** Entering collapsed mode: jump reel to the active scene once. */
  useEffect(() => {
    if (!isTldrOverview || railOpen) return;
    const reel = reelRef.current;
    if (!reel) return;
    const scene = reel.querySelectorAll<HTMLElement>('.work-project-scene')[activeIndexRef.current];
    if (!scene) return;
    scrollSpyIgnoreUntilRef.current = performance.now() + 400;
    scene.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [isTldrOverview, railOpen]);
  /**
   * Dot rail gravity — soft, one frame at a time.
   * Pill stays CSS-centered (top 50% / -50%). No pin-y — that was the vertical drift.
   * Collapsed right-edge capsule: scale only (no --dot-x) so dots stay centered + tips show.
   */
  useEffect(() => {
    if (!isTldrOverview) return;
    const nav = dotsRef.current;
    if (!nav) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;

    const collapsed = !railOpen;
    const RADIUS = 56;
    const MAX_X = collapsed ? 0 : 6;
    const MAX_SCALE = 0.55;

    let fieldRaf = 0;
    let lastY = 0;

    const clearDots = () => {
      nav.querySelectorAll<HTMLElement>('.work-project-dot').forEach((dot) => {
        dot.style.removeProperty('--dot-x');
        dot.style.removeProperty('--dot-scale');
      });
    };

    const clear = () => {
      window.cancelAnimationFrame(fieldRaf);
      fieldRaf = 0;
      clearDots();
      nav.classList.remove('is-field');
    };

    const visibleButtons = () =>
      [...nav.querySelectorAll<HTMLButtonElement>('button')].filter((btn) => {
        const rect = btn.getBoundingClientRect();
        return rect.height >= 4 && Number.parseFloat(getComputedStyle(btn).opacity) > 0.05;
      });

    const nearestButton = (clientY: number) => {
      let best: HTMLButtonElement | null = null;
      let bestDist = Infinity;
      for (const btn of visibleButtons()) {
        const rect = btn.getBoundingClientRect();
        const cy = rect.top + rect.height / 2;
        const dist = Math.abs(cy - clientY);
        if (dist < bestDist) {
          bestDist = dist;
          best = btn;
        }
      }
      return best;
    };

    const applyField = (y: number) => {
      nav.querySelectorAll<HTMLButtonElement>('button').forEach((btn) => {
        const dot = btn.querySelector<HTMLElement>('.work-project-dot');
        if (!dot) return;
        const rect = btn.getBoundingClientRect();
        if (rect.height < 4) {
          dot.style.setProperty('--dot-x', '0px');
          dot.style.setProperty('--dot-scale', '1');
          return;
        }
        const cy = rect.top + rect.height / 2;
        const t = Math.max(0, 1 - Math.abs(cy - y) / RADIUS);
        const g = t * t;
        dot.style.setProperty('--dot-x', `${(-g * MAX_X).toFixed(2)}px`);
        dot.style.setProperty('--dot-scale', `${(1 + g * MAX_SCALE).toFixed(3)}`);
      });
    };

    const onMove = (event: PointerEvent) => {
      nav.classList.add('is-field');
      lastY = event.clientY;
      if (fieldRaf) return;
      fieldRaf = window.requestAnimationFrame(() => {
        fieldRaf = 0;
        applyField(lastY);
      });
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('button')) return;
      const btn = nearestButton(event.clientY);
      if (!btn) return;
      event.preventDefault();
      btn.click();
    };

    nav.addEventListener('pointermove', onMove);
    nav.addEventListener('pointerleave', clear);
    nav.addEventListener('pointercancel', clear);
    nav.addEventListener('click', onClick);
    return () => {
      nav.removeEventListener('pointermove', onMove);
      nav.removeEventListener('pointerleave', clear);
      nav.removeEventListener('pointercancel', clear);
      nav.removeEventListener('click', onClick);
      clear();
    };
  }, [isTldrOverview, visibleKey, railOpen]);

  useEffect(() => {
    if (!videoOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setVideoOpen(false);
      playRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [videoOpen]);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) return;
    const node = pageRef.current;
    if (!node) return;
    const onMove = (event: PointerEvent) => {
      node.style.setProperty('--px', (event.clientX / window.innerWidth - 0.5).toFixed(3));
      node.style.setProperty('--py', (event.clientY / window.innerHeight - 0.5).toFixed(3));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const jump = (index: number) => {
    const chapter = visibleRef.current[index];
    if (!chapter) return;
    if (index === activeIndexRef.current) return;
    // Optimistic index so rapid clicks don't double-fire the same step.
    activeIndexRef.current = index;
    const reel = reelRef.current;
    if (!railOpen && reel) {
      // Collapsed: smooth scroll to the section — no veil / load flash.
      const scene = reel.querySelectorAll<HTMLElement>('.work-project-scene')[index];
      scrollSpyIgnoreUntilRef.current = performance.now() + 700;
      scene?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      setActiveName(chapter.name);
      return;
    }
    if (reel) {
      reel.classList.remove('is-crossing');
      void reel.offsetWidth;
      reel.classList.add('is-crossing');
      window.clearTimeout(crossingTimerRef.current);
      crossingTimerRef.current = window.setTimeout(() => {
        reel.classList.remove('is-crossing');
      }, 700);
    }
    setActiveName(chapter.name);
  };
  jumpRef.current = jump;

  const jumpFromControl = (index: number) => {
    wheelLockUntilRef.current = Math.max(wheelLockUntilRef.current, performance.now() + 320);
    jumpRef.current(index);
  };

  if (slug === 'nile') return <Navigate to="/work/illumine" replace />;
  if (slug === 'mountfinder' && !docId) return <Navigate to="/work/mountfinder/case" replace />;
  if (!project) return <Navigate to="/" replace />;
  if (docId && !activeDoc) return <Navigate to={`/work/${slug}`} replace />;

  const showDocShell = Boolean(activeDoc && !isArchiveOverview);

  const showDots = isTldrOverview || project.chapters.some((chapter) => 'bake' in chapter);
  const dotsNav = showDots ? (
    <nav ref={dotsRef} className="work-project-dots is-expanded" aria-label="Project sections">
      {visible.map((chapter, index) => (
        <button
          key={chapter.name}
          type="button"
          className={index === active ? 'is-active' : undefined}
          aria-current={index === active ? 'true' : undefined}
          aria-label={chapter.name}
          title={chapter.name}
          data-tip={chapter.name}
          onClick={() => jumpFromControl(index)}
        >
          <span className="work-project-dot" aria-hidden="true" />
          <span className="work-project-dot-tip">{chapter.name}</span>
        </button>
      ))}
    </nav>
  ) : null;

  return (
    <div
      className={[
        'work-project',
        showDocShell ? 'is-doc' : '',
        isTldrOverview ? 'is-tldr' : '',
        isTldrOverview ? 'is-reel' : '',
        railOpen ? '' : 'is-rail-collapsed',
      ]
        .filter(Boolean)
        .join(' ')}
      ref={pageRef}
    >
      <Nav variant="inner" />
      <div className="work-project-stage" ref={stageRef}>
        {showDocShell && activeDoc && 'mode' in activeDoc && activeDoc.mode === 'playbook' ? (
          <div className="work-project-doc-host" title={activeDoc.label}>
            <SeatPlantFlowMap />
          </div>
        ) : showDocShell && activeDoc && 'mode' in activeDoc && activeDoc.mode === 'iframe' ? (
          <iframe className="work-project-doc" title={activeDoc.label} src={activeDoc.src} />
        ) : showDocShell && activeDoc && 'src' in activeDoc && activeDoc.src ? (
          <InlineHtmlDoc src={activeDoc.src} title={activeDoc.label} />
        ) : (
        <div className="work-project-reel" ref={reelRef}>
          {visible.map((chapter, index) => {
            const on = index === active;
            /*
             * Warm ±2 only — mounting every bake at once collided on #plant / #flowStage
             * and left the map + decisions canvas empty. Scroll-spy advances `active`
             * so neighbors mount as you scroll.
             */
            const warm = Math.abs(index - active) <= 2;
            const cover = chapter.name === reelChapters[0]?.name;
            const slide = isTldrOverview ? manufacturingTldrByName.get(chapter.name) : undefined;
            const tldrBody = Boolean(slide && slide.stage !== 'cover');
            return (
              <div className={on ? 'work-project-scene is-on' : 'work-project-scene'} key={chapter.name}>
                {'image' in chapter ? (
                  <img className="work-project-board" src={chapter.image} alt="" />
                ) : cover ? (
                  <FadeKeep on={on} warm={warm}>
                    <div className="work-project-shift">
                      <div className={'flip' in project ? 'work-project-frame is-flip' : 'work-project-frame'}>
                        <img className="work-project-still" src={project.image} alt={project.alt} />
                      </div>
                    </div>
                    <h1>{project.title}</h1>
                    {video && (
                      <button
                        ref={playRef}
                        type="button"
                        className="work-project-play"
                        onClick={() => setVideoOpen(true)}
                      >
                        <span className="work-project-play-mark">
                          <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path
                              d="M6.2 4.4 15.4 10 6.2 15.6Z"
                              fill="currentColor"
                              stroke="currentColor"
                              strokeWidth="2.6"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                        <span className="work-project-play-label">
                          <span className="work-project-play-shine">Play demo video</span>
                        </span>
                      </button>
                    )}
                  </FadeKeep>
                ) : tldrBody && slide ? (
                  <FadeKeep on={on} warm={warm}>
                    <TldrStage slide={slide} showCopy={!railOpen} />
                  </FadeKeep>
                ) : 'bake' in chapter ? (
                  <FadeKeep on={on} warm={warm}>
                    <div className="work-tldr-stage work-tldr-stage--bake" aria-label={chapter.name}>
                      <InlineHtmlDoc
                        src={chapter.bake.src}
                        title={chapter.name}
                        select={`[data-id="${chapter.bake.id}"]`}
                      />
                    </div>
                  </FadeKeep>
                ) : (
                  <FadeKeep on={on} warm={warm}>
                    <div className="work-project-shift">
                      <div className={'flip' in project ? 'work-project-frame is-flip' : 'work-project-frame'}>
                        <img className="work-project-still" src={project.image} alt="" />
                      </div>
                    </div>
                    <p className="work-project-scene-label">{chapter.name}</p>
                  </FadeKeep>
                )}
              </div>
            );
          })}
        </div>
        )}
      </div>
      {!railOpen ? (
        <div className="work-project-edge-nav is-collapsed">
          {dotsNav}
          <button
            type="button"
            className="work-project-rail-expand"
            aria-label="Expand to read more"
            title="Expand to read more"
            data-tip="Expand to read more"
            onClick={() => {
              setRailOpen(true);
              try {
                localStorage.setItem('work.rail.v1', 'open');
              } catch {
                /* ignore */
              }
            }}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M12.5 4.5 7 10l5.5 5.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="work-project-edge-tip">Expand to read more</span>
          </button>
        </div>
      ) : null}
      {railOpen ? (
        <button
          type="button"
          className="work-project-rail-collapse"
          aria-label="Collapse"
          title="Collapse"
          data-tip="Collapse"
          onClick={() => {
            setRailOpen(false);
            setDevMenuOpen(false);
            try {
              localStorage.setItem('work.rail.v1', 'closed');
            } catch {
              /* ignore */
            }
          }}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M7.5 4.5 13 10l-5.5 5.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="work-project-edge-tip">Collapse</span>
        </button>
      ) : null}
      <aside className="work-project-rail" ref={railRef} hidden={!railOpen} aria-hidden={!railOpen}>
        <div className="work-project-rail-head">
          <div className="work-project-rail-brand">
            <p className={'tile' in project ? 'work-project-client is-tile' : 'work-project-client'}>
              <img src={project.logo} alt={project.client === 'QAD' ? project.client : ''} />
              {project.client !== 'QAD' && <span>{project.client}</span>}
            </p>
          </div>
          {docs.length > 0 && (
            <div className="work-project-dev-menu">
              <button
                type="button"
                className={devMenuOpen || activeDoc ? 'work-project-dev-menu-btn is-open' : 'work-project-dev-menu-btn'}
                aria-expanded={devMenuOpen || Boolean(activeDoc)}
                aria-controls={`work-dev-menu-${slug}`}
                aria-label="Dev pages menu"
                title="Dev pages menu"
                data-tip="Dev pages menu"
                onClick={() => setDevMenuOpen((open) => !open)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    d="M4.5 6.5h11M4.5 10h11M4.5 13.5h11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              {(devMenuOpen || activeDoc) && (
                <nav className="work-project-doc-links" id={`work-dev-menu-${slug}`} aria-label="Case pages">
                  <Link
                    to={`/work/${slug}`}
                    className={
                      isTldrOverview || (!activeDoc && !('tldr' in project))
                        ? 'work-project-case-study is-here'
                        : 'work-project-case-study'
                    }
                    aria-current={isTldrOverview || (!activeDoc && !('tldr' in project)) ? 'page' : undefined}
                    title={'tldr' in project ? 'Story' : 'Overview'}
                    aria-label={'tldr' in project ? 'Story' : 'Overview'}
                    data-tip={'tldr' in project ? 'Story' : 'Overview'}
                  >
                    <RailIcon name="overview" />
                    <span className="work-project-rail-label">
                      {'tldr' in project ? 'Story' : 'Overview'}
                    </span>
                    <span className="work-project-rail-tip">
                      {'tldr' in project ? 'Story' : 'Overview'}
                    </span>
                  </Link>
                  {'tldr' in project ? (
                    <div className={pagesOpen || activeDoc ? 'work-project-pages is-open' : 'work-project-pages'}>
                      <button
                        type="button"
                        className={activeDoc ? 'work-project-case-study is-here' : 'work-project-case-study'}
                        aria-expanded={pagesOpen || Boolean(activeDoc)}
                        aria-controls={`work-pages-${slug}`}
                        aria-label="Pages"
                        title="Pages"
                        data-tip="Pages"
                        onClick={() => setPagesOpen((open) => !open)}
                      >
                        <RailIcon name="archive" />
                        <span className="work-project-rail-label">Pages</span>
                        <span className="work-project-rail-tip">Pages</span>
                      </button>
                      {(pagesOpen || activeDoc) && (
                        <div className="work-project-pages-list" id={`work-pages-${slug}`}>
                          {docs.map((item) => {
                            const here = activeDoc?.id === item.id;
                            const artifact = 'artifact' in item && item.artifact;
                            const pinned = 'pin' in item && item.pin;
                            const base = artifact ? 'work-project-artifact' : 'work-project-case-study';
                            return (
                              <Link
                                key={item.id}
                                to={`/work/${slug}/${item.id}`}
                                className={[base, here ? 'is-here' : '', pinned ? 'is-pin' : '']
                                  .filter(Boolean)
                                  .join(' ')}
                                aria-current={here ? 'page' : undefined}
                                aria-label={item.label}
                                title={item.label}
                                data-tip={item.label}
                              >
                                <RailIcon name={artifact ? 'artifact' : item.id} />
                                {artifact ? <span className="work-project-artifact-mark">Artifact</span> : null}
                                {pinned ? <span className="work-project-pin-mark">Always</span> : null}
                                <span className="work-project-rail-label">{item.label}</span>
                                <span className="work-project-rail-tip">{item.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ) : (
                    docs.map((item) => {
                      const here = activeDoc?.id === item.id;
                      const artifact = 'artifact' in item && item.artifact;
                      const pinned = 'pin' in item && item.pin;
                      const base = artifact ? 'work-project-artifact' : 'work-project-case-study';
                      return (
                        <Link
                          key={item.id}
                          to={`/work/${slug}/${item.id}`}
                          className={[base, here ? 'is-here' : '', pinned ? 'is-pin' : '']
                            .filter(Boolean)
                            .join(' ')}
                          aria-current={here ? 'page' : undefined}
                          aria-label={item.label}
                          title={item.label}
                          data-tip={item.label}
                        >
                          <RailIcon name={artifact ? 'artifact' : item.id} />
                          {artifact ? <span className="work-project-artifact-mark">Artifact</span> : null}
                          {pinned ? <span className="work-project-pin-mark">Always</span> : null}
                          <span className="work-project-rail-label">{item.label}</span>
                          <span className="work-project-rail-tip">{item.label}</span>
                        </Link>
                      );
                    })
                  )}
                </nav>
              )}
            </div>
          )}
        </div>
        <div className="work-project-rail-scroll">
          {showDocShell && activeDoc ? (
            <section className="work-project-section">
              <h2>{activeDoc.label}</h2>
              <p>{activeDoc.note}</p>
            </section>
          ) : (
            <>
              <div className="work-project-reel-stack">
                {activeChapter ? (
                  <section
                    className="work-project-section is-on"
                    data-chapter={activeChapter.name}
                    key={activeChapter.name}
                  >
                    <div className="work-project-section-copy">
                      <h2>{activeChapter.name}</h2>
                      {'title' in activeChapter ? (
                        <>
                          <p className="work-project-section-title">{activeChapter.title}</p>
                          <p className="work-project-section-role">{activeChapter.role}</p>
                          <p className="work-project-section-label">Objectives</p>
                          <ul>
                            {activeChapter.points.map((point, pointIndex) => (
                              <li className={pointIndex === 0 ? 'is-lead' : undefined} key={point}>
                                {point}
                              </li>
                            ))}
                          </ul>
                          <p className="work-project-section-note">{activeChapter.note}</p>
                        </>
                      ) : (
                        <CopyBlocks text={activeChapter.copy} />
                      )}
                    </div>
                  </section>
                ) : null}
              </div>
              {isTldrOverview ? (
                <>
                  <nav className="work-project-slide-nav" aria-label="Slide controls">
                    <button
                      type="button"
                      className="work-project-slide-nav-btn"
                      aria-label="Previous"
                      title="Previous"
                      data-tip="Previous"
                      disabled={active <= 0}
                      onClick={() => jumpFromControl(activeIndexRef.current - 1)}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path
                          d="M12.5 4.5 7 10l5.5 5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      className="work-project-slide-nav-btn"
                      aria-label="Next"
                      title="Next"
                      data-tip="Next"
                      disabled={active >= visible.length - 1}
                      onClick={() => jumpFromControl(activeIndexRef.current + 1)}
                    >
                      <span>Next</span>
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path
                          d="M7.5 4.5 13 10l-5.5 5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </nav>
                  <div className="work-project-slide-nav-foot" aria-hidden="true" />
                </>
              ) : null}
            </>
          )}
        </div>
        {railOpen ? dotsNav : null}
      </aside>
      {videoOpen && video && (
        <div
          className="work-project-player"
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} video`}
          onClick={() => {
            setVideoOpen(false);
            playRef.current?.focus();
          }}
        >
          <button
            ref={closeRef}
            type="button"
            className="work-project-player-close"
            aria-label="Close video"
            onClick={(event) => {
              event.stopPropagation();
              setVideoOpen(false);
              playRef.current?.focus();
            }}
          >
            Close
          </button>
          <div className="work-project-player-frame" onClick={(event) => event.stopPropagation()}>
            <iframe
              src={`${video}?autoplay=1&rel=0&playsinline=1`}
              title={`${project.title} video`}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      )}
    </div>
  );
}
