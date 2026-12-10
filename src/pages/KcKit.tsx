import { useEffect, useRef, useState } from 'react';
import { KcProto } from './KcProto';
import './kc-proto.css';

const steps = [
  {
    id: 'children',
    screen: 'home',
    spot: '.kc-home [data-spot="children"]',
    name: 'Children',
    line: 'The children stay on one line. Green means they are in. Red means they are not in yet.',
  },
  {
    id: 'day',
    screen: 'home',
    spot: '.kc-home [data-spot="day"]',
    name: 'Day bar',
    line: 'Today, the drafts, what has already been sent, and the part of the day.',
  },
  {
    id: 'filters',
    screen: 'home',
    spot: '.kc-home [data-spot="filters"]',
    name: 'Filters',
    line: 'Meal is selected. Nap, attendance, and the rest of the day sit on the same row.',
  },
  {
    id: 'records',
    screen: 'home',
    spot: '[data-spot="records"]',
    name: 'Records',
    line: 'Gray, and no tick, is a draft. Published takes the type color and one tick. Two ticks means someone has seen it.',
  },
  {
    id: 'empty',
    screen: 'evening',
    spot: '[data-spot="empty"]',
    name: 'Empty day',
    line: 'Evening has nothing recorded. This is that screen.',
  },
  {
    id: 'blocked',
    screen: 'meal',
    spot: '.kc-meal [data-spot="blocked"]',
    name: 'Blocked on a meal',
    line: 'A food a child cannot have is named on the pill. The count sits at the end of the faces.',
  },
  {
    id: 'time',
    screen: 'time',
    spot: '[data-spot="time"]',
    name: 'Time',
    line: 'Start opens the time sheet over the meal. Breakfast is already 8:00 AM. Dates after 3 December stay disabled.',
  },
  {
    id: 'hold',
    screen: 'hold',
    spot: '[data-spot="hold"]',
    name: 'Blocked sheet',
    line: 'This stays over the meal. Not yet is the way back.',
  },
] as const;

type Screen = (typeof steps)[number]['screen'];

const wait = (ms: number) => new Promise((resolve) => { window.setTimeout(resolve, ms); });

function tap(root: ParentNode, sel: string) {
  const el = root.querySelector(sel);
  if (el instanceof HTMLElement) el.click();
}

async function pickPart(root: HTMLElement, name: string) {
  const toggle = root.querySelector<HTMLButtonElement>('.kc-home .kc-part-menu > button');
  if (!toggle) return;
  if (toggle.textContent?.includes(name)) {
    if (toggle.getAttribute('aria-expanded') === 'true') toggle.click();
    return;
  }
  if (toggle.getAttribute('aria-expanded') !== 'true') toggle.click();
  await wait(60);
  const item = [...root.querySelectorAll('.kc-part-list button')].find((button) => button.textContent?.includes(name));
  item?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
  await wait(80);
}

async function closeSheets(root: HTMLElement) {
  if (root.querySelector('[data-spot="hold"]')) {
    tap(root, '.kc-sheet.is-hold .is-keep');
    await wait(220);
  }
  if (root.querySelector('[data-spot="time"]')) {
    tap(root, '.kc-sheet.is-when .is-go');
    await wait(220);
  }
  if (root.querySelector('.kc-sheet.is-ask')) {
    tap(root, '.kc-sheet.is-ask .is-discard');
    await wait(220);
  }
}

async function leaveMeal(root: HTMLElement) {
  await closeSheets(root);
  if (!root.querySelector('.kc-meal')) return;
  const back = root.querySelector('.kc-meal .kc-top button.kc-mark');
  if (back instanceof HTMLElement) back.click();
  await wait(280);
  tap(root, '.kc-sheet.is-ask .is-discard');
  await wait(280);
}

