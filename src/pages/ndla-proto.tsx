import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { StatusBar } from './kc-parts';
import { legalCopy } from './ndla-legal';
import { UnfreezeScreen } from './ndla-proto-screens';
import './ndla-proto.css';

const bits = '/work/ndla-v2/proto';

type Screen =
  | 'offer'
  | 'personal'
  | 'business'
  | 'details'
  | 'numbers'
  | 'numbers2'
  | 'terms'
  | 'done'
  | 'esign'
  | 'owner'
  | 'guarantee'
  | 'credit'
  | 'unfreeze'
  | 'components';

export type NdlaGuide = {
  screen: Screen;
  text: Record<string, string>;
  pick: Record<string, string>;
  busy: boolean;
  banner?: boolean;
};

const GuideCtx = createContext<NdlaGuide | null>(null);

const idleGuide: NdlaGuide = { screen: 'offer', text: {}, pick: {}, busy: false };

function useGuideFill(label: string, setValue: (value: string) => void, enabled: boolean, instant = false) {
  const guide = useContext(GuideCtx);
  const target = enabled && guide ? (guide.text[`${guide.screen}:${label}`] ?? '') : '';
  useEffect(() => {
    if (!enabled || !target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || instant) {
      setValue(target);
      return;
    }
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setValue(target.slice(0, i));
      if (i >= target.length) window.clearInterval(timer);
    }, 42);
    return () => window.clearInterval(timer);
  }, [enabled, target, setValue, instant]);
}

const pages: { id: Screen; label: string }[] = [
  { id: 'offer', label: 'Offer' },
  { id: 'personal', label: 'Personal info' },
  { id: 'unfreeze', label: 'Unfreeze your credit' },
  { id: 'business', label: 'Business info' },
  { id: 'details', label: 'Business details' },
  { id: 'numbers', label: 'Let’s talk numbers' },
  { id: 'numbers2', label: 'Let’s talk numbers 2' },
  { id: 'terms', label: 'Terms & conditions' },
  { id: 'done', label: 'You are all set' },
  { id: 'esign', label: 'ESIGN consent' },
  { id: 'owner', label: 'Beneficial owner' },
  { id: 'guarantee', label: 'Personal guarantee' },
  { id: 'credit', label: 'Consent to pull credit' },
  { id: 'components', label: 'Components' },
];

