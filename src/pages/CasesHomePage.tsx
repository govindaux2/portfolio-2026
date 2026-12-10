import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { CoverActions, HeroIdentity } from '../components/Hero';
import { casesHomeFrag } from '../components/gl/shaders';
import './cases-home.css';

const ShaderPlane = lazy(() => import('../components/gl/ShaderPlane'));

const cases = [
  {
    id: 'manufacturing',
    to: '/mi',
    name: 'Manufacturing Intelligence',
    title: 'World’s first federated manufacturing intelligence layer',
    category: 'QAD',
    year: '2026',
    summary:
      'QAD | Redzone’s Manufacturing Intelligence is a domain-specific AI layer that transforms traditional manufacturing software from passive systems of record into proactive systems of action. By uniting Adaptive ERP, Redzone Connected Workforce, supply chain data, and ChampionAI, it connects factory-floor signals with top-floor business context to spot issues early and recommend next steps.',
    services: ['Manufacturing AI', 'Supply delay use case', 'Desktop'],
    visual: 'Manufacturing cover, the plant floor behind the case title.',
  },
  {
    id: 'ndla',
    to: '/ndla',
    name: 'NDLA - Credit',
    title: 'Express process for new\ncredit applications',
    category: 'Wells Fargo',
    year: '2025',
    summary:
      'The NDLA Wells Fargo Credit Line Increase (CLI) application is built around express processing, turning what used to be a slow, call-center-dependent task into a near-instant digital experience.',
    services: ['Banking', 'Credit applications', 'Web responsive'],
    visual: 'NDLA cover, with the silk wash behind it.',
  },
  {
    id: 'illumine',
    to: '/kc',
    name: 'KynderConnect',
    title: 'Recording Daily routines with ease',
    category: 'Illumine',
    year: '@ Neudesic',
    summary:
      'A childcare app that allows childminders to record daily routines with ease and share them with parents on time.',
    services: ['Childcare', 'Ed-Tech', 'Mobile app'],
    visual: 'KynderConnect cover, with the thermal wash behind it.',
  },
] as const;

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M3 13 13 3M6 3h7v7"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const COVER_W = 1680;
const COVER_H = 1100;

const COVER_POS: Record<(typeof cases)[number]['id'], { x: number; y: number; zoom: number }> = {
  illumine: { x: 0.5, y: 0.5, zoom: 1 },
  ndla: { x: 0.5, y: 0.5, zoom: 1.16 },
  manufacturing: { x: 0.58, y: 0.4, zoom: 1 },
};

function CaseVisual({
  to,
  label,
}: {
  to: string;
  label: string;
}) {
  return (
      <iframe
      className="fph-cover-frame"
      src={`${to}?thumb=1`}
      title={label}
      tabIndex={-1}
      width={COVER_W}
      height={COVER_H}
      loading="eager"
    />
  );
}

function CoverPane({
  project,
  box,
  on,
}: {
  project: (typeof cases)[number];
  box: { w: number; h: number };
  on: boolean;
}) {
  const pos = COVER_POS[project.id];
  const scale = box.w && box.h ? Math.max(box.w / COVER_W, box.h / COVER_H) * pos.zoom : 0;
  const x = (box.w - COVER_W * scale) * pos.x;
  const y = (box.h - COVER_H * scale) * pos.y;

  return (
    <div className={['fph-visual-pane', on && 'is-on'].filter(Boolean).join(' ')} aria-hidden={!on}>
      <div
        className={['fph-world', project.id === 'ndla' && 'is-ndla', project.id === 'illumine' && 'is-illumine']
          .filter(Boolean)
          .join(' ')}
        role="img"
        aria-label={on ? project.visual : undefined}
        style={{
          width: COVER_W,
          height: COVER_H,
          transform: `translate(${x}px, ${y}px) scale(${scale})`,
        }}
      >
        <div className="fph-parallax">
          <CaseVisual to={project.to} label={project.visual} />
        </div>
      </div>
    </div>
  );
}

function SlideCover({
  project,
  live,
}: {
  project: (typeof cases)[number];
  live: boolean;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sync = () => setBox({ w: stage.clientWidth, h: stage.clientHeight });
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={stageRef}
      className={['fph-visual', project.id === 'manufacturing' && 'is-manufacturing'].filter(Boolean).join(' ')}
    >
      {live ? <CoverPane project={project} box={box} on /> : null}
    </div>
  );
}

