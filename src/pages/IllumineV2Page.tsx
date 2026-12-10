import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './manufacturing-v2.css';
import './manufacturing-v2-type.css';
import './illumine-v2.css';
import './case-chapter.css';
import { KcCover } from './KcCover';
import { CoverThermal } from './CoverThermal';
import { ApproachDiagram } from './ApproachDiagram';
import { KcPersonas } from './KcPersonas';
import { KcProto } from './KcProto';
import { KcWalk } from './KcWalk';
import { InlineHtmlDoc } from '../components/InlineHtmlDoc';
import { SectionJump } from '../components/SectionJump';

const researchTopics = [
  'What’s a typical routine like',
  'Documentation necessity',
  'Training and Resources',
  'Parent’s concerns',
  'Commonly used tools for Record-Keeping & communication with parents',
  'Policies, precautions & standards',
  'Parent Engagement',
  'Parent’s expectations',
  'Privacy and Data',
  'Technology Usage',
  'Challenges with Child’s Development',
  'Challenges with parent communication',
  'Engagement with Children',
];

function RecordMark({ kind }: { kind: string }) {
  const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {kind === 'incident' && (
        <path {...stroke} d="M12 4.5 20 19H4L12 4.5Z M12 10v4.2 M12 16.8h.01" />
      )}
      {kind === 'child' && (
        <>
          <circle {...stroke} cx="12" cy="8" r="3" />
          <path {...stroke} d="M6 19.2c.8-2.6 3-4 6-4s5.2 1.4 6 4" />
        </>
      )}
      {kind === 'emergency' && (
        <>
          <circle {...stroke} cx="12" cy="12" r="7.5" />
          <path {...stroke} d="M12 8.5v7 M8.5 12h7" />
        </>
      )}
      {kind === 'milestone' && (
        <>
          <path {...stroke} d="M6 20V5" />
          <path {...stroke} d="M6 6.5h9.2L13.2 10l2 3.4H6" />
        </>
      )}
      {kind === 'medical' && (
        <>
          <rect {...stroke} x="5" y="4.5" width="14" height="15" rx="2" />
          <path {...stroke} d="M12 8.5v6 M9 11.5h6" />
        </>
      )}
      {kind === 'comms' && (
        <path {...stroke} d="M6.5 7h11a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 17.5 15H11l-3.2 2.6V15H6.5A1.5 1.5 0 0 1 5 13.5v-5A1.5 1.5 0 0 1 6.5 7Z" />
      )}
      {kind === 'allergy' && (
        <>
          <rect {...stroke} x="8" y="4.5" width="8" height="15" rx="4" />
          <path {...stroke} d="M8 12h8" />
        </>
      )}
      {kind === 'nap' && (
        <>
          <path {...stroke} d="M16.5 15.5a5.2 5.2 0 1 1-4.2-8.2 4.2 4.2 0 0 0 4.2 8.2Z" />
        </>
      )}
      {kind === 'feeding' && (
        <path {...stroke} d="M8 4.5v6.2a2 2 0 0 0 2 2V19 M12 4.5v15 M16 4.5v6.2a2 2 0 0 1-2 2" />
      )}
      {kind === 'activity' && (
        <>
          <rect {...stroke} x="5" y="5" width="14" height="14" rx="2" />
          <path {...stroke} d="M8 9.5h8 M8 12.5h8 M8 15.5h5" />
        </>
      )}
      {kind === 'permission' && (
        <>
          <path {...stroke} d="M7 4.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V6A1.5 1.5 0 0 1 7 4.5Z" />
          <path {...stroke} d="M13.5 4.8V9H18 M8.5 14.2l1.6 1.6 3.2-3.4" />
        </>
      )}
      {kind === 'attendance' && (
        <>
          <circle {...stroke} cx="12" cy="12" r="7" />
          <path {...stroke} d="M12 8.5V12l2.4 1.6" />
        </>
      )}
      {kind === 'immunization' && (
        <>
          <path {...stroke} d="M9 3.2h6" />
          <path {...stroke} d="M12 3.2v2.4" />
          <rect {...stroke} x="8.6" y="5.6" width="6.8" height="9" rx="1.3" />
          <path {...stroke} d="M8.6 9h6.8" />
          <path {...stroke} d="M12 14.6v5.4" />
        </>
      )}
    </svg>
  );
}

