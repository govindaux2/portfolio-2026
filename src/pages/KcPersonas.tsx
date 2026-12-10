import { useRef, useState, type ReactNode } from 'react';
import './kc-personas.css';

const a = '/work/illumine-v2/personas';

const emilyChips = [
  'Warm, caring, and patient individual',
  'Highly organized, detail-oriented',
  'Tech-savvy',
  'Passionate about childcare trends',
];

const smithChips = [
  'caring and involved',
  'Priority for kids, always',
  'Tech-savvy',
  'Outgoing and cheerful',
];

const emilyCols = [
  {
    title: 'Challenges:',
    items: [
      "Keeping track of each child's daily activities, meals, and nap times.",
      'Managing health and safety records, including medications administered and incidents/accidents.',
      "Communicating effectively with parents about their child's progress and any concerns.",
      'Balancing administrative tasks with providing quality care and attention to the children.',
    ],
  },
  {
    title: 'Goals:',
    items: [
      'To provide high-quality care and support for the children in her care.',
      "To build strong relationships with parents and keep them informed about their child's progress.",
      'To streamline administrative tasks and reduce paperwork, so she can focus more on the children.',
      'To continue learning and staying updated on best practices in early childhood education.',
    ],
  },
  {
    title: 'Needs:',
    items: [
      'An easy-to-use app for record-keeping that allows her to quickly input and access information.',
      'A way to share daily reports and updates with parents in real-time.',
      "A system for tracking developmental milestones and planning activities that support each child's growth.",
      'A secure platform for storing and managing sensitive information, such as emergency contact details and health records.',
    ],
  },
];

const smithCols = [
  {
    title: 'Frustrations:',
    items: [
      "Difficulty in keeping track of their daughter's daily activities, meals, and nap times.",
      "Inconsistent communication from the childminder about their daughter's progress and any concerns.",
      "Lack of transparency in the childminder's record-keeping and reporting practices.",
      "Inability to access real-time updates and information about their daughter's day.",
    ],
  },
  {
    title: 'Goals:',
    items: [
      "To stay informed and involved in their daughter's care and development.",
      'To build a strong and transparent relationship with the childminder.',
      'To have peace of mind knowing that their daughter is in a safe and nurturing environment.',
      "To support their daughter's growth and development by staying updated on her progress and milestones.",
    ],
  },
  {
    title: 'Needs:',
    items: [
      "An easy-to-use app that allows them to access real-time updates and information about their daughter's activities, meals, and nap times.",
      "Clear and timely communication from the childminder about their daughter's progress and any concerns.",
      'A secure platform for accessing and managing sensitive information, such as health records and emergency contact details.',
      "A way to stay involved in their daughter's learning and development, even when they are at work.",
    ],
  },
];

const emilyMemories = [
  ['Activity planning', 'mem-activity.png', 'center'],
  ['Learning development', 'mem-learning.png', 'center'],
  ['Motor skills development', 'mem-motor.png', '32% center'],
  ['Special moments', 'mem-special.png', '38% center'],
  ['Supervising', 'mem-supervise.png', 'center 28%'],
  ['Sending updates', 'mem-updates.png', '78% center'],
];

const smithMemories = [
  ['Work place', 'mem-work.png', 'center'],
  ['Family outing', 'mem-outing.png', 'center'],
  ['Engaging in child’s learning', 'mem-learning-child.png', 'center'],
  ['Keeping child engaged', 'mem-engaged.png', 'center'],
  ['Cherishing skill improvement', 'mem-skill.png', 'center top'],
];

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="kc-block">
      <h4>{title}</h4>
      {children}
    </section>
  );
}