export function NdlaProto({
  preview,
  spotlight,
  guide = null,
}: {
  preview?: Screen;
  spotlight?: 'legal' | 'card' | 'banner';
  guide?: NdlaGuide | null;
} = {}) {
  const root = useRef<HTMLDivElement>(null);
  const [screen, setScreen] = useState<Screen>(guide?.screen ?? preview ?? 'offer');
  const [open, setOpen] = useState(false);
  const [banner, setBanner] = useState(true);

  function go(next: Screen) {
    setScreen(next);
    setOpen(false);
    if (next === 'personal') setBanner(true);
  }

  useLayoutEffect(() => {
    const phone = root.current?.querySelector<HTMLElement>('.ndla-phone-screen');
    if (!phone || !preview) return;
    const pin = () => {
      if (phone.scrollTop !== 0) phone.scrollTop = 0;
    };
    pin();
    phone.addEventListener('scroll', pin);
    return () => phone.removeEventListener('scroll', pin);
  }, [screen, preview]);

  const shown = guide?.screen ?? screen;

  return (
    <GuideCtx.Provider value={guide ?? idleGuide}>
    <div className="ndla-proto" ref={root}>
      <div className="ndla-proto-fit">
      {preview || guide ? null : <div className={`ndla-jump ${open ? 'is-open' : ''}`}>
        <button
          type="button"
          className="ndla-jump-toggle"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          Pages
          <i />
        </button>
        <div className="ndla-jump-panel">
          <div>
            <div className="ndla-jump-list">
              <button type="button" className="ndla-reset" onClick={() => go('offer')}>
                Reset
              </button>
              {pages.map((page) => (
                <button
                  key={page.id}
                  type="button"
                  aria-current={screen === page.id ? 'true' : undefined}
                  onClick={() => go(page.id)}
                >
                  {page.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>}
      <div className="ndla-phone-slot">
      <div className="ndla-phone">
        <div className="ndla-phone-screen">
          {shown === 'offer' ? (
            <Offer onGuest={() => go('personal')} />
          ) : shown === 'personal' ? (
            <Personal
              banner={banner}
              markBanner={spotlight === 'banner'}
              onCloseBanner={() => setBanner(false)}
              onUnfreeze={() => go('unfreeze')}
              onBack={() => go('offer')}
              onNext={() => go('business')}
            />
          ) : shown === 'business' ? (
            <Business onBack={() => go('personal')} onNext={() => go('details')} />
          ) : shown === 'details' ? (
            <Details onBack={() => go('business')} onNext={() => go('numbers')} markLegal={spotlight === 'legal'} />
          ) : shown === 'numbers' ? (
            <Numbers onBack={() => go('details')} onNext={() => go('terms')} markCard={spotlight === 'card'} />
          ) : shown === 'numbers2' ? (
            <NumbersTwo picked={preview === 'numbers2'} />
          ) : shown === 'terms' ? (
            <Terms onBack={() => go('numbers')} onNext={() => go('done')} onOpen={go} />
          ) : shown === 'done' ? (
            <Done onClose={() => go('offer')} />
          ) : shown === 'esign' ? (
            <Doc title="ESIGN consent to use electronic records and signatures" body={legalCopy.esign} onBack={() => go('terms')} />
          ) : shown === 'owner' ? (
            <Doc title="Beneficial owner certification" body={legalCopy.owner} onBack={() => go('terms')} />
          ) : shown === 'guarantee' ? (
            <Doc title="Application and personal guarantee" body={legalCopy.guarantee} onBack={() => go('terms')} />
          ) : shown === 'credit' ? (
            <Doc title="Consent to pull credit" body={legalCopy.credit} onBack={() => go('terms')} />
          ) : shown === 'unfreeze' ? (
            <>
              <Status />
              <UnfreezeScreen bare onBack={() => go('personal')} />
            </>
          ) : (
            <Components />
          )}
        </div>
      </div>
      </div>
      </div>
    </div>
    </GuideCtx.Provider>
  );
}

function Status() {
  return <StatusBar />;
}

function RadioMark({ on = false }: { on?: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="#585858" strokeWidth="2" />
      {on ? <circle cx="12" cy="12" r="5" fill="#1c1c1c" /> : null}
    </svg>
  );
}

function Offer({ onGuest }: { onGuest: () => void }) {
  return (
    <div className="ndla-offer">
      <Status />
      <header className="ndla-offer-bar">
        <img src={`${bits}/icon-menu.svg`} alt="" width={24} height={24} />
        <span className="ndla-brand">
          <img src={`${bits}/logo-lion.svg?v=2`} alt="" width={29} height={30} />
          BANKLEO
        </span>
        <span className="ndla-lock">
          <img src={`${bits}/icon-lock-ring.svg`} alt="" width={40} height={40} />
          <img src={`${bits}/icon-lock.svg`} alt="" width={16} height={16} />
        </span>
      </header>
      <img className="ndla-hero-shot" src={`${bits}/hero-banner.png?v=3`} alt="" />
      <section className="ndla-need">
        <h3>What you need to apply</h3>
        <p>
          <img src={`${bits}/icon-mobile.svg`} alt="" width={15} height={24} />
          Mobile number
        </p>
        <p className="is-strong">
          <span>
            <img src={`${bits}/icon-star.svg`} alt="" width={12} height={12} />
            <img src={`${bits}/icon-star.svg`} alt="" width={12} height={12} />
            <img src={`${bits}/icon-star.svg`} alt="" width={12} height={12} />
          </span>
          Social Security number
        </p>
        <p className="ndla-know">Know more</p>
      </section>
      <div className="ndla-actions">
        <button type="button" className="ndla-btn is-secondary">
          Sign on
        </button>
        <button type="button" className="ndla-btn is-primary" data-demo="guest" onClick={onGuest}>
          Apply as a guest
        </button>
      </div>
      <p className="ndla-legal">
        By selecting Sign on or Apply as guest, you confirm that you have authority to manage the business and request
        this line of credit.
      </p>
      <p className="ndla-legal is-clamp">
        You agree that Bankleo may contact you at the number you provide using automated calls or texts. Message and
        data rates may apply. This consent does not allow Bankleo to contact you for marketing.
      </p>
      <div className="ndla-offer-more">
        <button type="button" className="ndla-btn is-tertiary" disabled>
          See more
          <img src={`${bits}/icon-chevron.svg`} alt="" />
        </button>
      </div>
    </div>
  );
}

function Components() {
  return (
    <div className="ndla-personal">
      <Status />
      <header className="ndla-personal-bar">
        <h3>Components</h3>
      </header>
      <div className="ndla-personal-body">
        <section>
          <h4>Input</h4>
          <Specimen caption="Empty">
            <Field label="component" />
          </Specimen>
          <Specimen caption="Focus">
            <Sample state="focus" />
          </Specimen>
          <Specimen caption="Filled">
            <Sample state="filled" value="Value" />
          </Specimen>
          <Specimen caption="Subtext">
            <Sample state="empty" note="Helper text sits under the field." />
          </Specimen>
          <Specimen caption="Error">
            <Sample state="error" value="Value" note="Enter a valid value." />
          </Specimen>
          <Specimen caption="Disabled">
            <Sample state="disabled" />
          </Specimen>
          <Specimen caption="Mandatory">
            <Field label="component" />
          </Specimen>
          <Specimen caption="Optional">
            <Field label="component" required={false} />
          </Specimen>
        </section>
        <section>
          <h4>Types</h4>
          <Specimen caption="Dropdown">
            <Sample state="empty" icon={`${bits}/icon-chevron.svg`} />
          </Specimen>
          <Specimen caption="What’s this?">
            <Field label="component" kind="select" noteLink="What’s this?" />
          </Specimen>
          <Specimen caption="Dropdown open">
            <Sample state="filled" value="Option" icon={`${bits}/icon-chevron.svg`} menu={['Option', 'Option']} />
          </Specimen>
          <Specimen caption="Date">
            <Field label="component" icon={`${bits}/icon-calendar.svg`} kind="date" />
            <p className="ndla-field-note">MM/DD/YYYY</p>
          </Specimen>
          <Specimen caption="Date picker">
            <DateCard />
          </Specimen>
        </section>
        <section>
          <h4>Buttons</h4>
          <Specimen caption="Primary">
            <ProtoButton tone="primary">Apply as a guest</ProtoButton>
          </Specimen>
          <Specimen caption="Primary · icon left">
            <ProtoButton tone="primary" icon={`${bits}/icon-lock.svg`}>
              Apply as a guest
            </ProtoButton>
          </Specimen>
          <Specimen caption="Primary · icon right">
            <ProtoButton tone="primary" icon={`${bits}/icon-chevron.svg`} iconSide="end">
              Apply as a guest
            </ProtoButton>
          </Specimen>
          <Specimen caption="Secondary">
            <ProtoButton tone="secondary">Sign on</ProtoButton>
          </Specimen>
          <Specimen caption="Secondary · icon left">
            <ProtoButton tone="secondary" icon={`${bits}/icon-lock.svg`}>
              Sign on
            </ProtoButton>
          </Specimen>
          <Specimen caption="Secondary · icon right">
            <ProtoButton tone="secondary" icon={`${bits}/icon-chevron.svg`} iconSide="end">
              Sign on
            </ProtoButton>
          </Specimen>
          <Specimen caption="Tertiary">
            <ProtoButton tone="tertiary" icon={`${bits}/icon-save.svg`}>
              Save
            </ProtoButton>
          </Specimen>
          <Specimen caption="Tertiary · icon right">
            <ProtoButton tone="tertiary" icon={`${bits}/icon-chevron.svg`} iconSide="end">
              Save
            </ProtoButton>
          </Specimen>
          <Specimen caption="Tertiary · See more">
            <div className="ndla-see-pair">
              <SeeMore />
              <SeeMore open />
            </div>
          </Specimen>
        </section>
        <section>
          <h4>Radio</h4>
          <Specimen caption="Unselected">
            <Radio label="Yes" />
          </Specimen>
          <Specimen caption="Selected">
            <Radio label="Yes" checked />
          </Specimen>
          <Specimen caption="Disabled">
            <Radio label="Yes" disabled />
          </Specimen>
          <Specimen caption="Disabled selected">
            <Radio label="Yes" checked disabled />
          </Specimen>
          <Specimen caption="Group">
            <RadioGroup />
          </Specimen>
        </section>
      </div>
    </div>
  );
}

function ProtoButton({
  tone,
  icon,
  iconSide = 'start',
  children,
}: {
  tone: 'primary' | 'secondary' | 'tertiary';
  icon?: string;
  iconSide?: 'start' | 'end';
  children: ReactNode;
}) {
  const mark = icon ? (
    <img className={icon.endsWith('icon-chevron.svg') ? 'is-forward' : ''} src={icon} alt="" />
  ) : null;
  return (
    <button type="button" className={`ndla-btn is-${tone}`}>
      {iconSide === 'start' ? mark : null}
      {children}
      {iconSide === 'end' ? mark : null}
    </button>
  );
}

function Radio({
  label,
  note,
  checked = false,
  disabled = false,
  demo,
  onChange,
}: {
  label: string;
  note?: string;
  checked?: boolean;
  disabled?: boolean;
  demo?: string;
  onChange?: () => void;
}) {
  return (
    <label className={`ndla-choice${note ? ' is-stack' : ''}${checked ? ' is-on' : ''}${disabled ? ' is-disabled' : ''}`} data-demo={demo}>
      <input type="radio" checked={checked} disabled={disabled} onChange={onChange ?? (() => undefined)} />
      <i />
      {note ? (
        <span>
          <b>{label}</b>
          <small>{note}</small>
        </span>
      ) : (
        label
      )}
    </label>
  );
}

function RadioGroup() {
  const [value, setValue] = useState('');
  return (
    <div className="ndla-radios" role="radiogroup" aria-label="Yes or no">
      <Radio label="Yes" checked={value === 'yes'} onChange={() => setValue('yes')} />
      <Radio label="No" checked={value === 'no'} onChange={() => setValue('no')} />
    </div>
  );
}

function SeeMore({ open = false }: { open?: boolean }) {
  const [on, setOn] = useState(open);
  return (
    <div className={`ndla-see${on ? ' is-open' : ''}`}>
      <button type="button" className="ndla-btn is-tertiary" aria-expanded={on} onClick={() => setOn((value) => !value)}>
        See more
        <img src={`${bits}/icon-chevron.svg`} alt="" />
      </button>
      {on ? (
        <div className="ndla-menu">
          <span>Message and data rates may apply.</span>
          <span>This consent does not allow Bankleo to contact you for marketing.</span>
        </div>
      ) : null}
    </div>
  );
}

function Specimen({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="ndla-spec">
      <span>{caption}</span>
      {children}
    </div>
  );
}

function FieldIcon({ src }: { src: string }) {
  return <span className="ndla-field-icon" style={{ ['--icon' as string]: `url(${src})` }} />;
}

function FieldLabel({ label, required = true }: { label: string; required?: boolean }) {
  return (
    <>
      {label}
      {required ? <span className="ndla-req">*</span> : null}
    </>
  );
}

function Sample({
  state,
  value,
  note,
  icon,
  menu,
  required = true,
}: {
  state: 'empty' | 'focus' | 'filled' | 'error' | 'disabled';
  value?: string;
  note?: string;
  icon?: string;
  menu?: string[];
  required?: boolean;
}) {
  const lifted = state === 'focus' || state === 'filled' || state === 'error';
  return (
    <>
      <div className={`ndla-field is-${state}${icon ? ' has-icon' : ''}${lifted ? ' is-filled' : ''}`}>
        <span className="ndla-field-copy">
          {lifted ? (
            <span className="ndla-field-label">
              <FieldLabel label="component" required={required} />
            </span>
          ) : null}
          <span className="ndla-field-value">
            {lifted ? value : <FieldLabel label="component" required={required} />}
            {state === 'focus' && !value ? <i className="ndla-caret" /> : null}
          </span>
        </span>
        {icon ? <FieldIcon src={icon} /> : null}
      </div>
      {menu ? (
        <div className="ndla-menu">
          {menu.map((item, index) => (
            <span key={`${item}-${index}`}>{item}</span>
          ))}
        </div>
      ) : null}
      {note ? <p className={`ndla-field-note${state === 'error' ? ' is-error' : ''}`}>{note}</p> : null}
    </>
  );
}

function Field({
  label,
  icon,
  lead,
  info = false,
  kind = 'text',
  note,
  noteLink,
  options,
  disabled = false,
  required = true,
  mark = false,
  initial = '',
  limit,
  play = false,
  locked = false,
}: {
  label: string;
  icon?: string;
  lead?: string;
  info?: boolean;
  kind?: 'text' | 'date' | 'select';
  note?: string;
  noteLink?: string;
  options?: string[];
  disabled?: boolean;
  required?: boolean;
  mark?: boolean;
  initial?: string;
  limit?: number;
  play?: boolean;
  locked?: boolean;
}) {
  const [value, setValue] = useState(play ? '' : initial);
  useGuideFill(label, setValue, !play && !disabled, kind === 'select');
  useEffect(() => {
    if (!play || !initial) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setValue(initial);
      return;
    }
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      if (i <= initial.length) {
        setValue(initial.slice(0, i));
        return;
      }
      if (i > initial.length + 28) {
        i = 0;
        setValue('');
      }
    }, 72);
    return () => window.clearInterval(timer);
  }, [play, initial]);
  const [focus, setFocus] = useState(false);
  const [open, setOpen] = useState(false);
  const filled = focus || value.length > 0;
  const name = required ? `${label}*` : label;
  const marked = Boolean(icon || info);
  const hintText =
    limit != null ? `${Math.max(0, limit - value.length)} characters remaining` : note;
  const hint =
    hintText || noteLink ? (
      <p className="ndla-field-note is-hint">
        {hintText}
        {noteLink ? (
          <button type="button" className="ndla-note-link">
            {noteLink}
          </button>
        ) : null}
      </p>
    ) : null;
  const withHint = (control: ReactNode) => {
    const body = hint ? (
      <div className="ndla-field-block">
        {control}
        {hint}
      </div>
    ) : (
      control
    );
    return mark ? <div className="ndla-mark">{body}</div> : body;
  };
  if (disabled) {
    return withHint(
      <div className={`ndla-field is-disabled${lead ? ' has-lead' : ''}${marked ? ' has-icon' : ''}`}>
        {lead ? <FieldIcon src={lead} /> : null}
        <span className="ndla-field-copy">
          <span className="ndla-field-value">
            <FieldLabel label={label} required={required} />
          </span>
        </span>
        {icon ? <FieldIcon src={icon} /> : null}
        {info ? <FieldIcon src={`${bits}/icon-info.svg`} /> : null}
      </div>,
    );
  }
  if (kind === 'select') {
    return withHint(
      <>
        <button
          type="button"
          data-ndla-field={label}
          className={`ndla-field has-icon is-select${value ? ' is-filled' : ''}`}
          aria-label={name}
          aria-expanded={options ? open : undefined}
          onClick={() => {
            if (options) setOpen((on) => !on);
          }}
        >
          <span className="ndla-field-copy">
            {value ? (
              <span className="ndla-field-label">
                <FieldLabel label={label} required={required} />
              </span>
            ) : null}
            <span className="ndla-field-value">
              {value || <FieldLabel label={label} required={required} />}
            </span>
          </span>
          <FieldIcon src={icon ?? `${bits}/icon-chevron.svg`} />
        </button>
        {open && options ? (
          <div className="ndla-menu" role="listbox">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                onClick={() => {
                  setValue(option);
                  setOpen(false);
                }}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
      </>,
    );
  }
  if (kind === 'date') {
    return withHint(
      <>
        <button
          type="button"
          data-ndla-field={label}
          className={`ndla-field${lead ? ' has-lead' : ' has-icon'}${marked || lead ? ' has-icon' : ''}${value ? ' is-filled' : ''}`}
          aria-label={name}
          onClick={() => setOpen(true)}
        >
          {lead ? <FieldIcon src={lead} /> : null}
          <span className="ndla-field-copy">
            {value ? (
              <span className="ndla-field-label">
                <FieldLabel label={label} required={required} />
              </span>
            ) : null}
            <span className="ndla-field-value">
              {value || <FieldLabel label={label} required={required} />}
            </span>
          </span>
          {icon ? <FieldIcon src={icon} /> : null}
          {info ? <FieldIcon src={`${bits}/icon-info.svg`} /> : null}
        </button>
        {open ? (
          <DateSheet
            onClose={() => setOpen(false)}
            onPick={(next) => {
              setValue(next);
              setOpen(false);
            }}
          />
        ) : null}
      </>,
    );
  }
  return withHint(
    <label data-ndla-field={label} className={`ndla-field${locked ? ' is-locked' : ''}${lead ? ' has-lead' : ''}${marked || locked ? ' has-icon' : ''}${filled ? ' is-filled' : ''}`}>
      {lead ? <FieldIcon src={lead} /> : null}
      <span className="ndla-field-copy">
        {filled ? (
          <span className="ndla-field-label">
            <FieldLabel label={label} required={required} />
          </span>
        ) : (
          <span className="ndla-field-ghost">
            <FieldLabel label={label} required={required} />
          </span>
        )}
        <input
          value={value}
          placeholder=""
          aria-label={name}
          aria-required={required}
          name="ndla-field"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          readOnly={locked || !focus}
          disabled={disabled}
          maxLength={limit}
          onChange={(event) => {
            if (locked) return;
            const next = event.target.value;
            setValue(limit != null ? next.slice(0, limit) : next);
          }}
          onFocus={() => {
            if (!locked) setFocus(true);
          }}
          onBlur={() => setFocus(false)}
        />
      </span>
      {locked ? (
        <span className="ndla-field-lock" aria-label="Cannot be edited" title="Cannot be edited" data-tip="Cannot be edited">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M14.1 4.9 19.1 9.9 8.4 20.6 3.6 20.4 3.4 15.6 14.1 4.9Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            <path d="M12.4 6.6 17.4 11.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M4.5 4.5 19.5 19.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
      ) : null}
      {icon ? <FieldIcon src={icon} /> : null}
      {info ? <FieldIcon src={`${bits}/icon-info.svg`} /> : null}
    </label>,
  );
}

function DateCard({ onPick, onDone }: { onPick?: (value: string) => void; onDone?: () => void }) {
  const [cursor, setCursor] = useState(() => new Date());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: count }, (_, index) => index + 1),
  ];
  const title = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  return (
    <div className="ndla-date-card">
      <div className="ndla-date-head">
        <button
          type="button"
          aria-label="Previous month"
          title="Previous month"
          data-tip="Previous month"
          onClick={() => setCursor(new Date(year, month - 1, 1))}
        >
          <img className="ndla-date-prev" src={`${bits}/icon-chevron.svg`} alt="" width={24} height={24} />
        </button>
        <strong>{title}</strong>
        <button
          type="button"
          aria-label="Next month"
          title="Next month"
          data-tip="Next month"
          onClick={() => setCursor(new Date(year, month + 1, 1))}
        >
          <img className="ndla-date-next" src={`${bits}/icon-chevron.svg`} alt="" width={24} height={24} />
        </button>
      </div>
      <div className="ndla-date-week">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
      </div>
      <div className="ndla-date-grid">
        {cells.map((day, index) =>
          day ? (
            <button
              key={day}
              type="button"
              onClick={() => onPick?.(`${String(month + 1).padStart(2, '0')}/${String(day).padStart(2, '0')}/${year}`)}
            >
              {day}
            </button>
          ) : (
            <span key={`empty-${index}`} />
          ),
        )}
      </div>
      <button type="button" className="ndla-date-done" onClick={onDone}>
        Done
      </button>
    </div>
  );
}

