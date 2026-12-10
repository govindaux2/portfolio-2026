import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { WheelPicker, WheelPickerWrapper } from '@ncdai/react-wheel-picker';
import '@ncdai/react-wheel-picker/style.css';
import './kc-proto.css';
import {
  ActivityCard,
  CardMeta,
  ChildStrip,
  ComponentBoard,
  DayBar,
  type DayPart,
  EmptyDay,
  FilterRow,
  homeChips,
  kids as allKids,
  KidsContext,
  useKids,
  Icon,
  RoomHeader,
  type ProtoDay,
  recordSurface,
  type RecordKind,
  StatusBar,
  TabBar,
  type ActivityCardData,
} from './kc-parts';

type Screen = 'parts' | 'home' | 'create' | 'meal' | 'set' | 'photos' | 'filled' | 'preview' | 'sending' | 'record';

const pages: { id: Screen; label: string }[] = [
  { id: 'parts', label: 'Components' },
  { id: 'home', label: 'Home' },
  { id: 'create', label: 'Create a record' },
  { id: 'meal', label: 'Meal' },
  { id: 'set', label: 'Meal set' },
  { id: 'photos', label: 'Photos' },
  { id: 'filled', label: 'Filled meal' },
  { id: 'preview', label: 'Preview' },
];

const bits = '/work/illumine-v2/proto/bits';
const shots = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `${bits}/ph-${n === 1 ? '1b' : n === 4 ? '4b' : n}.png`);

const routine = [
  { label: 'Attendance', icon: 'act-attendance' },
  { label: 'Meal', icon: 'act-meal', to: 'meal' as const },
  { label: 'Diaper', icon: 'act-diaper' },
  { label: 'Nap', icon: 'sleep' },
  { label: 'Pick/drop', icon: 'act-car' },
  { label: 'Bottle feed', icon: 'act-bottle' },
  { label: 'Assessment', icon: 'act-chart' },
  { label: 'Incident', icon: 'act-alert' },
  { label: 'Custom', icon: '' },
];

const moments = [
  { label: 'Go live', icon: 'go-live' },
  { label: 'Moments', icon: 'moments' },
  { label: 'Celebration', icon: 'celebration' },
];

const work = [
  { label: 'Notes', icon: 'notes-mark' },
  { label: 'Schedule', icon: 'schedule' },
  { label: 'Feedback', icon: 'feedback' },
];

const childFace = '/work/illumine-v2/proto/icons/record/child.png';
const av = (n: string) => `/work/illumine-v2/proto/home/av-${n}.png`;

type Story = {
  name: string;
  age: string;
  items: [string, string];
  note: string;
  line: string;
};

const stories: Record<string, Story> = {
  '1': {
    name: 'James Mathew',
    age: '1.5 years old',
    items: ['Whole wheat bread sandwich', '4 Banana slices'],
    note: 'Ash has all of this breakfast without trouble. I gave him the medicine right after his meal.',
    line: 'Whole wheat bread sandwich with 4 banana slices',
  },
  '2': {
    name: 'Mira Cole',
    age: '2 years old',
    items: ['Oat porridge', 'Apple slices'],
    note: 'Mira finished the bowl and asked for water.',
    line: 'Oat porridge with apple slices',
  },
  '3': {
    name: 'Noah Reid',
    age: '3 years old',
    items: ['Rice and dal', 'Yogurt'],
    note: 'Noah ate slowly and kept the yogurt for last.',
    line: 'Rice and dal with yogurt',
  },
  '4': {
    name: 'Anya Shah',
    age: '1 year old',
    items: ['Mashed banana', 'Milk'],
    note: 'Anya had a small portion and was content.',
    line: 'Mashed banana and milk',
  },
  '5': {
    name: 'Leo Park',
    age: '4 years old',
    items: ['Cheese sandwich', 'Cucumber'],
    note: 'Leo ate outside and came back for a second slice.',
    line: 'Cheese sandwich with cucumber',
  },
  '6': {
    name: 'Hana Ito',
    age: '2 years old',
    items: ['Noodles', 'Pear'],
    note: 'Hana used a spoon and left the pear for later.',
    line: 'Noodles and pear',
  },
  '7': {
    name: 'Owen Brooks',
    age: '3 years old',
    items: ['Pasta', 'Peas'],
    note: 'Owen cleared the plate before nap.',
    line: 'Pasta with peas',
  },
};

function group(ids: string[], people = ids.length) {
  const names = ids.map((id) => stories[id].name);
  const extra = people - ids.length;
  const who = extra > 0 ? `${names.join(', ')}, and ${extra} more` : names.join(', ');
  return {
    kid: ids[0],
    kids: ids,
    people,
    who,
    face: av(ids[0]),
    faces: ids.map((id) => av(id)),
  };
}

