import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { KcProto } from './KcProto';

const steps = [
  'Opens a meal record',
  'Selects child - James',
  'Chooses breakfast',
  'Keeps the time already filled',
  'Adds meal items',
  'Leaves a note for the family',
  'Sends it to the parent',
  'Goes home and opens the meal',
  'The family writes back',
];

type Beat = { step: number; sel: string; type: 'click' | 'point' | 'type'; text?: string; after?: number };

const beats: Beat[] = [
  { step: 0, sel: '[data-demo="add"]', type: 'click', after: 520 },
  { step: 0, sel: '[data-demo="create-meal"]', type: 'click', after: 720 },
  { step: 1, sel: '[data-demo="child-1"]', type: 'click', after: 640 },
  { step: 2, sel: '[data-demo="meal-breakfast"]', type: 'click', after: 480 },
  { step: 2, sel: '[data-demo="next"]', type: 'click', after: 760 },
  { step: 3, sel: '[data-demo="when-start"]', type: 'click', after: 900 },
  { step: 3, sel: '[data-demo="when-done"]', type: 'click', after: 640 },
  { step: 3, sel: '[data-demo="next"]', type: 'click', after: 760 },
  { step: 4, sel: '[data-demo="add-food"]', type: 'click', after: 400 },
  { step: 4, sel: '[data-demo="food-porridge"]', type: 'click', after: 320 },
  { step: 4, sel: '[data-demo="amount-most"]', type: 'click', after: 320 },
  { step: 4, sel: '.kc-sheet.is-food .is-go', type: 'click', after: 480 },
  { step: 4, sel: '[data-demo="add-food"]', type: 'click', after: 400 },
  { step: 4, sel: '[data-demo="food-banana-slices"]', type: 'click', after: 320 },
  { step: 4, sel: '[data-demo="amount-most"]', type: 'click', after: 320 },
  { step: 4, sel: '.kc-sheet.is-food .is-go', type: 'click', after: 480 },
  { step: 4, sel: '[data-demo="add-food"]', type: 'click', after: 400 },
  { step: 4, sel: '[data-demo="food-bread"]', type: 'click', after: 320 },
  { step: 4, sel: '[data-demo="amount-most"]', type: 'click', after: 320 },
  { step: 4, sel: '.kc-sheet.is-food .is-go', type: 'click', after: 480 },
  { step: 4, sel: '[data-demo="next"]', type: 'click', after: 680 },
  { step: 5, sel: '[data-demo="note"]', type: 'type', text: 'He had porridge, banana slices, and bread. Most of it went down without trouble.' },
  { step: 5, sel: '[data-demo="attach"]', type: 'click', after: 400 },
  { step: 5, sel: '[data-demo="attach-photos"]', type: 'click', after: 400 },
  { step: 5, sel: '[data-demo="shot-0"]', type: 'click', after: 280 },
  { step: 5, sel: '[data-demo="shot-1"]', type: 'click', after: 280 },
  { step: 5, sel: '[data-demo="upload"]', type: 'click', after: 520 },
  { step: 5, sel: '[data-demo="next"]', type: 'click', after: 720 },
  { step: 6, sel: '[data-demo="send"]', type: 'click', after: 400 },
  { step: 6, sel: '[data-demo="go-home"]', type: 'click', after: 900 },
  { step: 7, sel: '[data-demo="open-sent"]', type: 'click', after: 900 },
  { step: 8, sel: '[data-demo="received"]', type: 'point', after: 800 },
  { step: 8, sel: '[data-demo="thread-like"]', type: 'click', after: 560 },
  { step: 8, sel: '[data-demo="comment"]', type: 'type', text: 'Thank you. He didn’t have any trouble eating.' },
  { step: 8, sel: '[data-demo="comment-send"]', type: 'click', after: 900 },
];

const noteValue = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value');
const inputValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');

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

