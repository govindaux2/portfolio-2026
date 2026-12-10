/**
 * After Fix 2. Layout follows the two Figma frames (reasons, then truncation details).
 * Type and color are the v2 case theme.
 */

const reasons = [
  {
    title: 'Compliance & Verification (KYC / Policy)',
    wide: false,
    points: [
      'Legal business name is verified, card name isn’t',
      'Mismatch creates identity inconsistency during validation',
      'Higher chance of wrong or manipulated business info',
      'Can violate issuer/bank naming policies',
    ],
  },
  {
    title: 'Risk & Misuse (Fraud / Abuse)',
    wide: false,
    points: [
      'Free-text allows any string (nicknames, random text)',
      'Impersonation risk (well-known brands / fake businesses)',
      'Misrepresentation risk (misleading identity on card)',
      'Use of restricted terms (Bank, Govt, Police, IRS, Visa, etc.)',
      'Offensive / inappropriate text risk (cuss words, hate terms)',
    ],
  },
  {
    title: 'Operational & Experience (Ops / Print / Support)',
    wide: true,
    points: [
      'Causes manual review workload and approval delays',
      'Printing errors / truncation / unsupported characters',
      'More reissue requests and customer dissatisfaction',
      'Adds downstream friction for disputes, tracking, and support',
    ],
  },
];

const pairs: [string, string][] = [
  ['Company', 'Co'],
  ['Corporation', 'Corp'],
  ['Inc.', 'Inc'],
  ['Incorporated', 'Inc'],
  ['L.L.C.', 'LLC'],
  ['Limited', 'Ltd'],
  ['Limited Liability Company', 'LLC'],
  ['Limited Partnership', 'LP'],
  ['Organization', 'Org'],
  ['P.L.L.C.', 'PLLC'],
  ['And', '&'],
  ['Associates / Association', 'Assoc'],
  ['Building', 'Bldg'],
  ['Consulting', 'Consult'],
  ['Construction', 'Const'],
  ['Development / Developer', 'Dev'],
  ['Distributor(s)', 'Dist'],
  ['First', '1st'],
  ['Group', 'Grp'],
  ['Management', 'Mgmt'],
  ['Photography', 'Photo'],
  ['Service / Services', 'Svc/Svcs'],
  ['Technology', 'Tech'],
  ['Transportation', 'Transport'],
  ['The', 'drop if leading'],
];

const SHEET_COLS = 30;
const SHEET_LIMIT = 21;

type SheetLine = {
  label?: string;
  phrase?: string;
  mark?: string;
  note?: string;
  noteTone?: 'yes' | 'plain';
};

const sheet: SheetLine[] = [
  { label: 'Example 1', phrase: 'ANIRUDDHA BAKERS AND FOODS', mark: 'AND' },
  {
    phrase: 'ANIRUDDHA BAKERS & FOODS',
    mark: '&',
    note: 'AND is replaced with &. Name is still longer than 21 characters',
  },
  { phrase: 'ANIRUDDHA BAKERS', note: 'Shortened version', noteTone: 'yes' },
  { phrase: 'BUSINESS ACCOUNT', note: 'Optional', noteTone: 'yes' },
  {},
  { label: 'Example 2', phrase: 'ANIRUDDH GRAND TRAVEL' },
  { phrase: 'ANIRUDDH GRAND TRAVEL', note: 'As is. No UI displayed', noteTone: 'yes' },
  {},
  {
    label: 'Example 3',
    phrase: 'HEADFIRST MEDIA COLLECTION',
    mark: 'COLLECTION',
    note: 'COLLECTION is truncated',
  },
  { phrase: 'HEADFIRST MEDIA', note: 'Shortened version', noteTone: 'yes' },
  { phrase: 'BUSINESS ACCOUNT', note: 'Optional', noteTone: 'yes' },
];

function sheetCells(line: SheetLine) {
  const chars = (line.phrase ?? '').split('');
  const at = line.mark ? (line.phrase ?? '').indexOf(line.mark) : -1;
  const end = at >= 0 ? at + (line.mark?.length ?? 0) : -1;
  return Array.from({ length: SHEET_COLS }, (_, i) => {
    const ch = chars[i] ?? '';
    return {
      ch: ch === ' ' ? '' : ch,
      hot: at >= 0 && i >= at && i < end && ch !== ' ' && ch !== '',
      limit: i + 1 === SHEET_LIMIT,
    };
  });
}