function DateSheet({ onClose, onPick }: { onClose: () => void; onPick: (value: string) => void }) {
  const [hide, setHide] = useState(false);
  const host = document.querySelector('.ndla-phone');
  const close = (value?: string) => {
    if (hide) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setHide(true);
    window.setTimeout(() => {
      if (value) onPick(value);
      else onClose();
    }, reduce ? 0 : 160);
  };
  if (!host) return null;
  return createPortal(
    <div className={`ndla-date-modal${hide ? ' is-closing' : ''}`} role="dialog" aria-label="Choose a date">
      <button type="button" className="ndla-date-scrim" aria-label="Close date picker" title="Close date picker" data-tip="Close date picker" onClick={() => close()} />
      <DateCard onPick={(value) => close(value)} onDone={() => close()} />
    </div>,
    host,
  );
}

function FormBar({ title, mark, steps = `${bits}/steps.svg` }: { title: string; mark?: string; steps?: string }) {
  return (
    <header className="ndla-personal-bar">
      <h3>
        {mark ? <img src={mark} alt="" /> : null}
        {title}
      </h3>
      <img src={steps} alt="" width={72} height={8} />
    </header>
  );
}

function FormFoot({
  onBack,
  onNext,
  next = 'Next',
  note = "You won't be able to return or edit your info after you select Agree and continue.",
  plain = false,
  save = false,
  locked = false,
}: {
  onBack?: () => void;
  onNext?: () => void;
  next?: string;
  note?: ReactNode;
  plain?: boolean;
  save?: boolean;
  locked?: boolean;
}) {
  const guide = useContext(GuideCtx);
  const busy = Boolean(guide?.busy) && !locked;
  return (
    <footer className={`ndla-personal-foot${plain ? ' is-plain' : ''}${next === 'Agree and submit' ? ' is-agree' : ''}`}>
      <p>{note}</p>
      <div className={save ? 'is-save' : undefined}>
        {save ? (
          <button type="button" className="ndla-save">
            <img src={`${bits}/icon-save.svg`} alt="" width={16} height={16} />
            Save
          </button>
        ) : null}
        <button type="button" className="ndla-btn is-secondary" disabled={locked} onClick={onBack}>
          Cancel
        </button>
        <button
          type="button"
          className={`ndla-btn is-primary${busy ? ' is-wait' : ''}`}
          data-demo="next"
          disabled={locked || busy}
          aria-busy={busy || undefined}
          onClick={onNext}
        >
          {busy ? <i className="ndla-wait" aria-hidden="true" /> : next}
        </button>
      </div>
    </footer>
  );
}

