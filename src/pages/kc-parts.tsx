import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const icons = '/work/illumine-v2/proto/icons';

const record = '/work/illumine-v2/proto/icons/record';
const home = '/work/illumine-v2/proto/home';

export type CardSurface = 'draft' | 'meal' | 'nap' | 'ride' | 'diaper' | 'bottle' | 'activity' | 'attendance';

export type ActivityCardData = {
  time: string;
  title: string;
  body: string;
  surface: CardSurface;
  icon: string;
  draft: boolean;
  seen?: boolean;
  face: string;
  faces?: string[];
  people?: number;
  who?: string;
};

export type ProtoDay = 1 | 2 | 3;

export type FilterChipData = {
  name: string;
  count: string;
  icon?: string;
  iconOn?: string;
  badge?: string;
  on?: boolean;
  onClick?: () => void;
};

function Glyph({ file }: { file: string }) {
  return <img src={`${record}/${file}.svg`} alt="" />;
}

function Shot({ file }: { file: string }) {
  return <img src={`${home}/${file}`} alt="" />;
}

export function Icon({ name }: { name: string }) {
  return <img className="kc-ico" src={`${icons}/${name}.svg`} alt="" />;
}

export function StatusBar({ island = false }: { island?: boolean }) {
  if (!island) {
    return (
      <div className="kc-status">
        <span>9:41</span>
        <span className="kc-sig" aria-hidden="true">
          <svg width="17" height="12" viewBox="0 0 17 12"><rect x="0" y="7" width="3" height="5" rx="0.6" /><rect x="4.5" y="5" width="3" height="7" rx="0.6" /><rect x="9" y="2.5" width="3" height="9.5" rx="0.6" /><rect x="13.5" y="0" width="3" height="12" rx="0.6" /></svg>
          <svg width="15" height="12" viewBox="0 0 15 12"><path d="M7.5 9.2a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z" /><path d="M4.2 7.3a4.6 4.6 0 0 1 6.6 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /><path d="M1.7 4.8a8 8 0 0 1 11.6 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" /></svg>
          <svg width="25" height="12" viewBox="0 0 25 12"><rect x="0.6" y="0.6" width="21" height="10.8" rx="2.4" fill="none" stroke="currentColor" strokeWidth="1.2" /><rect x="2.2" y="2.2" width="15.5" height="7.6" rx="1" /><path d="M23 4.1v3.8c.8-.3 1.3-1 1.3-1.9s-.5-1.6-1.3-1.9Z" /></svg>
        </span>
      </div>
    );
  }
  return (
    <div className="kc-status is-island" aria-hidden="true">
      <span className="kc-time">9:41</span>
      <span className="kc-island" />
      <span className="kc-levels">
        <span className="kc-cells">
          <i /><i /><i /><i />
        </span>
        <Shot file="wifi.svg" />
        <Shot file="battery.svg" />
      </span>
    </div>
  );
}

export function RoomHeader({ title, hint, side }: { title: string; hint?: string; side?: ReactNode }) {
  return (
    <header className="kc-top">
      <span className="kc-mark"><Shot file="list.svg" /></span>
      <h3>{title}</h3>
      {hint ? <span className="kc-hint-name">{hint}</span> : null}
      {side}
      <span className="kc-mark"><Shot file="search.svg" /></span>
    </header>
  );
}

const childSearchAt = 8;

export type Kid = { id: string; name: string; file: string; here: boolean; ring?: boolean };

export const kids: Kid[] = [
  { id: '1', name: 'James Mathew', file: 'av-1.png', here: true, ring: true },
  { id: '2', name: 'Mira Cole', file: 'av-2.png', here: true },
  { id: '3', name: 'Noah Reid', file: 'av-3.png', here: true },
  { id: '4', name: 'Anya Shah', file: 'av-4.png', here: true },
  { id: '5', name: 'Leo Park', file: 'av-5.png', here: false },
  { id: '6', name: 'Hana Ito', file: 'av-6.png', here: false },
  { id: '7', name: 'Owen Brooks', file: 'av-7.png', here: false },
];

export const KidsContext = createContext(kids);

export function useKids() {
  return useContext(KidsContext);
}

