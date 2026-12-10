import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NdlaProto, type NdlaGuide } from './ndla-proto';

const steps = [
  {
    title: 'Apply as a guest',
    copy: 'Mary starts on the offer. Sign on stays put. She applies as a guest, and the form opens.',
  },
  {
    title: 'Unfreeze first',
    copy: 'Personal info leads with the reminder. She opens the steps, then comes back to the form.',
  },
  {
    title: 'Personal info',
    copy: 'The first field types, then the rest of the page fills in together. Next turns on after the scroll.',
  },
  {
    title: 'Business info 1',
    copy: 'The first answer types, then the rest of the page fills in. Next turns on after the scroll.',
  },
  {
    title: 'Business info 2',
    copy: 'The legal name types first, then the rest of the page fills in together. Next turns on after the scroll.',
  },
  {
    title: 'The numbers',
    copy: 'The limit is selected first, then the funds dropdown. Both card names get a try, and Eastern Drums stays.',
  },
  {
    title: 'One terms screen',
    copy: 'She reads the first agreement, opens ESIGN, comes back, and then agrees.',
  },
  {
    title: 'You are all set',
    copy: 'The application is in. BankLeo sends a decision within 7 business days.',
  },
];

type Beat = {
  step: number;
  screen: NdlaGuide['screen'];
  text?: Record<string, string>;
  pick?: Record<string, string>;
  busy?: boolean;
  hold: number;
  focus?: string;
  demo?: string;
  dwell?: number;
  read?: string;
  center?: string;
  scroll?: boolean;
  fast?: boolean;
  banner?: boolean;
  slow?: boolean;
};

const typeMs = 42;

function fill(
  step: number,
  screen: NdlaGuide['screen'],
  fields: Array<[string, string]>,
  pick?: Record<string, string>,
  quick = false,
  slowFirst = false,
): Beat[] {
  const [first, ...rest] = fields;
  const restText: Record<string, string> = {};
  let longest = 0;
  for (const [label, value] of rest) {
    restText[`${screen}:${label}`] = value;
    longest = Math.max(longest, value.length);
  }
  const [label, value] = first;
  const lone = rest.length === 0;
  const pause = quick ? 80 : slowFirst ? 420 : 1000;
  const after = quick ? 60 : lone ? 480 : 1000;
  const restHold = quick ? 160 : lone ? 360 : Math.max(900, longest * typeMs + 500);
  const many = rest.length > 1;
  return [
    { step, screen, hold: pause, fast: quick },
    {
      step,
      screen,
      text: { [`${screen}:${label}`]: value },
      focus: label,
      hold: after,
      fast: quick,
      slow: slowFirst,
    },
    {
      step,
      screen,
      text: restText,
      pick,
      busy: many,
      hold: restHold,
      fast: quick,
    },
    { step, screen, scroll: true, hold: quick ? 80 : 400, fast: quick },
    { step, screen, busy: false, hold: quick ? 280 : 700, demo: 'next', fast: quick },
  ];
}