function YesNo({
  label,
  info = false,
  options = ['Yes', 'No'],
  stack = false,
  picked = '',
  demo,
}: {
  label: string;
  info?: boolean;
  options?: string[];
  stack?: boolean;
  picked?: string;
  demo?: string;
}) {
  const [value, setValue] = useState(picked);
  const guide = useContext(GuideCtx);
  const guided = guide?.pick[label] ?? '';
  useEffect(() => {
    if (guided) setValue(guided);
  }, [guided]);
  return (
    <div className={`ndla-ask${info ? ' is-info' : ''}${stack ? ' is-stack' : ''}`}>
      <p className="ndla-own">
        <span>{label}</span>
        {info ? (
          <button
            type="button"
            className="ndla-info"
            aria-label="More about this question"
            title="More about this question"
            data-tip="More about this question"
          >
            <img src={`${bits}/icon-info.svg`} alt="" width={24} height={24} />
          </button>
        ) : null}
      </p>
      <div className="ndla-radios" role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <Radio key={option} label={option} demo={demo && option === 'No' ? demo : undefined} checked={value === option} onChange={() => setValue(option)} />
        ))}
      </div>
    </div>
  );
}

function Business({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Business info" mark={`${bits}/icon-briefcase.svg`} steps={`${bits}/steps-2.svg`} />
      <div className="ndla-personal-body">
        <section>
          <Field label="Business structure" kind="select" />
          <YesNo label="Do you directly own 100% of the business" info />
        </section>
      </div>
      <FormFoot onBack={onBack} onNext={onNext} />
    </div>
  );
}

