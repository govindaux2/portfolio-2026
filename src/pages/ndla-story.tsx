/**
 * Let’s imagine only. Words and emojis stay as on the slide.
 * The heading sits like a KinderConnect chapter: title, then the paragraph, then the board.
 */

const beats = [
  ['🍰', ['Mary is running a growing', 'bakery business and feels', 'excited about expanding.']],
  ['⚓', ['She knows she needs', '$40,000, quickly.']],
  ['💳', ['She applies for credit at', 'BankLeo & waits for the', 'line of credit to be open.']],
  ['🤞', ['She’s hopeful but also', 'nervous.']],
] as const;

const goals = [
  ['Secure funding fast without', 'endless paperwork'],
  ['Keep control of her business', '(no investors, no dilution)'],
  ['Focus on baking and customers', '—not financial admin'],
];

const pains = [
  ['Traditional financing feels slow', 'and opaque'],
  ['Unclear timelines create stress'],
  ['Fear of being stuck “waiting”', 'while opportunities pass'],
  ['Limited time to follow up or', 'chase approvals'],
];

export function NdlaImagine() {
  return (
    <div className="ndla-imagine">
      <h2>Let’s imagine</h2>
      <p className="lead">
        Mary has steady customers and strong confidence in her product. An opportunity to
        expand—new equipment, a larger space, or higher inventory—is right in front of her.
      </p>
      <div className="ndla-imagine-row">
        <figure>
          <img
            src="/work/ndla-v2/mary.png"
            width={1133}
            height={1387}
            alt="Mary at the bakery desk."
          />
          <p>
            I can’t miss this opportunity.. but requesting for funding from a bank.. feels like it’s going to take forever.
          </p>
        </figure>
        <ol>
          {beats.map(([emoji, lines]) => (
            <li key={emoji}>
              <span aria-hidden="true">{emoji}</span>
              <p>
                {lines.map((line) => (
                  <span key={line}>
                    {line.startsWith('$40,000') ? (
                      <>
                        <strong>$40,000</strong>
                        {line.slice('$40,000'.length)}
                      </>
                    ) : (
                      line
                    )}
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ol>
        <div className="ndla-imagine-side">
        <i className="ndla-imagine-rule" aria-hidden="true" />
        <aside>
          <section>
            <h3>
              <span aria-hidden="true">🎯</span>
              Goals
            </h3>
            <ul>
              {goals.map((lines) => (
                <li key={lines[0]}>
                  {lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>
              <span aria-hidden="true">😟</span>
              Pain Points
            </h3>
            <ul>
              {pains.map((lines) => (
                <li key={lines[0]}>
                  {lines.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </li>
              ))}
            </ul>
          </section>
        </aside>
        </div>
      </div>
    </div>
  );
}

function Board({ src, label }: { src: string; label: string }) {
  return (
    <img
      className="ndla-fig"
      src={src}
      alt={label}
      draggable={false}
    />
  );
}

export function NdlaJourney() {
  return (
    <div className="ndla-journey">
      <h2>Glimpse of current user journey</h2>
      <Board src="/work/ndla-v2/fig/journey.png?v=3" label="Glimpse of current user journey" />
    </div>
  );
}

export function NdlaProblems() {
  return (
    <div className="ndla-problems">
      <h2>Problems identified</h2>
      <Board src="/work/ndla-v2/fig/problems.png?v=4" label="Problems identified" />
    </div>
  );
}

export function NdlaTakeaway() {
  return (
    <div className="ndla-takeaway">
      <h2>Key takeaway</h2>
      <Board src="/work/ndla-v2/fig/takeaway.png?v=4" label="Key takeaway" />
    </div>
  );
}

export function NdlaFindings() {
  return (
    <div className="ndla-findings">
      <h2>Handpicked findings from the live environment</h2>
      <Board src="/work/ndla-v2/fig/findings.png?v=4" label="Handpicked findings from the live environment" />
    </div>
  );
}