const beats: Beat[] = [
  { step: 0, screen: 'offer', hold: 900, demo: 'guest' },
  { step: 1, screen: 'personal', hold: 70, dwell: 2200, read: '.ndla-banner', demo: 'unfreeze' },
  { step: 1, screen: 'unfreeze', hold: 70, dwell: 2800, demo: 'back' },
  { step: 2, screen: 'personal', hold: 70, dwell: 1100, demo: 'close' },
  { step: 2, screen: 'personal', banner: false, hold: 360 },
  ...fill(2, 'personal', [
    ['First name', 'Mary'],
    ['Middle initial (Optional)', 'A'],
    ['Last name', 'Cole'],
    ['Date of birth (MM/DD/YYYY)', '03/14/1986'],
    ['Email address', 'mary@example.com'],
    ['Home street address', '18 Dock Street'],
    ['Home street address 2 (Optional)', 'Apt 2'],
    ['City', 'Portland'],
    ['State', 'Oregon'],
    ['ZIP code', '97214'],
    ['Country of citizenship', 'United States'],
    ['Country of permanent residency', 'United States'],
    ['Annual household income', '$92,000'],
  ], { 'Do you directly own 100% of the business': 'Yes' }, false, true),
  ...fill(3, 'business', [
    ['Business structure', 'Sole proprietorship'],
  ], { 'Do you directly own 100% of the business': 'Yes' }),
  ...fill(4, 'details', [
    ['Legal business name', 'Eastern Drums & Barrels Manufacturing'],
    ['Your title at this business', 'Owner'],
    ['Social Security Number', '000-00-0000'],
    ['Business phone number', '(503) 555-0100'],
    ['Business industry', 'Manufacturing'],
    ['Date business was established', '05/12/2016'],
    ['Location of business activities', 'United States'],
    ['State of registration', 'Oregon'],
    ['Number of employees', '24'],
    ['Gross annual revenue', '$640,000'],
    ['Business street address', '18 Dock Street'],
    ['Business street address 2 (optional)', 'Unit B'],
    ['City', 'Portland'],
    ['State', 'Oregon'],
    ['ZIP code', '97214'],
  ], {
    'Does your business operate under a different name?': 'No',
    'Business tax identification number': 'SSN or ITIN',
    'Is your company a publicly traded company?': 'No',
    'Does your company engage in hemp, CBD, or indirect marijuana activity (e.g., sale of fertilizers, lighting or irrigation system for agricultural use and plant breeding services) or knowingly provide services to businesses engaged in these activities?':
      'No',
  }),
  { step: 5, screen: 'numbers', hold: 500 },
  {
    step: 5,
    screen: 'numbers',
    hold: 700,
    demo: 'limit-50',
    pick: { 'Credit limit you would like to request for': 'Up to $50,000' },
  },
  {
    step: 5,
    screen: 'numbers',
    hold: 500,
    focus: 'How will you use these funds?',
    text: { 'numbers:How will you use these funds?': 'Inventory' },
  },
  { step: 5, screen: 'numbers', hold: 200, center: '.ndla-namecard' },
  {
    step: 5,
    screen: 'numbers',
    hold: 1600,
    demo: 'card-business',
    pick: { 'Select a name for your card': 'Business account' },
  },
  {
    step: 5,
    screen: 'numbers',
    hold: 1600,
    demo: 'card-eastern',
    pick: { 'Select a name for your card': 'Eastern Drums' },
  },
  { step: 5, screen: 'numbers', scroll: true, hold: 360 },
  {
    step: 5,
    screen: 'numbers',
    hold: 500,
    demo: 'yn-assets',
    pick: { 'Does anyone in your household have more than $500,000 in liquid assets?': 'No' },
  },
  {
    step: 5,
    screen: 'numbers',
    hold: 500,
    demo: 'yn-director',
    pick: { 'Are you a director, executive officer, or principal shareholder of a financial institution?': 'No' },
  },
  { step: 5, screen: 'numbers', hold: 700, demo: 'next' },
  { step: 6, screen: 'terms', hold: 500, read: '.ndla-terms-list li:first-child p', demo: 'esign' },
  { step: 6, screen: 'esign', scroll: true, hold: 700 },
  { step: 6, screen: 'esign', hold: 400, dwell: 600, demo: 'back' },
  { step: 6, screen: 'terms', hold: 500 },
  { step: 6, screen: 'terms', hold: 700, demo: 'next' },
  { step: 7, screen: 'done', hold: 1600 },
];

const empty: NdlaGuide = { screen: 'offer', text: {}, pick: {}, busy: false };

function merge(prev: NdlaGuide, beat: Beat): NdlaGuide {
  return {
    screen: beat.screen,
    text: beat.text ? { ...prev.text, ...beat.text } : prev.text,
    pick: beat.pick ? { ...prev.pick, ...beat.pick } : prev.pick,
    busy: beat.busy ?? false,
    banner: beat.banner !== undefined ? beat.banner : prev.banner,
  };
}