const fundUses = ['Cash flow', 'Inventory', 'Payroll', 'Seasonal purchases', 'Short-term working capital'];

export function LimitChoice() {
  const guide = useContext(GuideCtx);
  const guided = guide?.pick['Credit limit you would like to request for'] ?? '';
  const [limit, setLimit] = useState('');
  useEffect(() => {
    if (guided === 'Up to $50,000') setLimit('50');
    if (guided === 'Up to $100,000') setLimit('100');
  }, [guided]);
  return (
    <section className="ndla-limit">
      <p>Credit limit you would like to request for</p>
      <Radio
        label="Up to $50,000"
        note="Recommended for revenues under $500,000 & are processed faster within 3 working days"
        demo="limit-50"
        checked={limit === '50'}
        onChange={() => setLimit('50')}
      />
      <Radio
        label="Up to $100,000"
        note="Recommended for revenues above $500,000"
        checked={limit === '100'}
        onChange={() => setLimit('100')}
      />
    </section>
  );
}

function CardSection({
  card,
  onChange,
  still = false,
}: {
  card: string;
  onChange: (id: string) => void;
  still?: boolean;
}) {
  return (
    <div className="ndla-namecard">
      <div className="ndla-namecard-head">
        <img src={`${bits}/card-thumb.png`} alt="" width={58} height={34} />
        <div>
          <strong>
            Mastercard<sup>®</sup> Access card
          </strong>
          <p>Our lines of credit come with an access card.</p>
        </div>
      </div>
      <div className="ndla-namecard-pick">
        <p>Select a name for your card</p>
        {cardNames.map((item) => (
          <Radio
            key={item.id}
            label={item.label}
            note={item.note}
            demo={item.id === 'eastern' ? 'card-eastern' : 'card-business'}
            checked={card === item.id}
            onChange={() => onChange(item.id)}
          />
        ))}
      </div>
      <div className="ndla-card-art">
        {still ? (
          <img src="/case/ndla/fig/ui/card/mc.png" alt="" width={626} height={360} />
        ) : (
          <>
            <img src={`${bits}/card-blank.png`} alt="" width={626} height={360} />
            <CardPlate name={card} />
          </>
        )}
      </div>
    </div>
  );
}

function Numbers({
  onBack,
  onNext,
  markCard = false,
}: {
  onBack: () => void;
  onNext: () => void;
  markCard?: boolean;
}) {
  const guide = useContext(GuideCtx);
  const guided = guide?.pick['Select a name for your card'] ?? '';
  const [card, setCard] = useState(markCard ? 'eastern' : '');
  useEffect(() => {
    if (guided === 'Eastern Drums') setCard('eastern');
    if (guided === 'Business account') setCard('business');
  }, [guided]);
  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Let’s talk numbers" mark={`${bits}/icon-dollar.svg`} steps={`${bits}/steps-3.svg`} />
      <div className="ndla-personal-body">
        <section>
          <LimitChoice />
          <Field label="How will you use these funds?" kind="select" options={fundUses} />
          {markCard ? (
            <div className="ndla-access is-spot">
              <div className="ndla-access-head">
                <img src="/case/ndla/fig/ui/card/mc.png" alt="" width={52} height={29} />
                <strong>Mastercard® access card</strong>
              </div>
              <p>Our lines of credit come with an access card. Choose a name.</p>
              <Field
                label="Business name to appear on card"
                limit={21}
                initial="Eastern Drums & Barre"
              />
            </div>
          ) : (
            <CardSection card={card} onChange={setCard} />
          )}
        </section>
        <section>
          <h4>A few more details</h4>
          <YesNo label="Does anyone in your household have more than $500,000 in liquid assets?" info demo="yn-assets" />
          <YesNo
            label="Are you a director, executive officer, or principal shareholder of a financial institution?"
            info
            demo="yn-director"
          />
        </section>
      </div>
      <FormFoot onBack={onBack} onNext={onNext} />
    </div>
  );
}

export function CardFace() {
  const [name, setName] = useState('eastern');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setName((current) => (current === 'eastern' ? 'business' : 'eastern'));
    }, 5600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="ndla-cover-card">
      <div className="ndla-card-art">
        <img src={`${bits}/card-blank.png`} alt="" width={626} height={360} />
        <CardPlate name={name} />
      </div>
    </div>
  );
}

function CardPlate({ name }: { name: string }) {
  const label = name === 'eastern' ? 'Eastern Drums' : name === 'business' ? 'Business account' : '';
  const [typed, setTyped] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!label) {
      setTyped('');
      setReady(false);
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setTyped(label);
      setReady(true);
      return;
    }
    setTyped('');
    setReady(false);
    let index = 0;
    let pause = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTyped(label.slice(0, index));
      if (index >= label.length) {
        window.clearInterval(timer);
        pause = window.setTimeout(() => setReady(true), 520);
      }
    }, 48);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(pause);
    };
  }, [label]);

  return (
    <div className="ndla-card-name">
      {label ? (
        <span className={ready ? 'is-live' : undefined}>
          <b>{typed}</b>
          <b aria-hidden="true">{typed}</b>
        </span>
      ) : (
        <i />
      )}
    </div>
  );
}

