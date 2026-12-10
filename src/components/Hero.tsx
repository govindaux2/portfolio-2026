import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { heroFrag } from './gl/shaders';
import '../pages/work-project.css';

const ShaderPlane = lazy(() => import('./gl/ShaderPlane'));

const employers = [
  { name: 'Divami', src: '/logos/divami.svg', light: '/logos/divami-light.svg' },
  { name: 'Wells Fargo', src: '/logos/wells-fargo.svg', tile: true },
  { name: 'Neudesic, IBM', src: '/logos/neudesic-ibm.svg', light: '/logos/neudesic-ibm-light.svg' },
  { name: 'Trelleborg', src: '/logos/trelleborg.svg', light: '/logos/trelleborg-light.svg' },
  { name: 'EntLogics', src: '/logos/entlogics.svg', light: '/logos/entlogics-light.svg' },
  { name: 'QAD', src: '/logos/qad.svg' },
  { name: 'SSP Worldwide', src: '/logos/ssp.svg', light: '/logos/ssp-light.svg' },
] as const;

function EmployerMarks({ hidden = false, light = false }: { hidden?: boolean; light?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined}>
      {employers.map((company) => (
        <li key={company.name}>
          <img
            className={'tile' in company ? 'is-tile' : undefined}
            src={light && 'light' in company ? company.light : company.src}
            alt={hidden ? '' : company.name}
          />
          <span className="hero-logo-tip">{company.name}</span>
        </li>
      ))}
    </ul>
  );
}

const archiveProjects = [
  {
    name: 'Manufacturing Intelligence',
    lines: ['Manufacturing', 'Intelligence'],
    image: '/work/manufacturing.jpg?v=8',
    alt: 'A manufacturing worker holding a tablet and talking with an AI, over a factory traced in red',
    logo: '/logos/qad.svg',
    logoAlt: 'QAD',
    to: '/work/manufacturing',
    video: 'https://www.youtube-nocookie.com/embed/1OZxW5licUI',
    ai: true,
  },
  {
    name: 'Illumine AI Assistant',
    lines: ['Illumine AI', 'Assistant'],
    image: '/work/illumine.jpg?v=15',
    alt: 'A teacher with a phone, sitting with young children in a preschool',
    logo: '/logos/illumine.svg',
    logoAlt: 'Illumine',
    flip: true,
    to: '/work/illumine',
    ai: true,
  },
  {
    name: 'Small Business Banking on Mobile.',
    lines: ['Small Business', 'Banking on Mobile.'],
    image: '/work/banking.jpg?v=6',
    alt: 'A smiling customer looking at her phone over a banking desk',
    logo: '/logos/wells-fargo.svg',
    logoAlt: 'Wells Fargo',
    tile: true,
    flip: true,
    to: '/work/banking',
  },
] as const;

const setProjects = [
  { ...archiveProjects[0], to: '/manufacturing' },
  { ...archiveProjects[2], to: '/banking' },
  {
    name: 'MountFinder Pro',
    lines: ['MountFinder', 'Pro'] as const,
    image: '/preview/mountfinder/cover.png',
    alt: 'MountFinder Pro on a phone and a laptop, showing anti-vibration mounts',
    logo: '/logos/trelleborg.svg',
    logoAlt: 'Trelleborg',
    to: '/mountfinder',
  },
  { ...archiveProjects[1], to: '/illumine' },
];

export function CoverActions({ className }: { className?: string }) {
  return (
    <div className={className ?? 'hero-actions'}>
      <a
        className="is-resume"
        href="/resume/samavedam-govinda-resume.docx"
        download="UX Product Designer Resume — Samavedam Govinda.docx"
        aria-label="Download Resume"
        title="Download Resume"
        data-tip="Download Resume"
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path
            d="M8 2.5v8M5 8.5 8 11.5 11 8.5M3.5 13.5h9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Download Resume
      </a>
      <a
        className="is-chat"
        href="https://www.linkedin.com/in/sgovinda/"
        target="_blank"
        rel="noreferrer"
        aria-label="Let’s chat"
        title="Let’s chat"
        data-tip="Let’s chat"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0zM7.12 20.45H3.56V9h3.56v11.45zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28z"
          />
        </svg>
        Let’s chat
      </a>
    </div>
  );
}

