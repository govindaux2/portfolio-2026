import { useEffect, useRef } from 'react';
import { SectionJump } from '../components/SectionJump';
import { Link } from 'react-router-dom';
import { NdlaApproach } from './ndla-approach';
import { NdlaCover } from './ndla-cover';
import { NdlaSummary } from './ndla-summary';
import { NdlaWalk } from './ndla-walk';
import { NdlaImpact } from './ndla-impact';
import { NdlaAmount, NdlaFixBoard, NdlaFixThree, NdlaFixTwo, NdlaNameIterations, NdlaNameOutcome } from './ndla-amount';
import { NdlaFlagReasons, NdlaTruncationDetails } from './ndla-truncation';
import { NdlaFindings, NdlaImagine, NdlaJourney, NdlaProblems, NdlaTakeaway } from './ndla-story';
import './manufacturing-v2.css';
import './manufacturing-v2-type.css';
import './ndla-case.css';
import './ndla-v2.css';
import './case-chapter.css';

const hiddenSlides = new Set(['03-impact.png', '01-roles.png', '04-screens.png', '10-screens.png']);

const slides = [
  ['Roles', '01-roles.png', 'Roles and responsibilities'],
  ['Design approach', '02-approach.png', 'Design approach'],
  ['Impact', '03-impact.png', 'Impact, past quarter 2025'],
  ['NDLA', '04-screens.png', 'New Digital Lending Application, refurbished screens'],
  ['Let’s imagine', '05-imagine.png', 'Let’s imagine Mary'],
  ['User journey', '06-journey.png', 'Glimpse of the current user journey'],
  ['Problems', '07-problems.png', 'Problems identified'],
  ['Key takeaway', '08-takeaway.png', 'Key takeaway'],
  ['Findings', '09-findings.png', 'Handpicked findings from the live environment'],
  ['Key screens', '10-screens.png', 'Key screens from the existing application flow'],
  ['Fix 1', '12-amount', 'Fixing the slow processing issue'],
  ['Fix 1', '13-fix', 'Iterations and outcome'],
  ['Fix 2', '14-name', 'The name on the card'],
  ['Fix 2', '15-flag', 'Reasons for flagging applications'],
  ['Fix 2', '16-trunc', 'Truncation details'],
  ['Fix 2', '17-name-iter', 'Iterations based on truncation logic'],
  ['Fix 3', '18-unfreeze', 'Unfreeze credit before the form begins'],
] as const;

function slideNum(index: number) {
  return String(index + 1).padStart(2, '0');
}

const visibleSlides = slides.filter((slide) => !hiddenSlides.has(slide[1]));
const prototypeNum = slideNum(visibleSlides.length);
const impactNum = slideNum(visibleSlides.length + 1);

export function NdlaV2Page() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = 'mfg-v2-font';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200;300;400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    const prev = document.title;
    document.title = 'NDLA · Govinda';
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    const num = page.querySelector<HTMLElement>('#now-num');
    const name = page.querySelector<HTMLElement>('#now-name');
    const bar = page.querySelector<HTMLElement>('#progress');
    const chapters = [...page.querySelectorAll<HTMLElement>('[data-chapter]')];
    const onScroll = () => {
      if (!bar || !num || !name) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      const line = window.innerHeight * 0.4;
      let cur = chapters[0];
      for (const chapter of chapters) {
        if (chapter.getBoundingClientRect().top <= line) cur = chapter;
      }
      if (!cur) return;
      num.textContent = cur.dataset.chapter || '';
      name.textContent = cur.dataset.name || '';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className={[
        'mfg-v2 is-ndla',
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
        <SectionJump page={root} initial={{ id: '00', name: 'Cover' }} />
        <span className="progress" id="progress" />
      </nav>

      <NdlaCover />

      <main>
        <section className="chapter ndla-summary-chapter">
          <div className="body">
            <NdlaSummary />
          </div>
        </section>
        {visibleSlides.map(([name, file, alt], index) => {
            const num = slideNum(index);
            return (
            <section className="chapter ndla-slide-chapter" key={file} data-chapter={num} data-name={name}>
              <div className="marker">
                <span className="marker-num">{num}</span>
                <span className="marker-name">{name}</span>
              </div>
              <div className="body">
                {file === '02-approach.png' ? (
                  <NdlaApproach />
                ) : file === '05-imagine.png' ? (
                  <NdlaImagine />
                ) : file === '06-journey.png' ? (
                  <NdlaJourney />
                ) : file === '07-problems.png' ? (
                  <NdlaProblems />
                ) : file === '08-takeaway.png' ? (
                  <NdlaTakeaway />
                ) : file === '09-findings.png' ? (
                  <NdlaFindings />
                ) : file === '12-amount' ? (
                  <NdlaAmount />
                ) : file === '13-fix' ? (
                  <NdlaFixBoard />
                ) : file === '14-name' ? (
                  <NdlaFixTwo />
                ) : file === '15-flag' ? (
                  <NdlaFlagReasons />
                ) : file === '16-trunc' ? (
                  <NdlaTruncationDetails />
                ) : file === '17-name-iter' ? (
                  <>
                    <NdlaNameIterations />
                    <NdlaNameOutcome />
                  </>
                ) : file === '18-unfreeze' ? (
                  <NdlaFixThree />
                ) : (
                  <img className="ndla-slide" src={`/work/ndla-v2/slides/${file}`} alt={alt} />
                )}
              </div>
            </section>
            );
          })}
        <section className="chapter is-fit" data-chapter={prototypeNum} data-name="Clickable prototype">
          <div className="marker">
            <span className="marker-num">{prototypeNum}</span>
            <span className="marker-name">Clickable prototype</span>
          </div>
          <div className="body ndla-open-pair">
            <NdlaWalk />
          </div>
        </section>
        <section className="chapter ndla-slide-chapter" data-chapter={impactNum} data-name="Impact">
          <div className="marker">
            <span className="marker-num">{impactNum}</span>
            <span className="marker-name">Impact</span>
          </div>
          <div className="body">
            <NdlaImpact />
          </div>
        </section>
      </main>

      <footer className="end ndla-end">
        <Link to="/kc">
          <span>Previous case study</span>
          KynderConnect
        </Link>
        <Link to="/mi">
          <span>Next case study</span>
          Manufacturing
        </Link>
      </footer>
    </div>
  );
}