const cardNames = [
  { id: 'eastern', label: 'Eastern Drums', note: 'We have shortened your business name to fit' },
  { id: 'business', label: 'Business account', note: 'A generic name that suits compliance needs' },
] as const;

function NumbersTwo({ picked = false }: { picked?: boolean } = {}) {
  const [limit, setLimit] = useState(picked ? '50' : '');
  const [card, setCard] = useState('');
  const [affiliated, setAffiliated] = useState('');

  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Let’s talk numbers" mark={`${bits}/icon-dollar.svg`} steps={`${bits}/steps-5.svg`} />
      <div className="ndla-personal-body is-tight">
        <section className="ndla-limit">
          <p>Credit limit you would like to request for</p>
          <Radio
            label="Up to $50,000"
            note="Recommended for revenues under $500,000 & are processed faster within 3 working days"
            checked={limit === '50'}
            onChange={() => setLimit('50')}
          />
          <Radio
            label="Up to $100,000"
            note="Recommended for revenues above $500,000"
            checked={limit === '100'}
            onChange={() => setLimit('100')}
          />
        </section>
        <CardSection still card={card} onChange={setCard} />
        <Field label="How will you use these funds?" kind="select" options={fundUses} />
        <div className="ndla-ask">
          <p className="ndla-own">
            Is anyone in this application affiliated with a financial institution as a director, executive officer or
            principal shareholder?
          </p>
          <div className="ndla-radios" role="radiogroup" aria-label="Affiliated with a financial institution">
            <Radio label="Yes" checked={affiliated === 'yes'} onChange={() => setAffiliated('yes')} />
            <Radio label="No" checked={affiliated === 'no'} onChange={() => setAffiliated('no')} />
          </div>
        </div>
      </div>
      <FormFoot save locked />
    </div>
  );
}

const suggestedNames = ['Eastern Drums', 'Eastern D&B Mfg', 'Business account'];

export function CardNameField() {
  const [name, setName] = useState(suggestedNames[0]);
  return (
    <div className="ndla-proto ndla-card-bits">
      <div className="ndla-access">
        <div className="ndla-access-head">
          <img src="/case/ndla/fig/ui/card/mc.png" alt="" width={52} height={29} />
          <strong>Mastercard® access card</strong>
        </div>
        <p>Our lines of credit come with an access card. Choose a name.</p>
        <Field
          key={name}
          label="Business name on card"
          required={false}
          initial={name}
          locked
          note="Three suggested options. Select one."
        />
        <div className="ndla-name-pills" role="radiogroup" aria-label="Suggested card names">
          {suggestedNames.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={name === item}
              className={name === item ? 'is-on' : undefined}
              onClick={() => setName(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CardNameChoice() {
  const [card, setCard] = useState('');

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setCard('eastern');
      return;
    }
    let wait = 0;
    const play = () => {
      setCard('');
      wait = window.setTimeout(() => setCard('eastern'), 640);
    };
    play();
    const loop = window.setInterval(play, 640 + 'Eastern Drums'.length * 48 + 520 + 4600);
    return () => {
      window.clearTimeout(wait);
      window.clearInterval(loop);
    };
  }, []);

  return (
    <div className="ndla-proto ndla-card-bits">
      <div className="ndla-namecard">
        <div className="ndla-namecard-head">
          <img src={`${bits}/card-thumb.png`} alt="" width={58} height={34} />
          <div>
            <strong>
              Mastercard<sup>®</sup> Access card
            </strong>
            <p>Our lines of credit come with an access card.</p>
          </div>
        </div>
        <div className="ndla-namecard-pick">
          <p>Select a name for your card</p>
          {cardNames.map((item) => (
            <Radio
              key={item.id}
              label={item.label}
              note={item.note}
              checked={card === item.id}
              onChange={() => setCard(item.id)}
            />
          ))}
        </div>
        <div className="ndla-card-art">
          <img src={`${bits}/card-blank.png`} alt="" width={626} height={360} />
          <CardPlate name={card} />
        </div>
      </div>
    </div>
  );
}

function Terms({
  onBack,
  onNext,
  onOpen,
}: {
  onBack: () => void;
  onNext: () => void;
  onOpen: (screen: Screen) => void;
}) {
  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Terms & conditions" mark={`${bits}/icon-briefcase.svg`} steps={`${bits}/steps-5.svg`} />
      <div className="ndla-personal-body">
        <div className="ndla-terms-lead">
          <img src={`${bits}/icon-note.svg`} alt="" width={40} height={54} />
          <p>As the final step, let’s review the fine print</p>
        </div>
        <ul className="ndla-terms-list">
          <li>
            <img src={`${bits}/icon-check.svg`} alt="" width={24} height={24} />
            <p>
              I agree to the{' '}
              <button type="button" className="ndla-term-link" data-demo="esign" onClick={() => onOpen('esign')}>
                ESIGN Consent
              </button>{' '}
              to use Electronic Records and Signatures.
            </p>
          </li>
          <li>
            <img src={`${bits}/icon-check.svg`} alt="" width={24} height={24} />
            <p>
              I agree to the{' '}
              <button type="button" className="ndla-term-link" onClick={() => onOpen('owner')}>
                Beneficial Owner Certification.
              </button>
            </p>
          </li>
          <li>
            <img src={`${bits}/icon-check.svg`} alt="" width={24} height={24} />
            <p>
              I agree to the{' '}
              <button type="button" className="ndla-term-link" onClick={() => onOpen('guarantee')}>
                Application and Personal Guarantee.
              </button>
            </p>
          </li>
          <li>
            <img src={`${bits}/icon-check.svg`} alt="" width={24} height={24} />
            <p>
              I agree that{' '}
              <button type="button" className="ndla-term-link" onClick={() => onOpen('credit')}>
                BankLeo will pull credit information for all guarantors.
              </button>
            </p>
          </li>
        </ul>
      </div>
      <FormFoot
        plain
        onBack={onBack}
        onNext={onNext}
        next="Agree and submit"
        note={
          <>
            By selecting <strong>Agree and submit</strong>, I attest that I’ve read, understand, and agree to the
            eSign Consent, the Beneficial Owner form, the Application and Personal Guarantee, and the Consent to Pull
            Credit.
          </>
        }
      />
    </div>
  );
}

type ConfettiShape = 'square' | 'circle' | 'star' | 'strip';

type ConfettiBit = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  drift: number;
  color: string;
  sheen: boolean;
  shape: ConfettiShape;
  life: number;
  max: number;
  delay: number;
  float: boolean;
  phase: number;
  homeX: number;
  homeY: number;
};