function wait(ms: number, playing: () => boolean, cancelled: () => boolean) {
  return new Promise<void>((resolve) => {
    let acc = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (cancelled()) {
        resolve();
        return;
      }
      if (playing()) acc += now - last;
      last = now;
      if (acc >= ms) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function frames() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

function WalkSkeleton({ leaving }: { leaving: boolean }) {
  return (
    <div className={`ndla-skel${leaving ? ' is-out' : ''}`} aria-hidden="true">
      <span className="bone title" />
      <div className="ndla-skel-field">
        <span className="bone label" />
        <span className="bone input" />
      </div>
      <div className="ndla-skel-field">
        <span className="bone label" />
        <span className="bone input" />
      </div>
      <div className="ndla-skel-field">
        <span className="bone label" />
        <span className="bone input" />
      </div>
      <span className="bone pill" />
    </div>
  );
}

function FingerLayer({
  finger,
  tap,
  slow,
}: {
  finger: { x: number; y: number; swipe: boolean; glide: boolean };
  tap: boolean;
  slow: boolean;
}) {
  return (
    <span
      className={`ndla-finger${tap ? ' is-tap' : ''}${finger.swipe ? ' is-swipe' : ''}${finger.glide ? ' is-glide' : ''}${slow ? ' is-slow' : ''}`}
      style={{ left: finger.x, top: finger.y }}
      aria-hidden="true"
    />
  );
}

export function NdlaWalk() {
  const root = useRef<HTMLDivElement>(null);
  const playingRef = useRef(false);
  const fromRef = useRef(0);
  const bootRef = useRef(false);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [guide, setGuide] = useState<NdlaGuide>(empty);
  const [tap, setTap] = useState(false);
  const [slow, setSlow] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  const [finger, setFinger] = useState({ x: 0, y: 0, on: false, swipe: false, glide: false, trail: [] as number[] });
  const [swiping, setSwiping] = useState(false);
  const [booting, setBooting] = useState(false);
  const [skelOn, setSkelOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pickRef = useRef<HTMLDivElement>(null);
  playingRef.current = playing;

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setPlaying(true);
      },
      { threshold: 0.35 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      if (!pickRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const current = root.current;
    if (!current) return;
    const node: HTMLElement = current;
    let cancel = false;
    const cancelled = () => cancel;
    const playingNow = () => playingRef.current;
    const from = fromRef.current;
    const zoomOf = (shell: HTMLElement) => {
      const width = shell.offsetWidth || 1;
      return shell.getBoundingClientRect().width / width || 1;
    };
    const boot = bootRef.current;
    fromRef.current = 0;
    bootRef.current = false;

    async function aim(sel: string) {
      await frames();
      const shell = node!.querySelector('.ndla-phone');
      const scroller = node!.querySelector('.ndla-phone-screen');
      const el = node!.querySelector(sel);
      if (!(shell instanceof HTMLElement) || !(scroller instanceof HTMLElement) || !(el instanceof HTMLElement)) return;
      setPhone(shell);
      const zoom = zoomOf(shell);
      const before = el.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      if (before.bottom > view.bottom - 4 || before.top < view.top + 4) {
        const foot = scroller.querySelector('.ndla-personal-foot');
        const footH = foot instanceof HTMLElement ? foot.getBoundingClientRect().height : 0;
        const room = view.height - footH - 48 * zoom;
        scroller.scrollTop += (before.top - view.top - Math.max(72 * zoom, room * 0.35)) / zoom;
        await frames();
      }
      const box = el.getBoundingClientRect();
      const shellBox = shell.getBoundingClientRect();
      setFinger((prev) => ({ ...prev, swipe: false, glide: false }));
      await frames();
      setFinger({
        x: (box.left - shellBox.left + box.width / 2) / zoom,
        y: (box.top - shellBox.top + box.height / 2) / zoom,
        on: true,
        swipe: false,
        glide: false,
        trail: [],
      });
    }

    async function play() {
      let state = empty;
      const rest: Beat[] = [];
      for (const beat of beats) {
        if (beat.step < from) state = merge(state, beat);
        else rest.push(beat);
      }
      setDone(false);
      setTap(false);
      setSlow(false);
      if (!rest.length || cancelled()) return;
      state = merge(state, rest[0]);
      setStep(rest[0].step);
      setGuide(state);
      await frames();
      const opened = node.querySelector('.ndla-phone-screen');
      if (boot && opened instanceof HTMLElement) opened.scrollTop = 0;
      const shell = node.querySelector('.ndla-phone');
      if (shell instanceof HTMLElement) {
        setPhone(shell);
        setFinger({ x: shell.offsetWidth * 0.7, y: shell.offsetHeight * 0.55, on: true, swipe: false, glide: false, trail: [] });
      }
      async function lift() {
        setBooting(false);
        await wait(420, () => true, cancelled);
        if (!cancelled()) setSkelOn(false);
      }
      if (boot) {
        await wait(1100, () => true, cancelled);
        if (cancelled()) return;
        await lift();
      }
      await wait(360, playingNow, cancelled);
      for (let index = 0; index < rest.length; index += 1) {
        const beat = rest[index];
        if (cancelled()) return;
        let aimed = false;
        if (index > 0) {
          const scroller = node.querySelector('.ndla-phone-screen');
          const switched = beat.screen !== rest[index - 1].screen;
          if (switched) {
            setSkelOn(true);
            setBooting(true);
            setStep(beat.step);
            await wait(680, () => true, cancelled);
            if (cancelled()) return;
            if (scroller instanceof HTMLElement) scroller.scrollTop = 0;
          }
          const typeOnCue = Boolean(beat.focus && beat.text);
          const deferPick = Boolean(beat.demo && beat.pick);
          state = merge(state, { ...beat, text: typeOnCue ? undefined : beat.text, pick: deferPick ? undefined : beat.pick });
          setStep(beat.step);
          setGuide(state);
          await frames();
          if (switched) await lift();
          if (typeOnCue && beat.focus) {
            const fieldSel = `[data-ndla-field="${CSS.escape(beat.focus)}"]`;
            if (beat.slow) setSlow(true);
            await frames();
            await aim(fieldSel);
            aimed = true;
            await wait(beat.slow ? 1500 : 1120, playingNow, cancelled);
            if (cancelled()) return;
            setSlow(false);
            const input = node.querySelector(`${fieldSel} input`);
            setTap(true);
            if (input instanceof HTMLInputElement) input.focus();
            await wait(240, playingNow, cancelled);
            setTap(false);
            if (input instanceof HTMLInputElement) await wait(beat.slow ? 560 : 400, playingNow, cancelled);
            if (cancelled()) return;
            state = merge(state, beat);
            setGuide(state);
            const letters = Object.values(beat.text ?? {}).reduce((sum, value) => sum + value.length, 0);
            await wait(letters * typeMs + (beat.fast ? 30 : 90), playingNow, cancelled);
            if (cancelled()) return;
            if (input instanceof HTMLInputElement) input.blur();
          }
        }
        if (beat.focus && !aimed) await aim(`[data-ndla-field="${CSS.escape(beat.focus)}"]`);
        if (beat.scroll || beat.center) {
          await frames();
          const scroller = node.querySelector('.ndla-phone-screen');
          const shell = node.querySelector('.ndla-phone');
          const foot = scroller?.querySelector('.ndla-personal-foot');
          const fields = scroller ? [...scroller.querySelectorAll('[data-ndla-field]')] : [];
          const last = scroller?.querySelector('.ndla-doc') ?? scroller?.querySelector('.ndla-personal-body') ?? fields.at(-1) ?? scroller?.querySelector('.ndla-radios');
          if (scroller instanceof HTMLElement && shell instanceof HTMLElement && last instanceof HTMLElement) {
            const view = scroller.getBoundingClientRect();
            const footH = foot instanceof HTMLElement ? foot.getBoundingClientRect().height : 0;
            const zoom = zoomOf(shell);
            let dist = 0;
            if (beat.center) {
              const card = node.querySelector(beat.center);
              if (card instanceof HTMLElement) {
                const box = card.getBoundingClientRect();
                const mid = view.top + (view.height - footH) / 2;
                dist = (box.top + box.height / 2 - mid) / zoom;
              }
            } else {
              const lastBox = last.getBoundingClientRect();
              dist = (lastBox.bottom - (view.bottom - footH - 24 * zoom)) / zoom;
            }
            const room = scroller.scrollHeight - scroller.clientHeight;
            if (beat.screen === 'business' || (!beat.center && room < 72)) {
              dist = 0;
            }
            if (Math.abs(dist) > 24) {
              const from = scroller.scrollTop;
              const swipeX = shell.offsetWidth * 0.62;
              const swipeStart = shell.offsetHeight * (dist > 0 ? 0.7 : 0.36);
              const swipeEnd = shell.offsetHeight * (dist > 0 ? 0.36 : 0.64);
              setPhone(shell);
              setSwiping(false);
              setFinger((prev) => ({ ...prev, swipe: false, glide: false }));
              await frames();
              setFinger({ x: swipeX, y: swipeStart, on: true, swipe: false, glide: false, trail: [] });
              await wait(900, playingNow, cancelled);
              if (cancelled()) return;
              setFinger({ x: swipeX, y: swipeStart, on: true, swipe: true, glide: false, trail: [] });
              setSwiping(true);
              await frames();
              await new Promise<void>((resolve) => {
                let acc = 0;
                let then = performance.now();
                const ms = 1100;
                const tick = (now: number) => {
                  if (cancelled()) {
                    resolve();
                    return;
                  }
                  if (playingNow()) acc += now - then;
                  then = now;
                  const t = Math.min(1, acc / ms);
                  const eased = t * t * (3 - 2 * t);
                  scroller.scrollTop = from + dist * eased;
                  const y = swipeStart + (swipeEnd - swipeStart) * eased;
                  const fingerEl = shell.querySelector('.ndla-finger');
                  if (fingerEl instanceof HTMLElement) fingerEl.style.top = `${y}px`;
                  if (t < 1) requestAnimationFrame(tick);
                  else resolve();
                };
                requestAnimationFrame(tick);
              });
              setSwiping(false);
              setFinger({ x: swipeX, y: swipeEnd, on: true, swipe: false, glide: false, trail: [] });
            }
          }
        }
        if (beat.demo) {
          const sel = `[data-demo="${beat.demo}"]`;
          if (!beat.read) {
            await aim(sel);
            await wait(Math.max(1120, beat.dwell ?? 0), playingNow, cancelled);
          }
          if (cancelled()) return;
          if (beat.read) {
            if (beat.dwell) await wait(beat.dwell, playingNow, cancelled);
            if (cancelled()) return;
            await frames();
            const shell = node.querySelector('.ndla-phone');
            const line = node.querySelector(beat.read);
            const text = line?.querySelector('p') ?? line;
            if (shell instanceof HTMLElement && text instanceof HTMLElement) {
              setPhone(shell);
              const range = document.createRange();
              range.selectNodeContents(text);
              const rects = [...range.getClientRects()].filter((rect) => rect.width > 2);
              const first = rects[0] ?? text.getBoundingClientRect();
              const last = rects.at(-1) ?? first;
              const shellBox = shell.getBoundingClientRect();
              const close = line?.querySelector('button')?.getBoundingClientRect();
              const zoom = zoomOf(shell);
              const y = (last.top - shellBox.top + last.height / 2) / zoom;
              const start = (first.left - shellBox.left + 2) / zoom;
              const end = Math.min((last.right - shellBox.left - 4) / zoom, close ? (close.left - shellBox.left - 16) / zoom : Infinity);
              setSlow(true);
              setFinger((prev) => ({ ...prev, swipe: false, glide: false }));
              await frames();
              setFinger({ x: start, y, on: true, swipe: false, glide: false, trail: [] });
              await wait(1500, playingNow, cancelled);
              if (cancelled()) return;
              setSlow(false);
              await frames();
              setFinger({ x: start, y, on: true, swipe: false, glide: true, trail: [] });
              await frames();
              await new Promise<void>((resolve) => {
                let acc = 0;
                let then = performance.now();
                const tick = (now: number) => {
                  if (cancelled()) {
                    resolve();
                    return;
                  }
                  if (playingNow()) acc += now - then;
                  then = now;
                  const t = Math.min(1, acc / 2600);
                  const eased = t * t * (3 - 2 * t);
                  setFinger({ x: start + (end - start) * eased, y, on: true, swipe: false, glide: true, trail: [] });
                  if (t < 1) requestAnimationFrame(tick);
                  else resolve();
                };
                requestAnimationFrame(tick);
              });
              await wait(720, playingNow, cancelled);
              if (cancelled()) return;
              await aim(sel);
              await wait(1120, playingNow, cancelled);
            }
          }
          if (cancelled()) return;
          const target = node.querySelector(sel);
          if (cancelled()) return;
          if (target instanceof HTMLElement) target.classList.add('ndla-hit');
          setTap(true);
          await wait(200, playingNow, cancelled);
          setTap(false);
          if (target instanceof HTMLElement) target.classList.remove('ndla-hit');
          if (beat.pick) {
            state = merge(state, beat);
            setGuide(state);
          }
        }
        const nextBeat = rest[index + 1];
        const leaving = Boolean(beat.demo && nextBeat && nextBeat.screen !== beat.screen);
        await wait(leaving ? 520 : beat.hold, playingNow, cancelled);
      }
      if (!cancelled()) {
        setDone(true);
        setPlaying(false);
        setFinger((prev) => ({ ...prev, on: true }));
      }
    }

    void play();
    return () => {
      cancel = true;
      setSwiping(false);
    };
  }, [run]);

  const playTip = done ? 'Replay' : playing ? 'Pause' : 'Play';

  function jump(to: number) {
    if (to < 0 || to >= steps.length) return;
    fromRef.current = to;
    bootRef.current = true;
    setSwiping(false);
    setSkelOn(true);
    setBooting(true);
    setDone(false);
    setStep(to);
    setPlaying(true);
    setRun((n) => n + 1);
  }

  return (
    <div className="ndla-walk" ref={root}>
      <div className="ndla-walk-copy">
        <h2>One happy path, from the offer to a decision.</h2>
        <ol className="ndla-steps">
          {steps.map((item, index) => (
            <li key={item.title} className={index === step ? 'is-on' : index < step || done ? 'is-done' : ''}>
              <button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => jump(index)}>
                <span>{index + 1}</span>
                {item.title}
              </button>
              {index === step ? <p>{item.copy}</p> : null}
            </li>
          ))}
        </ol>
        <div className="ndla-step-dock">
          <div className="ndla-step-pick" ref={pickRef}>
            <button
              type="button"
              className="ndla-step-current"
              aria-expanded={menuOpen}
              aria-haspopup="listbox"
              aria-label="Happy path step"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span>
                {step + 1}. {steps[step].title}
              </span>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path d="M4 10.2 8 6.2l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {menuOpen ? (
              <ul className="ndla-step-menu" role="listbox" aria-label="Happy path">
                {steps.map((item, index) => (
                  <li key={item.title}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={index === step}
                      onClick={() => {
                        setMenuOpen(false);
                        jump(index);
                      }}
                    >
                      {index + 1}. {item.title}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <p className="ndla-step-note">{steps[step].copy}</p>
        <div className="ndla-walk-bar">
          <button
            type="button"
            aria-label="Back"
            title="Back"
            data-tip="Back"
            disabled={step === 0}
            onClick={() => jump(step - 1)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M10 3.2 5.2 8 10 12.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={playTip}
            title={playTip}
            data-tip={playTip}
            onClick={() => {
              if (done) {
                jump(0);
                return;
              }
              setPlaying((on) => !on);
            }}
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 3.2h2.2v9.6H4.5zM9.3 3.2h2.2v9.6H9.3z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M5 3.2v9.6l7.2-4.8L5 3.2z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label="Replay"
            title="Replay"
            data-tip="Replay"
            onClick={() => jump(0)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M12.2 2.6v3.1H9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        </div>
      </div>
      <div className={`ndla-walk-stage${booting ? ' is-booting' : ''}${swiping ? ' is-swiping' : ''}`} ref={stageRef}>
        <NdlaProto key={run} guide={guide} />
        {skelOn ? <WalkSkeleton leaving={!booting} /> : null}
        {phone?.isConnected && finger.on
          ? createPortal(
              <FingerLayer finger={finger} tap={tap} slow={slow} />,
              phone,
            )
          : null}
      </div>
    </div>
  );
}