export function ChildStrip({
  selected,
  selectedIds,
  onSelect,
  many,
  query = '',
}: {
  selected?: string;
  selectedIds?: string[];
  onSelect?: (id: string) => void;
  many?: boolean;
  query?: string;
}) {
  const kids = useKids();
  const [local, setLocal] = useState('all');
  const current = selected ?? local;
  const ids = selectedIds ?? (current === 'all' ? kids.map((face) => face.id) : [current]);
  const present = kids.filter((face) => face.here);
  const q = query.trim().toLowerCase();
  const shown = kids.filter((face) => !q || face.name.toLowerCase().includes(q));
  const everyone = many
    ? present.length > 0 && present.every((face) => ids.includes(face.id))
    : ids.length === kids.length;
  function pick(id: string) {
    onSelect?.(id);
    if (selected === undefined && selectedIds === undefined) setLocal(id);
  }
  return (
    <div className="kc-faces" data-spot="children">
      <button
        type="button"
        className={`kc-all${everyone ? ' is-pick' : ''}`}
        aria-pressed={everyone}
        aria-label={many && everyone ? 'Unselect all children' : 'All children'}
        title={many && everyone ? 'Unselect all children' : 'All children'}
        data-tip={many && everyone ? 'Unselect all children' : 'All children'}
        data-demo="child-all"
        onClick={() => pick('all')}
      >
        <Shot file="all.svg" />
        <span>All</span>
      </button>
      {shown.map((face) => {
        const on = face.here && ids.includes(face.id) && (many || !everyone);
        const label = face.here
          ? `${face.name}, ${many && on ? 'selected for this meal' : 'in the room'}`
          : `${face.name}, not in yet`;
        return (
          <button
            key={face.id}
            type="button"
            className={`kc-face${on ? ' is-pick' : ''}${face.here ? '' : ' is-out'}${face.ring ? ' has-ring' : ''}`}
            aria-pressed={on}
            aria-disabled={!face.here}
            aria-label={label}
            title={label}
            data-tip={label}
            data-demo={`child-${face.id}`}
            onClick={() => { if (face.here) pick(face.id); }}
          >
            <span className="kc-face-clip">
              <img className="kc-face-photo" src={`${home}/${face.file}`} alt="" />
            </span>
            <img className="kc-presence" src={`${home}/${face.here ? 'dot.svg' : 'dot-dim.svg'}`} alt="" />
          </button>
        );
      })}
    </div>
  );
}

export type DayPart = 'Full day' | 'Morning' | 'Afternoon' | 'Evening';