const confettiColors = ['#ffffff', '#f4fff8', '#c8ffe0', '#3bff8d', '#00eb62', '#7dffb0'];
const confettiShapes: ConfettiShape[] = ['square', 'circle', 'star', 'strip'];

function shootConfetti(
  into: ConfettiBit[],
  x: number,
  y: number,
  count: number,
  speed: number,
  spread: number,
  delay: number,
  linger = false,
) {
  for (let i = 0; i < count; i += 1) {
    const angle = ((-90 + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const velocity = speed * (0.55 + Math.random() * 0.6);
    const shape = confettiShapes[i % confettiShapes.length];
    into.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      size: linger ? 2.2 + Math.random() * 1.4 : shape === 'star' ? 3.4 + Math.random() * 1.5 : 2.6 + Math.random() * 1.5,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.22,
      drift: (Math.random() - 0.5) * 0.04,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)] ?? '#ffffff',
      sheen: i % 2 === 0,
      shape,
      life: linger ? 1 : 100,
      max: linger ? 1 : 100,
      delay,
      float: linger,
      phase: Math.random() * Math.PI * 2,
      homeX: x,
      homeY: y,
    });
  }
}

function seedFloaters(into: ConfettiBit[], width: number, avoidX: number, avoidY: number) {
  for (let i = 0; i < 28; i += 1) {
    let x = 18 + Math.random() * Math.max(40, width - 36);
    let y = 52 + Math.random() * 156;
    const dx = x - avoidX;
    const dy = y - avoidY;
    if (Math.hypot(dx, dy) < 72) {
      const angle = Math.atan2(dy || (i % 2 ? 1 : -1), dx || 1);
      x = avoidX + Math.cos(angle) * (96 + Math.random() * 80);
      y = avoidY + Math.sin(angle) * (36 + Math.random() * 48);
      x = Math.min(width - 16, Math.max(16, x));
      y = Math.min(208, Math.max(48, y));
    }
    const shape = confettiShapes[i % confettiShapes.length];
    into.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size: 2.1 + Math.random() * 1.6,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.16,
      drift: 0,
      color: confettiColors[i % confettiColors.length] ?? '#ffffff',
      sheen: i % 2 === 0,
      shape,
      life: 1,
      max: 1,
      delay: 4 + (i % 6) * 2,
      float: true,
      phase: Math.random() * Math.PI * 2,
      homeX: x,
      homeY: y,
    });
  }
}