export function HeroIdentity({ connect = false }: { connect?: boolean } = {}) {
  const logosRef = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');

  useEffect(() => {
    const el = document.documentElement;
    const sync = () => setLight(el.dataset.theme === 'light');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(el, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const box = logosRef.current;
    if (!box) return;
    const track = box.querySelector<HTMLElement>('.hero-logos-track');
    const items = [...box.querySelectorAll<HTMLElement>('li')];
    if (!track || items.length === 0) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let centers: number[] = [];
    let width = 0;
    let frame = 0;
    let running = false;

    const measure = () => {
      width = box.clientWidth;
      centers = items.map((item) => item.offsetLeft + item.offsetWidth / 2);
    };

    const paint = () => {
      const shift = new DOMMatrix(getComputedStyle(track).transform).m41;
      const half = width / 2 || 1;
      items.forEach((item, index) => {
        const img = item.querySelector('img');
        if (!img) return;
        const x = centers[index] + shift;
        const dist = Math.abs(x - half) / half;
        const t = Math.min(1, Math.max(0, (dist - 0.22) / 0.78));
        img.style.setProperty('--logo-s', (1 - t * 0.32).toFixed(3));
        img.style.setProperty('--logo-o', (1 - t * 0.55).toFixed(3));
        img.style.setProperty('--logo-origin', x < half ? 'right' : 'left');
      });
    };

    const tick = () => {
      if (!running) return;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (reduce.matches || document.hidden) return;
      if (running) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    let manual: number | null = null;
    let duration = 36;
    let dragX = 0;
    let dragging = false;
    let pending = false;

    const halfWidth = () => track.scrollWidth / 2 || 1;

    const wrapShift = (value: number) => {
      const half = halfWidth();
      let next = value % half;
      if (next > 0) next -= half;
      return next;
    };

    const hold = () => {
      if (manual !== null || reduce.matches) return;
      duration = parseFloat(getComputedStyle(track).animationDuration) || 36;
      manual = new DOMMatrix(getComputedStyle(track).transform).m41 || 0;
      track.style.animation = 'none';
      track.style.transform = `translate3d(${manual}px, 0, 0)`;
    };

    const nudge = (delta: number) => {
      if (reduce.matches) return;
      hold();
      if (manual === null) return;
      manual = wrapShift(manual + delta);
      track.style.transform = `translate3d(${manual}px, 0, 0)`;
    };

    const release = () => {
      if (manual === null) return;
      const half = halfWidth();
      const progress = ((-manual % half) + half) % half / half;
      manual = null;
      dragging = false;
      box.classList.remove('is-dragging');
      track.style.transform = '';
      track.style.animation = '';
      track.style.animationDelay = `${-progress * duration}s`;
    };

    const onWheel = (event: WheelEvent) => {
      if (reduce.matches) return;
      event.preventDefault();
      let delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (event.deltaMode === 1) delta *= 16;
      if (event.deltaMode === 2) delta *= width || box.clientWidth;
      nudge(-delta);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (reduce.matches || event.button !== 0) return;
      pending = true;
      dragX = event.clientX;
      box.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging && !pending) return;
      const dx = event.clientX - dragX;
      if (!dragging) {
        if (Math.abs(dx) < 4) return;
        dragging = true;
        box.classList.add('is-dragging');
      }
      dragX = event.clientX;
      nudge(dx);
    };

    const onPointerUp = () => {
      pending = false;
      dragging = false;
      box.classList.remove('is-dragging');
      if (!box.matches(':hover')) release();
    };

    const onLeave = () => {
      if (dragging) return;
      release();
    };

    measure();
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });
    observer.observe(box);
    const onResize = () => measure();
    const onHide = () => {
      if (document.hidden) stop();
      else start();
    };
    box.addEventListener('wheel', onWheel, { passive: false });
    box.addEventListener('pointerdown', onPointerDown);
    box.addEventListener('pointermove', onPointerMove);
    box.addEventListener('pointerup', onPointerUp);
    box.addEventListener('pointercancel', onPointerUp);
    box.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      stop();
      observer.disconnect();
      box.removeEventListener('wheel', onWheel);
      box.removeEventListener('pointerdown', onPointerDown);
      box.removeEventListener('pointermove', onPointerMove);
      box.removeEventListener('pointerup', onPointerUp);
      box.removeEventListener('pointercancel', onPointerUp);
      box.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  const logos = (
    <div className="hero-logos" ref={logosRef}>
      <div className="hero-logos-track">
        <EmployerMarks light={light} />
        <EmployerMarks hidden light={light} />
      </div>
    </div>
  );

  if (connect) {
    return (
      <div className="hero-id cases-cover">
        <h1>
          <span className="line">
            <span>Govinda</span>
          </span>
        </h1>
        <dl className="cases-cover-meta">
          <div>
            <dd>
              <span className="hit">Product Design Lead (6 yrs exp)</span>
              <span>At Divami Design Labs, Hyderabad.</span>
            </dd>
          </div>
        </dl>
        {logos}
        <div className="cases-cover-aside">
          <CoverActions />
        </div>
      </div>
    );
  }

  return (
    <div className="hero-id">
      <div className="hero-id-copy">
        <h1>
          <span className="line">
            <span>Govinda</span>
          </span>
        </h1>
        <p className="hero-bio">
          <span className="hero-years">AI-first | 6 years exp</span>
          <span className="hit">Product Design Lead</span>
          <span className="hero-domains">At Divami Design Labs, Hyderabad.</span>
          <span className="hero-domains hero-domains--quiet">
            Banking, Fintech, Manufacturing, Ed‑tech, and Enterprise platforms.
          </span>
        </p>
        {logos}
      </div>
    </div>
  );
}

export function Hero({ edition = 'set' }: { edition?: 'set' | 'archive' }) {
  const projects = edition === 'archive' ? archiveProjects : setProjects;
  const videoProject = projects.find((project) => 'video' in project && project.video);
  const root = useRef<HTMLElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const [videoOpen, setVideoOpen] = useState(false);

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
    const onMove = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      mouse.current.x = x;
      mouse.current.y = y;
      const node = root.current;
      if (!node) return;
      node.style.setProperty('--px', x.toFixed(3));
      node.style.setProperty('--py', y.toFixed(3));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section ref={root} className={edition === 'set' ? 'hero is-set' : 'hero'} id="top">
      {edition === 'archive' && (
      <div className="hero-veil" aria-hidden="true">
        <Suspense fallback={null}>
          <ShaderPlane frag={heroFrag} className="hero-gl" mouse={mouse} dpr={[1, 1.25]} />
        </Suspense>
        <div className="hero-fade" />
      </div>
      )}

      <div className="hero-split">
        <HeroIdentity />

        <div className="hero-learn">
          <div className="hero-learn-inner">
            <h2>
              <span className="hero-lead">
                Here’s my take on <span className="hero-em">what businesses want today</span>
              </span>
              <span className="hero-sub">
                After designing <b>4 purpose-built AI products</b> for fast-moving clients from
                different industries, in the past 6 months, they need —
              </span>
            </h2>
            <div className="hero-essay">
              <p>
                <span className="hero-sentence" style={{ animationDelay: '0.22s' }}>
                  Working prototypes that aim to deliver true impact, with great care for
                  design-system guardrails, the best UX patterns and practices, all baked in, super
                  fast, and handed to engineering in days, not weeks.{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '0.4s' }}>
                  Product partners don’t want to see a fancy screen or a quick tour of the flow in
                  static screens.{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '0.58s' }}>
                  They want the idea working, so engineering can talk clearly, customers can test it,
                  and the team can ship with more confidence.
                </span>
              </p>
              <p>
                <span className="hero-sentence" style={{ animationDelay: '0.74s' }}>
                  <span className="hero-aside">“Tell me more”</span> was the old courtesy.{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '0.9s' }}>
                  The line I keep hearing is simple.{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '1.04s' }}>
                  <span className="hero-now">“Show me now.”</span>{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '1.18s' }}>
                  Agentic work doesn’t wait that long.{' '}
                </span>
                <span className="hero-sentence" style={{ animationDelay: '1.34s' }}>
                  I put something they can try on the table, see what holds, and ship it before the
                  chance slips.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <section className="hero-work" aria-labelledby="recent-work">
        <div className="hero-work-in">
        <h3 id="recent-work">My Recent Work</h3>
          <ul className="hero-cards">
            {projects.map((project) => (
              <li key={project.name}>
                <Link to={project.to} className="hero-card">
                  <img
                    className={[
                      'hero-card-photo',
                      'flip' in project && 'is-flip',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    src={project.image}
                    alt={project.alt}
                  />
                  <div className="hero-card-copy">
                    <h4 className="hero-card-title">
                      <span>{project.lines[0]}</span>
                      <span className="hero-card-title-last">
                        {project.lines[1]}
                        <span className="hero-card-arrow" aria-hidden="true">
                          <svg viewBox="0 0 16 16" width="14" height="14">
                            <path
                              d="M2.5 8h10M8.5 4.25 12.75 8 8.5 11.75"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </span>
                    </h4>
                  </div>
                  {'ai' in project && project.ai && (
                    <span className="hero-card-ai" aria-hidden="true">
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          d="M8 1.1 9.15 6.15 14.2 7.3 9.15 8.45 8 13.5 6.85 8.45 1.8 7.3 6.85 6.15Z"
                          fill="currentColor"
                        />
                      </svg>
                      AI
                    </span>
                  )}
                  <span className="hero-card-mark">
                    <img
                      className={[
                        'hero-card-logo',
                        'tile' in project && 'is-tile',
                        'compact' in project && 'is-compact',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      src={project.logo}
                      alt={project.logoAlt}
                    />
                  </span>
                </Link>
                {'video' in project && (
                  <button
                    ref={playRef}
                    type="button"
                    className="work-project-play hero-card-play"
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
              </li>
            ))}
          </ul>
        </div>
      </section>
      {videoOpen &&
        createPortal(
          <div
            className="work-project-player"
            role="dialog"
            aria-modal="true"
            aria-label="Manufacturing Intelligence video"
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
                src={`${videoProject && 'video' in videoProject ? videoProject.video : ''}?autoplay=1&rel=0&playsinline=1`}
                title="Manufacturing Intelligence video"
                allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