async function reach(root: HTMLElement, screen: Screen) {
  if (screen === 'home' || screen === 'evening') {
    await leaveMeal(root);
    await pickPart(root, screen === 'evening' ? 'Evening' : 'Full day');
    return;
  }
  await closeSheets(root);
  if (!root.querySelector('.kc-meal.is-flow')) {
    await leaveMeal(root);
    tap(root, '[data-demo="add"]');
    await wait(360);
    tap(root, '[data-demo="create-meal"]');
    await wait(460);
  }
  if (screen === 'meal') return;
  if (screen === 'time') {
    if (root.querySelector('[data-spot="time"]')) return;
    if (!root.querySelector('[data-demo="when-start"]')) {
      tap(root, '[data-demo="meal-breakfast"]');
      await wait(220);
      tap(root, '[data-demo="next"]');
      await wait(420);
    }
    tap(root, '[data-demo="when-start"]');
    await wait(380);
    return;
  }
  if (!root.querySelector('[data-demo="add-food"]')) {
    if (!root.querySelector('[data-demo="when-start"]')) {
      tap(root, '[data-demo="meal-breakfast"]');
      await wait(200);
      tap(root, '[data-demo="next"]');
      await wait(400);
    }
    tap(root, '[data-demo="next"]');
    await wait(400);
  }
  if (!root.querySelector('[data-demo="food-banana"]')) {
    tap(root, '[data-demo="add-food"]');
    await wait(280);
  }
  tap(root, '[data-demo="food-banana"]');
  await wait(180);
  tap(root, '[data-demo="amount-most"]');
  await wait(180);
  tap(root, '[data-demo="next"]');
  await wait(460);
}

function scrollToTarget(target: HTMLElement) {
  const scroller = target.closest('.kc-phone-screen');
  if (!(scroller instanceof HTMLElement)) return;
  const s = scroller.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  if (t.top >= s.top + 24 && t.bottom <= s.bottom - 16) return;
  scroller.scrollTop += t.top - s.top - 110;
}

function measure(frame: HTMLElement, target: HTMLElement) {
  const f = frame.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const pad = 8;
  return {
    top: t.top - f.top - pad,
    left: t.left - f.left - pad,
    width: t.width + pad * 2,
    height: t.height + pad * 2,
  };
}

export function KcKit() {
  const frame = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const away = useRef(0);
  const gen = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const step = steps[index];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }, []);

  useEffect(() => {
    const root = frame.current;
    if (!root) return;
    const token = ++gen.current;
    setBox(null);
    (async () => {
      await reach(root, step.screen);
      if (gen.current !== token) return;
      const target = root.querySelector(step.spot);
      if (!(target instanceof HTMLElement)) return;
      scrollToTarget(target);
      await wait(50);
      if (gen.current !== token) return;
      setBox(measure(root, target));
    })();
  }, [index, step.screen, step.spot]);

  useEffect(() => {
    const root = frame.current;
    if (!root || !box) return;
    const scroller = root.querySelector('.kc-phone-screen');
    const update = () => {
      const target = root.querySelector(step.spot);
      if (target instanceof HTMLElement) setBox(measure(root, target));
    };
    scroller?.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      scroller?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [box, step.spot]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setIndex((n) => (n + 1) % steps.length), 5600);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => () => window.clearTimeout(away.current), []);

  function go(next: number) {
    setIndex((next + steps.length) % steps.length);
  }

  function pause() {
    held.current = !held.current;
    setPlaying(!held.current);
  }

  const pauseTip = playing ? 'Pause' : 'Play';

  return (
    <div
      className="kc-tour"
      onMouseLeave={() => {
        window.clearTimeout(away.current);
        away.current = window.setTimeout(() => {
          if (!held.current) setPlaying(true);
        }, 4000);
      }}
      onMouseEnter={() => window.clearTimeout(away.current)}
    >
      <p className="kc-tour-line" aria-live="polite">{step.line}</p>
      <div className="kc-tour-bar">
        <button type="button" aria-label="Previous" title="Previous" data-tip="Previous" onClick={() => go(index - 1)}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M8.5 2.5 4.5 7l4 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button type="button" aria-label={pauseTip} title={pauseTip} data-tip={pauseTip} onClick={pause}>
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9M10 2.5v9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.5v9l7.5-4.5L4 2.5Z" fill="currentColor" /></svg>
          )}
        </button>
        <button type="button" aria-label="Next" title="Next" data-tip="Next" onClick={() => go(index + 1)}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M5.5 2.5 9.5 7l-4 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <span>{index + 1} of {steps.length}</span>
        <div className="kc-tour-dots">
          {steps.map((item, dot) => (
            <button
              key={item.id}
              type="button"
              className={dot === index ? 'is-on' : ''}
              aria-label={item.name}
              title={item.name}
              data-tip={item.name}
              aria-current={dot === index ? 'true' : undefined}
              onClick={() => go(dot)}
            />
          ))}
        </div>
      </div>
      <div
        className="kc-tour-frame"
        ref={frame}
        onPointerDown={() => {
          if (!held.current) setPlaying(false);
        }}
      >
        <KcProto />
        {box ? <div className="kc-tour-hole" style={box} /> : null}
      </div>
    </div>
  );
}