function drawStar(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawConfetti(ctx: CanvasRenderingContext2D, bit: ConfettiBit, alpha: number) {
  ctx.save();
  ctx.translate(bit.x, bit.y);
  ctx.rotate(bit.rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = bit.color;
  if (bit.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(0, 0, bit.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (bit.shape === 'star') {
    drawStar(ctx, bit.size);
    ctx.fill();
  } else if (bit.shape === 'strip') {
    ctx.fillRect(-bit.size * 0.28, -bit.size, bit.size * 0.56, bit.size * 2);
  } else {
    ctx.fillRect(-bit.size / 2, -bit.size / 2, bit.size, bit.size);
  }
  if (bit.sheen) {
    ctx.globalAlpha = alpha * 0.72;
    ctx.fillStyle = '#ffffff';
    if (bit.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(-bit.size * 0.16, -bit.size * 0.18, bit.size * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.shape === 'star') {
      drawStar(ctx, bit.size * 0.42);
      ctx.fill();
    } else if (bit.shape === 'strip') {
      ctx.fillRect(-bit.size * 0.28, -bit.size, bit.size * 0.16, bit.size * 2);
    } else {
      ctx.fillRect(-bit.size / 2, -bit.size / 2, bit.size * 0.38, bit.size);
    }
  }
  ctx.restore();
}

function Done({ onClose }: { onClose: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [play, setPlay] = useState(false);
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setPlay(true));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let seen = 0;
    let fired = false;
    const bits: ConfettiBit[] = [];

    const hidden = () => {
      const stage = root.closest('.ndla-walk-stage');
      if (stage?.classList.contains('is-booting')) return true;
      const screen = root.closest('.ndla-phone-screen');
      return screen instanceof HTMLElement && getComputedStyle(screen).visibility === 'hidden';
    };

    const sizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = root.clientWidth;
      const height = root.clientHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width, height };
    };

    const tick = () => {
      frame = requestAnimationFrame(tick);
      const { width, height } = sizeCanvas();
      ctx.clearRect(0, 0, width, height);
      if (!fired) {
        if (hidden()) {
          seen = 0;
          return;
        }
        seen += 1;
        if (seen < 48) return;
        const hero = root.querySelector('.ndla-done-hero');
        const ox = hero instanceof HTMLElement ? hero.offsetLeft + hero.offsetWidth / 2 : width / 2;
        const oy = hero instanceof HTMLElement ? hero.offsetTop + hero.offsetHeight / 2 : 180;
        shootConfetti(bits, ox, oy, 54, 10, 76, 0);
        shootConfetti(bits, ox, oy, 22, 7.4, 120, 6);
        seedFloaters(bits, width, ox, oy);
        fired = true;
      }
      for (let i = bits.length - 1; i >= 0; i -= 1) {
        const bit = bits[i];
        if (!bit) continue;
        if (bit.delay > 0) {
          bit.delay -= 1;
          continue;
        }
        if (bit.float) {
          bit.phase += 0.014;
          const tx = bit.homeX + Math.sin(bit.phase) * 16;
          const ty = bit.homeY + Math.cos(bit.phase * 0.75) * 11;
          bit.x += (tx - bit.x) * 0.035;
          bit.y += (ty - bit.y) * 0.035;
          bit.rot += bit.spin;
          drawConfetti(ctx, bit, 0.88);
          continue;
        }
        bit.vy += 0.16;
        bit.vx = bit.vx * 0.978 + bit.drift;
        bit.vy *= 0.978;
        bit.x += bit.vx;
        bit.y += bit.vy;
        bit.rot += bit.spin;
        bit.life -= 1;
        if (bit.life <= 0) {
          bits.splice(i, 1);
          continue;
        }
        const fade = bit.life < bit.max * 0.32 ? bit.life / (bit.max * 0.32) : 1;
        drawConfetti(ctx, bit, fade);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="ndla-done" role="status" ref={rootRef}>
      <Status />
      <img className="ndla-done-glow" src={`${bits}/glow-a.svg`} alt="" />
      <img className="ndla-done-glow is-b" src={`${bits}/glow-b.svg`} alt="" />
      <canvas className="ndla-done-cannon" ref={canvasRef} aria-hidden="true" />
      <div className={`ndla-done-hero${play ? ' is-play' : ''}`}>
        <span className="ndla-done-ripple" />
        <svg className="ndla-done-mark" viewBox="0 0 123 123" aria-hidden="true">
          <defs>
            <linearGradient id="ndla-set-glass" x1="61.5" y1="0" x2="61.5" y2="123" gradientUnits="userSpaceOnUse">
              <stop offset="0.16" stopColor="#3BFF8D" stopOpacity="0.625" />
              <stop offset="0.51" stopColor="#ffffff" />
              <stop offset="1" stopColor="#3BFF8D" />
            </linearGradient>
            <linearGradient id="ndla-set-ink" x1="61.5" y1="18" x2="61.5" y2="105" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00EB62" />
              <stop offset="1" stopColor="#367447" />
            </linearGradient>
          </defs>
          <rect width="123" height="123" rx="61.5" fill="#ffffff" fillOpacity="0.1" />
          <rect width="123" height="123" rx="61.5" fill="url(#ndla-set-glass)" fillOpacity="0.22" />
          <circle className="ndla-done-ring" cx="61.5" cy="61.5" r="39" stroke="url(#ndla-set-ink)" />
          <path className="ndla-done-tick" d="M44 63.5 55.2 75.2 80.5 49.5" stroke="url(#ndla-set-ink)" />
        </svg>
      </div>
      <h2>You are all set!</h2>
      <p>We will update you on our decision within the next 7 business days.</p>
      <p>Thanks for choosing BankLeo!</p>
      <button type="button" className="ndla-term-link">
        View application details
      </button>
      <button type="button" className="ndla-btn is-primary" onClick={onClose}>
        Close
      </button>
    </div>
  );
}

function Doc({ title, body, onBack }: { title: string; body: string; onBack: () => void }) {
  return (
    <div className="ndla-personal">
      <Status />
      <article className="ndla-doc">
        <h3>{title}</h3>
        <p>{body}</p>
      </article>
      <footer className="ndla-personal-foot is-plain">
        <div>
          <button type="button" className="ndla-btn is-secondary" onClick={() => window.print()}>
            <img src={`${bits}/icon-print.svg`} alt="" width={24} height={24} />
            Print
          </button>
          <button type="button" className="ndla-btn is-primary" data-demo="back" onClick={onBack}>
            Go back
          </button>
        </div>
      </footer>
    </div>
  );
}

function Details({
  onBack,
  onNext,
  markLegal = false,
}: {
  onBack: () => void;
  onNext: () => void;
  markLegal?: boolean;
}) {
  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Business info" mark={`${bits}/icon-briefcase.svg`} steps={`${bits}/steps-2.svg`} />
      <div className="ndla-personal-body">
        <section>
          <Field
            label="Legal business name"
            info
            mark={markLegal}
            initial={markLegal ? 'Eastern Drums & Barrels Manufacturing' : ''}
          />
          <YesNo label="Does your business operate under a different name?" />
          <Field label="Your title at this business" kind="select" />
          <YesNo
            label="Business tax identification number"
            stack
            options={['Employer Identification Number (EIN)', 'SSN or ITIN']}
          />
          <Field label="Social Security Number" info noteLink="Show" />
          <Field label="Business phone number" />
          <Field label="Business industry" kind="select" note="Find your industry in the dropdown." />
          <Field label="Date business was established" kind="date" lead={`${bits}/icon-calendar.svg`} info />
          <Field label="Location of business activities" kind="select" noteLink="What’s this?" />
          <Field label="State of registration" kind="select" />
          <Field label="Number of employees" info />
          <Field label="Gross annual revenue" info />
          <YesNo label="Is your company a publicly traded company?" />
          <YesNo label="Does your company engage in hemp, CBD, or indirect marijuana activity (e.g., sale of fertilizers, lighting or irrigation system for agricultural use and plant breeding services) or knowingly provide services to businesses engaged in these activities?" />
        </section>
        <section>
          <h4>Business address details</h4>
          <Field label="Business street address" info />
          <Field label="Business street address 2 (optional)" required={false} />
          <Field label="City" />
          <Field label="State" />
          <Field label="ZIP code" />
        </section>
      </div>
      <FormFoot onBack={onBack} onNext={onNext} />
    </div>
  );
}

function Personal({
  banner,
  markBanner = false,
  onCloseBanner,
  onUnfreeze,
  onBack,
  onNext,
}: {
  banner: boolean;
  markBanner?: boolean;
  onCloseBanner: () => void;
  onUnfreeze: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const guide = useContext(GuideCtx);
  const own = guide?.pick['Do you directly own 100% of the business'] ?? '';
  const showBanner = banner && guide?.banner !== false;
  return (
    <div className="ndla-personal">
      <Status />
      <FormBar title="Personal info" />
      <div className="ndla-personal-body">
        {showBanner ? (
          <div className={`ndla-banner${markBanner ? ' is-spot' : ''}`}>
            <img src={`${bits}/icon-bell.svg`} alt="" width={24} height={24} />
            <p>
              Before you begin: <a href="#unfreeze" data-demo="unfreeze" onClick={(event) => { event.preventDefault(); onUnfreeze(); }}>Unfreeze your credit</a> for faster processing
            </p>
            <button type="button" data-demo="close" aria-label="Close notice" onClick={onCloseBanner}>
              <img src={`${bits}/icon-close.svg`} alt="" width={24} height={24} />
            </button>
          </div>
        ) : null}
        <section>
          <h4>Your details</h4>
          <Field label="First name" />
          <Field label="Middle initial (Optional)" required={false} />
          <Field label="Last name" />
          <Field label="Date of birth (MM/DD/YYYY)" icon={`${bits}/icon-calendar.svg`} kind="date" />
          <Field label="Email address" />
        </section>
        <section>
          <h4>Address details</h4>
          <Field label="Home street address" />
          <Field label="Home street address 2 (Optional)" required={false} />
          <Field label="City" />
          <Field label="State" />
          <Field label="ZIP code" />
          <Field label="Country of citizenship" />
          <Field label="Country of permanent residency" />
        </section>
        <section>
          <h4>Revenue &amp; ownership</h4>
          <Field label="Annual household income" />
          <p className="ndla-own">
            Do you directly own 100% of the business
            <span className="ndla-req">*</span>
          </p>
          <div className="ndla-radios">
            <span>
              {own === 'Yes' ? <RadioMark on /> : <img src={`${bits}/icon-radio.svg`} alt="" width={24} height={24} />}
              Yes
            </span>
            <span>
              {own === 'No' ? <RadioMark on /> : <img src={`${bits}/icon-radio.svg`} alt="" width={24} height={24} />}
              No
            </span>
          </div>
        </section>
      </div>
      <FormFoot onBack={onBack} onNext={onNext} />
    </div>
  );
}