export function NdlaFlagReasons() {
  return (
    <div className="ndla-trunc">
      <div className="ndla-trunc-col">
        <h2>Reasons for flagging applications</h2>
        <div className="ndla-reason-grid">
          {reasons.map((card) => (
            <article key={card.title} className={card.wide ? 'is-wide' : undefined}>
              <h3>{card.title}</h3>
              <ul>
                {card.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
      <div className="ndla-trunc-col">
        <h2>Introducing truncation logic</h2>
        <div className="ndla-logic">
          <div className="ndla-logic-step">
            <p>To ensure the risk of Legal business name &amp; name on card mismatch to be minimised</p>
          </div>
          <svg className="ndla-logic-arrow" viewBox="0 0 16 36" aria-hidden="true">
            <path d="M8 0v26" />
            <path d="M3 22l5 8 5-8" />
          </svg>
          <div className="ndla-logic-step">
            <p>
              System will apply a truncation logic &amp; provide a shortened version of the legal business name that is
              fully compliant with business policies
            </p>
            <p className="ndla-logic-aside">
              <span className="ndla-logic-emoji" aria-hidden="true">
                🙇‍♂️
              </span>
              <span>Reducing human error &amp; cognitive load for the user</span>
            </p>
          </div>
          <svg className="ndla-logic-arrow" viewBox="0 0 16 36" aria-hidden="true">
            <path d="M8 0v26" />
            <path d="M3 22l5 8 5-8" />
          </svg>
          <div className="ndla-logic-step">
            <p>Then user can choose to proceed with the suggested name</p>
            <p className="ndla-logic-aside">
              <span className="ndla-logic-emoji" aria-hidden="true">
                🎨
              </span>
              <span>Preserves flexibility for personalisation</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NdlaTruncationDetails() {
  return (
    <div className="ndla-trunc is-details">
      <h2>Truncation details</h2>
      <div className="ndla-trunc-col">
          <h3>Truncation rules</h3>
          <div className="ndla-rule-grid">
            <article>
              <h4>Rule 0: Allowed characters</h4>
              <ul>
                <li>Only letters, numbers, spaces are allowed</li>
                <li>Special characters allowed: &amp;, -</li>
                <li>Any other special characters are removed/truncated (even if the name is ≤ 21 chars)</li>
              </ul>
            </article>
            <article>
              <h4>Rule 1: Clean-up first</h4>
              <p>Before abbreviating:</p>
              <ul>
                <li>Remove punctuation like comma (,) and period (.)</li>
                <li>Replace AND → &amp;</li>
              </ul>
            </article>
            <article>
              <h4>Rule 2: If the name ends with a business suffix → abbreviate it</h4>
              <ul>
                <li>Company → Co</li>
                <li>Corporation → Corp</li>
                <li>Incorporated / Inc. → Inc</li>
                <li>Limited → Ltd</li>
                <li>Limited Liability Company → LLC</li>
                <li>Limited Partnership → LP</li>
              </ul>
            </article>
            <article className="is-wide">
              <h4>Rule 3: Replace common long words with their abbreviations</h4>
              <ul className="is-two">
                <li>Associates / Association → Assoc</li>
                <li>Building → Bldg</li>
                <li>Consulting → Consult</li>
                <li>Construction → Const</li>
                <li>Development / Developer → Dev</li>
                <li>Distributor(s) → Dist</li>
                <li>First → 1st</li>
                <li>Group → Grp</li>
                <li>Management → Mgmt</li>
                <li>Photography → Photo</li>
                <li>Service / Services → Svc/Svcs</li>
                <li>Technology → Tech</li>
                <li>Transportation → Transport</li>
              </ul>
            </article>
            <article>
              <h4>Rule 4: Remove leading “The”</h4>
              <p>If the name begins with “The”, drop it.</p>
            </article>
          </div>
      </div>
      <div className="ndla-trunc-col">
          <h3>Ex: Shortened business names after applying truncation logic</h3>
          <div className="ndla-short">
            <p>
              Eastern Drums and
              <br />
              Barrels Manufacturing
            </p>
            <svg viewBox="0 0 72 16" aria-hidden="true">
              <path d="M2 8h58" />
              <path d="M52 3l12 5-12 5" />
            </svg>
            <p>
              Eastern Drums &amp;
              <br />
              Barrels Mfg
            </p>
            <svg className="is-fork" viewBox="0 0 64 96" aria-hidden="true">
              <path d="M2 48h18" />
              <path d="M20 48V20h32" />
              <path d="M20 48v28h32" />
              <path d="M46 16l8 4-8 4" />
              <path d="M46 72l8 4-8 4" />
            </svg>
            <div className="ndla-short-picks">
              <span>Eastern D&amp;B Mfg</span>
              <span>Eastern Drums</span>
            </div>
          </div>
      </div>
      <div className="ndla-detail-boards">
        <section className="ndla-board is-sheet" aria-label="Truncation logic examples">
          <h3>Truncation logic examples</h3>
          <div className="ndla-sheet">
            <div className="ndla-sheet-limit">
              <span>LIMIT</span>
            </div>
            <div className="ndla-sheet-nums" aria-hidden="true">
              <span />
              {Array.from({ length: SHEET_COLS }, (_, i) => (
                <span key={i} className={i + 1 === SHEET_LIMIT ? 'is-limit' : undefined}>
                  {i + 1}
                </span>
              ))}
              <span />
            </div>
            {sheet.map((line, index) => (
              <div className={`ndla-sheet-row${index === 0 ? ' is-first' : ''}`} key={index}>
                <span className="ndla-sheet-label">{line.label ?? ''}</span>
                {sheetCells(line).map((cell, i) => (
                  <span
                    key={i}
                    className={`ndla-cell${cell.limit ? ' is-limit' : ''}${i === 0 ? ' is-start' : ''}${i === SHEET_COLS - 1 ? ' is-end' : ''}`}
                    data-tone={cell.hot ? 'hot' : undefined}
                  >
                    {cell.ch}
                  </span>
                ))}
                {line.note ? (
                  <p className="ndla-sheet-note" data-tone={line.noteTone ?? 'plain'}>
                    <svg viewBox="0 0 18 10" aria-hidden="true">
                      <path d="M17 5H3" />
                      <path d="M7 1L2 5l5 4" />
                    </svg>
                    <span>{line.note}</span>
                  </p>
                ) : (
                  <span />
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="ndla-board ndla-pairs">
          <h3>Sample truncation rules</h3>
          <ul>
            {pairs.map(([long, short]) => (
              <li key={long}>
                <span>{long}</span>
                <span>{short}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