const cards: (ActivityCardData & { kid: string; kids?: string[]; part: 'Morning' | 'Afternoon' | 'Evening'; day: ProtoDay; kind: RecordKind })[] = [
  { time: '10:00 AM', title: 'Snack time', draft: false, body: 'Crackers and fruit at the low table.', surface: 'draft', icon: 'meal-card', part: 'Morning', day: 2, kind: 'meal', ...group(['1', '2', '3', '4']) },
  { time: '11:40 AM', title: 'Nap room', draft: false, body: 'Lights low. Ten children down.', surface: 'nap', icon: 'nap', part: 'Morning', day: 2, kind: 'sleep', ...group(['1', '2', '3', '4', '5', '6', '7'], 10) },
  { time: '10:30 AM', title: 'Morning snacks', draft: true, body: 'Whole wheat bread with 4 ....', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'meal' },
  { time: '10:30 AM', title: 'Napping', draft: false, body: 'Sleeping comfortably in...', surface: 'nap', icon: 'nap', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'sleep' },
  { time: '10:30 AM', title: 'Checked In', draft: true, body: 'Temperature is normal & in go...', surface: 'draft', icon: 'attendance', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'attendance' },
  { time: '10:30 AM', title: 'Picked up', draft: false, body: 'We reached the centre early to...', surface: 'ride', icon: 'ride', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'transport' },
  { time: '9:05 AM', title: 'Diaper change', draft: false, body: 'Dry, cream, fresh nappy.', surface: 'draft', icon: 'diaper', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'diaper' },
  { time: '11:20 AM', title: 'Water', draft: true, body: 'A few sips from the cup.', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Morning', day: 1, kind: 'bottle' },
  { time: '12:45 PM', title: 'Lunch', draft: false, body: 'Rice, dal, and a few peas.', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Afternoon', day: 1, kind: 'meal' },
  { time: '1:40 PM', title: 'Afternoon nap', draft: false, body: 'Slept through until two.', surface: 'nap', icon: 'nap', face: childFace, kid: '1', part: 'Afternoon', day: 1, kind: 'sleep' },
  { time: '3:05 PM', title: 'Garden', draft: true, body: 'Walked the path, held a leaf.', surface: 'draft', icon: 'attendance', face: childFace, kid: '1', part: 'Afternoon', day: 1, kind: 'activity' },
  { time: '5:40 PM', title: 'Evening snack', draft: true, body: 'Banana and a biscuit.', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Evening', day: 1, kind: 'meal' },
  { time: '11:05 AM', title: 'Bottle', draft: true, body: 'Half a bottle of milk.', surface: 'draft', icon: 'meal-card', face: av('2'), kid: '2', part: 'Morning', day: 1, kind: 'bottle' },
  { time: '9:40 AM', title: 'Nap', draft: false, body: 'Woke once, then settled.', surface: 'nap', icon: 'nap', face: av('2'), kid: '2', part: 'Morning', day: 1, kind: 'sleep' },
  { time: '8:25 AM', title: 'Arrived', draft: false, body: 'In with her blue bag.', surface: 'draft', icon: 'attendance', face: av('2'), kid: '2', part: 'Morning', day: 1, kind: 'attendance' },
  { time: '10:15 AM', title: 'Yogurt', draft: true, body: 'Most of the cup, with a spoon.', surface: 'draft', icon: 'meal-card', face: av('2'), kid: '2', part: 'Morning', day: 1, kind: 'meal' },
  { time: '12:35 PM', title: 'Lunch', draft: false, body: 'Pasta, cucumber, water.', surface: 'draft', icon: 'meal-card', face: av('2'), kid: '2', part: 'Afternoon', day: 1, kind: 'meal' },
  { time: '1:30 PM', title: 'Rest', draft: false, body: 'Quiet on the mat, then up.', surface: 'nap', icon: 'nap', face: av('2'), kid: '2', part: 'Afternoon', day: 1, kind: 'sleep' },
  { time: '2:50 PM', title: 'Diaper change', draft: true, body: 'Changed after rest.', surface: 'draft', icon: 'diaper', face: av('2'), kid: '2', part: 'Afternoon', day: 1, kind: 'diaper' },
  { time: '6:05 PM', title: 'Supper', draft: false, body: 'Khichdi, finished the bowl.', surface: 'draft', icon: 'meal-card', face: av('2'), kid: '2', part: 'Evening', day: 1, kind: 'meal' },
  { time: '8:15 AM', title: 'Checked in', draft: true, body: 'Temperature is normal.', surface: 'draft', icon: 'attendance', face: av('3'), kid: '3', part: 'Morning', day: 1, kind: 'attendance' },
  { time: '12:10 PM', title: 'Diaper change', draft: false, body: 'Changed before lunch.', surface: 'draft', icon: 'diaper', face: av('4'), kid: '4', part: 'Afternoon', day: 1, kind: 'diaper' },
  { time: '1:20 PM', title: 'Painting', draft: true, body: 'Painting at the low table.', surface: 'draft', icon: 'attendance', face: av('5'), kid: '5', part: 'Afternoon', day: 1, kind: 'activity' },
  { time: '2:00 PM', title: 'Quiet nap', draft: false, body: 'Asleep in the quiet room.', surface: 'nap', icon: 'nap', face: av('6'), kid: '6', part: 'Afternoon', day: 1, kind: 'sleep' },
  { time: '3:40 PM', title: 'Pickup', draft: true, body: 'Dad is at the gate.', surface: 'ride', icon: 'ride', face: av('7'), kid: '7', part: 'Afternoon', day: 1, kind: 'transport' },
  { time: '6:10 PM', title: 'Supper', draft: true, body: 'Pasta and peas, most of it eaten.', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Evening', day: 1, kind: 'meal' },
  { time: '6:40 PM', title: 'Wind down', draft: false, body: 'Story, then lights low.', surface: 'nap', icon: 'nap', face: av('2'), kid: '2', part: 'Evening', day: 1, kind: 'sleep' },
  { time: '8:50 AM', title: 'Breakfast', draft: false, body: 'Porridge, finished the bowl.', surface: 'draft', icon: 'meal-card', face: childFace, kid: '1', part: 'Morning', day: 2, kind: 'meal' },
  { time: '9:10 AM', title: 'Arrived', draft: true, body: 'In with a coat and a book.', surface: 'draft', icon: 'attendance', face: av('2'), kid: '2', part: 'Morning', day: 2, kind: 'attendance' },
  { time: '10:20 AM', title: 'Story time', draft: false, body: 'One book, six laps.', surface: 'draft', icon: 'attendance', part: 'Morning', day: 2, kind: 'activity', ...group(['1', '2', '3', '4', '5', '6']) },
  { time: '12:30 PM', title: 'Lunch table', draft: false, body: 'Pasta for the whole table.', surface: 'draft', icon: 'meal-card', part: 'Afternoon', day: 2, kind: 'meal', ...group(['2', '3', '5', '6', '7']) },
  { time: '1:15 PM', title: 'Quiet rest', draft: true, body: 'Mats out for the afternoon.', surface: 'nap', icon: 'nap', part: 'Afternoon', day: 2, kind: 'sleep', ...group(['1', '2', '4', '6']) },
  { time: '9:00 AM', title: 'Morning circle', draft: false, seen: true, body: 'James and Mira sat for the song.', surface: 'draft', icon: 'attendance', part: 'Morning', day: 3, kind: 'attendance', ...group(['1', '2']) },
  { time: '10:30 AM', title: 'Painting together', draft: true, body: 'James and Mira at the long sheet.', surface: 'draft', icon: 'attendance', part: 'Morning', day: 3, kind: 'activity', ...group(['1', '2']) },
  { time: '11:10 AM', title: 'Diaper change', draft: false, body: 'Dry and ready for the garden.', surface: 'draft', icon: 'diaper', face: childFace, kid: '1', part: 'Morning', day: 3, kind: 'diaper' },
  { time: '12:40 PM', title: 'Lunch', draft: false, seen: true, body: 'Rice and dal for James and Mira.', surface: 'draft', icon: 'meal-card', part: 'Afternoon', day: 3, kind: 'meal', ...group(['1', '2']) },
];

const freshMeal = {
  time: '8:00 AM',
  title: 'Meal',
  draft: false,
  body: 'Just sent to the family.',
  surface: 'draft' as const,
  icon: 'meal-card',
  part: 'Morning' as const,
  day: 3 as ProtoDay,
  kind: 'meal' as RecordKind,
  fresh: true,
  kid: '1',
  face: av('1'),
};

function clockMinutes(time: string) {
  const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 0;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === 'PM') hour += 12;
  return hour * 60 + Number(match[2]);
}

function paintCard<T extends { kind: RecordKind; draft: boolean; seen?: boolean }>(card: T) {
  const seen = card.seen === true && !card.draft;
  return { ...card, surface: recordSurface(card.kind, card.draft), seen };
}

export function KcProto({ guided = false, menu = true, onPosted }: { guided?: boolean; menu?: boolean; onPosted?: (posted: boolean) => void }) {
  const room = useMemo(
    () => (guided ? allKids : allKids.map((face) => (face.id === '1' ? { ...face, here: true, ring: true } : { ...face, here: false }))),
    [guided],
  );
  const [phone, setPhone] = useState<HTMLElement | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [mealFresh, setMealFresh] = useState(false);
  const roomIds = room.map((face) => face.id);
  const [roster, setRoster] = useState<string[]>(roomIds);
  const [part, setPart] = useState<DayPart>('Full day');
  const [date, setDate] = useState<ProtoDay>(3);
  const [kind, setKind] = useState<RecordKind>('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [photoBack, setPhotoBack] = useState<'meal' | 'filled'>('meal');
  const [posted, setPosted] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [mealDraft, setMealDraft] = useState<MealDraft>(emptyDraft);
  const [sentDraft, setSentDraft] = useState<MealDraft>(emptyDraft);
  const [editFrom, setEditFrom] = useState<'home' | 'record'>('home');
  useEffect(() => { onPosted?.(posted); }, [posted, onPosted]);
  const [shine, setShine] = useState(false);
  const [toast, setToast] = useState(false);
  const sendTimer = useRef(0);
  const [idle, setIdle] = useState(true);
  const timer = useRef(0);
  const idleOn = useRef(false);

  function poke() {
    if (idleOn.current) {
      idleOn.current = false;
      setIdle(false);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      idleOn.current = true;
      setIdle(true);
    }, 1100);
  }

  useEffect(() => {
    if (!guided) return;
    poke();
    return () => window.clearTimeout(timer.current);
  }, [screen, guided]);

  function resetProto() {
    window.clearTimeout(sendTimer.current);
    setPosted(false);
    setSentOk(false);
    setMealDraft(emptyDraft);
    setSentDraft(emptyDraft);
    setShine(false);
    setToast(false);
    setMealFresh(false);
    setRoster(roomIds);
    setPart('Full day');
    setDate(3);
    setKind('all');
    setScreen('home');
  }

  function beginSend() {
    setSentDraft(mealDraft);
    setScreen('sending');
    setSentOk(false);
    window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(() => {
      setPosted(true);
      setSentOk(true);
    }, 2000);
  }

  function finishSend() {
    setShine(true);
    setToast(true);
    setRoster(roomIds);
    setPart('Full day');
    setDate(3);
    setKind('all');
    setScreen('home');
    window.setTimeout(() => setShine(false), 3600);
    window.setTimeout(() => setToast(false), 3200);
  }

  const showHome = screen === 'home' || screen === 'create';
  const mealAlive = screen === 'meal' || screen === 'photos' || screen === 'filled' || screen === 'preview' || screen === 'sending';
  const mealShown = screen === 'meal' || screen === 'photos' || screen === 'filled';

  return (
    <KidsContext.Provider value={room}>
    <PhoneHostContext.Provider value={phone}>
    <div className="kc-proto">
      <div className="kc-stage">
        {guided || !menu ? null : <PageMenu
          screen={screen}
          open={menuOpen}
          onToggle={() => setMenuOpen((open) => !open)}
          onGo={setScreen}
          onReset={resetProto}
        />}
        <div className="kc-phone" role="group" aria-label="iPhone 15 Pro" ref={setPhone} inert={guided} onPointerMove={guided ? poke : undefined}>
          <div className="kc-phone-screen">
            {screen === 'parts' && <ComponentBoard cards={cards.map(paintCard)} />}
            {showHome && (
              <Home
                dim={screen === 'create'}
                idle={idle && screen === 'home'}
                roster={roster}
                onRoster={setRoster}
                part={part}
                date={date}
                onPart={setPart}
                kind={kind}
                onKind={setKind}
                onDate={setDate}
                onCreate={() => setScreen('create')}
                posted={posted}
                postedTime={guided ? '8:00 AM' : (sentDraft.time || mealDraft.time)}
                shine={shine}
                onOpenSent={() => setScreen('record')}
              />
            )}
            {screen === 'create' && (
              <CreateSheet
                onClose={() => setScreen('home')}
                onMeal={() => { setMealFresh(true); setEditFrom('home'); setScreen('meal'); }}
              />
            )}
            {mealAlive && (
              <div className="kc-meal-hold" hidden={!mealShown}>
              <Meal
                filled={screen === 'filled' || screen === 'photos'}
                dim={screen === 'photos'}
                fresh={mealFresh}
                roster={roster}
                onRoster={setRoster}
                onBack={() => setScreen(editFrom === 'record' ? 'record' : 'home')}
                onAttach={() => {
                  setPhotoBack(screen === 'filled' ? 'filled' : 'meal');
                  setScreen('photos');
                }}
                onPreview={() => setScreen('preview')}
                onDraft={setMealDraft}
              />
              </div>
            )}
            {screen === 'set' && <MealSet onBack={() => setScreen('home')} />}
            {screen === 'photos' && (
              <Gallery
                onCancel={() => setScreen(photoBack)}
                onUpload={() => setScreen('filled')}
              />
            )}
            {screen === 'sending' && (
              <Sending sent={sentOk} draft={sentDraft.items.length ? sentDraft : mealDraft} face={av(roster[0] ?? '1')} name={stories[roster[0] ?? '1'].name.split(' ')[0]} onHome={finishSend} />
            )}
            {screen === 'record' && (
              <SentMeal
                guided={guided}
                story={stories['1']}
                face={av('1')}
                draft={sentDraft.items.length ? sentDraft : mealDraft}
                onBack={() => setScreen('home')}
              />
            )}
            {screen === 'preview' && (
              <Preview
                idle={idle}
                story={stories[roster[0] ?? '1']}
                face={av(roster[0] ?? '1')}
                draft={mealDraft}
                onEdit={() => setScreen('meal')}
                onSend={beginSend}
              />
            )}
          </div>
          {toast && screen === 'home' ? <p className="kc-toast" role="status">Meal recorded</p> : null}
        </div>
      </div>
    </div>
    </PhoneHostContext.Provider>
    </KidsContext.Provider>
  );
}

function Home({
  dim,
  idle,
  roster,
  part,
  date,
  kind,
  onRoster,
  onPart,
  onKind,
  onDate,
  onCreate,
  posted,
  postedTime,
  shine,
  onOpenSent,
}: {
  dim: boolean;
  idle: boolean;
  roster: string[];
  part: DayPart;
  date: ProtoDay;
  kind: RecordKind;
  onRoster: (ids: string[]) => void;
  onPart: (part: DayPart) => void;
  onKind: (kind: RecordKind) => void;
  onDate: (day: ProtoDay) => void;
  onCreate: () => void;
  posted: boolean;
  postedTime?: string;
  shine: boolean;
  onOpenSent: () => void;
}) {
  const kids = useKids();
  const pickedKids = kids.filter((face) => roster.includes(face.id));
  const absentOnly = pickedKids.length > 0 && pickedKids.every((face) => !face.here);
  const pool = cards.filter((card) => {
    const ids = card.kids ?? [card.kid];
    const inToday = date !== 3 || ids.every((id) => kids.find((face) => face.id === id)?.here);
    return ids.some((id) => roster.includes(id)) && inToday && (part === 'Full day' || card.part === part) && card.day === date;
  });
  const shown = kind === 'all' ? pool : pool.filter((card) => card.kind === kind);
  const [latest, setLatest] = useState(true);
  const drafted = shown.filter((card) => card.draft).length;
  const sent = shown.length - drafted;
  const sortTip = latest ? 'Latest first' : 'Earliest first';
  const postedCard = { ...freshMeal, time: postedTime || freshMeal.time };
  const ordered = [...(posted ? [postedCard, ...shown] : shown)].sort((a, b) => {
    const delta = clockMinutes(a.time) - clockMinutes(b.time);
    return latest ? -delta : delta;
  });
  useEffect(() => {
    const scroller = document.querySelector('.kc-phone-screen');
    const pin = scroller?.querySelector('.kc-home .kc-pin');
    if (!(scroller instanceof HTMLElement) || !(pin instanceof HTMLElement)) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    const apply = () => {
      frame = 0;
      const y = scroller.scrollTop;
      const fold = reduce ? (y > 48 ? 1 : 0) : Math.min(1, Math.max(0, (y - 12) / 180));
      const inner = pin.querySelector('.kc-pin-rest > div');
      const full = inner instanceof HTMLElement ? inner.scrollHeight : 0;
      pin.style.setProperty('--kc-rest', `${full + 8}px`);
      pin.style.setProperty('--kc-fold', fold.toFixed(3));
      pin.dataset.compact = fold > 0.92 ? '1' : '0';
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    const inner = pin.querySelector('.kc-pin-rest > div');
    const observer = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(apply);
    });
    if (inner) observer.observe(inner);
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      scroller.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [roster, part, date]);
  const chosen = kids.filter((face) => roster.includes(face.id));
  const hereChosen = chosen.filter((face) => face.here);
  const everyone = chosen.length === kids.length;
  const who = hereChosen.length === 1 ? hereChosen[0].name.split(' ')[0] : everyone ? 'All kids' : chosen.length === 1 ? chosen[0].name : `${chosen.length} kids`;
  const [kidsOpen, setKidsOpen] = useState(false);
  const faces = chosen.slice(0, 3);
  const miniTip = `${chosen.length} of ${kids.length} children. Choose who to show`;
  const counts = {
    all: pool.length,
    meal: pool.filter((card) => card.kind === 'meal').length,
    diaper: pool.filter((card) => card.kind === 'diaper').length,
    transport: pool.filter((card) => card.kind === 'transport').length,
    bottle: pool.filter((card) => card.kind === 'bottle').length,
    activity: pool.filter((card) => card.kind === 'activity').length,
    attendance: pool.filter((card) => card.kind === 'attendance').length,
    sleep: pool.filter((card) => card.kind === 'sleep').length,
    custom: pool.filter((card) => card.kind === 'custom').length,
  };
  return (
    <div className={`kc-screen kc-home${dim ? ' is-dim' : ''}`}>
      <div className="kc-pin">
        <StatusBar island />
        <RoomHeader title="Adventurers 1" />
        <div className="kc-pin-rest">
          <div>
            <ChildStrip
              selectedIds={roster}
              onSelect={(id) => onRoster(id === 'all' ? kids.map((face) => face.id) : [id])}
            />
            <b className="kc-who">{who}</b>
          </div>
        </div>
        <div className="kc-stay">
          <span className="kc-mini-slot">
            <button
              type="button"
              className="kc-mini"
              aria-haspopup="dialog"
              aria-expanded={kidsOpen}
              aria-label={miniTip}
              title={miniTip}
              data-tip={miniTip}
              onClick={() => setKidsOpen(true)}
            >
              <span className="kc-mini-faces">
                {faces.map((face) => (
                  <img key={face.id} src={`/work/illumine-v2/proto/home/${face.file}`} alt="" />
                ))}
              </span>
              <span className="kc-mini-count">{chosen.length}</span>
            </button>
          </span>
          <span className="kc-stay-rule" aria-hidden="true" />
          <DayBar
            part={part}
            date={date}
            drafted={drafted}
            sent={sent}
            onPart={onPart}
            onDate={onDate}
          />
        </div>
        <div className="kc-filter-bar">
          <FilterRow chips={homeChips({ counts, selected: kind, onSelect: onKind })} />
          <span className="kc-filter-rule" aria-hidden="true" />
          <button
            type="button"
            className="kc-sort"
            aria-label={sortTip}
            title={sortTip}
            data-tip={sortTip}
            onClick={() => setLatest((on) => !on)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M6.2 3.4v11.2M6.2 3.4 3.6 6.2M6.2 3.4 8.8 6.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M11.8 14.6V3.4M11.8 14.6 9.2 11.8M11.8 14.6 14.4 11.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      {absentOnly ? (
        <div className="kc-empty">
          <p className="kc-empty-title">Not in yet</p>
          <p>{pickedKids.length === 1 ? `${pickedKids[0].name} is not in yet.` : 'These children are not in yet.'} Today’s records stay with the children already in the room.</p>
        </div>
      ) : shown.length === 0 ? (
        <EmptyDay onAdd={onCreate} />
      ) : (
        <div className="kc-cards" data-spot="records">
          {ordered.map((card) => {
            const fresh = 'fresh' in card && card.fresh;
            return (
            <div key={`${card.day}-${card.kid}-${card.title}`} className={fresh && shine ? 'kc-card-fresh' : undefined}>
              <ActivityCard card={paintCard(card)} onOpen={fresh ? onOpenSent : undefined} demo={fresh ? 'open-sent' : undefined} />
            </div>
            );
          })}
        </div>
      )}
      <TabBar idle={idle} onAdd={onCreate} locked={posted} />
      {kidsOpen ? (
        <KidSheet
          roster={roster}
          onToggle={(id) => onRoster(roster.includes(id) ? roster.filter((item) => item !== id) : [...roster, id])}
          onAll={() => onRoster(roster.length === kids.length ? [] : kids.map((face) => face.id))}
          onClose={() => setKidsOpen(false)}
        />
      ) : null}
    </div>
  );
}

function KidSheet({
  roster,
  onToggle,
  onAll,
  onClose,
}: {
  roster: string[];
  onToggle: (id: string) => void;
  onAll: () => void;
  onClose: () => void;
}) {
  const kids = useKids();
  const [host, setHost] = useState<HTMLElement | null>(null);
  const everyone = roster.length === kids.length;
  useEffect(() => {
    const node = document.querySelector('.kc-phone');
    setHost(node instanceof HTMLElement ? node : null);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  if (!host) return null;
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Close" title="Close" data-tip="Close" onClick={onClose} />
      <div className="kc-sheet is-kids" role="dialog" aria-label="Select children">
        <SheetChrome onClose={onClose} />
        <h3>Select children</h3>
        <p>{kids.length} in the batch</p>
        <button
          type="button"
          className={`kc-kid-all${everyone ? ' is-on' : ''}`}
          aria-pressed={everyone}
          onClick={onAll}
        >
          <i />
          <span>{everyone ? 'Unselect all' : 'Select all'}</span>
        </button>
        <ul>
          {kids.map((face) => {
            const on = roster.includes(face.id);
            const label = face.here ? `${face.name}, in the room` : `${face.name}, not in yet`;
            return (
              <li key={face.id}>
                <button
                  type="button"
                  aria-pressed={face.here && on}
                  aria-disabled={!face.here}
                  aria-label={label}
                  onClick={() => { if (face.here) onToggle(face.id); }}
                >
                  <img src={`/work/illumine-v2/proto/home/${face.file}`} alt="" />
                  <span>
                    <b>{face.name}</b>
                    <small>{face.here ? 'In the room' : 'Not in yet'}</small>
                  </span>
                  <i />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>,
    host,
  );
}

function HoldSheet({
  rows,
  onClose,
}: {
  rows: { id: string; name: string; file: string; food: string }[];
  onClose: () => void;
}) {
  const host = usePhoneHost();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  if (!host) return null;
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Close" title="Close" data-tip="Close" onClick={onClose} />
      <div className="kc-sheet is-holds" role="dialog" aria-label="Foods not allowed">
        <SheetChrome onClose={onClose} />
        <h3>Foods not allowed</h3>
        <p>For the children on this meal.</p>
        <ul>
          {rows.map((row) => (
            <li key={`${row.id}-${row.food}`}>
              <img src={`/work/illumine-v2/proto/home/${row.file}`} alt="" />
              <span>
                <b>{row.name}</b>
                <small>Cannot have {row.food.toLowerCase()}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>,
    host,
  );
}

function SheetChrome({ onClose, label = 'Close' }: { onClose: () => void; label?: string }) {
  return (
    <div className="kc-sheet-top">
      <i className="kc-grab" />
      <button type="button" aria-label={label} title={label} data-tip={label} onClick={onClose}>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6 18 18M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}

const PhoneHostContext = createContext<HTMLElement | null>(null);

function usePhoneHost() {
  const fromContext = useContext(PhoneHostContext);
  const [fallback, setFallback] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (fromContext) return;
    const node = document.querySelector('.kc-phone');
    if (node instanceof HTMLElement) setFallback(node);
  }, [fromContext]);
  return fromContext ?? fallback;
}

function CreateSheet({ onClose, onMeal }: { onClose: () => void; onMeal: () => void }) {
  const host = usePhoneHost();
  if (!host) return null;
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Close" title="Close" data-tip="Close" onClick={onClose} />
      <div className="kc-sheet is-create">
        <SheetChrome onClose={onClose} />
        <h3>Create a record</h3>
        <ActionGroup title="Daily routine" items={routine} onMeal={onMeal} />
        <ActionGroup title="Moments" items={moments} onMeal={onMeal} />
        <ActionGroup title="Productivity" items={work} onMeal={onMeal} />
      </div>
    </div>,
    host,
  );
}

function ActGlyph({ name }: { name: string }) {
  if (name === 'go-live') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="4" y="9" width="16" height="14" rx="3" fill="#7C6BF2" />
        <path d="M20 13.2 27 9.5v13L20 18.8V13.2Z" fill="#7C6BF2" />
      </svg>
    );
  }
  if (name === 'moments') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="5" y="7" width="22" height="18" rx="3" fill="#FF6D9A" />
        <circle cx="12" cy="13" r="2.2" fill="#fff" />
        <path d="M7.5 22.5 13 16l4 3.5 3-2.5 4.5 5.5H7.5Z" fill="#fff" />
      </svg>
    );
  }
  if (name === 'celebration') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8 26 14.2 10.5 21.5 17.8 8 26Z" fill="#F5A623" />
        <path d="M18 8.5 19.2 11.8 22.5 13 19.2 14.2 18 17.5 16.8 14.2 13.5 13 16.8 11.8 18 8.5Z" fill="#F5A623" />
        <circle cx="24.5" cy="9" r="1.4" fill="#F5A623" />
        <circle cx="25" cy="18" r="1.1" fill="#F5A623" />
      </svg>
    );
  }
  if (name === 'notes-mark') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 5.5h10.2L24 10.2V26.5H9V5.5Z" fill="#6B7C93" />
        <path d="M19 5.8V10.4h4.4M12 15.2h8M12 19.2h8" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === 'schedule') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="5" y="7" width="22" height="20" rx="3" fill="#3CB48A" />
        <path d="M5 13h22" stroke="#fff" strokeWidth="1.6" />
        <path d="M11 5.5v4M21 5.5v4" stroke="#3CB48A" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="10" y="17" width="4" height="4" rx="1" fill="#fff" />
      </svg>
    );
  }
  if (name === 'feedback') {
    return (
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M7 7h18a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-7.5L11 27.5V22H7a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Z" fill="#5B8DEF" />
        <circle cx="12" cy="14.5" r="1.3" fill="#fff" />
        <circle cx="16" cy="14.5" r="1.3" fill="#fff" />
        <circle cx="20" cy="14.5" r="1.3" fill="#fff" />
      </svg>
    );
  }
  return <Icon name={name} />;
}

