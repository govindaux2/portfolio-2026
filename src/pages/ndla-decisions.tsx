import { useEffect, useRef, useState } from 'react';
import { PersonalInfoScreen, UnfreezeScreen } from './ndla-proto-screens';

/**
 * Decision 3 — unfreeze
 * Personal info → Unfreeze your credit → Unfreeze steps. Go back returns.
 */

const ui = '/case/ndla/fig/ui/card';

type NameId = 'drums' | 'account';

const names: { id: NameId; title: string; note: string }[] = [
  { id: 'drums', title: 'Eastern Drums', note: 'We have shortened your business name to fit' },
  { id: 'account', title: 'Business account', note: 'A generic name that suits compliance needs' },
];

function Radio({ on }: { on: boolean }) {
  return (
    <span className="ndla-radio">
      <img src={`${ui}/radio.svg`} alt="" width={14} height={16} />
      {on ? <i /> : null}
    </span>
  );
}

export function NameCard() {
  const [picked, setPicked] = useState<NameId | null>(null);
  const [idle, setIdle] = useState(false);
  const timer = useRef(0);

  function arm() {
    setIdle(false);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setIdle(true), 1100);
  }

  useEffect(() => {
    arm();
    return () => window.clearTimeout(timer.current);
  }, []);

  return (
    <div className="name-card" onPointerMove={arm}>
      <div className="name-card-head">
        <span className="mc-logo">
          <img src={`${ui}/mc-a.svg`} alt="" width={20} height={20} />
          <img src={`${ui}/mc-c.svg`} alt="" width={10} height={18} />
          <img src={`${ui}/mc-b.svg`} alt="" width={20} height={20} />
        </span>
        <div>
          <p>
            <strong>Mastercard</strong>
            <sup>®</sup> <strong>Access card</strong>
          </p>
          <p>Our lines of credit come with an access card.</p>
        </div>
      </div>
      <p className="name-card-label">Select a name for your card</p>
      <div className="name-card-options" role="radiogroup" aria-label="Select a name for your card">
        {names.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={picked === item.id}
            className={item.id === 'drums' && idle && picked !== 'drums' ? 'is-next' : undefined}
            onClick={() => {
              setPicked(item.id);
              arm();
            }}
          >
            <Radio on={picked === item.id} />
            <span>
              <b>{item.title}</b>
              <small>{item.note}</small>
            </span>
          </button>
        ))}
      </div>
      <img
        className="name-card-art"
        src={`${ui}/mc.png`}
        alt="Access card preview, Eastern Drums"
        width={224}
        height={125}
      />
    </div>
  );
}

const pills = ['Eastern Drums', 'Eastern D&B Mfg', 'Business account'];

export function NamePills() {
  const [pill, setPill] = useState('Eastern Drums');
  return (
    <div className="name-card name-card--pills">
      <div className="name-card-head">
        <span className="mc-logo">
          <img src={`${ui}/mc-a.svg`} alt="" width={20} height={20} />
          <img src={`${ui}/mc-c.svg`} alt="" width={10} height={18} />
          <img src={`${ui}/mc-b.svg`} alt="" width={20} height={20} />
        </span>
        <div>
          <p>
            <strong>Mastercard</strong>
            <sup>®</sup> <strong>Access card</strong>
          </p>
          <p>Our lines of credit come with an access card. Choose a name.</p>
        </div>
      </div>
      <label className="name-pill-field">
        <span>Business name on card</span>
        <b>{pill}</b>
        <button type="button" aria-label="Clear name" onClick={() => setPill('')}>
          ×
        </button>
      </label>
      <div className="name-pills">
        {pills.map((item) => (
          <button key={item} type="button" className={pill === item ? 'is-on' : undefined} onClick={() => setPill(item)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

const menu = [
  { id: 'personal', label: 'Personal info' },
  { id: 'unfreeze', label: 'Unfreeze steps' },
] as const;

export function NdlaDecisions() {
  const root = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [here, setHere] = useState<(typeof menu)[number]['id']>('personal');
  const [arrive, setArrive] = useState('');

  function go(id: (typeof menu)[number]['id']) {
    setMenuOpen(false);
    setHere(id);
    setArrive(id);
    document.getElementById(`ndla-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <section
      className="ndla-dec"
      ref={root}
      data-chapter="19"
      data-name="Prototypes"
    >
      <div className="ndla-dec-menu">
        <button
          type="button"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          Screens
        </button>
        <div className={menuOpen ? 'is-open' : undefined} inert={menuOpen ? undefined : true}>
          <button type="button" onClick={() => go('personal')}>
            Reset
          </button>
          {menu.map((item) => (
            <button key={item.id} type="button" aria-current={here === item.id ? 'true' : undefined} onClick={() => go(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="ndla-dec-block" id="ndla-personal">
        <p className="ndla-dec-kicker">Decision 3 · Unfreeze and terms</p>
        <h2>a. Unfreezing credit reminder with steps</h2>
        <div className="ndla-dec-row">
          <figure id="ndla-form" className={arrive === 'personal' ? 'is-arrive' : undefined}>
            <PersonalInfoScreen onUnfreeze={() => go('unfreeze')} />
            <figcaption>Added page level message to remind user to unfreeze credit</figcaption>
          </figure>
          <figure id="ndla-unfreeze" className={arrive === 'unfreeze' ? 'is-arrive' : undefined}>
            <UnfreezeScreen onBack={() => go('personal')} />
            <figcaption>Provided instructions to take necessary steps</figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