const findings = [
  {
    term: 'Job to be done',
    copy: 'The childminder’s primary job at the door is to help the child settle, and to let the parent leave knowing they are alright. Product has to own a capture that fits inside that moment, or the note home arrives after the anxiety has already peaked.',
  },
  {
    term: 'Mental model',
    copy: 'The childminder holds the morning as a goodbye and a settling, not as a stack of forms. The interface should follow the room: the door, the meal, the nap, then the note a parent can trust.',
  },
  {
    term: 'Cognitive load',
    copy: 'Allergies, doses, and what was eaten are easy to lose once the next child needs the childminder, especially a child who is still upset. The recall belongs on the page then, so the childminder can stay with that child instead of reconstructing the morning later.',
  },
  {
    term: 'Information architecture',
    copy: 'Thirteen logs describe one child. The parent who just left is looking for one reading: is my child alright. One record, with that reading first, so the childminder does not file the same meal twice and the parent is not left hunting for reassurance.',
  },
  {
    term: 'Trust and scope',
    copy: 'Parents stay when they can see the child settled after they left, and licensing in the UK and the USA still expects the file. The MVP is that daily loop: meals, naps, attendance, and the note that carries the settling. The weekly learning picture waits until the loop is fast enough for five children.',
  },
] as const;

export function IllumineV2Page() {
  const root = useRef<HTMLDivElement>(null);
  const [protoRun, setProtoRun] = useState(0);
  const [protoPosted, setProtoPosted] = useState(false);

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
    document.title = 'KynderConnect · Govinda';
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    page.classList.add('js');

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    page.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    requestAnimationFrame(() => {
      page.querySelectorAll('.hero [data-reveal]').forEach((el) => {
        el.classList.add('in');
        io.unobserve(el);
      });
    });

    const num = page.querySelector<HTMLElement>('#now-num');
    const name = page.querySelector<HTMLElement>('#now-name');
    const bar = page.querySelector<HTMLElement>('#progress');
    const chapters = [...page.querySelectorAll<HTMLElement>('[data-chapter]')];
    const onScroll = () => {
      if (!bar || !num || !name) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      const line = window.innerHeight * 0.4;
      const visible = chapters.filter((chapter) => chapter.getClientRects().length > 0);
      let cur = visible[0];
      for (const chapter of visible) {
        if (chapter.getBoundingClientRect().top <= line) cur = chapter;
      }
      if (!cur) return;
      num.textContent = cur.dataset.chapter || '';
      name.textContent = cur.dataset.name || '';
      page.classList.toggle('is-on-cover', cur.dataset.chapter === '00');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div
      className={[
        'mfg-v2 is-illumine is-on-cover',
        new URLSearchParams(window.location.search).get('thumb') === '1' && 'is-home-thumb',
      ]
        .filter(Boolean)
        .join(' ')}
      ref={root}
    >
      <nav className="nav" aria-label="Case study">
        <Link className="nav-mark" to="/">
          Govinda
        </Link>
        <SectionJump page={root} />
        <span className="progress" id="progress" />
      </nav>

      <header className="kc-cover" data-chapter="00" data-name="The project">
        <CoverThermal />
        <KcCover />
      </header>

      <main>
        <section className="chapter" data-chapter="01" data-name="My role">
          <div className="marker">
            <span className="marker-num">01</span>
            <span className="marker-name">My role</span>
          </div>
          <div className="body">
            <div className="kc-summary">
              <p className="kicker" data-reveal>
                Project summary &amp; my role
              </p>
              <h2 data-reveal>
                Kynderconnect
                <br />
                (Childcare mobile app)
              </h2>
              <dl className="kc-summary-facts" data-reveal style={{ ['--i' as string]: 1 }}>
                <div>
                  <dt>Role</dt>
                  <dd>UX designer at IBM Neudesic</dd>
                </div>
                <div>
                  <dt>Time</dt>
                  <dd>6 Months</dd>
                </div>
                <div>
                  <dt>Product</dt>
                  <dd>KynderConnect</dd>
                </div>
              </dl>
              <p className="lead" data-reveal style={{ ['--i' as string]: 2 }}>
                I worked on this childcare product with the product team and engineering. We
                delivered a concept for childminders. They use the app to record daily routine
                activities and share those updates with parents, so drop-off does not have to carry
                as much separation anxiety.
              </p>
              <h3 data-reveal style={{ ['--i' as string]: 3 }}>
                The issue
              </h3>
              <p className="lead" data-reveal style={{ ['--i' as string]: 4 }}>
                A childminder often has four to six children at once. Meals sit with naps,
                attendance, allergies, and the rest of the day’s records. The product still asked
                them to write that up after the session, from memory. About two and a half hours
                went to creating, digitising, and organising it, so parents heard how the morning
                went only once that work was done.
              </p>
              <h3 data-reveal style={{ ['--i' as string]: 5 }}>
                How the work was done
              </h3>
              <p className="lead" data-reveal style={{ ['--i' as string]: 6 }}>
                I started with research interviews, workshops and discovery sessions with
                childminders, then worked on personas and a user journey so the day was in a clear
                order. I defined the problem around one childminder and one child, compared nearby
                products, and sketched the meal as a storyboard and a user flow. I built a
                clickable prototype so product and engineering could critique a real meal, then did
                feasibility checks, a dev handoff, and UI testing.
              </p>
            </div>
          </div>
        </section>

        <section className="chapter chapter--approach" data-chapter="02" data-name="My Approach">
          <ApproachDiagram />
        </section>

        <section className="chapter" data-chapter="03" data-name="User Research">
          <div className="marker">
            <span className="marker-num">03</span>
            <span className="marker-name">User Research</span>
          </div>
          <div className="body">
            <h2 data-reveal>Topics Covered During Research</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              These are the topics I’ve covered. I’ll talk about them in more depth in the sections
              ahead.
            </p>
            <p className="lead" data-reveal style={{ ['--i' as string]: 2 }}>
              We had extensive discussions with childminders, to understand the mindset they bring
              and the abilities they are looking for, so they can complete their daily tasks easier
              and faster.
            </p>
            <ul className="topics">
              {researchTopics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="chapter" data-chapter="04" data-name="Personas">
          <div className="marker">
            <span className="marker-num">04</span>
            <span className="marker-name">Personas</span>
          </div>
          <div className="body">
            <h2 data-reveal>Personas</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              Childminder’s Persona. Parent’s Persona.
            </p>
            <KcPersonas />
          </div>
        </section>

        <section className="chapter" data-chapter="05" data-name="User Journey">
          <div className="marker">
            <span className="marker-num">05</span>
            <span className="marker-name">User Journey</span>
          </div>
          <div className="body">
            <h2 data-reveal>User Journey</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              Create, Do, Record, Update, Report, Feedback.
            </p>
            <img
              className="kc-journey"
              data-reveal
              style={{ ['--i' as string]: 2 }}
              src="/work/illumine-v2/journey-3x.png"
              width={4459}
              height={2563}
              alt="User journey across Create, Do, Record, Update, Report, and Feedback. Rows for actions, emotions, priorities, and helpful features."
            />
            <figure className="desk-note" data-reveal style={{ ['--i' as string]: 2 }}>
              <img
                src="/work/illumine-v2/journey-3x.png"
                alt="User journey across Create, Do, Record, Update, Report, and Feedback."
              />
              <figcaption>
                <strong>User Journey</strong>
                <span>Check on desktop.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="chapter" data-chapter="06" data-name="Synthesis">
          <div className="marker">
            <span className="marker-num">06</span>
            <span className="marker-name">Synthesis</span>
          </div>
          <div className="body">
            <h2 data-reveal>Emily’s mood based on a typical day’s routine</h2>
            <div className="v1-port mood-port" data-reveal style={{ ['--i' as string]: 1 }}>
              <InlineHtmlDoc
                src="/preview/illumine/emilys_mood_routine_refined-v4.html"
                title="Emily’s mood across a typical day"
              />
            </div>
            <figure className="desk-note" data-reveal style={{ ['--i' as string]: 1 }}>
              <img
                src="/work/illumine-v2/synthesis.png"
                alt="Emily’s mood across a typical day, from early morning through late evening."
              />
              <figcaption>
                <strong>Emily’s mood based on a typical day’s routine</strong>
                <span>Check on desktop.</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="chapter" data-chapter="07" data-name="Defining the problem">
          <div className="marker">
            <span className="marker-num">07</span>
            <span className="marker-name">Defining the problem</span>
          </div>
          <div className="body">
            <h2 data-reveal>Defining the problem</h2>
            <div className="prob-day" data-reveal style={{ ['--i' as string]: 1 }}>
              <p className="subhead">Emily has Lily Smith for the day</p>
              <p className="lead">
                Lily is 3. Emily is her childminder, the person the Smiths leave her with.
              </p>
              <p className="lead">
                The day reaches her parents only after it has already happened in Emily’s care.
              </p>
              <ol className="prob-steps" aria-label="Emily’s responsibilities with Lily">
                <li>
                  <h3>Plan</h3>
                  <p>Activities, the schedule, the routines, and whatever the room will need.</p>
                </li>
                <li>
                  <h3>Provide</h3>
                  <p>A weekly picture of learning for the parents, and a warm, safe room for Lily.</p>
                </li>
                <li>
                  <h3>Help</h3>
                  <p>Care when the Smiths need it, plus the play and learning that fill the day.</p>
                </li>
                <li>
                  <h3>Communicate</h3>
                  <p>What is happening, what to bring, a tip, and a report of the day sent home.</p>
                </li>
                <li>
                  <h3>Supervise</h3>
                  <p>Learning, meals, health, and the small steps that keep an accident from happening.</p>
                </li>
              </ol>
            </div>
            <div className="prob-weight" data-reveal style={{ ['--i' as string]: 2 }}>
              <p className="subhead">The same day, under pressure</p>
              <p className="lead">
                Several children share those hours. Behavior, separation, siblings, safety, time,
                and what parents expect all arrive together.
              </p>
              <ul className="prob-rows">
                <li>
                  <h3>Overlapping schedules</h3>
                  <p>Four to six children, and a different family’s drop-off, pickup, and day to keep straight.</p>
                </li>
                <li>
                  <h3>Engaging the children</h3>
                  <p>The emotional work of keeping them interested, and steadying them when they are sad.</p>
                </li>
                <li>
                  <h3>Teaching the next skill</h3>
                  <p>Socializing, talking, solving a problem, and early concepts, matched to each child’s age.</p>
                </li>
                <li>
                  <h3>Staying in touch with parents</h3>
                  <p>Updates, progress, and a clear place to raise a concern.</p>
                </li>
                <li>
                  <h3>Earning the children’s trust</h3>
                  <p>A room where they feel comfortable enough to settle with her.</p>
                </li>
                <li>
                  <h3>Separation at the door</h3>
                  <p>Patience when a parent leaves, until the child feels secure.</p>
                </li>
              </ul>
              <p className="subhead">What has to be written down</p>
              <ul className="prob-ledger" aria-label="Records a childminder keeps">
                {(
                  [
                    ['incident', 'Incident reports', 'Accidents and injuries, and how they were handled.'],
                    ['child', 'Child information', 'Name, birthday, contacts, allergies, and any special instruction.'],
                    ['emergency', 'Emergency contacts', 'Who can be reached if something happens.'],
                    ['milestone', 'Developmental milestones', 'Progress, activities, and what showed up in play.'],
                    ['medical', 'Medical records', 'History, vaccinations, and consent for medicine or care.'],
                    ['comms', 'Communication log', 'Meetings, calls, and messages with parents.'],
                    ['allergy', 'Allergy and medication', 'Conditions, doses, and the time a medicine was given.'],
                    ['nap', 'Nap and sleep', 'How long they slept, and anything unusual.'],
                    ['feeding', 'Feeding', 'What they ate, how much, and any restriction.'],
                    ['activity', 'Daily activity log', 'Meals, naps, diaper changes, and the notable moments.'],
                    ['permission', 'Permission slips', 'Signed consent for an outing or a trip.'],
                    ['attendance', 'Attendance', 'Arrival and departure, each day.'],
                    ['immunization', 'Immunization', 'Which vaccinations, and when.'],
                  ] as const
                ).map(([kind, title, copy]) => (
                  <li key={kind}>
                    <RecordMark kind={kind} />
                    <h3>{title}</h3>
                    <p>{copy}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="chapter" data-chapter="08" data-name="Product problem">
          <div className="marker">
            <span className="marker-num">08</span>
            <span className="marker-name">Product problem</span>
          </div>
          <div className="body">
            <h2 data-reveal>The childminder helps the child and the parent through separation anxiety.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              At drop-off the childminder is doing two things at once. The childminder steadies the
              child who does not want the parent to leave, and gives that parent enough to walk out.
            </p>
            <p className="lead" data-reveal style={{ ['--i' as string]: 2 }}>
              The product still asks for the record after the session, from memory. With five
              children in the room, nearly 2.5 hours still go to creating, digitising, and organising
              it, so the parent hears how the morning went only once the hard part is over.
            </p>
            <ol className="findings">
              {findings.map((item, index) => (
                <li key={item.term} data-reveal style={{ ['--i' as string]: index }}>
                  <h3>{item.term}</h3>
                  <p>{item.copy}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="chapter" data-chapter="09" data-name="Competitor Analysis">
          <div className="marker">
            <span className="marker-num">09</span>
            <span className="marker-name">Competitor Analysis</span>
          </div>
          <div className="body">
            <h2 data-reveal>Competitor Analysis</h2>
            <figure className="shot" data-reveal style={{ ['--i' as string]: 1 }}>
              <img
                src="/work/illumine-v2/competitors.png?v=4"
                alt="Competitor analysis of Procare, HiMama, Brightwheel, and SproutAbout."
              />
            </figure>
          </div>
        </section>

        <section className="chapter" data-chapter="10" data-name="Ideation">
          <div className="marker">
            <span className="marker-num">10</span>
            <span className="marker-name">Ideation</span>
          </div>
          <div className="body">
            <h2 data-reveal>Ideation</h2>
            <ul className="idea-bento">
              <li className="idea-card is-story" data-reveal style={{ ['--i' as string]: 1 }}>
                <img
                  src="/work/illumine-v2/storyboard.png?v=4"
                  alt="Storyboard. Breakfast for James, a new record, the draft, feeding him, sharing the update, and the Smiths receiving it."
                />
                <h3>Storyboard</h3>
                <p>
                  A caregiver is already logged in, and two children are checked in. She records breakfast for James, from the first draft through feeding him, and the parents receive the update.
                </p>
              </li>
              <li className="idea-card is-wire" data-reveal style={{ ['--i' as string]: 2 }}>
                <img
                  src="/work/illumine-v2/wireframes.png?v=3"
                  alt="Four homescreen options. Option 1 is annotated. Options 2, 3, and 4 are phone sketches."
                />
                <h3>Home screen</h3>
                <p>
                  Four ways to hold the daily routine. The first sketch is annotated: filters, the record, comments, attachments, and tabs for activity, the schedule, and learning journals. The others try a photo feed, a short list, and a denser board.
                </p>
              </li>
              <li className="idea-card is-chat" data-reveal style={{ ['--i' as string]: 3 }}>
                <img
                  src="/work/illumine-v2/chatbot.png"
                  alt="Flow for a new activity post. Add a post, crop photos, generate a description, tag kids, and publish."
                />
                <h3>Activity posts</h3>
                <p>
                  A shorter way to write an activity post or a learning journal. Add the post, crop the photos, generate the description, tag the children, and publish.
                </p>
              </li>
            </ul>
          </div>
        </section>

        <section className="chapter" data-chapter="11" data-name="High level User-flow">
          <div className="marker">
            <span className="marker-num">11</span>
            <span className="marker-name">High level User-flow</span>
          </div>
          <div className="body">
            <h2 data-reveal>High level User-flow</h2>
            <figure className="shot" data-reveal style={{ ['--i' as string]: 1 }}>
              <img
                src="/work/illumine-v2/flow.png?v=3"
                alt="High level user flow. Family details, attendance, routine record, communication log, and status reporting."
              />
            </figure>
          </div>
        </section>

        <section className="chapter is-fit" data-chapter="12" data-name="Drafting a meal">
          <div className="marker">
            <span className="marker-num">12</span>
            <span className="marker-name">Drafting a meal</span>
          </div>
          <div className="body">
            <KcWalk title="An example happy path for capturing a meal record." />
          </div>
        </section>

        <section className="chapter is-fit" id="prototype" data-chapter="13" data-name="Clickable prototype">
          <div className="marker">
            <span className="marker-num">13</span>
            <span className="marker-name">Clickable prototype</span>
          </div>
          <div className="body kc-beside">
            <h2 data-reveal>
              <span>Try the prototype</span>
              <svg viewBox="0 0 48 24" aria-hidden="true">
                <path d="M2 12h40M32 4l10 8-10 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </h2>
            <div className="kc-launch">
              <KcProto key={protoRun} menu={false} onPosted={setProtoPosted} />
            </div>
            <button type="button" className={`kc-try-reset${protoPosted ? ' is-ready' : ''}`} aria-label="Reset prototype" title="Reset prototype" data-tip="Reset prototype" onClick={() => { setProtoPosted(false); setProtoRun((run) => run + 1); }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                <path d="M12.2 2.6v3.1H9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </section>
      </main>

      <footer className="end">
        <Link to="/">
          <span>← Back</span>
          All cases
        </Link>
        <Link to="/mi">
          <span
            style={{
              display: 'block',
              fontFamily: 'var(--body)',
              fontWeight: 400,
              fontSize: 'var(--t-small)',
              marginBottom: 6,
            }}
          >
            Next case
          </span>
          Manufacturing
        </Link>
      </footer>
    </div>
  );
}