function ActionGroup({
  title,
  items,
  onMeal,
}: {
  title: string;
  items: { label: string; icon: string; to?: 'meal' }[];
  onMeal: () => void;
}) {
  return (
    <section>
      <h4>{title}</h4>
      <div className="kc-actions">
        {items.map((item) => {
          const live = item.to === 'meal';
          return (
          <button
            key={item.label}
            type="button"
            className={live ? undefined : 'is-dim'}
            aria-disabled={live ? undefined : true}
            aria-label={live ? item.label : `${item.label}, not in this prototype`}
            title={item.label}
            data-tip={item.label}
            onClick={live ? onMeal : undefined}
            data-demo={live ? 'create-meal' : undefined}
          >
            <i className={live ? 'is-next' : ''}>{item.icon ? <ActGlyph name={item.icon} /> : <b>CR</b>}</i>
            {item.label}
          </button>
          );
        })}
      </div>
    </section>
  );
}

function foodDemo(name: string) {
  return `food-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

type MealDraft = { items: string[][]; note: string; photos: string[]; time: string };

const emptyDraft: MealDraft = { items: [], note: '', photos: [], time: '8:00 AM' };

function spokenTime(time: string) {
  return (time || '8:00 AM').replace(' AM', ' am').replace(' PM', ' pm');
}

const mealFoods = [
  { name: 'Porridge', group: 'Grain' },
  { name: 'Banana slices', group: 'Fruit' },
  { name: 'Bread', group: 'Grain' },
  { name: 'Whole wheat bread sandwich', group: 'Grain' },
  { name: 'Rice', group: 'Grain' },
  { name: 'Pasta', group: 'Grain' },
  { name: 'Khichdi', group: 'Grain' },
  { name: 'Cheese', group: 'Meat and alt' },
  { name: 'Cucumber', group: 'Vegetable' },
  { name: 'Peas', group: 'Vegetable' },
  { name: 'Banana', group: 'Fruit' },
  { name: 'Apple', group: 'Fruit' },
  { name: 'Milk', group: 'Milk' },
  { name: 'Yogurt', group: 'Milk' },
];
const mealTypes = ['Breakfast', 'Morning snack', 'Lunch', 'Evening snack', 'Dinner'];
const amounts = ['All', 'Most', 'Some', 'None'];
const avoid: Record<string, string[]> = {
  '1': ['Banana'],
  '2': ['Milk'],
};

const mealLimit = 3;

function StopMark() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <circle cx="6" cy="6" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.4 8.6 8.6 3.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

type FoodRow = { id: number; foods: string[]; amount: string; query: string; note: string; photo: string; shots: string[]; file: boolean; place: boolean; who: string[] };

function foodWhoHad(who: string[], roster: string[], faces: { id: string; name: string; file: string; here: boolean }[]) {
  const room = faces.filter((face) => face.here && roster.includes(face.id));
  return room.filter((face) => who.includes(face.id));
}

function WhoWarnMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M9 2.2 16.2 15.2H1.8L9 2.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 7.2v3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="9" cy="12.6" r="0.8" fill="currentColor" />
    </svg>
  );
}

function FoodWho({ who, roster }: { who: string[]; roster: string[] }) {
  const kids = useKids();
  const room = kids.filter((face) => face.here && roster.includes(face.id));
  const had = foodWhoHad(who, roster, kids);
  if (had.length === 0) {
    return (
      <>
        <span className="kc-food-who is-warn">
          <WhoWarnMark />
          No child selected
        </span>
        <span className="kc-food-who-hint">Go back and select a child.</span>
      </>
    );
  }
  const names = had.map((face) => face.name.split(' ')[0]);
  const all = had.length === room.length && room.length > 2;
  const shown = all ? had.slice(0, 4) : had.slice(0, 2);
  const extra = all ? 0 : had.length - shown.length;
  return (
    <span className="kc-food-who">
      <span className="kc-pile" aria-hidden="true">
        {shown.map((face) => (
          <img key={face.id} src={`/work/illumine-v2/proto/home/${face.file}`} alt="" />
        ))}
        {extra > 0 ? <span className="kc-pile-more">+{extra}</span> : null}
      </span>
      <span>{all ? 'All' : names.join(', ')}</span>
    </span>
  );
}

function itemWhoLine(who: string[], roster: string[], faces: { id: string; name: string; here: boolean }[]) {
  const room = faces.filter((face) => face.here && roster.includes(face.id));
  const had = room.filter((face) => who.includes(face.id));
  if (room.length === 0) return 'No children on this meal.';
  if (had.length === 0) return 'No child had this.';
  if (had.length === room.length) return room.length === 1 ? had[0].name.split(' ')[0] : `All ${room.length} children`;
  const names = had.map((face) => face.name.split(' ')[0]);
  return `${had.length} ${had.length === 1 ? 'child' : 'children'} · ${names.join(', ')}`;
}

const roughTalk = /\b(?:fuck\w*|shit\w*|bitch\w*|asshole|bastard|cunt\w*|dick\w*|cock\w*|pussy\w*|whore\w*|slut\w*|nigg\w*|fag\w*|retard\w*|twat\w*|bollocks|wank\w*|piss\w*|damn\w*|crap\w*)\b/gi;

function maskProfanity(value: string) {
  return value.replace(roughTalk, (word) => '•'.repeat(word.length));
}

function foodDone(row: FoodRow) {
  return row.foods.length > 0;
}

function mealItems(rows: FoodRow[]) {
  return rows.filter(foodDone).map((row) =>
    row.foods.map((name) => (row.amount ? `${name} (${row.amount})` : name)),
  );
}

function MealFacts({ items, note, photos }: MealDraft) {
  const count = Math.min(photos.length, 3) || 1;
  const groups = (Array.isArray(items[0]) ? items : items.length ? [items as unknown as string[]] : [])
    .filter((group) => Array.isArray(group) && group.length > 0);
  return (
    <>
      {groups.length > 0 ? (
        <>
          <h5>Items</h5>
          {groups.length === 1 ? (
            <p>{groups[0].join(', ')}</p>
          ) : (
            <ol className="kc-read-items">
              {groups.map((group) => (
                <li key={group.join('|')}>{group.join(', ')}</li>
              ))}
            </ol>
          )}
        </>
      ) : null}
      {note ? (
        <>
          <h5>Note</h5>
          <p className="kc-read-note">{note}</p>
        </>
      ) : null}
      {photos.length > 0 ? (
        <>
          <h5>Attachments</h5>
          <div className={`kc-prev-photos is-${count}`}>
            {photos.map((src) => <img key={src} src={src} alt="" />)}
          </div>
        </>
      ) : null}
    </>
  );
}

function heldFor(blocked: { food: string; who: string; name: string }[], food: string) {
  return blocked.filter((row) => row.food.toLowerCase() === food.toLowerCase());
}

function nameList(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function MealItems({
  blocked,
  roster,
  rows,
  onRows,
  onChrome,
}: {
  blocked: { food: string; who: string; name: string }[];
  roster: string[];
  rows: FoodRow[];
  onRows: (next: FoodRow[] | ((list: FoodRow[]) => FoodRow[])) => void;
  onChrome: (chrome: { count: string; canAdd: boolean; tip: string; add: () => void }) => void;
}) {
  const kids = useKids();
  const [extras, setExtras] = useState<string[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const next = useRef(1);
  useEffect(() => {
    const max = rows.reduce((n, row) => Math.max(n, row.id), 0);
    if (max >= next.current) next.current = max + 1;
  }, [rows]);
  const added = rows.filter(foodDone).length;
  const canAdd = rows.length < mealLimit && rows.every(foodDone);
  const addTip = rows.length >= mealLimit ? 'Three foods is the limit' : 'Add item';
  const count = added === 0 ? 'Nothing added yet.' : added === 1 ? '1 food added.' : `${added} foods added.`;
  const addRef = useRef<() => void>(() => undefined);
  function add() {
    if (!canAdd) return;
    const id = next.current;
    next.current += 1;
    onRows((list) => [...list, { id, foods: [], amount: '', query: '', note: '', photo: '', shots: [], file: false, place: false, who: roster.length === 1 ? [...roster] : [] }]);
    setOpenId(id);
  }
  addRef.current = add;
  useEffect(() => {
    onChrome({ count, canAdd, tip: addTip, add: () => addRef.current() });
  }, [count, canAdd, addTip, onChrome]);
  function closeSheet() {
    onRows((list) => list.filter((item) => item.id !== openId || item.foods.length > 0));
    setOpenId(null);
  }
  function patch(id: number, nextRow: Partial<FoodRow>) {
    onRows((list) => list.map((item) => item.id === id ? { ...item, ...nextRow } : item));
  }
  function addTyped(row: FoodRow) {
    const typed = maskProfanity(row.query).trim();
    if (!typed) return;
    const known = [...mealFoods.map((food) => food.name), ...extras].find((name) => name.toLowerCase() === typed.toLowerCase());
    const name = known ?? typed;
    if (!known) setExtras((list) => [...list, name]);
    const foods = row.foods.some((item) => item.toLowerCase() === name.toLowerCase()) ? row.foods : [...row.foods, name];
    patch(row.id, { foods, query: '' });
  }
  const open = rows.find((row) => row.id === openId) ?? null;
  return (
    <section className="kc-food">
      <div className="kc-meal-items kc-food-rail">
        {rows.filter(foodDone).map((row) => {
          const names = row.foods.join(', ');
          const detail = [row.amount, row.note].filter(Boolean).join('. ');
          const noChild = foodWhoHad(row.who, roster, kids).length === 0;
          return (
            <article key={row.id} className={`kc-food-row${noChild ? ' is-no-child' : ''}`}>
              <button
                type="button"
                className="kc-food-open"
                aria-label={`${names}${row.amount ? ` (${row.amount})` : ''}${detail ? `. ${detail}` : ''}. ${itemWhoLine(row.who, roster, kids)}. Edit`}
                title="Edit this food"
                data-tip="Edit this food"
                onClick={() => setOpenId(row.id)}
              >
                <span className="kc-food-copy">
                  <FoodWho who={row.who} roster={roster} />
                  <span className="kc-food-line">
                    <b>{names}</b>
                    {row.amount ? <span className="kc-food-amt">({row.amount})</span> : null}
                  </span>
                  {row.note ? <span className="kc-food-note">{row.note}</span> : null}
                </span>
                {row.photo ? <img className="kc-food-shot" src={row.photo} alt="" /> : null}
              </button>
              <button
                type="button"
                className="kc-food-delete"
                aria-label={`Delete ${names}`}
                title="Delete this food"
                data-tip="Delete this food"
                onClick={() => onRows((list) => list.filter((item) => item.id !== row.id))}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5h6M4.8 7.2h14.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  <path d="M7.4 7.6 8.2 18a2.2 2.2 0 0 0 2.2 2h3.2a2.2 2.2 0 0 0 2.2-2l.8-10.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M10.4 11v5.2M13.6 11v5.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </button>
            </article>
          );
        })}
      </div>
      {open ? (
        <FoodSheet
          row={open}
          blocked={blocked}
          roster={roster}
          extras={extras}
          onPatch={(nextRow) => patch(open.id, nextRow)}
          onType={() => addTyped(open)}
          onClose={closeSheet}
          onSave={() => { if (open.foods.length > 0) setOpenId(null); }}
        />
      ) : null}
    </section>
  );
}

function FoodSheet({
  row,
  blocked,
  roster,
  extras,
  onPatch,
  onType,
  onClose,
  onSave,
}: {
  row: FoodRow;
  blocked: { food: string; who: string; name: string }[];
  roster: string[];
  extras: string[];
  onPatch: (nextRow: Partial<FoodRow>) => void;
  onType: () => void;
  onClose: () => void;
  onSave: () => void;
}) {
  const kids = useKids();
  const host = usePhoneHost();
  const [whoQuery, setWhoQuery] = useState('');
  const onlyId = roster.length === 1 ? roster[0] : null;
  useEffect(() => {
    if (onlyId && row.who.length === 0) onPatch({ who: [onlyId] });
  }, [onlyId, row.id, row.who.length]);
  if (!host) return null;
  const typed = maskProfanity(row.query).trim();
  const catalog = [
    ...mealFoods.map((food) => food.name),
    ...extras.filter((name) => !mealFoods.some((food) => food.name.toLowerCase() === name.toLowerCase())),
  ];
  const pickedWord = row.foods.some((name) => name.toLowerCase() === typed.toLowerCase());
  const ideas = catalog.filter((name) => pickedWord || name.toLowerCase().includes(typed.toLowerCase()));
  const draft = typed && !catalog.some((name) => name.toLowerCase() === typed.toLowerCase()) ? typed : '';
  const ready = row.foods.length > 0;
  const faces = kids.filter((face) => face.here && roster.includes(face.id));
  const whoQ = whoQuery.trim().toLowerCase();
  const named = faces.filter((face) => !whoQ || face.name.toLowerCase().includes(whoQ));
  const allOn = faces.length > 0 && faces.every((face) => row.who.includes(face.id));
  function toggleWho(id: string) {
    if (id === 'all') {
      onPatch({ who: allOn ? [] : faces.map((face) => face.id) });
      return;
    }
    onPatch({ who: row.who.includes(id) ? row.who.filter((item) => item !== id) : [...row.who, id] });
  }
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Close" title="Close" data-tip="Close" onClick={onClose} />
      <div className="kc-sheet is-food" role="dialog" aria-label={ready ? 'Edit food' : 'Add a food'}>
        <SheetChrome onClose={onClose} />
        <h3>{ready ? 'Edit food' : 'Add a food'}</h3>
        <div className="kc-food-sheet-body">
        <section className="kc-food-sec">
        <h4>Food</h4>
        <input
          value={row.query}
          placeholder="Search or type a food"
          aria-label="Search foods"
          onChange={(event) => onPatch({ query: maskProfanity(event.target.value) })}
          onKeyDown={(event) => {
            if (event.key !== 'Enter') return;
            event.preventDefault();
            onType();
          }}
        />
        <div className="kc-pills kc-pill-rail" role="listbox" aria-label="Foods">
          {ideas.map((name) => {
            const people = heldFor(blocked, name);
            const stopped = people.length > 0;
            const on = row.foods.includes(name);
            const known = mealFoods.find((food) => food.name === name);
            const tip = stopped ? `Not allowed for ${people.map((item) => item.name).join(', ')}` : known?.group ?? 'Added for this visit';
            const label = stopped ? `${name}, not allowed for ${nameList(people.map((item) => item.who))}` : name;
            return (
              <button
                key={name}
                type="button"
                role="option"
                aria-selected={on}
                aria-label={label}
                className={`${on ? 'is-on' : ''}${stopped ? ' is-stop' : ''}`}
                title={tip}
                data-tip={tip}
                data-demo={foodDemo(name)}
                onClick={() => {
                  const foods = on ? row.foods.filter((item) => item !== name) : [...row.foods, name];
                  onPatch({ foods, query: on ? '' : name });
                }}
              >
                {name}
                {stopped ? <StopMark /> : null}
              </button>
            );
          })}
          {draft ? (
            <button type="button" className="is-new" aria-label={`Add ${draft}`} title={`Add ${draft}`} data-tip={`Add ${draft}`} onMouseDown={(event) => event.preventDefault()} onClick={onType}>
              {draft}
            </button>
          ) : null}
        </div>
        </section>
        <section className="kc-food-sec">
        <h4>Who had this</h4>
        {faces.length >= childSearchAt ? (
          <input
            className="kc-find"
            value={whoQuery}
            placeholder="Search a child"
            aria-label="Search a child"
            onChange={(event) => setWhoQuery(event.target.value)}
          />
        ) : null}
        <div className="kc-item-who" role="group" aria-label="Children who had this">
          <button type="button" className={`kc-all is-all${allOn ? ' is-on' : ''}`} aria-pressed={allOn} aria-label={allOn ? 'Clear every child' : 'All children on this meal'} title={allOn ? 'Clear every child' : 'All children on this meal'} data-tip={allOn ? 'Clear every child' : 'All children on this meal'} onClick={() => toggleWho('all')}>All</button>
          {named.map((face) => {
            const on = row.who.includes(face.id);
            const label = `${face.name.split(' ')[0]}, ${on ? 'had this' : 'did not have this'}`;
            return (
              <button key={face.id} type="button" className={`kc-face${on ? ' is-pick' : ''}${face.ring ? ' has-ring' : ''}`} aria-pressed={on} aria-label={label} title={label} data-tip={label} data-demo={`who-${face.id}`} onClick={() => toggleWho(face.id)}>
                <span className="kc-face-clip">
                  <img className="kc-face-photo" src={`/work/illumine-v2/proto/home/${face.file}`} alt="" />
                </span>
              </button>
            );
          })}
        </div>
        {whoQ && named.length === 0 ? <p className="kc-find-empty">No child with that name.</p> : null}
        <p className="kc-item-count">{itemWhoLine(row.who, roster, kids)}</p>
        </section>
        <section className="kc-food-sec">
        <h4>How much, if you know</h4>
        <div className="kc-seg" role="listbox" aria-label="How much">
          {amounts.map((name) => (
            <button
              key={name}
              type="button"
              role="option"
              aria-selected={row.amount === name}
              className={row.amount === name ? 'is-on' : ''}
              data-demo={`amount-${name.toLowerCase()}`}
              onClick={() => onPatch({ amount: row.amount === name ? '' : name })}
            >
              {name}
            </button>
          ))}
        </div>
        </section>
        </div>
        <button type="button" className="is-go" disabled={!ready} aria-label="Save" title="Save" data-tip="Save" onClick={onSave}>Save</button>
      </div>
    </div>,
    host,
  );
}

function Meal({
  filled,
  dim,
  fresh,
  roster,
  onRoster,
  onBack,
  onAttach,
  onPreview,
  onDraft,
}: {
  filled: boolean;
  dim: boolean;
  fresh: boolean;
  roster: string[];
  onRoster: (ids: string[]) => void;
  onBack: () => void;
  onAttach: () => void;
  onPreview: () => void;
  onDraft?: (draft: MealDraft) => void;
}) {
  const kids = useKids();
  const roomChosen = kids.filter((face) => roster.includes(face.id));
  const present = kids.filter((face) => face.here);
  const [picked, setPicked] = useState(() => (present.length === 1 ? [present[0].id] : []));
  function pickMeal(id: string) {
    if (id === 'all') {
      setPicked((ids) => (present.every((face) => ids.includes(face.id)) ? [] : present.map((face) => face.id)));
      return;
    }
    setPicked((ids) => {
      const allIn = present.every((face) => ids.includes(face.id));
      if (allIn) return [id];
      return ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];
    });
  }
  const chosen = fresh ? kids.filter((face) => face.here && picked.includes(face.id)) : roomChosen;
  const everyone = fresh
    ? present.length > 0 && present.every((face) => picked.includes(face.id))
    : chosen.length === kids.length;
  const who = everyone ? 'All kids' : chosen.length === 1 ? chosen[0].name : chosen.length === 0 ? 'Select children' : `${chosen.length} kids`;
  const story = stories[chosen[0]?.id ?? '1'];
  const [ask, setAsk] = useState(false);
  const leaveTip = fresh ? 'Cancel' : 'Back to the room';
  return (
    <div className={`kc-screen kc-meal${fresh ? ' is-flow' : ''}${dim ? ' is-dim' : ''}`}>
      <div className={fresh ? 'kc-flow-bar' : undefined}>
      <StatusBar island />
      <header className="kc-top">
        <button type="button" className="kc-mark" aria-label={leaveTip} title={leaveTip} data-tip={leaveTip} onClick={() => { if (fresh) setAsk(true); else onBack(); }}>
          <Icon name="back" />
        </button>
        <h3>Meal</h3>
        {fresh ? (
          <span className="kc-mark" aria-hidden="true" />
        ) : (
          <span className="kc-mark" aria-hidden="true" />
        )}
      </header>
      </div>
      {ask ? (
        <DraftAsk
          onKeep={() => setAsk(false)}
          onSave={() => { setAsk(false); onBack(); }}
          onDiscard={onBack}
        />
      ) : null}
      {fresh ? (
        <MealSteps
          picked={picked}
          onPick={pickMeal}
          blocked={chosen.flatMap((face) => (avoid[face.id] ?? []).map((food) => ({ food, who: face.name.split(' ')[0], name: face.name })))}
          onPreview={onPreview}
          onDraft={onDraft}
          onCancel={() => setAsk(true)}
        />
      ) : (
        <>
      <ChildStrip
        selectedIds={roster}
        onSelect={(id) => onRoster(id === 'all' ? kids.map((face) => face.id) : [id])}
      />
      <b className="kc-who">{who}</b>
      {chosen.length === 1 ? <p className="kc-age">{story.age}</p> : null}
      <AvoidLine chosen={chosen} />
        <>
          <div className="kc-lines">
            <LineField label="Start time" value="08:25 AM" />
            <LineField label="End time" value="08:50 AM" />
            <LineField label="Event type" value="Meal" />
            <LineField label="Sub event type" value="Breakfast" />
          </div>
          <div className="kc-row">
            <b>Add meal items</b>
          </div>
          <ol>
            <li>{story.items[0]}</li>
            <li>{story.items[1]}</li>
          </ol>
        </>
        </>
      )}
      {fresh ? null : filled ? (
        <>
          <h4>Notes</h4>
          <p className="kc-note">{story.note}</p>
          <div className="kc-row">
            <h4>Attachments</h4>
            <button type="button" className="kc-dot" aria-label="Add attachments" title="Add attachments" data-tip="Add attachments" onClick={onAttach}>+</button>
          </div>
          <div className="kc-thumbs">
            {shots.slice(0, 3).map((src) => <img key={src} src={src} alt="" />)}
          </div>
        </>
      ) : (
        <>
          <Soft label="Notes" />
          <Soft label="Attachments" onAdd={onAttach} />
        </>
      )}
      {fresh ? null : <MealDock primary="See preview" onPrimary={onPreview} onCancel={onBack} onDraft={() => undefined} />}
    </div>
  );
}

function SetChildren({ who, onSelect }: { who: string[]; onSelect: (id: string) => void }) {
  const kids = useKids();
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const canFind = kids.length >= childSearchAt;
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
      <ChildStrip many query={canFind ? query : ''} selectedIds={who} onSelect={onSelect} />
      {none ? <p className="kc-find-empty">No child with that name.</p> : null}
    </>
  );
}

const childSearchAt = 8;
const mealSteps = ['Meal', 'When', 'Food', 'Note'] as const;
const mealPrompts = ['Which meal is this?', 'When did it happen?', 'What did they eat?', 'A note for the family'] as const;

const hourOptions = Array.from({ length: 12 }, (_, index) => {
  const value = index + 1;
  return { label: String(value), value };
});
const minuteOptions = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((value) => ({
  label: String(value).padStart(2, '0'),
  value,
}));
const periodOptions = [
  { label: 'AM', value: 'AM' as const },
  { label: 'PM', value: 'PM' as const },
];
const TODAY = '2026-12-03';
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function dayText(value: string) {
  const [, month, day] = value.split('-').map(Number);
  return `${day} ${months[month - 1]}`;
}

const dateOptions = Array.from({ length: 10 }, (_, index) => {
  const date = new Date(2026, 10, 28 + index);
  const value = dayKey(date);
  const today = new Date(2026, 11, 3);
  const text = dayText(value);
  return {
    value,
    textValue: text,
    disabled: date.getTime() > today.getTime(),
    label: <span className={value === TODAY ? 'is-today' : undefined}>{text}</span>,
  };
});

function clock(hour: number, minute: number, period: 'AM' | 'PM') {
  return `${hour}:${String(minute).padStart(2, '0')} ${period}`;
}

type ClockPart = { hour: number; minute: number; period: 'AM' | 'PM' };
const mealSlots: Record<string, { start: ClockPart; end: ClockPart }> = {
  Breakfast: { start: { hour: 8, minute: 0, period: 'AM' }, end: { hour: 8, minute: 30, period: 'AM' } },
  'Morning snack': { start: { hour: 10, minute: 0, period: 'AM' }, end: { hour: 10, minute: 30, period: 'AM' } },
  Lunch: { start: { hour: 1, minute: 0, period: 'PM' }, end: { hour: 1, minute: 30, period: 'PM' } },
  'Evening snack': { start: { hour: 3, minute: 30, period: 'PM' }, end: { hour: 4, minute: 0, period: 'PM' } },
  Dinner: { start: { hour: 5, minute: 30, period: 'PM' }, end: { hour: 6, minute: 0, period: 'PM' } },
};

function stamp(date: string, part: ClockPart) {
  const [year, month, day] = date.split('-').map(Number);
  const hour = (part.hour % 12) + (part.period === 'PM' ? 12 : 0);
  return new Date(year, month - 1, day, hour, part.minute).getTime();
}

function afterHalfHour(date: string, part: ClockPart) {
  const next = new Date(stamp(date, part) + 30 * 60 * 1000);
  let hour = next.getHours();
  const period: 'AM' | 'PM' = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return { date: dayKey(next), hour, minute: next.getMinutes(), period };
}

function durationLine(meal: string, startAt: number, endAt: number) {
  const span = Math.round((endAt - startAt) / 60000);
  const name = meal ? meal.toLowerCase() : 'meal';
  if (span < 0) return `The end of this ${name} is before the start.`;
  if (span === 0) return `This ${name} has no time between start and end.`;
  const days = Math.floor(span / 1440);
  const hours = Math.floor((span % 1440) / 60);
  const mins = span % 60;
  const parts = [
    days ? `${days} ${days === 1 ? 'day' : 'days'}` : '',
    hours ? `${hours} ${hours === 1 ? 'hour' : 'hours'}` : '',
    mins ? `${mins} min` : '',
  ].filter(Boolean);
  return `This ${name} runs for ${parts.join(' ')}.`;
}

function recordingLine(chosen: { name: string }[], present: number) {
  if (chosen.length === 0) return 'Choose who this meal is for.';
  const names = chosen.map((face) => face.name.split(' ')[0]);
  if (names.length === 1) return `Recording for ${names[0]}.`;
  if (chosen.length === present) return `Recording for all ${present} children in the room.`;
  if (names.length === 2) return `Recording for ${names[0]} and ${names[1]}.`;
  return `Recording for ${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}.`;
}

function AvoidLine({ chosen }: { chosen: { id: string; name: string }[] }) {
  const rows = chosen.flatMap((face) => (avoid[face.id] ?? []).map((food) => `${face.name.split(' ')[0]} cannot have ${food.toLowerCase()}`));
  if (rows.length === 0) return null;
  return (
    <p className="kc-avoid-line">
      <StopMark />
      {rows.join('. ')}.
    </p>
  );
}

function MealSteps({
  picked,
  onPick,
  blocked,
  onPreview,
  onDraft,
  onCancel,
}: {
  picked: string[];
  onPick: (id: string) => void;
  blocked: { food: string; who: string; name: string }[];
  onPreview: () => void;
  onDraft?: (draft: MealDraft) => void;
  onCancel: () => void;
}) {
  const kids = useKids();
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  useEffect(() => {
    setSeen((list) => (list.includes(step) ? list : [...list, step]));
  }, [step]);
  const [meal, setMeal] = useState('');
  const [startDate, setStartDate] = useState(TODAY);
  const [endDate, setEndDate] = useState(TODAY);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(8);
  const [startMinute, setStartMinute] = useState(0);
  const [endMinute, setEndMinute] = useState(30);
  const [startPeriod, setStartPeriod] = useState<'AM' | 'PM'>('AM');
  const [endPeriod, setEndPeriod] = useState<'AM' | 'PM'>('AM');
  const [foods, setFoods] = useState<FoodRow[]>([]);
  const [notice, setNotice] = useState<'incident' | 'tell' | 'doctor' | null>(null);
  const [hold, setHold] = useState(false);
  const [miss, setMiss] = useState<string | null>(null);
  const [proceed, setProceed] = useState(false);
  const [ahead, setAhead] = useState<number | 'preview' | null>(null);
  const [foodSkipped, setFoodSkipped] = useState(false);
  const [avoidOpen, setAvoidOpen] = useState(false);
  const [childQuery, setChildQuery] = useState('');
  const [attachOpen, setAttachOpen] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [note, setNote] = useState('');
  useEffect(() => {
    onDraft?.({ items: mealItems(foods), note, photos, time: clock(startHour, startMinute, startPeriod) });
  }, [foods, note, photos, startHour, startMinute, startPeriod, onDraft]);
  useEffect(() => {
    const slot = mealSlots[meal];
    if (!slot) return;
    setStartHour(slot.start.hour);
    setStartMinute(slot.start.minute);
    setStartPeriod(slot.start.period);
    setEndHour(slot.end.hour);
    setEndMinute(slot.end.minute);
    setEndPeriod(slot.end.period);
  }, [meal]);
  function applyStart(next: { date?: string; hour?: number; minute?: number; period?: 'AM' | 'PM' }) {
    const date = next.date ?? startDate;
    const part = {
      hour: next.hour ?? startHour,
      minute: next.minute ?? startMinute,
      period: next.period ?? startPeriod,
    };
    if (next.date !== undefined) setStartDate(next.date);
    if (next.hour !== undefined) setStartHour(next.hour);
    if (next.minute !== undefined) setStartMinute(next.minute);
    if (next.period !== undefined) setStartPeriod(next.period);
    const end = afterHalfHour(date, part);
    setEndDate(end.date);
    setEndHour(end.hour);
    setEndMinute(end.minute);
    setEndPeriod(end.period);
  }
  const start = useRef({ x: 0, y: 0 });
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  const [chrome, setChrome] = useState<{ count: string; canAdd: boolean; tip: string; add: () => void } | null>(null);
  const onChrome = useCallback((next: { count: string; canAdd: boolean; tip: string; add: () => void }) => setChrome(next), []);
  useEffect(() => {
    const mark = sentinel.current;
    const scroller = mark?.closest('.kc-phone-screen');
    if (!mark || !scroller) return;
    const onScroll = () => {
      const bar = scroller.querySelector('.kc-flow-bar');
      const edge = bar instanceof HTMLElement ? bar.getBoundingClientRect().bottom : scroller.getBoundingClientRect().top;
      setStuck(mark.getBoundingClientRect().top < edge - 1);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);
  const last = step === mealSteps.length - 1;
  const present = kids.filter((face) => face.here);
  const chosen = present.filter((face) => picked.includes(face.id));
  const holds = chosen.flatMap((face) => (avoid[face.id] ?? []).map((food) => ({ id: face.id, name: face.name, file: face.file, food })));
  const holdTip = holds.length === 1 ? '1 food not allowed' : `${holds.length} foods not allowed`;
  const foodReady = foods.length > 0 && foods.every(foodDone);
  const missingWho = foods.filter(foodDone).some((row) => foodWhoHad(row.who, chosen.map((face) => face.id), kids).length === 0);
  const heldFoods = foods.flatMap((row) => row.foods.flatMap((name) => heldFor(blocked, name)));
  const hasBlocked = heldFoods.length > 0;
  function openFields(target: number) {
    const fields: string[] = [];
    if (target > 0) {
      if (chosen.length === 0) fields.push('a child');
      if (meal === '') fields.push('meal type');
    }
    if (fields.length === 0) return null;
    if (chosen.length === 0) return 'Select a child to move forward.';
    return 'Meal type has not been filled.';
  }
  function reasonFor(index: number) {
    if (index === 0) {
      if (chosen.length === 0 || meal === '') return 'required';
    }
    if (index === 2) {
      if (hasBlocked && !notice) return 'blocked';
      if (!foodReady && !foodSkipped && !notice) return 'skip-food';
      if (missingWho && !foodSkipped) return 'who';
    }
    return null;
  }
  function stepDone(index: number) {
    if (index === 2) return !!notice || (foodReady && !hasBlocked && !missingWho) || (foodSkipped && !hasBlocked);
    return reasonFor(index) === null && !(index === 0 && (chosen.length === 0 || meal === ''));
  }
  function go(next: number) {
    const target = Math.max(0, Math.min(mealSteps.length - 1, next));
    if (target > step) {
      const fields = openFields(target);
      if (fields) {
        setMiss(fields);
        return;
      }
      for (let index = 0; index < target; index += 1) {
        const reason = reasonFor(index);
        if (reason === 'blocked') {
          setAhead(target);
          setHold(true);
          setMiss(null);
          return;
        }
        if (reason === 'skip-food') {
          setAhead(target);
          setProceed(true);
          setMiss(null);
          return;
        }
        if (reason === 'who') {
          setMiss('Select a child on this food.');
          return;
        }
        if (reason) {
          setMiss(reason);
          return;
        }
      }
    }
    setMiss(null);
    show(target);
  }
  function show(target: number) {
    setSeen((list) => (list.includes(target) ? list : [...list, target]));
    setStep(target);
  }
  return (
    <>
      {present.length >= childSearchAt ? (
        <input
          className="kc-find"
          value={childQuery}
          placeholder="Search a child"
          aria-label="Search a child"
          onChange={(event) => setChildQuery(event.target.value)}
        />
      ) : null}
      <div className={`kc-pick${holds.length > 0 ? ' has-hold' : ''}`} data-spot="blocked">
        <div className="kc-pick-clip">
          <ChildStrip many query={childQuery} selectedIds={picked} onSelect={(id) => { onPick(id); setMiss(null); }} />
        </div>
        {holds.length > 0 ? (
          <button type="button" className="kc-hold" aria-label={holdTip} title={holdTip} data-tip={holdTip} onClick={() => setAvoidOpen(true)}>
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
              <circle cx="13" cy="13" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M7.5 18.5 18.5 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <b>{holds.length}</b>
          </button>
        ) : null}
      </div>
      {childQuery.trim() && !kids.some((face) => face.name.toLowerCase().includes(childQuery.trim().toLowerCase())) ? (
        <p className="kc-find-empty">No child with that name.</p>
      ) : null}
      {avoidOpen ? <HoldSheet rows={holds} onClose={() => setAvoidOpen(false)} /> : null}
      <div className="kc-flow-sentinel" ref={sentinel} />
      <div className={`kc-flow-stick${step === 2 ? ' is-food' : ''}${stuck && step === 2 ? ' is-stuck' : ''}`}>
      <p className={`kc-for${chosen.length === 0 ? ' is-empty' : ''}`}>{recordingLine(chosen, present.length)}</p>
      <div className="kc-flow-steps" role="tablist" aria-label="Meal steps">
        {mealSteps.map((name, index) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={index === step}
            aria-label={`${name}, step ${index + 1} of ${mealSteps.length}`}
            title={name}
            data-tip={name}
            className={[index === step ? 'is-on' : '', index !== step && seen.includes(index) && index < 3 && stepDone(index) ? 'is-done' : ''].filter(Boolean).join(' ')}
            onClick={() => go(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="kc-flow-head">
        <h4 className="kc-flow-q">{mealPrompts[step]}</h4>
        {step === 2 && chrome ? (
          <>
            <p className="kc-food-count">{chrome.count}</p>
            <button type="button" className="kc-add-item" disabled={!chrome.canAdd} aria-label={chrome.tip} title={chrome.tip} data-tip={chrome.tip} data-demo="add-food" onClick={chrome.add}>
              <i aria-hidden="true">+</i>
              Add item
            </button>
          </>
        ) : null}
      </div>
      </div>
      <div
        className="kc-step-body"
        onPointerDown={(event) => { start.current = { x: event.clientX, y: event.clientY }; }}
        onPointerUp={(event) => {
          if (attachOpen || avoidOpen || hold || proceed) return;
          if ((event.target as HTMLElement).closest('.kc-food-rail')) return;
          const dx = event.clientX - start.current.x;
          const dy = event.clientY - start.current.y;
          if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy)) return;
          go(step + (dx < 0 ? 1 : -1));
        }}
      >
        <div hidden={step !== 0}><MealKind meal={meal} onMeal={(name) => { setMeal(name); setMiss(null); }} /></div>
        <div hidden={step !== 1}>
          <MealWhen
            active={step === 1}
            meal={meal}
            startDate={startDate}
            endDate={endDate}
            startHour={startHour}
            endHour={endHour}
            startMinute={startMinute}
            endMinute={endMinute}
            startPeriod={startPeriod}
            endPeriod={endPeriod}
            onStartDate={(value) => applyStart({ date: value })}
            onEndDate={setEndDate}
            onStartHour={(value) => applyStart({ hour: value })}
            onEndHour={setEndHour}
            onStartMinute={(value) => applyStart({ minute: value })}
            onEndMinute={setEndMinute}
            onStartPeriod={(value) => applyStart({ period: value })}
            onEndPeriod={setEndPeriod}
          />
        </div>
        <div hidden={step !== 2}>
          <MealItems blocked={blocked} roster={chosen.map((face) => face.id)} rows={foods} onRows={setFoods} onChrome={onChrome} />
          {notice ? <p className="kc-notice">{notice === 'incident' ? 'Incident recorded.' : notice === 'tell' ? 'Someone will be told.' : 'A doctor will be called.'}</p> : null}
        </div>
        <div hidden={step !== 3}>
          <label className="kc-note-field">
            <textarea data-demo="note" placeholder="What you noticed, or something the child said" aria-label="Notes for the family" value={note} onChange={(event) => setNote(maskProfanity(event.target.value))} />
          </label>
          <AttachShots shots={photos} onOpen={() => setAttachOpen(true)} onRemove={(src) => setPhotos((list) => list.filter((item) => item !== src))} />
        </div>
        {attachOpen ? (
          <AttachSheet
            onClose={() => setAttachOpen(false)}
            onPick={(kind) => {
              setAttachOpen(false);
              if (kind === 'photos') setGallery(true);
            }}
          />
        ) : null}
        {gallery ? (
          <Gallery
            onCancel={() => setGallery(false)}
            onUpload={(srcs) => {
              setPhotos((list) => [...list, ...srcs.filter((src) => !list.includes(src))]);
              setGallery(false);
            }}
          />
        ) : null}
      </div>
      <MealDock
        flow
        warn={miss}
        backOff={step === 0}
        goOff={step === 2 && missingWho}
        onBackStep={() => go(step - 1)}
        primary={last ? 'See preview' : 'Next'}
        onPrimary={() => {
          const fields = openFields(mealSteps.length);
          if (fields && (meal === '' || chosen.length === 0)) {
            setMiss(fields);
            if (step !== 0) show(0);
            return;
          }
          if (!last) {
            go(step + 1);
            return;
          }
          for (let index = 0; index < mealSteps.length - 1; index += 1) {
            const reason = reasonFor(index);
            if (reason === 'blocked') {
              setAhead('preview');
              setHold(true);
              return;
            }
            if (reason === 'skip-food') {
              setAhead('preview');
              setProceed(true);
              setMiss(null);
              return;
            }
            if (reason === 'who') {
              setMiss('Select a child on this food.');
              show(index);
              return;
            }
            if (reason) {
              setMiss(reason);
              show(index);
              return;
            }
          }
          onPreview();
        }}
        onCancel={onCancel}
        onDraft={() => undefined}
      />
      {proceed ? (
        <ProceedAsk
          onYes={() => {
            setFoodSkipped(true);
            setProceed(false);
            setMiss(null);
            if (ahead === 'preview') onPreview();
            else if (typeof ahead === 'number') show(ahead);
            setAhead(null);
          }}
          onStay={() => { setProceed(false); setAhead(null); }}
        />
      ) : null}
      {hold ? (
        <HoldAsk
          rows={heldFoods}
          onPick={(kind) => {
            setNotice(kind);
            setHold(false);
            setMiss(null);
            if (ahead === 'preview') onPreview();
            else if (typeof ahead === 'number') show(ahead);
            setAhead(null);
          }}
          onStay={() => { setHold(false); setAhead(null); }}
        />
      ) : null}
    </>
  );
}

function MealKind({ meal, onMeal }: { meal: string; onMeal: (name: string) => void }) {
  return (
    <ul className="kc-choice" role="radiogroup" aria-label="Meal">
      {mealTypes.map((name) => (
        <li key={name}>
          <button type="button" role="radio" aria-checked={meal === name} className={meal === name ? 'is-on' : ''} data-demo={`meal-${name.toLowerCase().replace(/\s+/g, '-')}`} onClick={() => onMeal(name)}>
            {name}
            <i className="kc-radio" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

function MealWhen({
  active,
  meal,
  startDate,
  endDate,
  startHour,
  endHour,
  startMinute,
  endMinute,
  startPeriod,
  endPeriod,
  onStartDate,
  onEndDate,
  onStartHour,
  onEndHour,
  onStartMinute,
  onEndMinute,
  onStartPeriod,
  onEndPeriod,
}: {
  active: boolean;
  meal: string;
  startDate: string;
  endDate: string;
  startHour: number;
  endHour: number;
  startMinute: number;
  endMinute: number;
  startPeriod: 'AM' | 'PM';
  endPeriod: 'AM' | 'PM';
  onStartDate: (value: string) => void;
  onEndDate: (value: string) => void;
  onStartHour: (value: number) => void;
  onEndHour: (value: number) => void;
  onStartMinute: (value: number) => void;
  onEndMinute: (value: number) => void;
  onStartPeriod: (value: 'AM' | 'PM') => void;
  onEndPeriod: (value: 'AM' | 'PM') => void;
}) {
  const [focus, setFocus] = useState<'start' | 'end' | null>(null);
  const open = active && focus !== null;
  const date = focus === 'end' ? endDate : startDate;
  const hour = focus === 'end' ? endHour : startHour;
  const minute = focus === 'end' ? endMinute : startMinute;
  const period = focus === 'end' ? endPeriod : startPeriod;
  const host = usePhoneHost();
  function jumpToday() {
    if (focus === 'end') onEndDate(TODAY);
    else onStartDate(TODAY);
  }
  return (
    <section className="kc-when">
      <div className="kc-when-rows">
        <button type="button" className={focus === 'start' ? 'is-on' : ''} aria-pressed={focus === 'start'} aria-label="Start" title="Start" data-tip="Start" data-demo="when-start" onClick={() => setFocus('start')}>
          <span>Start</span>
          <strong><em className={startDate === TODAY ? 'is-today' : ''}>{dayText(startDate)}</em> · {clock(startHour, startMinute, startPeriod)}</strong>
        </button>
        <button type="button" className={focus === 'end' ? 'is-on' : ''} aria-pressed={focus === 'end'} aria-label="End" title="End" data-tip="End" onClick={() => setFocus('end')}>
          <span>End</span>
          <strong><em className={endDate === TODAY ? 'is-today' : ''}>{dayText(endDate)}</em> · {clock(endHour, endMinute, endPeriod)}</strong>
        </button>
      </div>
      <p className="kc-span">{durationLine(meal, stamp(startDate, { hour: startHour, minute: startMinute, period: startPeriod }), stamp(endDate, { hour: endHour, minute: endMinute, period: endPeriod }))}</p>
      {open && host ? createPortal(
        <div className="kc-overlay is-phone">
          <button type="button" className="kc-scrim" aria-label="Close the time" title="Close the time" data-tip="Close the time" onClick={() => setFocus(null)} />
          <div className="kc-sheet is-when" data-spot="time" role="dialog" aria-label={focus === 'end' ? 'End time' : 'Start time'}>
            <SheetChrome onClose={() => setFocus(null)} />
            <div className="kc-when-bar">
              <b>{focus === 'end' ? 'End' : 'Start'}</b>
              <button type="button" className={`kc-today${date === TODAY ? ' is-on' : ''}`} aria-label="Back to today" title="Back to today" data-tip="Back to today" onClick={jumpToday}>Today</button>
            </div>
            <p className="kc-later">You can’t post a meal after today, 3 December.</p>
            <div className="kc-wheel-labels">
              <span>Date</span><span>Hour</span><span>Min</span><span></span>
            </div>
            <WheelPickerWrapper key={focus} className="kc-wheel">
              <WheelPicker options={dateOptions} value={date} infinite visibleCount={20} optionItemHeight={32} onValueChange={(value) => (focus === 'end' ? onEndDate(value) : onStartDate(value))} />
              <WheelPicker options={hourOptions} value={hour} infinite visibleCount={20} optionItemHeight={32} onValueChange={(value) => (focus === 'end' ? onEndHour(value) : onStartHour(value))} />
              <WheelPicker options={minuteOptions} value={minute} infinite visibleCount={20} optionItemHeight={32} onValueChange={(value) => (focus === 'end' ? onEndMinute(value) : onStartMinute(value))} />
              <WheelPicker options={periodOptions} value={period} infinite visibleCount={20} optionItemHeight={32} onValueChange={(value) => (focus === 'end' ? onEndPeriod(value) : onStartPeriod(value))} />
            </WheelPickerWrapper>
            <button type="button" className="is-go" aria-label="Done" title="Done" data-tip="Done" data-demo="when-done" onClick={() => setFocus(null)}>Done</button>
          </div>
        </div>,
        host,
      ) : null}
    </section>
  );
}

function MealDock({
  flow,
  warn,
  backOff,
  goOff,
  onBackStep,
  primary,
  onPrimary,
  onCancel,
  onDraft,
}: {
  flow?: boolean;
  warn?: string | null;
  backOff?: boolean;
  goOff?: boolean;
  onBackStep?: () => void;
  primary: string;
  onPrimary: () => void;
  onCancel: () => void;
  onDraft: () => void;
}) {
  if (flow) {
    return (
      <footer className="kc-dock is-flow">
        {warn ? (
          <p className="kc-warn" role="status">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M9 2.2 16.2 15.2H1.8L9 2.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M9 7.2v3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="9" cy="12.6" r="0.8" fill="currentColor" />
            </svg>
            {warn}
          </p>
        ) : null}
        <div className="kc-dock-row">
          <button type="button" className="is-back" disabled={backOff} aria-label="Back" title="Back" data-tip="Back" onClick={onBackStep}>Back</button>
          <button type="button" className="is-go" disabled={!!goOff} onClick={onPrimary} aria-label={primary} title={primary} data-tip={primary} data-demo="next">{primary}</button>
        </div>
      </footer>
    );
  }
  return (
    <footer className="kc-dock">
      <button type="button" className="is-quiet" onClick={onCancel} aria-label="Cancel" title="Cancel" data-tip="Cancel">Cancel</button>
      <button type="button" className="is-draft" onClick={onDraft} aria-label="Save as draft" title="Save as draft" data-tip="Save as draft">Save as draft</button>
      <button type="button" className="is-go" onClick={onPrimary} aria-label={primary} title={primary} data-tip={primary}>{primary}</button>
    </footer>
  );
}

function ProceedAsk({ onYes, onStay }: { onYes: () => void; onStay: () => void }) {
  const host = usePhoneHost();
  if (!host) return null;
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Stay on this step" title="Stay on this step" data-tip="Stay on this step" onClick={onStay} />
      <div className="kc-sheet is-ask" role="dialog" aria-label="Proceed further">
        <SheetChrome onClose={onStay} label="Stay here" />
        <h3>Proceed further?</h3>
        <p>No food is on this meal yet. You can come back and add it later.</p>
        <button type="button" className="is-go" onClick={onYes} aria-label="Yes" title="Yes" data-tip="Yes">Yes</button>
        <button type="button" className="is-keep" onClick={onStay} aria-label="Stay here" title="Stay here" data-tip="Stay here">Stay here</button>
      </div>
    </div>,
    host,
  );
}

function HoldAsk({
  rows,
  onPick,
  onStay,
}: {
  rows: { name: string; food: string }[];
  onPick: (kind: 'incident' | 'tell' | 'doctor') => void;
  onStay: () => void;
}) {
  const kids = useKids();
  const host = usePhoneHost();
  if (!host) return null;
  const person = rows[0];
  const foods = [...new Set(rows.map((row) => row.food.toLowerCase()))];
  const names = [...new Set(rows.map((row) => row.name.split(' ')[0]))];
  const face = kids.find((item) => item.name === person?.name);
  return createPortal(
    <div className="kc-overlay is-phone">
      <div className="kc-scrim" />
      <div className="kc-sheet is-hold" data-spot="hold" role="dialog" aria-label="This food is not allowed">
        <SheetChrome onClose={onStay} label="Not yet" />
        <BarredFood file={face?.file ?? 'av-1.png'} food={person?.food ?? 'Food'} />
        <h3>{names.join(' and ')} cannot have {foods.join(' or ')}</h3>
        <p>This food is not allowed. If they have already eaten it, choose what happens next. This stays open until you choose.</p>
        <button type="button" className="kc-hold-opt" onClick={() => onPick('incident')}>
          <b>Record an incident</b>
          <small>They have already eaten it. This stays on the record.</small>
        </button>
        <button type="button" className="kc-hold-opt" onClick={() => onPick('tell')}>
          <b>Let someone know</b>
          <small>Tell the room lead or the family.</small>
        </button>
        <button type="button" className="kc-hold-opt" onClick={() => onPick('doctor')}>
          <b>Call a doctor</b>
          <small>If they need help now.</small>
        </button>
        <button type="button" className="is-keep" onClick={onStay} aria-label="Not yet" title="Not yet" data-tip="Not yet">Not yet</button>
      </div>
    </div>,
    host,
  );
}

function BarredFood({ file, food }: { file: string; food: string }) {
  return (
    <div className="kc-barred" aria-hidden="true">
      <img src={`/work/illumine-v2/proto/home/${file}`} alt="" />
      <span>
        <em>{food}</em>
        <svg width="84" height="84" viewBox="0 0 84 84">
          <circle cx="42" cy="42" r="30" fill="none" stroke="#c4554a" strokeWidth="3" />
          <path d="M22 62 62 22" fill="none" stroke="#c4554a" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </span>
    </div>
  );
}

function DraftAsk({ onKeep, onSave, onDiscard }: { onKeep: () => void; onSave: () => void; onDiscard: () => void }) {
  const host = usePhoneHost();
  if (!host) return null;
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Keep editing" title="Keep editing" data-tip="Keep editing" onClick={onKeep} />
      <div className="kc-sheet is-ask" role="dialog" aria-label="Save this meal as a draft">
        <SheetChrome onClose={onKeep} label="Keep editing" />
        <DraftArt />
        <h3>Save this as a draft?</h3>
        <p>You can come back to it before the family sees it.</p>
        <button type="button" className="is-go" onClick={onSave} aria-label="Save draft" title="Save draft" data-tip="Save draft">Save draft</button>
        <button type="button" className="is-discard" onClick={onDiscard} aria-label="Discard" title="Discard" data-tip="Discard">Discard</button>
        <button type="button" className="is-keep" onClick={onKeep} aria-label="Keep editing" title="Keep editing" data-tip="Keep editing">Keep editing</button>
      </div>
    </div>,
    host,
  );
}

function DraftArt() {
  return (
    <svg className="kc-draft-art" width="148" height="112" viewBox="0 0 148 112" aria-hidden="true">
      <circle cx="74" cy="58" r="40" fill="#fff0f4" />
      <rect x="46" y="28" width="52" height="64" rx="10" fill="#fff" stroke="#ff417a" strokeWidth="1.6" />
      <path d="M58 48h28M58 58h22M58 68h16" fill="none" stroke="#ffb3c7" strokeWidth="2" strokeLinecap="round" />
      <path d="M86 28v16h14" fill="#fff0f4" stroke="#ff417a" strokeWidth="1.6" />
    </svg>
  );
}

function LineField({ label, value }: { label: string; value: string }) {
  return (
    <label className="kc-field">
      <span>{label}</span>
      <strong>{value}<Icon name="chevron" /></strong>
    </label>
  );
}

function AttachShots({ shots, onOpen, onRemove }: { shots: string[]; onOpen?: () => void; onRemove: (src: string) => void }) {
  return (
    <>
      {onOpen ? (
        <button type="button" className="kc-soft" aria-label="Add attachments" title="Add attachments" data-tip="Add attachments" data-demo="attach" onClick={onOpen}>
          Add attachments
          <span aria-hidden="true">+</span>
        </button>
      ) : null}
      {shots.length > 0 ? (
        <ul className="kc-attach-shots">
          {shots.map((src) => (
            <li key={src}>
              <img src={src} alt="" />
              <button type="button" aria-label="Remove photo" title="Remove photo" data-tip="Remove photo" onClick={() => onRemove(src)}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.2 3h7.6M4.2 3V2.2h3.6V3M3.2 3l.4 6.4h4.8L8.8 3" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );
}

function AttachMark({ kind }: { kind: 'photos' | 'files' | 'location' }) {
  if (kind === 'photos') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3.5" y="5.5" width="17" height="13" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="9" cy="10" r="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M4.5 16.5 9 12.5l3 2.6 2.2-2 5.3 4.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'files') {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3.5h7.2L19 8.2V20.5H7V3.5Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M14 3.8V8.4h4.4M9.2 12.2h5.6M9.2 15.6h5.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.5s6-5.1 6-9.2A6 6 0 0 0 6 11.3c0 4.1 6 9.2 6 9.2Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="11.2" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function AttachSheet({ onClose, onPick }: { onClose: () => void; onPick: (kind: 'photos' | 'files' | 'location') => void }) {
  const host = usePhoneHost();
  if (!host) return null;
  const kinds: { id: 'photos' | 'files' | 'location'; title: string; line: string }[] = [
    { id: 'photos', title: 'Photos', line: 'From the camera or the gallery' },
    { id: 'files', title: 'Files', line: 'A menu, a note, or another document' },
    { id: 'location', title: 'Location', line: 'Where this meal happened' },
  ];
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Close" title="Close" data-tip="Close" onClick={onClose} />
      <div className="kc-sheet is-attach" role="dialog" aria-label="Add attachments">
        <SheetChrome onClose={onClose} />
        <h3>Add attachments</h3>
        <ul>
          {kinds.map((kind) => {
            const live = kind.id === 'photos';
            return (
            <li key={kind.id}>
              <button
                type="button"
                className={live ? undefined : 'is-dim'}
                aria-disabled={live ? undefined : true}
                aria-label={live ? kind.title : `${kind.title}, not in this prototype`}
                title={kind.title}
                data-tip={kind.title}
                data-demo={live ? 'attach-photos' : undefined}
                onClick={live ? () => onPick(kind.id) : undefined}
              >
                <AttachMark kind={kind.id} />
                <span>
                  <b>{kind.title}</b>
                  {kind.line}
                </span>
              </button>
            </li>
            );
          })}
        </ul>
      </div>
    </div>,
    host,
  );
}

function Soft({ label, onAdd }: { label: string; onAdd?: () => void }) {
  return (
    <div className="kc-soft">
      {label}
      <button
        type="button"
        aria-label={onAdd ? `Add ${label.toLowerCase()}` : undefined}
        title={onAdd ? `Add ${label.toLowerCase()}` : undefined}
        data-tip={onAdd ? `Add ${label.toLowerCase()}` : undefined}
        onClick={onAdd}
      >+</button>
    </div>
  );
}

function Gallery({ onCancel, onUpload }: { onCancel: () => void; onUpload: (srcs: string[]) => void }) {
  const host = usePhoneHost();
  const [picked, setPicked] = useState<string[]>([]);
  if (!host) return null;
  function toggle(src: string) {
    setPicked((list) => (list.includes(src) ? list.filter((item) => item !== src) : [...list, src]));
  }
  return createPortal(
    <div className="kc-overlay is-phone">
      <button type="button" className="kc-scrim" aria-label="Cancel" title="Cancel" data-tip="Cancel" onClick={onCancel} />
      <div className="kc-sheet is-gallery" role="dialog" aria-label="Add photos">
        <SheetChrome onClose={onCancel} />
        <div className="kc-gal-tabs" role="tablist" aria-label="Photo source">
          <button type="button" role="tab" aria-selected className="is-on" aria-label="Gallery" title="Gallery" data-tip="Gallery">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <rect x="2" y="3.5" width="14" height="11" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="6.2" cy="7.2" r="1.1" fill="currentColor" />
              <path d="M2.6 12.8 6.4 9.4l2.4 2 1.8-1.6 4.2 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
            Gallery
          </button>
          <button type="button" role="tab" aria-disabled="true" className="is-off" aria-label="Camera, not in this prototype" title="Camera" data-tip="Camera">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3 6.2h2.2L6.6 4.4h4.8L12.8 6.2H15a1.2 1.2 0 0 1 1.2 1.2v6.2A1.2 1.2 0 0 1 15 14.8H3A1.2 1.2 0 0 1 1.8 13.6V7.4A1.2 1.2 0 0 1 3 6.2Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="9" cy="10.4" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            Camera
          </button>
        </div>
        <div className="kc-grid">
          {shots.map((src, index) => {
            const on = picked.includes(src);
            return (
              <button key={src} type="button" className={on ? 'is-pick' : ''} aria-pressed={on} aria-label={on ? 'Selected photo' : 'Select photo'} title={on ? 'Selected' : 'Select'} data-tip={on ? 'Selected' : 'Select'} data-demo={`shot-${index}`} onClick={() => toggle(src)}>
                <img src={src} alt="" />
                <span className="kc-tick" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 12 12">
                    <path d="M2.4 6.2 4.8 8.6 9.6 3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            );
          })}
        </div>
        <footer className="kc-gal-dock">
          <button type="button" className="is-back" onClick={onCancel} aria-label="Cancel" title="Cancel" data-tip="Cancel">Cancel</button>
          <button type="button" className="is-go" disabled={picked.length === 0} onClick={() => onUpload(picked)} aria-label="Upload photos" title="Upload photos" data-tip="Upload photos" data-demo="upload">Upload</button>
        </footer>
      </div>
    </div>,
    host,
  );
}

const commentFaces = {
  ash: { name: 'Ash', role: 'Parent', mark: 'A' },
  emily: { name: 'Emily', role: 'Teacher', photo: '/work/illumine-v2/personas/emily.png' },
};

function PostHeart({ on }: { on: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20.2 10.4 18.7C5.4 14.2 2 11.1 2 7.5 2 4.5 4.4 2.2 7.4 2.2c1.7 0 3.4.8 4.6 2.1 1.2-1.3 2.9-2.1 4.6-2.1 3 0 5.4 2.3 5.4 5.3 0 3.6-3.4 6.7-8.4 11.2L12 20.2Z"
        fill={on ? '#ff417a' : 'none'}
        stroke={on ? '#ff417a' : '#1c1c1c'}
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PostComment() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.2 19.2 6.1 16.8A8.2 8.2 0 1 1 8 18.6l-3.8.6Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function PostShare() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10.2 20.2 3.8 12.6 20.4l-1.4-7.2L4 10.2Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function PostSave({ on }: { on: boolean }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6.2 3.6h11.6c.7 0 1.2.5 1.2 1.2v15.2L12 16.4 5 20V4.8c0-.7.5-1.2 1.2-1.2Z"
        fill={on ? '#1c1c1c' : 'none'}
        stroke="#1c1c1c"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Dots({ across }: { across?: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      {across ? (
        <>
          <circle cx="4" cy="9" r="1.35" fill="currentColor" />
          <circle cx="9" cy="9" r="1.35" fill="currentColor" />
          <circle cx="14" cy="9" r="1.35" fill="currentColor" />
        </>
      ) : (
        <>
          <circle cx="9" cy="4" r="1.35" fill="currentColor" />
          <circle cx="9" cy="9" r="1.35" fill="currentColor" />
          <circle cx="9" cy="14" r="1.35" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

function CommentsEmptyArt() {
  return (
    <svg className="kc-comments-art" width="88" height="72" viewBox="0 0 88 72" aria-hidden="true">
      <rect x="14" y="12" width="52" height="36" rx="14" fill="#f3f3f5" />
      <path d="M28 48 22 58 38 48" fill="#f3f3f5" />
      <path d="M30 26h20M30 34h14" fill="none" stroke="#d0d0d4" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function CommentTools() {
  return (
    <span className="kc-comment-tools">
      <button type="button" className="kc-comment-ico" aria-label="More" title="More" data-tip="More">
        <Dots across />
      </button>
    </span>
  );
}

function CommentTicks({ read }: { read?: boolean }) {
  const label = read ? 'Read' : 'Sent';
  return (
    <span className={`kc-comment-ticks${read ? ' is-read' : ''}`} aria-label={label} title={label} data-tip={label}>
      <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
        {read ? (
          <>
            <path d="M1.6 7.2 4.4 10.2 9.8 3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M7.4 7.2 10.2 10.2 16.8 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <path d="M6.6 7.2 9.4 10.2 16 3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </span>
  );
}

function CommentActs({
  liked,
  read,
  likeDemo,
  replyDemo,
  onLike,
  onReply,
}: {
  liked?: boolean;
  read?: boolean;
  likeDemo?: string;
  replyDemo?: string;
  onLike: () => void;
  onReply?: () => void;
}) {
  return (
    <div className="kc-comment-acts">
      <div className="kc-comment-acts-left">
        <button type="button" className={`kc-comment-ico${liked ? ' is-on is-count' : ''}`} data-demo={likeDemo} aria-label={liked ? '1 like' : 'Like'} title={liked ? '1 like' : 'Like'} data-tip={liked ? '1 like' : 'Like'} onClick={onLike}>
          <PostHeart on={!!liked} />
          {liked ? <b>1</b> : null}
        </button>
        <button type="button" className="kc-comment-ico" data-demo={replyDemo} aria-label="Reply" title="Reply" data-tip="Reply" onClick={onReply}>
          <PostComment />
        </button>
        <button type="button" className="kc-comment-ico" aria-label="Share" title="Share" data-tip="Share">
          <PostShare />
        </button>
      </div>
      <CommentTicks read={read} />
    </div>
  );
}

function SentMeal({
  guided,
  story,
  face,
  draft,
  onBack,
}: {
  guided?: boolean;
  story: Story;
  face: string;
  draft: MealDraft;
  onBack: () => void;
}) {
  const ashNote = 'James looks so happy with that breakfast. Thank you for looking after him, and for telling us about the medicine.';
  const [reply, setReply] = useState('');
  const [liked, setLiked] = useState(!!guided);
  const [saved, setSaved] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [threadLike, setThreadLike] = useState<Record<string, boolean>>({});
  const [incoming, setIncoming] = useState(false);
  const [replies, setReplies] = useState<{ id: number; text: string; read: boolean }[]>([]);
  const quiet = !incoming && replies.length === 0;
  const canSend = guided && reply.trim().length > 0;
  const field = useRef<HTMLInputElement>(null);
  const mine = useRef<HTMLLIElement>(null);
  const ashRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!guided) return;
    const timer = window.setTimeout(() => setIncoming(true), 700);
    return () => window.clearTimeout(timer);
  }, [guided]);

  useEffect(() => {
    const el = mine.current;
    if (!el) return;
    const scroller = el.closest('.kc-phone-screen');
    if (!(scroller instanceof HTMLElement)) return;
    const top = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 28;
    scroller.scrollTo({ top, behavior: 'smooth' });
  }, [replies]);

  function startReply() {
    setQuoting(true);
    const scroller = ashRef.current?.closest('.kc-phone-screen');
    const mark = ashRef.current;
    if (scroller instanceof HTMLElement && mark) {
      const top = mark.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 12;
      scroller.scrollTo({ top, behavior: 'smooth' });
    }
    window.setTimeout(() => field.current?.focus(), 280);
  }

  function post() {
    const text = reply.trim();
    if (!text) return;
    const id = Date.now();
    setReplies((list) => [...list, { id, text, read: false }]);
    setReply('');
    setQuoting(false);
  }

  return (
    <div className="kc-screen kc-prev is-read">
      <div className="kc-read-pin">
        <StatusBar island />
        <header className="kc-top">
          <button type="button" className="kc-mark" onClick={onBack} aria-label="Back" title="Back" data-tip="Back"><Icon name="back" /></button>
          <h3>Meal</h3>
          <span className="kc-edit is-off">
            <Icon name="edit" />
            Edit
          </span>
        </header>
        <div className="kc-read-head">
          <div className="kc-prev-top">
            <img src={face} alt="" />
            <div>
              <b>Breakfast</b>
              <time>{draft.time || '8:00 AM'}</time>
            </div>
            <button type="button" className="kc-post-more" aria-label="More" title="More" data-tip="More">
              <Dots />
            </button>
          </div>
        </div>
        <h4>{story.name.split(' ')[0]} had breakfast at {spokenTime(draft.time)}</h4>
      </div>
      <div className="kc-read">
        <MealFacts {...draft} />
        <div className="kc-post-box">
          <div className="kc-post-acts">
            <div className="kc-post-acts-left">
              <button
                type="button"
                className={`kc-post-act is-count${liked ? ' is-on' : ''}`}
                aria-label={liked ? '1 like' : 'Like'}
                title={liked ? '1 like' : 'Like'}
                data-tip={liked ? '1 like' : 'Like'}
                onClick={() => setLiked((on) => !on)}
              >
                <PostHeart on={liked} />
                <b>{liked ? 1 : 0}</b>
              </button>
              <button
                type="button"
                className="kc-post-act"
                aria-label="Comment"
                title="Comment"
                data-tip="Comment"
                onClick={guided ? startReply : undefined}
              >
                <PostComment />
              </button>
              <button
                type="button"
                className="kc-post-act"
                aria-label="Share"
                title="Share"
                data-tip="Share"
              >
                <PostShare />
              </button>
            </div>
            <button
              type="button"
              className={`kc-post-act${saved ? ' is-on' : ''}`}
              aria-label={saved ? 'Unsave' : 'Save'}
              title={saved ? 'Unsave' : 'Save'}
              data-tip={saved ? 'Unsave' : 'Save'}
              onClick={() => setSaved((on) => !on)}
            >
              <PostSave on={saved} />
            </button>
          </div>
        </div>
        <hr className="kc-read-rule" />
        <h5>Comments</h5>
        {quiet ? (
          <div className="kc-comments-empty">
            <CommentsEmptyArt />
            <p>Nothing here yet</p>
          </div>
        ) : null}
        {quiet ? null : (
        <ul className="kc-comments">
          {incoming ? (
            <li ref={ashRef} data-demo="received">
              <span className="kc-comment-mark" aria-hidden="true">{commentFaces.ash.mark}</span>
              <div>
                <div className="kc-comment-head">
                  <b>{commentFaces.ash.name}</b>
                  <small>{commentFaces.ash.role}</small>
                  <CommentTools />
                </div>
                {guided ? <time>Received just now</time> : null}
                <p>{ashNote}</p>
              </div>
              <CommentActs
                liked={!!threadLike.ash}
                read
                likeDemo="thread-like"
                replyDemo="comment-reply"
                onLike={() => setThreadLike((map) => ({ ...map, ash: !map.ash }))}
                onReply={startReply}
              />
            </li>
          ) : null}
          {replies.map((item, index) => (
            <li key={item.id} ref={index === replies.length - 1 ? mine : undefined}>
              <img src={commentFaces.emily.photo} alt="" />
              <div>
                <div className="kc-comment-head">
                  <b>{commentFaces.emily.name}</b>
                  <small>{commentFaces.emily.role}</small>
                  <CommentTools />
                </div>
                <p>{item.text}</p>
              </div>
              <CommentActs
                liked={!!threadLike[item.id]}
                read={item.read}
                onLike={() => setThreadLike((map) => ({ ...map, [item.id]: !map[item.id] }))}
                onReply={startReply}
              />
            </li>
          ))}
        </ul>
        )}
      </div>
      <footer className={`kc-comment-dock${guided ? ' is-live' : ''}${quoting ? ' is-reply' : ''}`} aria-hidden={guided ? undefined : true}>
        {quoting ? (
          <div className="kc-reply-quote">
            <b>Ash</b>
            <p>{ashNote}</p>
          </div>
        ) : null}
        {guided ? (
          <form className={`kc-comment-bar${quoting ? ' is-wide' : ''}`} onSubmit={(event) => { event.preventDefault(); post(); }}>
            <span className="kc-comment-emoji"><Icon name="emoji" /></span>
            <input
              ref={field}
              type="text"
              data-demo="comment"
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder="Add a comment"
              aria-label="Add a comment"
            />
            <button
              type="submit"
              className="kc-comment-send"
              data-demo="comment-send"
              disabled={!canSend}
              aria-label="Send comment"
              title="Send comment"
              data-tip="Send comment"
            >
              <Icon name="send" />
            </button>
          </form>
        ) : (
          <div className="kc-comment-bar is-off">
            <span className="kc-comment-emoji"><Icon name="emoji" /></span>
            <input type="text" placeholder="Add a comment" disabled readOnly tabIndex={-1} aria-label="Add a comment" />
            <span className="kc-comment-send" aria-hidden="true"><Icon name="send" /></span>
          </div>
        )}
      </footer>
    </div>
  );
}

function Preview({
  story,
  face,
  draft,
  onEdit,
  onSend,
}: {
  idle: boolean;
  story: Story;
  face: string;
  draft: MealDraft;
  onEdit: () => void;
  onSend: () => void;
}) {
  const family = story.name.split(' ').slice(1).join(' ');
  return (
    <div className="kc-screen kc-prev">
      <StatusBar island />
      <header className="kc-top">
        <button type="button" className="kc-mark" onClick={onEdit} aria-label="Edit the meal" title="Edit the meal" data-tip="Edit the meal"><Icon name="back" /></button>
        <h3>Preview</h3>
        <span className="kc-mark" aria-hidden="true" />
      </header>
      <p className="kc-prev-lead">This is what the {family} family will see.</p>
      <article>
        <div className="kc-prev-top">
          <img src={face} alt="" />
          <div>
            <b>Breakfast</b>
            <time>{draft.time || '8:00 AM'}</time>
          </div>
        </div>
        <h4>{story.name.split(' ')[0]} had breakfast at {spokenTime(draft.time)}</h4>
        <MealFacts {...draft} />
        <CardMeta comments={0} notes={draft.note.trim() ? 1 : 0} attachments={draft.photos.length} />
      </article>
      <footer className="kc-prev-dock">
        <button type="button" className="kc-prev-send" onClick={onSend} aria-label="Send the meal" title="Send the meal" data-tip="Send the meal" data-demo="send">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2.4 9 15.6 2.4 9 15.6l-1.2-5.4L2.4 9Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          Send
        </button>
      </footer>
    </div>
  );
}

type SetCard = {
  id: number;
  who: string[];
  meal: string;
  time: string;
  foods: string[];
  note: string;
  photo: boolean;
};

const slotTimes: Record<string, string[]> = {
  Breakfast: ['8:00 AM', '8:20 AM', '8:40 AM'],
  'Morning snack': ['10:00 AM', '10:20 AM', '10:40 AM'],
  Lunch: ['1:00 PM', '1:20 PM', '1:40 PM'],
  'Evening snack': ['3:30 PM', '3:50 PM', '4:10 PM'],
  Dinner: ['5:30 PM', '5:50 PM', '6:10 PM'],
};

const setTints = ['#fff4ec', '#f3f7f2', '#f5f3fb', '#f2f6fb', '#fff8e8'];

function whoFaces(who: string[], faces: { id: string; name: string; file: string; here: boolean }[]) {
  return faces.filter((face) => face.here && who.includes(face.id));
}

function whoLine(who: string[], faces: { id: string; name: string; file: string; here: boolean }[]) {
  const present = faces.filter((face) => face.here);
  const chosen = whoFaces(who, faces);
  if (chosen.length === 0) return 'Choose who';
  if (chosen.length === present.length) return present.length === 1 ? chosen[0].name.split(' ')[0] : `All ${present.length} children`;
  if (chosen.length === 1) return chosen[0].name.split(' ')[0];
  return chosen.map((face) => face.name.split(' ')[0]).join(', ');
}

function toggleWho(who: string[], id: string, faces: { id: string; here: boolean }[]) {
  const present = faces.filter((face) => face.here);
  if (id === 'all') {
    return present.every((face) => who.includes(face.id)) ? [] : present.map((face) => face.id);
  }
  const allIn = present.every((face) => who.includes(face.id));
  if (allIn) return [id];
  return who.includes(id) ? who.filter((item) => item !== id) : [...who, id];
}

function MealSet({ onBack }: { onBack: () => void }) {
  const kids = useKids();
  const present = kids.filter((face) => face.here);
  const nextId = useRef(2);
  const coverRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, left: 0, pointer: -1, moved: false });
  const [dragging, setDragging] = useState(false);
  const [cards, setCards] = useState<SetCard[]>(() => [
    { id: 1, who: present.map((face) => face.id), meal: 'Breakfast', time: '8:00 AM', foods: [], note: '', photo: false },
  ]);
  const [index, setIndex] = useState(0);
  const [editing, setEditing] = useState(false);
  const card = cards[index] ?? cards[0];

  function nearest(cover: HTMLElement) {
    const mid = cover.scrollLeft + cover.clientWidth / 2;
    let best = 0;
    let dist = Number.POSITIVE_INFINITY;
    cover.querySelectorAll<HTMLElement>('.kc-cover-card').forEach((el, itemIndex) => {
      const delta = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
      if (delta < dist) {
        dist = delta;
        best = itemIndex;
      }
    });
    return best;
  }
  function centerCard(itemIndex: number, smooth: boolean) {
    const cover = coverRef.current;
    const el = cover?.querySelectorAll<HTMLElement>('.kc-cover-card')[itemIndex];
    if (!cover || !el) return;
    cover.scrollTo({ left: el.offsetLeft - (cover.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
  const seenCount = useRef(cards.length);
  useEffect(() => {
    if (seenCount.current === cards.length) return;
    seenCount.current = cards.length;
    centerCard(cards.length - 1, true);
  }, [cards.length]);

  function patch(next: Partial<SetCard>) {
    setCards((list) => list.map((item) => (item.id === card.id ? { ...item, ...next } : item)));
  }
  function addCard() {
    const id = nextId.current;
    nextId.current += 1;
    setCards((list) => [
      ...list,
      { id, who: [], meal: 'Breakfast', time: '8:20 AM', foods: [], note: '', photo: false },
    ]);
    setIndex(cards.length);
  }
  function onCoverDown(event: PointerEvent<HTMLDivElement>) {
    const cover = coverRef.current;
    if (!cover) return;
    drag.current = { x: event.clientX, left: cover.scrollLeft, pointer: event.pointerId, moved: false };
    try { cover.setPointerCapture(event.pointerId); } catch { /* the gesture already owns the pointer */ }
    setDragging(true);
  }
  function onCoverMove(event: PointerEvent<HTMLDivElement>) {
    const cover = coverRef.current;
    if (!cover || drag.current.pointer !== event.pointerId) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    cover.scrollLeft = drag.current.left - dx;
  }
  function onCoverUp(event: PointerEvent<HTMLDivElement>) {
    const cover = coverRef.current;
    if (!cover || drag.current.pointer !== event.pointerId) return;
    drag.current.pointer = -1;
    setDragging(false);
    const next = nearest(cover);
    setIndex(next);
    centerCard(next, true);
  }

  if (editing && card) {
    const times = slotTimes[card.meal] ?? slotTimes.Breakfast;
    return (
      <div className="kc-screen kc-set is-edit">
        <StatusBar island />
        <header className="kc-top">
          <button type="button" className="kc-mark" aria-label="Back to the set" title="Back to the set" data-tip="Back to the set" onClick={() => setEditing(false)}>
            <Icon name="back" />
          </button>
          <h3>This record</h3>
          <span className="kc-mark" aria-hidden="true" />
        </header>
        <h4 className="kc-flow-q">{whoLine(card.who, kids)}</h4>
        <div className="kc-step-body">
          <SetChildren who={card.who} onSelect={(id) => patch({ who: toggleWho(card.who, id, kids) })} />
          <p className="kc-set-label">Which meal</p>
          <ul className="kc-choice" role="radiogroup" aria-label="Meal">
            {mealTypes.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={card.meal === name}
                  className={card.meal === name ? 'is-on' : ''}
                  onClick={() => patch({ meal: name, time: (slotTimes[name] ?? times)[0] })}
                >
                  {name}
                  <i className="kc-radio" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <p className="kc-set-label">When</p>
          <div className="kc-set-times" role="radiogroup" aria-label="Time">
            {times.map((time) => (
              <button
                key={time}
                type="button"
                role="radio"
                aria-checked={card.time === time}
                className={card.time === time ? 'is-on' : ''}
                onClick={() => patch({ time })}
              >
                {time}
              </button>
            ))}
          </div>
          <p className="kc-set-label">What they ate</p>
          <div className="kc-pills is-wrap">
            {mealFoods.map((food) => {
              const on = card.foods.includes(food.name);
              return (
                <button
                  key={food.name}
                  type="button"
                  className={on ? 'is-on' : ''}
                  aria-pressed={on}
                  onClick={() => patch({ foods: on ? card.foods.filter((name) => name !== food.name) : [...card.foods, food.name] })}
                >
                  {food.name}
                </button>
              );
            })}
          </div>
          <label className="kc-note-field">
            <textarea
              placeholder="A note for this record"
              aria-label="Note for this record"
              value={card.note}
              onChange={(event) => patch({ note: maskProfanity(event.target.value) })}
            />
          </label>
          <button
            type="button"
            className={`kc-set-clip${card.photo ? ' is-on' : ''}`}
            aria-pressed={card.photo}
            aria-label={card.photo ? 'Remove attachment' : 'Add attachment'}
            title={card.photo ? 'Remove attachment' : 'Add attachment'}
            data-tip={card.photo ? 'Remove attachment' : 'Add attachment'}
            onClick={() => patch({ photo: !card.photo })}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 12.5 14.2 6.3a3 3 0 0 1 4.2 4.2l-7.6 7.6a4.2 4.2 0 0 1-6-6l7.2-7.2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Attachment
          </button>
        </div>
        <footer className="kc-dock is-flow">
          <div className="kc-dock-row">
            <button type="button" className="is-back" aria-label="Back to the set" title="Back to the set" data-tip="Back to the set" onClick={() => setEditing(false)}>Back</button>
            <button type="button" className="is-go" aria-label="Done with this record" title="Done with this record" data-tip="Done with this record" onClick={() => setEditing(false)}>Done</button>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="kc-screen kc-set">
      <StatusBar island />
      <header className="kc-top">
        <button type="button" className="kc-mark" aria-label="Back to the room" title="Back to the room" data-tip="Back to the room" onClick={onBack}>
          <Icon name="back" />
        </button>
        <h3>Meal set</h3>
        <span className="kc-mark" aria-hidden="true" />
      </header>
      <h4 className="kc-flow-q">One sitting, a few records.</h4>
      <p className="kc-set-lead">Add a card when a child eats apart from the room.</p>
      <div
        className={`kc-cover${dragging ? ' is-drag' : ''}`}
        ref={coverRef}
        onPointerDown={onCoverDown}
        onPointerMove={onCoverMove}
        onPointerUp={onCoverUp}
        onPointerCancel={onCoverUp}
        onScroll={() => {
          const cover = coverRef.current;
          if (!cover || drag.current.pointer !== -1) return;
          const next = nearest(cover);
          setIndex((current) => (current === next ? current : next));
        }}
      >
        {cards.map((item, itemIndex) => {
          const faces = whoFaces(item.who, kids);
          return (
            <button
              key={item.id}
              type="button"
              className={`kc-cover-card${itemIndex === index ? ' is-on' : ''}`}
              style={{ background: setTints[itemIndex % setTints.length] }}
              aria-label={`${whoLine(item.who, kids)}, ${item.meal}, ${item.time}`}
              title={itemIndex === index ? 'Edit this record' : 'Bring this record forward'}
              data-tip={itemIndex === index ? 'Edit this record' : 'Bring this record forward'}
              onClick={() => {
                if (drag.current.moved) return;
                if (itemIndex === index) setEditing(true);
                else {
                  setIndex(itemIndex);
                  centerCard(itemIndex, true);
                }
              }}
            >
              <span className="kc-cover-faces">
                {faces.length === 0 ? <i /> : faces.slice(0, 4).map((face) => (
                  <img key={face.id} src={`/work/illumine-v2/proto/home/${face.file}`} alt="" />
                ))}
              </span>
              <b>{whoLine(item.who, kids)}</b>
              <span className="kc-cover-meal">{item.meal}</span>
              <time>{item.time}</time>
              <span className="kc-cover-block">
                <small>Food</small>
                <span className="kc-cover-chips">
                  {item.foods.length > 0 ? item.foods.map((name) => <span key={name}>{name}</span>) : <span className="is-empty">Nothing added</span>}
                </span>
              </span>
              <span className="kc-cover-block">
                <small>Note</small>
                <span className={item.note ? '' : 'is-empty'}>{item.note || 'Nothing written'}</span>
              </span>
              <span className="kc-cover-block">
                <small>Attachment</small>
                <span className={item.photo ? '' : 'is-empty'}>{item.photo ? 'One photo' : 'None'}</span>
              </span>
            </button>
          );
        })}
      </div>
      <footer className="kc-set-add">
        <button type="button" aria-label="Add a record" title="Add a record" data-tip="Add a record" onClick={addCard}>
          <i>+</i>
          Add record
        </button>
        <p>{cards.length === 1 ? '1 record' : `${cards.length} records`}</p>
      </footer>
    </div>
  );
}

const sendBurst = [
  { x: -42, y: -38, rot: -28, tone: '#ff417a' },
  { x: 46, y: -34, rot: 22, tone: '#ffb020' },
  { x: -28, y: 36, rot: 14, tone: '#5ec8a0' },
  { x: 38, y: 32, rot: -18, tone: '#ff417a' },
  { x: 8, y: -48, rot: 8, tone: '#7aa2ff' },
  { x: -52, y: 6, rot: -40, tone: '#ffb020' },
  { x: 54, y: 4, rot: 36, tone: '#5ec8a0' },
  { x: -12, y: 50, rot: 12, tone: '#7aa2ff' },
  { x: 18, y: 48, rot: -8, tone: '#ff417a' },
  { x: -36, y: -18, rot: 30, tone: '#ffd35c' },
];

function Sending({
  sent,
  draft,
  face,
  name,
  onHome,
}: {
  sent: boolean;
  draft: MealDraft;
  face: string;
  name: string;
  onHome: () => void;
}) {
  const groups = draft.items.filter((group) => group.length > 0);
  return (
    <div className={`kc-screen kc-sending${sent ? ' is-sent' : ''}`}>
      <StatusBar island />
      <div className="kc-send-stage" aria-live="polite">
        <div className="kc-send-hero">
        {sent ? (
          <div className="kc-send-done" aria-hidden="true">
            <span className="kc-send-burst">
              {sendBurst.map((bit, index) => (
                <i
                  key={index}
                  style={{
                    '--dx': `${bit.x}px`,
                    '--dy': `${bit.y}px`,
                    '--spin': `${bit.rot}deg`,
                    '--tone': bit.tone,
                    '--wait': `${index * 28}ms`,
                  } as CSSProperties}
                />
              ))}
            </span>
            <span className="kc-send-tick">
              <svg width="40" height="40" viewBox="0 0 36 36">
                <path d="M8 18.5 15 25.5 28 11" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
        ) : (
          <div className="kc-send-flight" aria-hidden="true">
            <i className="kc-send-ring" />
            <i className="kc-send-ring is-2" />
            <span className="kc-send-note">
              <b />
              <b />
              <b />
            </span>
          </div>
        )}
        <div className="kc-send-copy">
          <p>{sent ? 'Update sent' : 'Sending update'}</p>
        </div>
        </div>
        <div className="kc-send-receipt">
          <img src={face} alt="" />
          <div>
            <b>{name}</b>
            <time>Breakfast · {draft.time || '8:00 AM'}</time>
            {groups.length <= 1 ? (
              groups.map((group) => (
                <span key={group.join('|')}>{group.join(', ')}</span>
              ))
            ) : (
              <ol className="kc-send-items">
                {groups.map((group) => (
                  <li key={group.join('|')}>{group.join(', ')}</li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
      <footer className="kc-send-dock">
        {sent ? (
          <button type="button" className="kc-send-home" data-demo="go-home" onClick={onHome} aria-label="Go to home" title="Go to home" data-tip="Go to home">
            Go to home
          </button>
        ) : null}
      </footer>
    </div>
  );
}

function PageMenu({
  screen,
  open,
  onToggle,
  onGo,
  onReset,
}: {
  screen: Screen;
  open: boolean;
  onToggle: () => void;
  onGo: (to: Screen) => void;
  onReset: () => void;
}) {
  const tip = open ? 'Collapse pages' : 'Open pages';
  return (
    <div className={`kc-jump${open ? ' is-open' : ''}`}>
      <div className="kc-jump-bar">
        <button type="button" className="kc-jump-toggle" aria-expanded={open} aria-label={tip} title={tip} data-tip={tip} onClick={onToggle}>
          Pages
          <i aria-hidden="true" />
        </button>
      </div>
      <div className="kc-jump-panel" inert={open ? undefined : true}>
        <div>
          <div className="kc-jump-list" role="group" aria-label="Prototype pages">
            <button type="button" className="kc-reset" aria-label="Reset" title="Reset" data-tip="Reset" onClick={onReset}>Reset</button>
            {pages.map((page) => (
              <button
                key={page.id}
                type="button"
                aria-current={screen === page.id ? 'true' : undefined}
                aria-label={page.label}
                title={page.label}
                data-tip={page.label}
                onClick={() => onGo(page.id)}
              >
                {page.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