function fill(el: HTMLElement, text: string) {
  if (el instanceof HTMLTextAreaElement) noteValue?.set?.call(el, text);
  else if (el instanceof HTMLInputElement) inputValue?.set?.call(el, text);
  else return;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

function WalkSkeleton({ step }: { step: number }) {
  const bones =
    step === 0 ? (
      <>
        <span className="bone faces" />
        <span className="bone line" />
        <span className="bone card" />
        <span className="bone card" />
        <span className="bone card short" />
      </>
    ) : step === 1 ? (
      <>
        <span className="bone faces" />
        <span className="bone line" />
        <span className="bone row" />
        <span className="bone row" />
      </>
    ) : step === 2 ? (
      <>
        <span className="bone line" />
        <span className="bone row" />
        <span className="bone row" />
        <span className="bone row" />
        <span className="bone row" />
        <span className="bone row" />
      </>
    ) : step === 3 ? (
      <>
        <span className="bone line" />
        <span className="bone time" />
        <span className="bone time" />
        <span className="bone clock" />
      </>
    ) : step === 4 ? (
      <>
        <span className="bone line" />
        <span className="pills"><i /><i /><i /></span>
        <span className="bone row" />
        <span className="bone row" />
        <span className="bone card short" />
      </>
    ) : (
      <>
        <span className="bone line" />
        <span className="bone note" />
        <span className="bone line w2" />
        <span className="bone dock" />
      </>
    );
  return (
    <div className={`kc-skel is-${step}`} aria-hidden="true">
      {bones}
    </div>
  );
}

export function KcWalk({ title }: { title: string }) {
  const root = useRef<HTMLDivElement>(null);
  const playingRef = useRef(false);
  const limitRef = useRef<number | null>(null);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [tap, setTap] = useState(false);
  const [glide, setGlide] = useState(false);
  const [finger, setFinger] = useState<{ x: number; y: number; on: boolean }>({ x: 0, y: 0, on: false });
  const [booting, setBooting] = useState(false);
  const [phone, setPhone] = useState<HTMLElement | null>(null);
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
      { threshold: 0.4 },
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

    async function find(sel: string) {
      const start = performance.now();
      while (!cancelled()) {
        await wait(40, () => true, cancelled);
        const el = node!.querySelector(sel);
        if (el instanceof HTMLButtonElement && el.disabled) continue;
        if (el instanceof HTMLElement) return el;
        if (performance.now() - start > 7000) return null;
      }
      return null;
    }

    async function place(el: HTMLElement, hurry: boolean, travel = 560) {
      const shell = node!.querySelector('.kc-phone');
      const scroller = node!.querySelector('.kc-phone-screen');
      if (!(shell instanceof HTMLElement) || !(scroller instanceof HTMLElement)) return;
      setPhone(shell);
      const dock = scroller.querySelector('.kc-comment-dock');
      const pin = scroller.querySelector('.kc-read-pin');
      const skipScroll = el.matches('[data-demo="received"], [data-demo="thread-like"], [data-demo="comment"], [data-demo="comment-send"]');
      const target = el;
      const before = target.getBoundingClientRect();
      const view = scroller.getBoundingClientRect();
      const topPad = pin instanceof HTMLElement ? pin.getBoundingClientRect().height + 8 : 28;
      const bottomPad = dock instanceof HTMLElement ? dock.getBoundingClientRect().height + 16 : 28;
      if (!skipScroll && (before.top < view.top + topPad || before.bottom > view.bottom - bottomPad)) {
        const dest = scroller.scrollTop + (before.bottom - (view.bottom - bottomPad));
        scroller.scrollTo({ top: Math.max(0, dest), behavior: 'smooth' });
        await wait(hurry ? 80 : 560, playingNow, cancelled);
        await frames();
      }
      const a = el.getBoundingClientRect();
      const p = shell.getBoundingClientRect();
      const scale = p.width / shell.offsetWidth || 1;
      setFinger({
        x: (a.left - p.left + a.width / 2) / scale,
        y: (a.top - p.top + a.height / 2) / scale,
        on: true,
      });
      await wait(hurry ? 40 : travel, playingNow, cancelled);
    }

    async function rush(beat: Beat) {
      const el = await find(beat.sel);
      if (!el || cancelled()) return;
      if (beat.type === 'click') el.click();
      else if (beat.type === 'type') fill(el, beat.text ?? '');
      await frames();
    }

    async function play() {
      const gate = limitRef.current;
      limitRef.current = null;
      const started = performance.now();
      let revealed = gate === null;
      setDone(false);
      setStep(gate ?? 0);
      setTap(false);
      setGlide(false);
      setFinger({ x: 0, y: 0, on: false });
      setPhone(null);
      if (gate !== null) setBooting(true);
      await wait(gate === null ? 500 : 40, playingNow, cancelled);
      let opening = gate === null;
      if (opening && !cancelled()) {
        const shell = node.querySelector('.kc-phone');
        if (shell instanceof HTMLElement) {
          setPhone(shell);
          setGlide(true);
          setFinger({ x: shell.offsetWidth / 2, y: shell.offsetHeight / 2, on: true });
          await wait(720, playingNow, cancelled);
        }
      }
      for (let index = 0; index < beats.length; index += 1) {
        const beat = beats[index];
        if (cancelled()) return;
        if (gate !== null && beat.step < gate) {
          await rush(beat);
          continue;
        }
        if (!revealed) {
          const elapsed = performance.now() - started;
          if (elapsed < 1250) await wait(1250 - elapsed, playingNow, cancelled);
          if (cancelled()) return;
          setBooting(false);
          revealed = true;
        }
        setStep(beat.step);
        const el = await find(beat.sel);
        if (!el || cancelled()) return;
        await place(el, false, opening ? 1280 : 560);
        if (opening) {
          opening = false;
          setGlide(false);
        }
        if (cancelled()) return;
        if (beat.type === 'click') {
          el.classList.add('kc-press');
          setTap(true);
          await wait(170, playingNow, cancelled);
          if (!cancelled()) el.click();
          await wait(140, playingNow, cancelled);
          el.classList.remove('kc-press');
          setTap(false);
          await wait(beat.after ?? 600, playingNow, cancelled);
        } else if (beat.type === 'type') {
          el.classList.add('kc-press');
          setTap(true);
          await wait(170, playingNow, cancelled);
          el.classList.remove('kc-press');
          setTap(false);
          await wait(140, playingNow, cancelled);
          el.focus({ preventScroll: true });
          fill(el, beat.text ?? '');
          await wait(700, playingNow, cancelled);
        } else {
          await wait(900, playingNow, cancelled);
        }
      }
      if (!cancelled()) {
        setBooting(false);
        setDone(true);
        setPlaying(false);
      }
    }

    void play();
    return () => {
      cancel = true;
    };
  }, [run]);

  const playTip = done ? 'Replay' : playing ? 'Pause' : 'Play';
  const backTip = 'Back';

  function jump(to: number) {
    if (to < 0 || to >= steps.length) return;
    limitRef.current = to;
    setDone(false);
    setStep(to);
    setPlaying(true);
    setFinger({ x: 0, y: 0, on: false });
    setBooting(true);
    setRun((n) => n + 1);
  }

  return (
    <div className="kc-walk" ref={root}>
      <div className="kc-walk-copy">
        <h2 data-reveal>{title}</h2>
        <ol className="kc-steps">
          {steps.map((label, index) => (
            <li key={label} className={index === step ? 'is-on' : index < step ? 'is-done' : ''}>
              <button
                type="button"
                aria-current={index === step ? 'step' : undefined}
                onClick={() => jump(index)}
              >
                <span>{index + 1}</span>
                {label}
              </button>
            </li>
          ))}
        </ol>
        <div className="kc-step-dock">
        <div className="kc-step-pick" ref={pickRef}>
          <button
            type="button"
            className="kc-step-current"
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            aria-label="Happy path step"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span>
              {step + 1}. {steps[step]}
            </span>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M4 10.2 8 6.2l4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {menuOpen ? (
            <ul className="kc-step-menu" role="listbox" aria-label="Happy path">
              {steps.map((label, index) => (
                <li key={label}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={index === step}
                    onClick={() => {
                      setMenuOpen(false);
                      jump(index);
                    }}
                  >
                    {index + 1}. {label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="kc-walk-bar">
          <button
            type="button"
            aria-label={backTip}
            title={backTip}
            data-tip={backTip}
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
                setDone(false);
                setStep(0);
                setFinger({ x: 0, y: 0, on: false });
                setPhone(null);
                setPlaying(true);
                setRun((n) => n + 1);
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
            onClick={() => {
              limitRef.current = null;
              setDone(false);
              setStep(0);
              setFinger({ x: 0, y: 0, on: false });
              setPlaying(true);
              setRun((n) => n + 1);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M12.2 2.6v3.1H9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        </div>
      </div>
      <div className={`kc-walk-stage${booting ? ' is-booting' : ''}`}>
        <KcProto key={run} guided />
        {booting ? <WalkSkeleton step={step} /> : null}
        {phone && finger.on
          ? createPortal(
              <span
                className={`kc-finger is-on${tap ? ' is-tap' : ''}${glide ? ' is-glide' : ''}`}
                style={{ left: finger.x, top: finger.y }}
                aria-hidden="true"
              />,
              phone,
            )
          : null}
      </div>
    </div>
  );
}