export function CasesHomePage() {
  const baseId = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const [active, setActive] = useState(0);
  const [dockActions, setDockActions] = useState(false);
  const [phone, setPhone] = useState(false);
  const [warmed, setWarmed] = useState(() => new Set<(typeof cases)[number]['id']>([cases[0].id]));
  const reelRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    id: number;
    locked: boolean;
  } | null>(null);
  const skipClick = useRef(false);
  const wheelAt = useRef(0);
  activeRef.current = active;

  useEffect(() => {
    setWarmed((prev) => {
      const next = new Set(prev);
      next.add(cases[active].id);
      if (cases[active - 1]) next.add(cases[active - 1].id);
      if (cases[active + 1]) next.add(cases[active + 1].id);
      return next.size === prev.size ? prev : next;
    });
    const timer = window.setTimeout(() => {
      setWarmed(new Set(cases.map((item) => item.id)));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [active]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 760px)');
    const sync = () => setPhone(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const tiltCover = (event: PointerEvent<HTMLElement>) => {
    if (drag.current?.locked) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      '--px',
      (((event.clientX - box.left) / box.width) * 2 - 1).toFixed(3),
    );
    event.currentTarget.style.setProperty(
      '--py',
      (((event.clientY - box.top) / box.height) * 2 - 1).toFixed(3),
    );
  };

  const resetTilt = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty('--px', '0');
    event.currentTarget.style.setProperty('--py', '0');
  };
  useEffect(() => {
    const id = 'mfg-v2-font';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    const prev = document.title;
    document.title = 'Govinda · Recent cases';
    const token = window.setTimeout(() => {
      void import('./NdlaV2Page');
      void import('./ManufacturingV2Page');
      void import('./IllumineV2Page');
    }, 280);
    return () => {
      document.title = prev;
      window.clearTimeout(token);
    };
  }, []);

  useEffect(() => {
    const actions = document.querySelector('.cases-cover-aside .hero-actions');
    if (!actions) return;
    const mobile = window.matchMedia('(max-width: 760px)');
    const sync = (visible: boolean) => {
      setDockActions(mobile.matches && !visible);
    };
    const io = new IntersectionObserver(
      ([entry]) => sync(Boolean(entry?.isIntersecting)),
      { rootMargin: '-72px 0px 0px 0px', threshold: 0 },
    );
    io.observe(actions);
    const onMode = () => {
      if (!mobile.matches) setDockActions(false);
    };
    mobile.addEventListener('change', onMode);
    return () => {
      io.disconnect();
      mobile.removeEventListener('change', onMode);
    };
  }, []);

  const show = (index: number) => {
    const changed = index !== activeRef.current;
    const reel = reelRef.current;
    if (reel) {
      reel.classList.remove('is-drag');
      void reel.offsetWidth;
      reel.style.setProperty('--slide', String(index));
      reel.style.setProperty('--drag', '0px');
    }
    setActive(index);
    if (changed && window.matchMedia('(max-width: 760px)').matches) {
      const stick = stickRef.current;
      const cover = reel?.parentElement;
      if (stick && cover) {
        const top = cover.getBoundingClientRect().top;
        const edge = stick.getBoundingClientRect().bottom;
        if (top < edge - 1) {
          const delta = top - edge;
          let scroller: HTMLElement | null = cover.parentElement;
          while (scroller) {
            const style = getComputedStyle(scroller);
            if (/(auto|scroll)/.test(style.overflowY) && scroller.scrollHeight > scroller.clientHeight) break;
            scroller = scroller.parentElement;
          }
          if (scroller) scroller.scrollTop += delta;
          else window.scrollBy({ top: delta, behavior: 'instant' });
        }
      }
    }
    const tab = tabs.current[index];
    const scroller = tab?.parentElement;
    if (tab && scroller) {
      const left = tab.offsetLeft - 8;
      scroller.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  };

  const onSwipeDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      t: performance.now(),
      id: event.pointerId,
      locked: false,
    };
  };

  const onSwipeMove = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.locked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) <= Math.abs(dy)) {
        drag.current = null;
        return;
      }
      start.locked = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      reelRef.current?.classList.add('is-drag');
    }
    const width = reelRef.current?.parentElement?.clientWidth ?? 1;
    const index = activeRef.current;
    let pull = dx;
    if ((index === 0 && pull > 0) || (index === cases.length - 1 && pull < 0)) pull *= 0.32;
    pull = Math.max(-width, Math.min(width, pull));
    reelRef.current?.style.setProperty('--drag', `${pull}px`);
  };

  const onSwipeUp = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start?.locked || start.id !== event.pointerId) return;
    skipClick.current = true;
    const dx = event.clientX - start.x;
    const velocity = dx / Math.max(16, performance.now() - start.t);
    const width = reelRef.current?.parentElement?.clientWidth ?? 1;
    let next = activeRef.current;
    if ((dx < -width * 0.16 || velocity < -0.55) && next < cases.length - 1) next += 1;
    else if ((dx > width * 0.16 || velocity > 0.55) && next > 0) next -= 1;
    show(next);
  };

  const onPanelClick = (event: MouseEvent<HTMLElement>) => {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onPanelWheel = (event: WheelEvent<HTMLElement>) => {
    if (drag.current?.locked) return;
    if (Math.abs(event.deltaX) < 16 || Math.abs(event.deltaX) < Math.abs(event.deltaY) * 1.4) return;
    const now = performance.now();
    if (now < wheelAt.current) return;
    wheelAt.current = now + 680;
    const dir = event.deltaX > 0 ? 1 : -1;
    const next = Math.min(cases.length - 1, Math.max(0, activeRef.current + dir));
    if (next !== activeRef.current) show(next);
  };

  return (
    <>
      <div className="cases-home">
        <header className={['cases-bar', dockActions && 'is-docked'].filter(Boolean).join(' ')}>
          <span className="cases-mark">Govinda</span>
          <CoverActions className="cases-bar-actions" />
        </header>
        <main className="cases-main">
          <section className="hero cases-identity" aria-label="Govinda">
            <div className="cases-page-wash" aria-hidden="true">
              <Suspense fallback={null}>
                <ShaderPlane frag={casesHomeFrag} className="cases-cover-gl" dpr={[1, 1.25]} />
              </Suspense>
            </div>
            <HeroIdentity connect />
            <p className="cases-scroll">
              <span>Scroll</span>
              <i aria-hidden="true" />
            </p>
          </section>
          <section className="fph" aria-label="My works">
            <div className="fph-stick" ref={stickRef}>
            <h2 className="fph-title">My works</h2>
            <div className="fph-tabs-row">
            <button
              type="button"
              className="fph-tabs-back"
              aria-label="Previous project"
              title="Previous project"
              data-tip="Previous project"
              disabled={active === 0}
              onClick={() => show(active - 1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M10 3.2 5.2 8 10 12.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="fph-tabs" role="tablist" aria-label="Featured projects">
              {cases.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.id}
                    ref={(node) => {
                      tabs.current[index] = node;
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${index}`}
                    aria-controls={`${baseId}-panel`}
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => show(index)}
                    onKeyDown={(event) => {
                      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
                      event.preventDefault();
                      const next =
                        event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? cases.length - 1
                            : (index + (event.key === 'ArrowRight' ? 1 : -1) + cases.length) %
                              cases.length;
                      show(next);
                      tabs.current[next]?.focus();
                    }}
                  >
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    {item.name}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="fph-tabs-next"
              aria-label="Next project"
              title="Next project"
              data-tip="Next project"
              disabled={active >= cases.length - 1}
              onClick={() => show(active + 1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M6 3.2 10.8 8 6 12.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            </div>
            </div>
            <div
              className="fph-reel-clip"
              id={`${baseId}-panel`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-${active}`}
              onPointerDown={onSwipeDown}
              onPointerUp={onSwipeUp}
              onPointerCancel={() => {
                if (drag.current?.locked) show(activeRef.current);
                drag.current = null;
              }}
              onClickCapture={onPanelClick}
              onWheel={onPanelWheel}
              onPointerMove={(event) => {
                onSwipeMove(event);
                tiltCover(event);
              }}
              onPointerLeave={resetTilt}
            >
              <div ref={reelRef} className="fph-reel" style={{ ['--slide' as string]: active }}>
                {cases.map((item, index) => {
                  const deskOnly = phone && item.id === 'ndla';
                  return (
                  <article
                    key={item.id}
                    className={['fph-panel', deskOnly && 'is-desk'].filter(Boolean).join(' ')}
                    inert={index === active ? undefined : true}
                    aria-hidden={index !== active}
                  >
                    {deskOnly ? (
                      <div className="fph-visual-link">
                        <SlideCover project={item} live={warmed.has(item.id)} />
                      </div>
                    ) : (
                      <Link
                        className="fph-visual-link"
                        to={item.to}
                        viewTransition
                        aria-label={`Explore ${item.name}`}
                      >
                        <SlideCover project={item} live={warmed.has(item.id)} />
                      </Link>
                    )}
                    <div className="fph-info">
                      <p className="fph-meta">
                        <span>{item.category}</span>
                        <span aria-hidden="true">/</span>
                        <span>{item.year}</span>
                      </p>
                      <h3>
                        {deskOnly ? (
                          item.title
                        ) : (
                          <Link to={item.to} viewTransition>
                            {item.title}
                          </Link>
                        )}
                      </h3>
                      <p className="fph-summary">{item.summary}</p>
                      <ul className="fph-services" aria-label="What this chapter covers">
                        {item.services.map((service) => (
                          <li key={service}>{service}</li>
                        ))}
                      </ul>
                      {phone && item.id === 'ndla' ? (
                        <p className="fph-go-block">
                          <button type="button" className="fph-go" disabled>
                            Explore case study
                            <Arrow />
                          </button>
                          <span>Works on desktop</span>
                        </p>
                      ) : (
                        <Link className="fph-go" to={item.to} viewTransition>
                          Explore case study
                          <Arrow />
                        </Link>
                      )}
                    </div>
                  </article>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
