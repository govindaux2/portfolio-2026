import { useEffect, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams, type To } from 'react-router-dom';

import {
  isPageId,
  pages,
  sources,
  typeCombos,
  type ColorMode,
  type PageId,
} from '../design-systems/illumine';
import rulesSource from '../design-systems/illumine/RULES.md?raw';
import styles from './illumine-design-system.module.css';

function IconButton({
  label,
  to,
  onClick,
  children,
  className,
}: {
  label: string;
  to?: To;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  const classNames = [styles.icon, className].filter(Boolean).join(' ');
  if (to) {
    return (
      <Link to={to} className={classNames} aria-label={label} title={label} data-tip={label}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={classNames}
      aria-label={label}
      title={label}
      data-tip={label}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M2.8 7.1 8 2.8l5.2 4.3V13a.7.7 0 0 1-.7.7H9.4V9.2H6.6v4.5H3.5a.7.7 0 0 1-.7-.7Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M9.5 3.5 5 8l4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
      <path
        d="M6 4H4.5A2.5 2.5 0 0 0 4.5 9H6M10 12h1.5a2.5 2.5 0 0 0 0-5H10M6.5 8h3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RulesIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M4 2.5h6.2L13 5.3V13.5H4Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M6 7.5h5M6 10h5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <circle cx="8" cy="8" r="2.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M10.2 2.2a5.2 5.2 0 1 0 3.6 8.8 4.4 4.4 0 0 1-3.6-8.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type StudioChoice = {
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
  href: (page: PageId) => string;
};

function Chrome({ pageLabel, choice }: { pageLabel: string; choice: StudioChoice }) {
  const navigate = useNavigate();
  const modeLabel = choice.mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode';

  return (
    <header className={styles.bar}>
      <IconButton label="Home" to="/">
        <HomeIcon />
      </IconButton>
      <IconButton label="Back" onClick={() => navigate(-1)}>
        <BackIcon />
      </IconButton>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link to={choice.href('plan')} className={styles.crumbLink}>
          Illumine DS
          <LinkIcon />
        </Link>
        <span className={styles.sep} aria-hidden="true">
          /
        </span>
        <span className={styles.here} aria-current="page">
          {pageLabel}
        </span>
      </nav>
      <div className={styles.tools}>
        <div className={styles.group}>
          <button
            type="button"
            className={styles.mode}
            aria-pressed={choice.mode === 'dark'}
            aria-label={modeLabel}
            title={modeLabel}
            data-tip={modeLabel}
            onClick={() => choice.setMode(choice.mode === 'light' ? 'dark' : 'light')}
          >
            {choice.mode === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
        <div className={styles.group}>
          <IconButton label="Illumine DS rules" to="/lab/illumine-ds/rules" className={styles.rules}>
            <RulesIcon />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

function inlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, index) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code key={index}>{part.slice(1, -1)}</code>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

function RulesBody({ source }: { source: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    blocks.push(
      <ul key={`list-${blocks.length}`}>
        {list.map((item) => (
          <li key={item}>{inlineCode(item)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  for (const line of source.split('\n')) {
    if (line.startsWith('- ')) {
      list.push(line.slice(2));
      continue;
    }
    flush();
    if (!line.trim()) continue;
    if (line.startsWith('### ')) blocks.push(<h3 key={line}>{inlineCode(line.slice(4))}</h3>);
    else if (line.startsWith('## ')) blocks.push(<h2 key={line}>{inlineCode(line.slice(3))}</h2>);
    else if (line.startsWith('# ')) blocks.push(<h1 key={line}>{inlineCode(line.slice(2))}</h1>);
    else blocks.push(<p key={line}>{inlineCode(line)}</p>);
  }
  flush();
  return <article className={styles.doc}>{blocks}</article>;
}

function PageNav({ page, choice }: { page: PageId; choice: StudioChoice }) {
  return (
    <nav className={styles.pages} aria-label="In this theme">
      {pages.map((item) =>
        item.open ? (
          <Link
            key={item.id}
            to={choice.href(item.id)}
            className={styles.pageLink}
            aria-current={item.id === page ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ) : (
          <span key={item.id} className={styles.pageWait}>
            {item.label}
          </span>
        ),
      )}
    </nav>
  );
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a className={styles.sourceLink} href={href} target="_blank" rel="noreferrer">
      {children}
      <LinkIcon />
    </a>
  );
}

function PlanPage() {
  return (
    <section className={`${styles.case} ${styles.stack}`}>
      <div className={styles.decision}>
        <h1>Type before color.</h1>
        <p className={styles.lede}>
          The hue sets are off the bar. A color has to sit on a title and a body, and those are not chosen yet.
        </p>
        <ol className={styles.principles}>
          <li>
            <strong>1. Plan.</strong> Differentiator, scalability, and accessibility stay the tests. This page is the
            order. Nothing visual is frozen.
          </li>
          <li>
            <strong>2. Type.</strong> Three pairings. Each one uses a single ratio, an 18px body, and a title that is
            two steps up that ratio. The sentence is the same in all three, so the face is what changes.
          </li>
          <li>
            <strong>3. Color, after a pairing is marked.</strong> One paper, one ink, one action. Not six themes.
            Light and dark stay, because the type has to be read in both.
          </li>
        </ol>
        <p className={styles.note}>
          Body line height is 1.5 so a reader who needs WCAG text spacing is already in the default, not fighting a
          tighter setting. Lines stay under 66 characters, inside the 80-character guidance.
        </p>
        <p className={styles.sources}>
          {sources.map((item) => (
            <SourceLink key={item.href} href={item.href}>
              {item.label}
            </SourceLink>
          ))}
        </p>
      </div>
    </section>
  );
}

function TypePage() {
  return (
    <section className={`${styles.case} ${styles.stack}`}>
      <div className={styles.decision}>
        <h1>Title, then the sentence.</h1>
        <p className={styles.lede}>
          Same words in each combo. The title face, the body face, and the scale are the only changes.
        </p>
      </div>
      <div className={styles.combos}>
        {typeCombos.map((combo) => (
          <article key={combo.id} className={styles.combo}>
            <header className={styles.comboHead}>
              <h2>{combo.label}</h2>
              <p>
                {combo.titleFace} titles · {combo.bodyFace} body · {combo.ratioName} {combo.ratio}
              </p>
            </header>
            <p
              className={styles.comboTitle}
              style={{ fontFamily: combo.titleCss, fontSize: combo.titleSize, fontWeight: combo.titleWeight }}
            >
              Maya is resting
            </p>
            <p
              className={styles.comboBody}
              style={{ fontFamily: combo.bodyCss, fontSize: combo.body, fontWeight: combo.bodyWeight }}
            >
              She fell asleep after lunch. The note stays on her day, so the next teacher does not start the question
              again.
            </p>
            <p className={styles.comboMeta} style={{ fontFamily: combo.bodyCss }}>
              <span style={{ fontSize: combo.labelSize, fontWeight: combo.labelWeight }}>Nap</span>
              <span style={{ fontSize: combo.caption, fontWeight: combo.captionWeight }}>12:40 · Room 2</span>
            </p>
            <p className={styles.comboScale}>
              Title {combo.titleSize}px / {combo.titleWeight} · Body {combo.body}px / {combo.bodyWeight} · Label{' '}
              {combo.labelSize}px / {combo.labelWeight} · Caption {combo.caption}px / {combo.captionWeight}
            </p>
            <p className={styles.comboReason}>{combo.reason}</p>
          </article>
        ))}
        <p className={styles.sources}>
          {sources.map((item) => (
            <SourceLink key={item.href} href={item.href}>
              {item.label}
            </SourceLink>
          ))}
        </p>
      </div>
    </section>
  );
}

export function IllumineDesignSystemPage() {
  const params = useParams();
  const pageParam = params.page;
  const [searchParams, setSearchParams] = useSearchParams();
  const rules = window.location.pathname.endsWith('/rules');
  const legacy = Boolean(params['*']);
  const mode: ColorMode = searchParams.get('mode') === 'dark' ? 'dark' : 'light';
  const page: PageId = isPageId(pageParam) ? pageParam : 'plan';

  const searchFor = (next?: { mode?: ColorMode }) => {
    const query = new URLSearchParams();
    query.set('mode', next?.mode ?? mode);
    return `?${query}`;
  };

  const choice: StudioChoice = {
    mode,
    setMode: (next) => setSearchParams(searchFor({ mode: next }), { replace: true }),
    href: (nextPage) => `/lab/illumine-ds/${nextPage}${searchFor()}`,
  };

  useEffect(() => {
    const label = rules ? 'Rules' : page === 'type' ? 'Type' : 'Plan';
    document.title = `Illumine DS · ${label}`;
  }, [page, rules]);

  if (!rules && (legacy || !pageParam || !isPageId(pageParam))) {
    return <Navigate to={`/lab/illumine-ds/plan${searchFor()}`} replace />;
  }

  return (
    <div className={`${styles.studio} illumine-ds`}>
      <Chrome pageLabel={rules ? 'Rules' : page === 'type' ? 'Type' : 'Plan'} choice={choice} />
      {rules ? (
        <RulesBody source={rulesSource} />
      ) : (
        <div className={`${styles.theme} illumine-theme`} data-mode={mode}>
          <PageNav page={page} choice={choice} />
          {page === 'type' ? <TypePage /> : <PlanPage />}
        </div>
      )}
    </div>
  );
}