function DayIcon({ part }: { part: DayPart }) {
  if (part === 'Full day') {
    return (
      <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 4.4v9.2M4.4 9h9.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (part === 'Morning') {
    return (
      <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9 1.8v1.8M9 14.4v1.8M1.8 9h1.8M14.4 9h1.8M3.9 3.9l1.2 1.2M12.9 12.9l1.2 1.2M14.1 3.9 12.9 5.1M5.1 12.9 3.9 14.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (part === 'Afternoon') {
    return (
      <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="6.6" r="3.1" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M2.6 14.4h12.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="14" height="14" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M12.2 11.6A5.2 5.2 0 0 1 7 3.2 5.4 5.4 0 1 0 12.2 11.6Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const week = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function CalStep({ label, onStep, flip }: { label: string; onStep: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-tip={label}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onStep();
      }}
    >
      <svg className={flip ? 'is-flip' : ''} width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M6.2 1.8 3 5l3.2 3.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

function usePhoneLayer(open: boolean) {
  const anchor = useRef<HTMLButtonElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const phone = anchor.current?.closest('.kc-phone');
    if (phone instanceof HTMLElement) setHost(phone);
  }, []);
  useLayoutEffect(() => {
    if (!open || !anchor.current || !host) return;
    const place = () => {
      const button = anchor.current;
      if (!button) return;
      const a = button.getBoundingClientRect();
      const p = host.getBoundingClientRect();
      const node = layer.current;
      if (!node) return;
      // Rects here ignore the phone zoom, same as the phone's own layout pixels.
      node.style.top = `${a.bottom - p.top + 6}px`;
      if (node.dataset.align === 'right') {
        node.style.left = 'auto';
        node.style.right = `${p.right - a.right}px`;
      } else {
        node.style.right = 'auto';
        node.style.left = `${a.left - p.left}px`;
      }
    };
    place();
    const scroller = anchor.current.closest('.kc-phone-screen');
    scroller?.addEventListener('scroll', place);
    window.addEventListener('resize', place);
    return () => {
      scroller?.removeEventListener('scroll', place);
      window.removeEventListener('resize', place);
    };
  }, [open, host]);
  return { anchor, layer, host };
}

function activeDay(year: number, month: number, day: number): day is ProtoDay {
  return year === 2026 && month === 11 && (day === 1 || day === 2 || day === 3);
}

export function DayBar({
  part = 'Full day',
  date = 3,
  drafted = 0,
  sent = 0,
  onPart,
  onDate,
}: {
  part?: DayPart;
  date?: ProtoDay;
  drafted?: number;
  sent?: number;
  showParts?: boolean;
  onPart?: (part: DayPart) => void;
  onDate?: (day: ProtoDay) => void;
}) {
  const parts: DayPart[] = ['Full day', 'Morning', 'Afternoon', 'Evening'];
  const [open, setOpen] = useState(false);
  const [cal, setCal] = useState(false);
  const [view, setView] = useState({ year: 2026, month: 11 });
  const menu = usePhoneLayer(open);
  const calendar = usePhoneLayer(cal);
  const listId = useId();
  const dateTip = date === 3 ? 'Today, 3 December 2026. Choose a date' : `${date} December 2026. Choose a date`;
  const partTip = `Part of day, ${part}`;
  const firstBlank = (new Date(view.year, view.month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const liveMonth = view.year === 2026 && view.month === 11;

  useEffect(() => {
    if (!open && !cal) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (open && !menu.anchor.current?.contains(target) && !menu.layer.current?.contains(target)) setOpen(false);
      if (cal && !calendar.anchor.current?.contains(target) && !calendar.layer.current?.contains(target)) setCal(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        setCal(false);
      }
    }
    const id = window.setTimeout(() => {
      document.addEventListener('pointerdown', onPointerDown, true);
    }, 0);
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, cal, menu.anchor, menu.layer, calendar.anchor, calendar.layer]);

  return (
    <section className="kc-day" data-spot="day">
      <div className="kc-day-meta">
        <div className="kc-day-lead">
          <button
            ref={calendar.anchor}
            type="button"
            className={`kc-date${cal ? ' is-on' : ''}`}
            aria-haspopup="dialog"
            aria-expanded={cal}
            aria-label={dateTip}
            title={dateTip}
            data-tip={dateTip}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              setCal((value) => !value);
              setOpen(false);
            }}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
              <rect x="1.5" y="2.5" width="13" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <path d="M1.5 6.2h13M5 1.2v2.4M11 1.2v2.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            {date === 3 ? 'Today' : `${date} Dec`}
          </button>
          <span className="kc-day-rule" aria-hidden="true" />
          <p>{drafted} drafted · {sent} sent</p>
          {cal && calendar.host ? createPortal(
            <div className="kc-cal kc-layer" ref={calendar.layer} role="dialog" aria-label="Choose a date">
              <div className="kc-cal-nav">
                <CalStep label="Previous month" onStep={() => setView((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 })} />
                <b>{months[view.month]}</b>
                <CalStep label="Next month" flip onStep={() => setView((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 })} />
              </div>
              <div className="kc-cal-nav">
                <CalStep label="Previous year" onStep={() => setView((v) => ({ ...v, year: v.year - 1 }))} />
                <b>{view.year}</b>
                <CalStep label="Next year" flip onStep={() => setView((v) => ({ ...v, year: v.year + 1 }))} />
              </div>
              <div className="kc-cal-week">
                {week.map((name) => <span key={name}>{name}</span>)}
              </div>
              <div className="kc-cal-grid">
                {Array.from({ length: firstBlank }, (_, i) => <span key={`b${i}`} />)}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const on = activeDay(view.year, view.month, day);
                  if (!on) return <span key={day} className="is-off">{day}</span>;
                  const picked = liveMonth && day === date;
                  return (
                    <button
                      key={day}
                      type="button"
                      className={picked ? 'is-on' : ''}
                      aria-pressed={picked}
                      aria-label={`${day} December 2026`}
                      title={`${day} December 2026`}
                      data-tip={`${day} December 2026`}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onDate?.(day);
                        setCal(false);
                      }}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
              {liveMonth ? null : <p className="kc-cal-note">Notes are on 1–3 Dec 2026.</p>}
            </div>,
            calendar.host,
          ) : null}
        </div>
        <div className="kc-part-menu">
          <button
            ref={menu.anchor}
            type="button"
            className={open ? 'is-open' : ''}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={partTip}
            title={partTip}
            data-tip={partTip}
            onMouseDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              setOpen((value) => !value);
              setCal(false);
            }}
          >
            <DayIcon part={part} />
            {part}
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <path d="M2 3.6 5 6.4 8 3.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {open && menu.host ? createPortal(
            <div className="kc-layer" data-align="right" ref={menu.layer}>
            <ul id={listId} className="kc-part-list" role="listbox" aria-label="Part of day">
              {parts.map((item) => (
                <li key={item} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={item === part}
                    className={item === part ? 'is-on' : ''}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      onPart?.(item);
                      setOpen(false);
                    }}
                  >
                    <DayIcon part={item} />
                    {item}
                  </button>
                </li>
              ))}
            </ul>
            </div>,
            menu.host,
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function EmptyDay({ onAdd }: { onAdd?: () => void }) {
  return (
    <section className="kc-empty" data-spot="empty">
      <svg className="kc-empty-art" width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
        <circle cx="60" cy="50" r="38" fill="#fee" />
        <rect x="40" y="24" width="40" height="52" rx="8" fill="#fff" stroke="#ffd0dc" strokeWidth="1.5" />
        <path d="M50 42h20M50 50h14M50 58h16" fill="none" stroke="#e4e4e4" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p className="kc-empty-title">Nothing recorded yet</p>
      <p>Add the first note for this part of the day.</p>
      <button
        type="button"
        aria-label="Add a record"
        title="Add a record"
        data-tip="Add a record"
        onClick={onAdd}
      >
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <path d="M14 6v16M6 14h16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </button>
    </section>
  );
}

export function FilterRow({ chips }: { chips: FilterChipData[] }) {
  return (
    <div className="kc-chips" data-spot="filters">
      {chips.map((chip) => {
        const inner = (
          <>
            {chip.badge ? <i className="kc-cr">{chip.badge}</i> : chip.icon && (
              <span className="kc-slot-20">
                <img src={chip.icon} alt="" />
              </span>
            )}
            <span>{chip.name}</span>
            <b>{chip.count}</b>
          </>
        );
        const label = `${chip.name}, ${chip.count}`;
        if (!chip.onClick) {
          return <span key={chip.name} className={chip.on ? 'is-on' : ''}>{inner}</span>;
        }
        return (
          <button
            key={chip.name}
            type="button"
            className={chip.on ? 'is-on' : ''}
            aria-pressed={!!chip.on}
            aria-label={label}
            title={label}
            data-tip={label}
            onClick={chip.onClick}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

export function ActivityCard({ card, onOpen, demo }: { card: ActivityCardData; onOpen?: () => void; demo?: string }) {
  const body = (
    <>
      <time>{card.time}</time>
      <article className={`kc-record is-${card.surface}`}>
        <div className="kc-record-top">
          <span className="kc-slot-32"><Glyph file={card.icon} /></span>
          <FacePile card={card} />
        </div>
        <div className="kc-record-copy">
          <b>
            {!card.draft ? (
              <span className="kc-ticks" aria-hidden="true">
                <Glyph file={card.seen ? 'ticks' : 'tick'} />
              </span>
            ) : null}
            {card.title}
          </b>
          {card.draft && <em>(draft)</em>}
          <p>{card.body}</p>
        </div>
        <CardMeta />
      </article>
    </>
  );
  if (onOpen) {
    return (
      <button type="button" className="kc-card-hit" onClick={onOpen} data-demo={demo}>
        {body}
      </button>
    );
  }
  return <div className="kc-card-hit">{body}</div>;
}

function FacePile({ card }: { card: ActivityCardData }) {
  const faces = card.faces && card.faces.length > 1 ? card.faces : null;
  if (!faces) {
    return <img className="kc-record-face" src={card.face} width={32} height={32} alt="" />;
  }
  const shown = faces.slice(0, 3);
  const total = card.people ?? faces.length;
  const extra = total - shown.length;
  const label = card.who || `${total} children`;
  return (
    <span className="kc-pile" aria-label={label} title={label} data-tip={label}>
      {shown.map((src, index) => <img key={`${src}-${index}`} src={src} alt="" />)}
      {extra > 0 ? <span className="kc-pile-more">+{extra}</span> : null}
    </span>
  );
}

export function CardMeta({ comments = 1, notes = 1, attachments = 1 }: { comments?: number; notes?: number; attachments?: number }) {
  return (
    <span className="kc-meta">
      <span><Glyph file="comment" />{comments}</span>
      <span><Glyph file="notes" />{notes}</span>
      <span><Glyph file="attach" />{attachments}</span>
    </span>
  );
}

export function TabBar({ idle, onAdd, locked }: { idle?: boolean; onAdd?: () => void; locked?: boolean }) {
  const addTip = locked ? 'Reset the prototype to begin.' : 'Add a record';
  return (
    <nav className={`kc-tab${onAdd || locked ? '' : ' is-spec'}`} aria-label="App">
      <span className="kc-tab-home"><Shot file="tab-home.svg" /></span>
      <Shot file="tab-chat.svg" />
      <button
        type="button"
        className={`kc-plus${idle && !locked ? ' is-next' : ''}${locked ? ' is-lock' : ''}`}
        aria-label={addTip}
        title={addTip}
        data-tip={addTip}
        data-demo="add"
        aria-disabled={locked || undefined}
        onClick={locked ? undefined : onAdd}
      >
        <Shot file="tab-add.svg" />
      </button>
      <Shot file="tab-cal.svg" />
      <img className="kc-tab-face" src={`${home}/tab.png`} alt="" />
    </nav>
  );
}

const icon = '/work/illumine-v2/proto/icons/record';
const homeIcon = '/work/illumine-v2/proto/home';

export function recordSurface(kind: RecordKind, draft: boolean): CardSurface {
  if (draft) return 'draft';
  if (kind === 'sleep') return 'nap';
  if (kind === 'transport') return 'ride';
  if (kind === 'diaper') return 'diaper';
  if (kind === 'bottle') return 'bottle';
  if (kind === 'activity') return 'activity';
  if (kind === 'attendance') return 'attendance';
  return 'meal';
}

export const recordKinds = ['all', 'meal', 'diaper', 'transport', 'bottle', 'activity', 'attendance', 'sleep', 'custom'] as const;
export type RecordKind = (typeof recordKinds)[number];

const chipDefs: { id: RecordKind; name: string; icon?: string; badge?: string }[] = [
  { id: 'all', name: 'All' },
  { id: 'meal', name: 'Meal', icon: `${icon}/meal.svg` },
  { id: 'diaper', name: 'Diaper changes', icon: `${icon}/diaper.svg` },
  { id: 'transport', name: 'Transport', icon: `${icon}/ride.svg` },
  { id: 'bottle', name: 'Bottle feeding', icon: `${homeIcon}/bottle.svg` },
  { id: 'activity', name: 'Activities', icon: `${homeIcon}/activities.svg` },
  { id: 'attendance', name: 'Attendance', icon: `${icon}/attendance.svg` },
  { id: 'sleep', name: 'Sleep', icon: `${icon}/nap.svg` },
  { id: 'custom', name: 'Custom routine 1', badge: 'CR 1' },
];

export function homeChips(opts: { counts?: Partial<Record<RecordKind, number>>; selected?: RecordKind; onSelect?: (id: RecordKind) => void } = {}): FilterChipData[] {
  const selected = opts.selected ?? 'all';
  return chipDefs.map((chip) => ({
    name: chip.name,
    count: String(opts.counts?.[chip.id] ?? 12),
    icon: chip.icon,
    badge: chip.badge,
    on: selected === chip.id,
    onClick: opts.onSelect ? () => opts.onSelect?.(chip.id) : undefined,
  }));
}

const chipOn: FilterChipData[] = homeChips().map((chip) => ({ ...chip, on: true, onClick: undefined }));

export function ComponentBoard({ cards }: { cards: ActivityCardData[] }) {
  return (
    <div className="kc-screen kc-board">
      <Specimen label="Status">
        <StatusBar island />
      </Specimen>
      <Specimen label="Header">
        <RoomHeader title="Adventurers 1" />
      </Specimen>
      <Specimen label="Children">
        <ChildSearch />
      </Specimen>
      <Specimen label="Day">
        <DayBar />
      </Specimen>
      <Specimen label="Filters">
        <FilterRow chips={homeChips()} />
      </Specimen>
      <Specimen label="Filter, on">
        <FilterRow chips={chipOn} />
      </Specimen>
      <Specimen label="Record">
        <div className="kc-cards">
          {cards.map((card) => (
            <ActivityCard key={card.title} card={card} />
          ))}
        </div>
      </Specimen>
      <Specimen label="Tab bar">
        <TabBar />
      </Specimen>
    </div>
  );
}

function ChildSearch() {
  const [query, setQuery] = useState('');
  const canFind = kids.length >= childSearchAt;
  const q = query.trim().toLowerCase();
  const none = canFind && q.length > 0 && !kids.some((face) => face.name.toLowerCase().includes(q));
  return (
    <>
      {canFind ? (
        <input
          className="kc-find"
          value={query}
          placeholder="Search a child"
          aria-label="Search a child"
          onChange={(event) => setQuery(event.target.value)}
        />
      ) : null}
      <ChildStrip query={canFind ? query : ''} />
      {none ? <p className="kc-find-empty">No child with that name.</p> : null}
    </>
  );
}

function Specimen({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="kc-spec">
      <p>{label}</p>
      {children}
    </section>
  );
}
