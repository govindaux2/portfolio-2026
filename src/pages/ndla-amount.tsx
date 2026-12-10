import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLottie } from 'lottie-react';
import { CardNameChoice, CardNameField, NdlaProto, type NdlaGuide } from './ndla-proto';

const bits = '/work/ndla-v2/amount';

function LottieClip({
  src,
  label,
  className,
  hold,
}: {
  src: string;
  label: string;
  className?: string;
  hold?: number;
}) {
  const [data, setData] = useState<object | null>(null);

  useEffect(() => {
    let live = true;
    fetch(src)
      .then((response) => response.json())
      .then((json: object) => {
        if (live) setData(json);
      })
      .catch(() => {
        if (live) setData(null);
      });
    return () => {
      live = false;
    };
  }, [src]);

  if (!data) return <div className={className} aria-hidden />;
  return <LottieView data={data} label={label} className={className} hold={hold} />;
}

function LottieView({
  data,
  label,
  className,
  hold = 0,
}: {
  data: object;
  label: string;
  className?: string;
  hold?: number;
}) {
  const reduce =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = useRef<number | null>(null);
  const { View, goToAndPlay } = useLottie({
    animationData: data,
    loop: !reduce && hold <= 0,
    autoplay: !reduce,
    onComplete: () => {
      if (reduce || hold <= 0) return;
      if (wait.current) window.clearTimeout(wait.current);
      wait.current = window.setTimeout(() => goToAndPlay(0, true), hold);
    },
  });

  useEffect(
    () => () => {
      if (wait.current) window.clearTimeout(wait.current);
    },
    [],
  );

  return (
    <div className={className} role="img" aria-label={label}>
      {View}
    </div>
  );
}

export function NdlaFixTwo() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const host = root.current;
    if (!host) return;
    const place = () => {
      host.querySelectorAll<HTMLElement>('.ndla-fix-pair').forEach((pair) => {
        const slot = pair.querySelector('.ndla-fix-slot');
        const line = pair.querySelector<HTMLElement>('.ndla-fix-line');
        const target = pair.querySelector<HTMLElement>('.ndla-mark, .ndla-access.is-spot');
        if (!slot || !line || !target) return;
        const slotBox = slot.getBoundingClientRect();
        const box = target.getBoundingClientRect();
        const pad = target.classList.contains('ndla-mark') ? 10 : 0;
        line.style.top = `${box.top - slotBox.top - pad}px`;
        line.style.height = `${box.height + pad * 2}px`;
      });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="ndla-fix2">
      <div className="ndla-fix-copy">
        <p className="ndla-fix-brow">FIX - 2</p>
        <h2>
          The name on
          <br />
          the card
        </h2>
        <p>
          The name printed on the card was one of the smart checklist items. In one quarter the
          system flagged 54% of applications for manual review (14,504 of 27,069).
        </p>
      </div>
      <div className="ndla-fix-mismatch" ref={root}>
        <div className="ndla-fix-pair is-left">
          <div className="ndla-fix-slot">
            <NdlaProto preview="details" spotlight="legal" />
          </div>
          <span className="ndla-fix-line" aria-hidden="true" />
        </div>
        <p>
          “Legal business name” and “Name to appear on card” don’t match, so applications are marked
          for manual review. <strong>This increases processing time.</strong>
        </p>
        <div className="ndla-fix-pair is-right">
          <span className="ndla-fix-line" aria-hidden="true" />
          <div className="ndla-fix-slot">
            <NdlaProto preview="numbers" spotlight="card" />
          </div>
        </div>
      </div>
    </div>
  );
}

const cardPicks = [
  { name: 'Eastern Drums', demo: 'card-eastern' },
  { name: 'Business account', demo: 'card-business' },
] as const;