function Memories({ label, items }: { label: string; items: string[][] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  function markEdges() {
    const el = scroller.current;
    const frame = wrap.current;
    if (!el || !frame) return;
    const max = el.scrollWidth - el.clientWidth;
    const moreLeft = el.scrollLeft > 8;
    const moreRight = max - el.scrollLeft > 8;
    frame.classList.toggle('is-more-left', moreLeft);
    frame.classList.toggle('is-more-right', moreRight);
    setAtStart(!moreLeft);
    setAtEnd(!moreRight);
  }

  function step(dir: number) {
    const el = scroller.current;
    if (!el) return;
    const slides = [...el.querySelectorAll<HTMLElement>('figure')];
    if (slides.length < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gap = slides[1].offsetLeft - slides[0].offsetLeft;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    let left = el.scrollLeft + dir * gap;
    const place = (scroll: number, slide: HTMLElement) => slide.offsetLeft - slides[0].offsetLeft - scroll;
    if (dir > 0) {
      const clipped = slides.find((slide) => {
        const start = place(left, slide);
        return start < el.clientWidth && start + slide.offsetWidth > el.clientWidth + 2;
      });
      if (clipped) {
        const flush = clipped.offsetLeft + clipped.offsetWidth - slides[0].offsetLeft - el.clientWidth;
        if (flush > left && flush - left < gap * 0.65) left = flush;
      }
      if (max - left < 16) left = max;
    } else {
      const clipped = [...slides].reverse().find((slide) => place(left, slide) < -2);
      if (clipped) {
        const flush = clipped.offsetLeft - slides[0].offsetLeft;
        if (flush < left && left - flush < gap * 0.65) left = flush;
      }
      if (left < 16) left = 0;
    }
    left = Math.max(0, Math.min(max, left));
    el.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  }

  function onKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    }
  }

  const tilts = [-2.4, 1.8, -1.2, 2.2, -1.6, 1.4];

  return (
    <section className="kc-mem-band" aria-roledescription="carousel" aria-label={label}>
      <div className="kc-line-wrap is-more-right" ref={wrap}>
        <svg className="kc-line" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 8 Q 500 36 1000 8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
        <div
          className="kc-mems"
          ref={scroller}
          tabIndex={0}
          onScroll={markEdges}
          onKeyDown={onKey}
          aria-label={`${label}, use arrow keys to move`}
        >
          {items.map(([caption, file, position], i) => (
            <figure
              key={caption}
              aria-roledescription="slide"
              aria-label={caption}
              style={{ ['--tilt' as string]: `${tilts[i % tilts.length]}deg` }}
            >
              <span className="kc-peg" aria-hidden="true" />
              <img src={`${a}/${file}`} alt="" style={{ objectPosition: position }} />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="kc-mem-foot">
        <div className="kc-mem-nav">
          <button
            type="button"
            aria-label="Previous memory"
            title="Previous memory"
            data-tip="Previous memory"
            disabled={atStart}
            onClick={() => step(-1)}
          >
            <Chevron />
          </button>
          <button
            type="button"
            className="is-next"
            aria-label="Next memory"
            title="Next memory"
            data-tip="Next memory"
            disabled={atEnd}
            onClick={() => step(1)}
          >
            <Chevron />
          </button>
        </div>
      </div>
    </section>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M10.2 3.2 5.4 8l4.8 4.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Personas from Figma 530:1373. Childminder card, then parent card. Type is Inter Tight. */
export function KcPersonas() {
  return (
    <div className="kc-personas">
      <article className="kc-sheet" data-node-id="530:1379">
        <div className="kc-portrait">
          <img
            src={`${a}/emily.png`}
            alt="Emily Lavender, a childminder, smiling with a young child."
            style={{ objectPosition: 'center 18%' }}
          />
        </div>
        <div className="kc-sheet-main">
          <p className="kc-kicker">Childminder</p>
          <h3>Emily Lavender</h3>
          <p className="kc-role">The playful caregiver</p>
          <div className="kc-copy">
            <Block title="Background:">
              <p>
                Emily has a degree in Early Childhood Education and has been working as a childminder
                for the past 8 years. She runs a small home-based childcare service and takes care of
                children aged 6 months to 5 years. She’s passionate about providing a nurturing and
                stimulating environment for the children in her care.
              </p>
            </Block>
            <Block title="Personality:">
              <ul className="kc-chips">
                {emilyChips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
            </Block>
            {emilyCols.map((col) => (
              <Block key={col.title} title={col.title}>
                <ul>
                  {col.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Block>
            ))}
          </div>
        </div>
        <Memories label="Emily’s memories" items={emilyMemories} />
      </article>

      <article className="kc-sheet" data-node-id="530:1421">
        <div className="kc-portrait">
          <img
            src={`${a}/smiths-portrait.jpg`}
            alt="The Smiths, a family of four, outdoors together."
            style={{ objectPosition: 'center 30%' }}
          />
        </div>
        <div className="kc-sheet-main">
          <p className="kc-kicker">Parents</p>
          <h3>The Smiths</h3>
          <p className="kc-role">The cheerful parents</p>
          <div className="kc-copy">
            <Block title="Background:">
              <p>
                Sarah is a marketing manager, and David is a software engineer. They have a 3-year-old
                daughter, Lily, &amp; a 4-year-old son, Jamie, who are enrolled in a home-based
                childcare service run by a childminder for childcare during the day time. They are
                both busy professionals who value open communication and transparency when it comes to
                their daughter&apos;s care.
              </p>
            </Block>
            <Block title="Personality:">
              <ul className="kc-chips">
                {smithChips.map((chip) => (
                  <li key={chip}>{chip}</li>
                ))}
              </ul>
            </Block>
            {smithCols.map((col) => (
              <Block key={col.title} title={col.title}>
                <ul>
                  {col.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Block>
            ))}
          </div>
        </div>
        <Memories label="The Smith’s memories" items={smithMemories} />
      </article>
    </div>
  );
}