function NamePlay() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const paused = useRef(false);
  const [name, setName] = useState<(typeof cardPicks)[number]['name']>('Eastern Drums');
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  const [finger, setFinger] = useState({ x: 180, y: 420, on: false });
  const [tap, setTap] = useState(false);

  const guide: NdlaGuide = {
    screen: 'numbers',
    text: {},
    pick: { 'Select a name for your card': name },
    busy: false,
  };

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        seen.current = Boolean(entry?.isIntersecting);
        if (!entry?.isIntersecting) setFinger((prev) => ({ ...prev, on: false }));
      },
      { threshold: 0.45 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const current = root.current;
    if (!current) return;
    const node: HTMLElement = current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancel = false;
    let idle = 0;
    let index = 1;

    const hold = (ms: number) =>
      new Promise<void>((resolve) => {
        let acc = 0;
        let last = performance.now();
        const tick = (now: number) => {
          if (cancel) {
            resolve();
            return;
          }
          if (seen.current && !paused.current) acc += now - last;
          last = now;
          if (acc >= ms) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

    async function play() {
      await hold(400);
      const shell = node.querySelector('.ndla-phone');
      const scroller = node.querySelector('.ndla-phone-screen');
      const card = node.querySelector('.ndla-namecard');
      if (shell instanceof HTMLElement) setPhone(shell);
      if (scroller instanceof HTMLElement && card instanceof HTMLElement) {
        const view = scroller.getBoundingClientRect();
        const box = card.getBoundingClientRect();
        scroller.scrollTop += box.top + box.height / 2 - (view.top + view.height / 2);
      }
      while (!cancel) {
        if (!seen.current || paused.current) {
          await hold(200);
          continue;
        }
        const pick = cardPicks[index % cardPicks.length];
        index += 1;
        const shellNow = node.querySelector('.ndla-phone');
        const el = node.querySelector(`[data-demo="${pick.demo}"]`);
        if (!(shellNow instanceof HTMLElement) || !(el instanceof HTMLElement)) {
          await hold(400);
          continue;
        }
        const shellBox = shellNow.getBoundingClientRect();
        const box = el.getBoundingClientRect();
        setPhone(shellNow);
        setFinger({
          x: box.left - shellBox.left + box.width / 2,
          y: box.top - shellBox.top + box.height / 2,
          on: true,
        });
        await hold(1300);
        if (cancel || paused.current || !seen.current) continue;
        setTap(true);
        await hold(200);
        setTap(false);
        if (cancel || paused.current || !seen.current) continue;
        setName(pick.name);
        await hold(3600);
      }
    }

    void play();
    return () => {
      cancel = true;
      window.clearTimeout(idle);
    };
  }, []);

  return (
    <div className="ndla-name-play" ref={root}>
      <NdlaProto guide={guide} />
      {phone?.isConnected && finger.on
        ? createPortal(
            <span className={`ndla-finger${tap ? ' is-tap' : ''}`} style={{ left: finger.x, top: finger.y }} aria-hidden="true" />,
            phone,
          )
        : null}
    </div>
  );
}

export function NdlaNameOutcome() {
  return (
    <div className="ndla-outcome ndla-name-outcome">
      <div className="ndla-outcome-copy">
        <h2>Outcome</h2>
        <p>
          On Let’s talk numbers, the card name is a radio. The chosen name types onto the card, and 9% more
          applications became eligible for express processing.
        </p>
      </div>
      <div className="ndla-outcome-phone">
        <NamePlay />
        <div className="ndla-fix-stat">
          <span className="ndla-fix-spark" aria-hidden />
          <b>9%</b>
          <p>More applications became eligible for express processing.</p>
        </div>
      </div>
    </div>
  );
}

export function NdlaFixThree() {
  return (
    <div className="ndla-fix3">
      <div className="ndla-fix-copy">
        <p className="ndla-fix-brow">FIX - 3</p>
        <h2>
          Unfreeze the credit
          <br />
          before the form begins
        </h2>
        <p>
          A frozen credit score never comes back, and the application dies there. In one quarter, 8.3%
          of applications were terminated because the credit score could not be fetched.
        </p>
        <p>
          Personal info now opens with a reminder to unfreeze, before anyone starts the form. The next
          screen gives the steps, so the reason and the way through sit together.
        </p>
        <Outcome>
          The reminder, and the steps, show up before the form starts. A frozen score is no longer
          something the downstream partners discover too late while processing.
        </Outcome>
      </div>
      <div className="ndla-fix3-row">
        <figure>
          <div className="ndla-fix3-slot is-spot">
            <NdlaProto preview="personal" spotlight="banner" />
          </div>
          <figcaption>A page-level message reminds the user to unfreeze credit.</figcaption>
        </figure>
        <figure>
          <div className="ndla-fix3-slot">
            <NdlaProto preview="unfreeze" />
          </div>
          <figcaption>The next screen gives the steps to take.</figcaption>
        </figure>
      </div>
      <section className="ndla-fix3-terms">
        <div className="ndla-fix-copy">
          <h2>
            One terms page,
            <br />
            not four walls of text
          </h2>
          <p>
            ESIGN, the beneficial owner certification, the personal guarantee, and the consent to pull
            credit each had their own page. Every page was another click, and every page was a wall of
            text.
          </p>
          <p>
            Those four pages now live on one Terms and conditions screen. The full documents are still
            there, as links, so anyone who wants to read them can open whichever one they need. That
            takes the form from 9 steps to 5, and is expected to shorten the time to fill the
            application by 3 minutes.
          </p>
          <Outcome>
            Four clicks become one screen, and the long documents stay one link away. The form goes
            from 9 steps to 5, and filling it is expected to take 3 minutes less.
          </Outcome>
        </div>
        <div className="ndla-fix3-merge">
          <div className="ndla-fix3-tray">
            <MiniDoc preview="esign" label="ESIGN consent" />
            <MiniDoc preview="guarantee" label="Application and personal guarantee" />
            <MiniDoc preview="credit" label="Consent to pull credit" />
            <MiniDoc preview="owner" label="Beneficial owner certification" />
          </div>
          <span className="ndla-fix3-arrow" aria-hidden="true" />
          <div className="ndla-fix3-slot">
            <NdlaProto preview="terms" />
          </div>
        </div>
      </section>
    </div>
  );
}

function MiniDoc({
  preview,
  label,
}: {
  preview: 'esign' | 'guarantee' | 'credit' | 'owner';
  label: string;
}) {
  return (
    <div className="ndla-fix3-mini" aria-label={label}>
      <div className="ndla-fix3-mini-scale">
        <NdlaProto preview={preview} />
      </div>
    </div>
  );
}

export function NdlaAmount() {
  return (
    <div className="ndla-fix is-open">
      <div className="ndla-fix-copy">
        <p className="ndla-fix-brow">FIX - 1</p>
        <h2>
          Fixing the slow
          <br />
          processing issue
        </h2>
        <p>
          The amount requested field plays a key role in how applications are processed, with higher
          amounts triggering stricter reviews and longer processing times.
        </p>
        <p>
          Since most users opt for amounts under $50K, treating all applications the same leads to
          unnecessary manual processing and delays. By not differentiating applications early in the flow, the
          system slows down simpler cases, increasing turnaround time for the majority of users.
        </p>
      </div>
      <LottieClip
        className="ndla-fix-lottie is-phone"
        src={`${bits}/phone.json?v=5`}
        label="Let’s talk numbers, amount requested"
      />
    </div>
  );
}

function Outcome({ children }: { children: string }) {
  return (
    <div className="ndla-fix3-out">
      <p>Outcome</p>
      <p>
        <Tick />
        <span>{children}</span>
      </p>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M3.2 8.3 6.4 11.4 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden>
      <path d="M4.2 4.2 11.8 11.8M11.8 4.2 4.2 11.8" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function Notes({
  benefits = [],
  tradeoffs = [],
}: {
  benefits?: string[];
  tradeoffs?: string[];
}) {
  return (
    <div className="ndla-fix-notes">
      {benefits.length ? (
        <div>
          <h3>Benefits</h3>
          <ul className="is-yes">
            {benefits.map((item) => (
              <li key={item}>
                <Tick />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {tradeoffs.length ? (
        <div>
          <h3>Trade offs</h3>
          <ul className="is-no">
            {tradeoffs.map((item) => (
              <li key={item}>
                <Cross />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function NdlaNameIterations() {
  return (
    <div className="ndla-name-iters">
      <header className="ndla-name-iter-lead">
        <h2>Iterations</h2>
        <p>Based on truncation logic.</p>
      </header>
      <div className="ndla-name-iter-row">
        <article className="ndla-fix-block">
          <div className="ndla-fix is-open">
            <div className="ndla-fix-copy">
              <h2>Iteration 1</h2>
            </div>
            <CardNameField />
            <Notes
              tradeoffs={[
                'User can assume there’s a chance of selecting multiple pills',
                'Truncation logic complexity - System will take time to find suitable options and app will buffer',
                'Design is missing context as to why the user must select between options and not enter any nickname as per their choice instead',
              ]}
            />
          </div>
        </article>
        <article className="ndla-fix-block">
          <div className="ndla-fix is-open is-picked">
            <p className="ndla-fix-picked">
              <Tick />
              Selected
            </p>
            <div className="ndla-fix-copy">
              <h2>Iteration 2</h2>
            </div>
            <CardNameChoice />
            <Notes
              benefits={[
                'Truncation logic will suggest only one shortened name. Hence, less loading time',
                'Gives a hint that legal name is too long to fit on the card',
                'Removes ambiguity about what ‘Business account’ stands for by showing a preview that it’ll just appear on card as is',
              ]}
            />
          </div>
        </article>
      </div>
    </div>
  );
}

export function NdlaFixBoard() {
  return (
    <div className="ndla-fix-set">
      <article className="ndla-fix-block">
        <NdlaIterationOne />
      </article>
      <article className="ndla-fix-block">
        <NdlaIterationTwo />
      </article>
      <article className="ndla-fix-block is-plain">
        <NdlaOutcome />
      </article>
    </div>
  );
}

function NdlaIterationOne() {
  return (
    <div className="ndla-fix is-open">
      <div className="ndla-fix-copy">
        <h2>Iteration 1</h2>
        <p>
          Discussions with operational teams revealed that the applications can be filtered right
          after submission, if there was a way to give the user a few desired options to select from.
        </p>
        <p>
          After creating multiple iterations, I prioritised &amp; reviewed the following 2 iterations
          with stakeholders. I tested them internally with other PMs and designers to craft an
          intuitive behaviour for the components &amp; I also consulted with dev team experts to check
          for feasibility.
        </p>
      </div>
      <LottieClip
        className="ndla-fix-lottie is-card"
        src={`${bits}/iter1.json`}
        label="Iteration 1, amount ranges"
      />
      <Notes
        benefits={['Clean, intuitive & interactive', 'Gives the feeling of having more choice']}
        tradeoffs={[
          'Misleading, as users might assume they shall receive the exact amount they have selected for, but limit amount depends on applicant’s credit score',
          "This version has critical messages hidden in info icon overlay, which can effect user's decision making -",
        ]}
      />
    </div>
  );
}

function NdlaIterationTwo() {
  return (
    <div className="ndla-fix is-open is-picked">
      <div className="ndla-fix-copy">
        <p className="ndla-fix-picked">
          <Tick />
          Selected
        </p>
        <h2>Iteration 2</h2>
        <p>
          Now the user gets to choose between the size of funds, which enables faster processing for
          smaller amounts instead of typing an amount in an input field and waiting for days, being
          unsure of when the processing will complete.
        </p>
      </div>
      <LottieClip
        className="ndla-fix-lottie is-card"
        src={`${bits}/iter2.json`}
        label="Iteration 2, two amount choices"
        hold={2200}
      />
      <Notes
        benefits={[
          'Lesser cognitive load',
          'Eliminates requirement of messaging that finalised funds depend on applicant’s credit score',
          'User gets clearer timelines about the process, hence increasing transparency and trust',
          'Also provides users insight about which option works better for them',
        ]}
        tradeoffs={['Limited options to select from']}
      />
    </div>
  );
}

function NdlaOutcome() {
  const [award, setAward] = useState(false);
  return (
    <div className="ndla-outcome">
      <div className="ndla-outcome-copy">
      <h2>Outcome</h2>
      <p>
        This small fix enabled us to get 30% of applications eligible for express processing within 3
        months. This was a huge lift.
      </p>
      <figure className="ndla-outcome-award">
        <button
          type="button"
          aria-label="Open the Spotlight Award"
          title="Open the Spotlight Award"
          data-tip="Open the Spotlight Award"
          onClick={() => setAward(true)}
        >
          <img src={`${bits}/award.jpg`} alt="Team Spotlight Award" />
        </button>
        <figcaption>Received a Spotlight Award for my contribution.</figcaption>
      </figure>
      {award ? (
        <div className="ndla-screen-modal" role="dialog" aria-modal="true" aria-label="Spotlight Award">
          <button type="button" className="ndla-screen-scrim" aria-label="Close" onClick={() => setAward(false)} />
          <img src={`${bits}/award.jpg`} alt="Team Spotlight Award" />
          <button
            type="button"
            className="ndla-screen-close"
            aria-label="Close"
            title="Close"
            data-tip="Close"
            onClick={() => setAward(false)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      ) : null}
      </div>
      <div className="ndla-outcome-phone">
        <div className="ndla-outcome-live">
          <NdlaProto preview="numbers2" />
        </div>
        <div className="ndla-fix-stat">
          <span className="ndla-fix-spark" aria-hidden />
          <b>30%</b>
          <p>Applications became eligible for Express processing.</p>
        </div>
      </div>
    </div>
  );
}
