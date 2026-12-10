import { cloneElement, isValidElement, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SignalBeams } from '../components/SignalBeams';
import { InlineHtmlDoc } from '../components/InlineHtmlDoc';
import { PageMenu, type PageMenuItem } from '../components/PageMenu';
import { SectionJump } from '../components/SectionJump';
import './manufacturing-v2.css'
import './manufacturing-v2-type.css';
import './case-chapter.css';

const THEME_SYSTEMS = [
  {
    id: 'red-black',
    label: 'Red / Black',
    a: '#f82408',
    b: '#07090c',
    href: '/mi/red',
    shot: '/work/manufacturing/theme-red-black.png',
  },
  {
    id: 'blue',
    label: 'Blue',
    a: '#0158DB',
    b: '#0158DB',
    href: '/mi/blue',
    shot: '/work/manufacturing/theme-blue.png',
  },
  {
    id: 'blue-yellow',
    label: 'Blue Yellow',
    a: '#274B83',
    b: '#FFC43D',
    href: '/mi/gold',
    shot: '/work/manufacturing/theme-blue-yellow.png',
  },
  {
    id: 'orange-blue',
    label: 'Orange Blue',
    a: '#00406D',
    b: '#FC790E',
    href: '/mi/orange',
    shot: '/work/manufacturing/theme-orange-blue.png',
  },
] as const

function wrapSlot(delta: number, total: number) {
  let d = delta
  while (d > total / 2) d -= total
  while (d < -total / 2) d += total
  return d
}

function themePose(slot: number, reach: number) {
  const sign = slot < 0 ? -1 : 1
  const abs = Math.abs(slot)
  const mix = (from: number, to: number, t: number) => from + (to - from) * t
  const t = abs <= 1 ? abs : Math.min(abs - 1, 1)
  const x = abs <= 1 ? mix(0, reach, t) : mix(reach, 0, t)
  const z = abs <= 1 ? mix(60, -140, t) : mix(-140, -320, t)
  const rot = abs <= 1 ? mix(0, 34, t) : mix(34, 0, t)
  const scale = abs <= 1 ? mix(1, 0.76, t) : mix(0.76, 0.5, t)
  const opacity = abs <= 1 ? mix(1, 0.92, t) : mix(0.92, 0.28, t)
  const bright = abs <= 1 ? mix(1, 0.72, t) : mix(0.72, 0.45, t)
  const saturate = abs <= 1 ? mix(1, 0.86, t) : mix(0.86, 0.7, t)
  return {
    transform: `translate(-50%, -50%) translateX(${sign * x}%) translateZ(${z}px) rotateY(${-sign * rot}deg) scale(${scale})`,
    opacity,
    filter: abs < 0.04 ? 'none' : `saturate(${saturate}) brightness(${bright})`,
    zIndex: abs < 0.5 ? 3 : abs < 1.5 ? 2 : 1,
    pointerEvents: abs > 1.35 ? ('none' as const) : ('auto' as const),
  }
}

function ThemeSystems() {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [reach, setReach] = useState(46)
  const [tip, setTip] = useState<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{
    x: number
    y: number
    origin: number
    picked: number
    lastX: number
    lastT: number
    vx: number
  } | null>(null)
  const skipClick = useRef(false)
  const wheelLock = useRef(0)
  const count = THEME_SYSTEMS.length
  const index = ((Math.round(offset) % count) + count) % count
  const theme = THEME_SYSTEMS[index] ?? THEME_SYSTEMS[1]

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const apply = () => setReach(stage.clientWidth < 800 ? 24 : 46)
    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const stride = () => (stageRef.current?.clientWidth ?? 900) * 0.22

  const step = (dir: number) => {
    setOffset((current) => Math.round(current) + dir)
  }

  const openTheme = (i: number) => {
    const item = THEME_SYSTEMS[i]
    if (!item) return
    window.open(item.href, '_blank', 'noopener')
  }

  return (
    <div className="theme-pick">
      <div
        ref={stageRef}
        className={dragging ? 'theme-stage is-dragging' : 'theme-stage'}
        onPointerDown={(event) => {
          if (event.button !== 0) return
          const hit = (event.target as HTMLElement).closest('button')
          const picked = hit ? Number(hit.dataset.index) : -1
          drag.current = {
            x: event.clientX,
            y: event.clientY,
            origin: offset,
            picked,
            lastX: event.clientX,
            lastT: event.timeStamp,
            vx: 0,
          }
          skipClick.current = false
          try {
            event.currentTarget.setPointerCapture(event.pointerId)
          } catch {
            /* the pointer can already be gone on a fast swipe */
          }
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const dx = event.clientX - drag.current.x
          const dy = event.clientY - drag.current.y
          const dt = event.timeStamp - drag.current.lastT
          if (dt > 0) drag.current.vx = (event.clientX - drag.current.lastX) / dt
          drag.current.lastX = event.clientX
          drag.current.lastT = event.timeStamp
          if (Math.abs(dx) < 3 || Math.abs(dx) < Math.abs(dy)) return
          if (!dragging) setDragging(true)
          setTip(null)
          event.preventDefault()
          setOffset(drag.current.origin - dx / stride())
        }}
        onPointerUp={(event) => {
          if (!drag.current) return
          const dx = event.clientX - drag.current.x
          const dy = event.clientY - drag.current.y
          const picked = drag.current.picked
          const vx = drag.current.vx
          const origin = drag.current.origin
          drag.current = null
          setDragging(false)
          const stepPx = stride()
          const sideways = Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8
          let target = origin - dx / stepPx
          if (sideways && Math.abs(vx) > 0.4) target += vx < 0 ? 0.55 : -0.55
          if (sideways) skipClick.current = true
          setOffset(Math.round(target))
          if (picked >= 0 && Math.abs(dx) < 8 && Math.abs(dy) < 8) {
            skipClick.current = true
            openTheme(picked)
          }
        }}
        onPointerCancel={() => {
          const origin = drag.current?.origin ?? offset
          drag.current = null
          setDragging(false)
          setOffset(Math.round(origin))
        }}
        onPointerLeave={() => setTip(null)}
        onWheel={(event) => {
          if (Math.abs(event.deltaX) < 12 || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
          const now = Date.now()
          if (now - wheelLock.current < 260) return
          wheelLock.current = now
          step(event.deltaX > 0 ? 1 : -1)
        }}
      >
        {THEME_SYSTEMS.map((item, i) => {
          const slot = wrapSlot(i - offset, count)
          const pose = themePose(slot, reach)
          const label = `Open the ${item.label} design system`
          return (
            <button
              key={item.id}
              type="button"
              className={
                [Math.abs(slot) < 0.5 ? 'is-on' : '', item.id === 'red-black' ? 'is-chosen' : '']
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              data-index={i}
              aria-label={label}
              data-tip={label}
              style={pose}
              onPointerEnter={() => setTip(i)}
              onClick={() => {
                if (skipClick.current) {
                  skipClick.current = false
                  return
                }
                openTheme(i)
              }}
            >
              {item.id === 'red-black' ? (
                <span className="theme-selected">
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3.2 8.2 6.4 11.4 12.8 4.6" />
                  </svg>
                  Selected
                </span>
              ) : null}
              <img src={item.shot} alt="" />
            </button>
          )
        })}
        {tip !== null && THEME_SYSTEMS[tip] && (
          <p className="theme-tip" role="tooltip">
            {`Open the ${THEME_SYSTEMS[tip].label} design system`}
          </p>
        )}
      </div>
      <div className="theme-pick-bar">
        <p className="theme-pick-sub">4 explorations that stood out. All teams agreed on Red and Black theme.</p>
        <div className="theme-pick-actions">
        <div className="theme-pick-dots" role="radiogroup" aria-label="Themes">
          {THEME_SYSTEMS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={i === index ? 'is-on' : undefined}
              style={{ ['--dot-a' as string]: item.a, ['--dot-b' as string]: item.b }}
              role="radio"
              aria-checked={i === index}
              aria-label={item.label}
              title={item.label}
              data-tip={item.label}
              onClick={() => setOffset(i)}
            />
          ))}
        </div>
        <a href={theme.href} target="_blank" rel="noopener">
          View this theme
        </a>
        </div>
      </div>
    </div>
  )
}

type ScopeBook = {
  sheets: { name: string; headers: string[]; rows: string[][] }[]
}

let scopeBook: Promise<ScopeBook> | null = null

function loadScopeBook() {
  scopeBook ??= fetch('/work/manufacturing/scope-sheet.json').then((response) => {
    if (!response.ok) throw new Error('scope sheet')
    return response.json() as Promise<ScopeBook>
  })
  return scopeBook
}

function scopeTone(text: string) {
  const value = text.toLowerCase()
  if (value.includes('must')) return 'is-must'
  if (value.includes('nice') || value.includes('should') || value.includes('could')) return 'is-nice'
  return undefined
}

function ScopeSheet() {
  const [open, setOpen] = useState(false)
  const [book, setBook] = useState<ScopeBook | null>(null)

  useEffect(() => {
    let live = true
    loadScopeBook().then((data) => {
      if (live) setBook(data)
    })
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <figure className="scope-sheet">
        <button
          type="button"
          className="scope-sheet-hit"
          onClick={() => setOpen(true)}
          aria-label="Open the scope sheet"
          title="Open the scope sheet"
          data-tip="Open the scope sheet"
        >
          <img
            src="/work/manufacturing/scope-sheet-top.png"
            alt="Top of the MIP Assist scope sheet."
            width={2756}
            height={800}
          />
          <span className="scope-sheet-note">
            Open sheet
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 4H5a1 1 0 0 0-1 1v4M15 4h4a1 1 0 0 1 1 1v4M9 20H5a1 1 0 0 1-1-1v-4M15 20h4a1 1 0 0 0 1-1v-4"
              />
            </svg>
          </span>
        </button>
      </figure>
      <DeskNote
        src="/work/manufacturing/scope-sheet-top.png"
        title="Scope sheet"
        alt="Top of the MIP Assist scope sheet."
        wide
      />
      {open ? (
        <div
          className="scope-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Scope sheet"
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            className="map-modal-close"
            aria-label="Close"
            title="Close"
            data-tip="Close"
            onClick={() => setOpen(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className="scope-book" onClick={(event) => event.stopPropagation()}>
            {book ? (
              book.sheets.map((sheet) => {
                const keep = sheet.headers
                  .map((header, index) => ({ header, index }))
                  .filter(({ header }) => !/^(comments|existing\??)$/i.test(header.trim()))
                const priority = keep.findIndex(({ header }) => header.toLowerCase() === 'priority')
                return (
                <section key={sheet.name}>
                  <h3>{sheet.name}</h3>
                  <table>
                    <thead>
                      <tr>
                        {keep.map(({ header }) => (
                          <th key={header} scope="col">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sheet.rows.map((row, index) => (
                        <tr key={`${sheet.name}-${index}`}>
                          {keep.map(({ index: cellIndex }, shown) => (
                            <td key={cellIndex} className={shown === priority ? scopeTone(row[cellIndex]) : undefined}>
                              {row[cellIndex]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
                )
              })
            ) : (
              <p className="scope-wait">Opening the sheet.</p>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}

function DeskNote({
  src,
  title,
  alt,
  wide = false,
  full = false,
}: {
  src: string
  title: string
  alt: string
  wide?: boolean
  full?: boolean
}) {
  return (
    <figure className={wide ? 'desk-note is-wide' : full ? 'desk-note is-full' : 'desk-note'}>
      {wide ? (
        <div className="desk-note-frame">
          <img src={src} alt={alt} />
        </div>
      ) : (
        <img src={src} alt={alt} />
      )}
      <figcaption>
        <strong>{title}</strong>
        <span>Check on desktop.</span>
      </figcaption>
    </figure>
  )
}

const IMPACT_LEVELS = ['One order', 'The line', 'A customer date', 'The source'] as const

const DISRUPTION_FAMILIES = [
  {
    id: 'disruption',
    eyebrow: 'The event',
    title: 'Disruptions',
    types: [
      {
        id: 'late',
        title: 'Supplier is late',
        why: 'The supplier misses their own ship date. A machine is down, their material is late, or the week was overbooked.',
        level: 2,
        levelLine: 'It starts as one purchase order. If the plant has no cover, the line waits on that part.',
        kind: 'Time',
        kindLine: 'The line waits, or someone pays to rush the truck.',
      },
      {
        id: 'quality',
        title: 'Quality failure',
        why: 'The lot is the wrong spec, damaged, or contaminated. It can sit at the dock and still be unusable.',
        level: 2,
        levelLine: 'The purchase order can be on time. The line still treats the part as missing.',
        kind: 'The part',
        kindLine: 'A delivered lot cannot go into the seat.',
      },
      {
        id: 'lane',
        title: 'Lane slip',
        why: 'The part left the supplier and misses the plant. A missed sailing, a broken truck, customs, or a full port.',
        level: 2,
        levelLine: 'Receiving misses the dock window. The kit behind that part is the next thing at risk.',
        kind: 'Time in transit',
        kindLine: 'The supplier shipped. The plant still does not have the part.',
      },
      {
        id: 'majeure',
        title: 'Force majeure',
        outside: true,
        why: 'A flood, a fire, a closed port, a strike, a lockdown, or a lane stopped by war. The supplier cannot ship.',
        level: 4,
        levelLine: 'The source itself stops. Many orders stop together, not one purchase order.',
        kind: 'The source',
        kindLine:
          'The old date is gone. The plant still chooses which seats and which customer dates take the hit.',
      },
    ],
  },
  {
    id: 'exception',
    eyebrow: 'The open item',
    title: 'Exceptions',
    types: [
      {
        id: 'late-po',
        title: 'Late purchase order',
        why: 'The date on the purchase order passes and the part is not at receiving. Someone has to chase it.',
        level: 2,
        levelLine: 'One order is open. The planner then checks whether that kit can still start.',
        kind: 'An open chase',
        kindLine: 'The buyer owns the call. The line is the thing they are protecting.',
      },
      {
        id: 'hold',
        title: 'Quality hold',
        why: 'Inspection fails a lot that arrived, or one that is about to. The order stays open until a good lot replaces it.',
        level: 2,
        levelLine: 'The part is in the building. The line that needed it still cannot run that kit.',
        kind: 'A blocked lot',
        kindLine: 'Stock on the dock is not stock the seat can use.',
      },
      {
        id: 'short',
        title: 'Short shipment',
        why: 'The truck arrives light, or the count does not match the order.',
        level: 2,
        levelLine: 'The order looks partly done. The kit is still short.',
        kind: 'A short kit',
        kindLine: 'The line can start and still run out before the seat is finished.',
      },
      {
        id: 'moved',
        title: 'Moved plan date',
        why: 'The OEM changes the seat order, or planning moves the start. The supplier can be on time for the old date.',
        level: 3,
        levelLine: 'The part and the customer date move together. One planning change can touch a week of seats.',
        kind: 'A moved promise',
        kindLine: 'The part is now early, late, or the wrong quantity for the new day.',
      },
    ],
  },
] as const

function DisruptionLadder() {
  const [familyIndex, setFamilyIndex] = useState(0)
  const [typeIndex, setTypeIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const family = DISRUPTION_FAMILIES[familyIndex]
  const type = family.types[typeIndex]
  const typeCount = family.types.length
  const swipeRef = useRef<{ x: number; y: number } | null>(null)

  const onReadDown = (event: ReactPointerEvent<HTMLElement>) => {
    swipeRef.current = { x: event.clientX, y: event.clientY }
  }

  const onReadUp = (event: ReactPointerEvent<HTMLElement>) => {
    const start = swipeRef.current
    swipeRef.current = null
    if (!start || !window.matchMedia('(max-width: 800px)').matches) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return
    setTypeIndex((current) => {
      const next = current + (dx < 0 ? 1 : -1)
      if (next < 0 || next >= typeCount) return current
      return next
    })
  }

  useEffect(() => {
    const scroller = listRef.current
    const selected = scroller?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!scroller || !selected) return
    const left = selected.offsetLeft - (scroller.clientWidth - selected.offsetWidth) / 2
    scroller.scrollTo({ left: Math.max(0, left), behavior: 'smooth' })
  }, [typeIndex, familyIndex])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const narrow = window.matchMedia('(max-width: 800px)')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return

    let seen = false
    let hold = false
    let stepTimer = 0
    let settleTimer = 0

    const clearStep = () => window.clearTimeout(stepTimer)

    const arm = () => {
      clearStep()
      if (!narrow.matches || !seen || hold) return
      stepTimer = window.setTimeout(() => {
        if (!narrow.matches || !seen || hold) return
        setTypeIndex((current) => (current + 1) % typeCount)
        arm()
      }, 3000)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting && entry.intersectionRatio >= 0.4
        if (seen) arm()
        else clearStep()
      },
      { threshold: [0, 0.4, 0.7] },
    )
    observer.observe(root)

    const pause = () => {
      hold = true
      clearStep()
      window.clearTimeout(settleTimer)
    }
    const resume = () => {
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(() => {
        hold = false
        arm()
      }, 600)
    }
    const onScroll = () => {
      pause()
      resume()
    }

    root.addEventListener('pointerdown', pause)
    root.addEventListener('pointerup', resume)
    root.addEventListener('pointercancel', resume)
    window.addEventListener('scroll', onScroll, { passive: true })
    narrow.addEventListener('change', arm)

    return () => {
      clearStep()
      window.clearTimeout(settleTimer)
      observer.disconnect()
      root.removeEventListener('pointerdown', pause)
      root.removeEventListener('pointerup', resume)
      root.removeEventListener('pointercancel', resume)
      window.removeEventListener('scroll', onScroll)
      narrow.removeEventListener('change', arm)
    }
  }, [typeCount])

  return (
    <div className="disrupt" ref={rootRef}>
      <div className="disrupt-side">
        <div className="disrupt-switch">
          <p className="disrupt-now">{family.eyebrow}</p>
          <div className="disrupt-modes" role="tablist" aria-label="Disruptions or exceptions">
            {DISRUPTION_FAMILIES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={index === familyIndex}
                className={index === familyIndex ? 'is-on' : undefined}
                onClick={() => {
                  setFamilyIndex(index)
                  setTypeIndex(0)
                }}
              >
                {item.title}
              </button>
            ))}
          </div>
        </div>
        <div
          className="disrupt-list"
          ref={listRef}
          role="tablist"
          aria-label={`Types of ${family.title.toLowerCase()}`}
        >
          {family.types.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`disrupt-tab-${item.id}`}
              aria-selected={index === typeIndex}
              aria-controls="disrupt-panel"
              className={index === typeIndex ? 'is-on' : undefined}
              onClick={() => setTypeIndex(index)}
            >
              <span className="disrupt-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="disrupt-type">
                {item.title}
                {'outside' in item ? <span className="disrupt-out">Outside</span> : null}
              </span>
            </button>
          ))}
        </div>
      </div>
      <article
        className="disrupt-read"
        role="tabpanel"
        id="disrupt-panel"
        aria-labelledby={`disrupt-tab-${type.id}`}
        onPointerDown={onReadDown}
        onPointerUp={onReadUp}
        onPointerCancel={() => {
          swipeRef.current = null
        }}
      >
        <h3>{type.title}</h3>
        <div>
          <span>Why it occurs</span>
          <p>{type.why}</p>
        </div>
        <div className="disrupt-level">
          <span>Level of impact</span>
          <div className="disrupt-signal">
            <p className="disrupt-meter" aria-hidden="true">
              {IMPACT_LEVELS.map((name, index) => (
                <i key={name} className={index < type.level ? 'is-on' : undefined} />
              ))}
            </p>
            {type.level === 4 ? <p className="disrupt-help">Plant may shut down.</p> : null}
          </div>
          <p>{type.levelLine}</p>
        </div>
        <div>
          <span>Kind of impact</span>
          <p>
            <strong>{type.kind}.</strong> {type.kindLine}
          </p>
        </div>
      </article>
    </div>
  )
}

const EVENT_FILMS = [
  {
    id: 'morning',
    title: 'End state - explained',
    note: 'The supply delay prototype, walked as one morning on the floor. This is a exploratory prototype we built for the event.',
    src: 'https://www.youtube-nocookie.com/embed/1OZxW5licUI?autoplay=1&rel=0&playsinline=1',
    thumb: '/work/manufacturing/film-morning.jpg',
  },
  {
    id: 'stage',
    title: 'The end state, on stage',
    note: 'Sanjay Brahmawar showcasing AI capabilities ( starts at- 55:30 onwards in video ) at Champions of Manufacturing, September 2026.',
    src: 'https://www.youtube-nocookie.com/embed/alrTE3tBmy8?start=3330&autoplay=1&rel=0&playsinline=1',
    thumb: '/work/manufacturing/film-stage.jpg',
  },
] as const

function EventFilms() {
  const [open, setOpen] = useState<(typeof EVENT_FILMS)[number] | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <div className="event-films">
        {EVENT_FILMS.map((film) => (
          <button
            key={film.id}
            type="button"
            className="event-film"
            onClick={() => setOpen(film)}
            aria-label={`Play ${film.title}`}
            title={`Play ${film.title}`}
            data-tip={`Play ${film.title}`}
          >
            <span className="event-film-still">
              <img src={film.thumb} alt="" width={1280} height={720} />
              <span className="event-film-play" aria-hidden="true">
                <svg viewBox="0 0 20 20">
                  <path d="M7 5.2v9.6L15.2 10 7 5.2Z" />
                </svg>
              </span>
            </span>
            <span className="event-film-title">{film.title}</span>
            <span className="event-film-note">{film.note}</span>
          </button>
        ))}
      </div>
      {open ? (
        <div
          className="event-player"
          role="dialog"
          aria-modal="true"
          aria-label={open.title}
          onClick={() => setOpen(null)}
        >
          <button
            type="button"
            className="map-modal-close"
            aria-label="Close"
            title="Close"
            data-tip="Close"
            onClick={(event) => {
              event.stopPropagation()
              setOpen(null)
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <div className="event-player-frame" onClick={(event) => event.stopPropagation()}>
            <iframe
              src={open.src}
              title={open.title}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      ) : null}
    </>
  )
}

const MFG_SECTIONS: PageMenuItem[] = [
  { id: '00', label: 'The project', hint: '00' },
  { id: '01', label: 'Role', hint: '01' },
  { id: '02', label: 'My responsibilities', hint: '02' },
  { id: '07', label: 'Process', hint: '03' },
  { id: '05', label: 'Understanding Domain', hint: '04' },
  { id: '04', label: 'The problem', hint: '05' },
  { id: '05s', label: 'Synthesized information', hint: '06' },
  { id: '09', label: 'Pain', hint: '07' },
  { id: '05b', label: 'Types of Issues', hint: '08' },
  { id: '06', label: 'Root cause', hint: '09' },
  { id: '09b', label: 'Product approach', hint: '10' },
  { id: '09c', label: 'UX inputs', hint: '11' },
  { id: '13', label: 'Design system exploration', hint: '12' },
  { id: '15e', label: 'Try prototype', hint: '13' },
  { id: '15d', label: 'Decision map', hint: '14' },
  { id: '17', label: 'With customers', hint: '15' },
  { id: '19', label: 'What’s next', hint: '16' },
];

const MFG_ORDER_KEY = 'pageMenu.manufacturing.v4';
const MFG_ORDER_KEY_V3 = 'pageMenu.manufacturing.v3';
const MFG_ORDER_KEY_V2 = 'pageMenu.manufacturing.v2';
const MFG_ORDER_KEY_PREV = 'pageMenu.manufacturing.v1';

function placeMfgProcessAfterResponsibilities(order: string[]) {
  const next = order.filter((id) => id !== '07');
  const at = next.indexOf('02');
  next.splice(at === -1 ? next.length : at + 1, 0, '07');
  return next;
}

function placeMfgBefore(order: string[], id: string, beforeId: string) {
  const next = order.filter((item) => item !== id);
  const at = next.indexOf(beforeId);
  next.splice(at === -1 ? next.length : at, 0, id);
  return next;
}

function normalizeMfgOrder(raw: unknown): string[] {
  const ids = MFG_SECTIONS.map((section) => section.id);
  const seen = new Set<string>();
  const next: string[] = [];
  if (Array.isArray(raw)) {
    for (const id of raw) {
      if (typeof id === 'string' && ids.includes(id) && !seen.has(id)) {
        seen.add(id);
        next.push(id);
      }
    }
  }
  for (const id of ids) {
    if (seen.has(id)) continue;
    const canonIndex = ids.indexOf(id);
    let insertAt = next.length;
    for (let i = canonIndex - 1; i >= 0; i--) {
      const at = next.indexOf(ids[i]);
      if (at !== -1) {
        insertAt = at + 1;
        break;
      }
    }
    next.splice(insertAt, 0, id);
    seen.add(id);
  }
  return next;
}

function moveMfgSection(order: string[], from: number, to: number) {
  if (from === to || from < 0 || to < 0 || from >= order.length || to >= order.length) return order;
  const next = order.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function ManufacturingV2Page() {
  const root = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MFG_ORDER_KEY);
      if (saved) return placeMfgBefore(normalizeMfgOrder(JSON.parse(saved)), '15d', '17');
      const v3 = localStorage.getItem(MFG_ORDER_KEY_V3);
      const v2 = localStorage.getItem(MFG_ORDER_KEY_V2);
      const prev = localStorage.getItem(MFG_ORDER_KEY_PREV);
      const base = v3
        ? normalizeMfgOrder(JSON.parse(v3))
        : placeMfgBefore(
            v2
              ? normalizeMfgOrder(JSON.parse(v2))
              : placeMfgProcessAfterResponsibilities(
                  normalizeMfgOrder(prev ? JSON.parse(prev) : null),
                ),
            '05',
            '04',
          );
      const next = placeMfgBefore(base, '09', '05b');
      localStorage.setItem(MFG_ORDER_KEY, JSON.stringify(next));
      return next;
    } catch {
      return normalizeMfgOrder(null);
    }
  });

  useEffect(() => {
    setOrder((prev) => {
      const next = placeMfgBefore(normalizeMfgOrder(prev), '15d', '17');
      if (next.length === prev.length && next.every((id, index) => id === prev[index])) return prev;
      localStorage.setItem(MFG_ORDER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    if (localStorage.getItem(MFG_ORDER_KEY)) return;
    setOrder((prev) => {
      const next = placeMfgBefore(prev, '09', '05b');
      localStorage.setItem(MFG_ORDER_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const moveSection = (from: number, to: number) => {
    setOrder((prev) => {
      const next = moveMfgSection(prev, from, to);
      localStorage.setItem(MFG_ORDER_KEY, JSON.stringify(next));
      return next;
    });
  };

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
    document.title = 'Manufacturing · Govinda';
    return () => {
      document.title = prev;
    };
  }, []);

  useEffect(() => {
    const page = root.current;
    if (!page) return;
    page.classList.add('js');

    page.querySelectorAll<HTMLElement>('[data-dots]').forEach((el) => {
      const n = Number(el.dataset.dots);
      const on = Number(el.dataset.on);
      el.innerHTML = Array.from(
        { length: n },
        (_, i) => `<i class="${i < on ? 'on' : ''}" style="--d:${i}"></i>`,
      ).join('');
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', `${on} of ${n} checks`);
    });

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    page.querySelectorAll('[data-reveal], .dots').forEach((el) => io.observe(el));
    requestAnimationFrame(() => {
      page.querySelectorAll('.hero [data-reveal]').forEach((el) => {
        el.classList.add('in');
        io.unobserve(el);
      });
    });

    const num = page.querySelector<HTMLElement>('#now-num');
    const name = page.querySelector<HTMLElement>('#now-name');
    const bar = page.querySelector<HTMLElement>('#progress');
    const onScroll = () => {
      if (!bar || !num || !name) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      const line = window.innerHeight * 0.4;
      const chapters = [...page.querySelectorAll<HTMLElement>('[data-chapter]')].sort(
        (a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top,
      );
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

    const board = page.querySelector<HTMLElement>('[data-thread]');
    const draw = () => {
      if (!board) return;
      const svg = board.querySelector('svg');
      const ends = [...board.querySelectorAll<HTMLElement>('[data-end]')];
      const tag = board.querySelector<HTMLElement>('[data-tag]');
      if (!svg || ends.length < 2) return;
      let paths = [...svg.querySelectorAll('path')];
      while (paths.length < ends.length - 1) {
        paths.push(svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')));
      }
      const rect = board.getBoundingClientRect();
      const pts = ends.map((el) => {
        const box = el.getBoundingClientRect();
        return {
          x: box.left + box.width / 2 - rect.left,
          y: box.top + box.height / 2 - rect.top,
        };
      });
      paths.forEach((path, i) => {
        const p = pts[i];
        const q = pts[i + 1];
        if (!p || !q) return;
        const c = {
          x: (p.x + q.x) / 2,
          y: (p.y + q.y) / 2 + Math.hypot(q.x - p.x, q.y - p.y) * 0.18,
        };
        path.setAttribute('d', `M ${p.x},${p.y} Q ${c.x},${c.y} ${q.x},${q.y}`);
        if (tag && i === 0) {
          tag.style.left = `${(p.x + 2 * c.x + q.x) / 4}px`;
          tag.style.top = `${(p.y + 2 * c.y + q.y) / 4}px`;
        }
      });
    };
    draw();
    const ro = board ? new ResizeObserver(draw) : null;
    if (board) ro?.observe(board);
    window.addEventListener('resize', draw);

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', draw);
      ro?.disconnect();
    };
  }, []);

  const sections: Record<string, ReactNode> = {
    '00': (
      <header className="hero hero--quiet hero--slide" data-chapter="00" data-name="The project">
        <figure className="hero-stage" data-reveal style={{ ['--i' as string]: 2 }}>
          <img
            src="/work/manufacturing.jpg?v=8"
            alt="A worker on a plant floor, tablet in hand, in front of a machine marked out in red"
          />
          <span className="photo-note is-systems">
            Systems are already running but need steering
          </span>
          <span className="photo-note is-action">The human decides AI’s next action.</span>
        </figure>
        <div className="slide-copy">
          <p className="hero-tag" data-reveal>
            Case 01 · QAD | Redzone
          </p>
          <h1 data-reveal style={{ ['--i' as string]: 1 }}>
            QAD’s first federated{' '}
            <span className="keep">intelligence layer for manufacturing.</span>
            <span className="soft">
              Unveiled in September 2026 at Champions of Manufacturing, Chicago and Munich.
            </span>
          </h1>
          <p className="hero-lead" data-reveal style={{ ['--i' as string]: 2 }}>
            A manufacturing plant can be full of systems and still have nobody steering. The AI pulls the ERP,
            the shop floor, supply chain, quality, and workforce into one picture, and the human
            decides the next action.
          </p>
        </div>
        <div className="biz-band">
          <p className="stakes-are">Stakes are</p>
          <div className="biz-metrics">
          <article data-reveal style={{ ['--i' as string]: 3 }}>
            <b>~$8–10M</b>
            <span>margin loss a year, minimum, at a ~$2 billion manufacturer. The old way of catching a delay.</span>
          </article>
          <article data-reveal style={{ ['--i' as string]: 4 }}>
            <b>~200</b>
            <span>disruptions a year. Most cost ~$10–20K. A handful hit ~$200K.</span>
          </article>
          <article data-reveal style={{ ['--i' as string]: 5 }}>
            <b>~6 days to 30 days to act</b>
            <span>calls and spreadsheets across procurement, production, and sales, down to one plan.</span>
          </article>
          </div>
        </div>
      </header>
    ),
    '01': (
        <section className="chapter" data-chapter="01" data-name="Role">
          <div className="marker">
            <span className="marker-num">01</span>
            <span className="marker-name">Role</span>
          </div>
          <div className="body">
            <h2 data-reveal>I ran the cycle, from the PRD to the stage.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              I led design for the first MVP was released in September 2026. I worked with product
              and engineering the whole way, onshore and offshore. The photo below is of my team.
            </p>
            <figure className="crew" data-reveal style={{ ['--i' as string]: 2 }}>
              <img
                src="/preview/qad-manufacturing/team-chicago.jpg?v=5"
                alt="Design lead, in color at the far left, three UX designers, and the product manager with the wider team outside Champions of Manufacturing."
                width={2400}
                height={1228}
                decoding="async"
              />
            </figure>
          </div>
        </section>
    ),
    '02': (
        <section className="chapter" data-chapter="02" data-name="My responsibilities">
          <div className="marker">
            <span className="marker-num">02</span>
            <span className="marker-name">My responsibilities</span>
          </div>
          <div className="body">
            <h2 data-reveal>My Key Responsibilities Include.</h2>
            <div className="people">
              <div className="person" data-reveal style={{ ['--i' as string]: 1 }}>
                <span className="person-num">01</span>
                <h3>Sprints</h3>
                <p>
                  Planned the design work into the sprints, so engineering knew what they could take
                  next and what had to wait. Peers showed me how scope and timelines were set.
                </p>
              </div>
              <div className="person" data-reveal style={{ ['--i' as string]: 3 }}>
                <span className="person-num">02</span>
                <h3>Scope</h3>
                <p>
                  Built the screen inventory and mapped modules to features. Drew the end-state
                  concept of what we could make, on explicit assumptions, then cut the MVP from it.
                </p>
              </div>
              <div className="person" data-reveal style={{ ['--i' as string]: 4 }}>
                <span className="person-num">03</span>
                <h3>Ways of working</h3>
                <p>
                  Wrote how design, product, and engineering would collaborate. War rooms held the
                  delivery timeline. Errors went onto a bug list I coordinated with the dev team.
                </p>
              </div>
              <div className="person" data-reveal style={{ ['--i' as string]: 5 }}>
                <span className="person-num">04</span>
                <h3>Alignment</h3>
                <p>
                  Coordinated often with product managers and the dev team to check feasibility and
                  scope, so the plan stayed aligned. Mentored the four designers on the team through
                  that same cadence.
                </p>
              </div>
            </div>
            <p className="challenge" data-reveal style={{ ['--i' as string]: 5 }}>
              <b>The end-state concept did the most work.</b> It made the assumptions visible, and it
              gave the team a scope they could build against.
            </p>
            <ul className="facts">
              <li data-reveal style={{ ['--i' as string]: 6 }}>
                <em>4</em>
                <b>Team members</b>
                <span>Two in UX, one in visual, and one on the design system.</span>
              </li>
              <li data-reveal style={{ ['--i' as string]: 7 }}>
                <em>3 + 8</em>
                <b>Workshops facilitated</b>
                <span>
                  Three of them were the large ones. Eight were functional, with product and
                  engineering.
                </span>
              </li>
              <li data-reveal style={{ ['--i' as string]: 8 }}>
                <em>3</em>
                <b>Customer interviews</b>
                <span>
                  A plant manager from AIOS, a buyer from Tenneco, and a planner from SMR. Each one
                  ran offline.
                </span>
              </li>
              <li className="fact-close" data-reveal style={{ ['--i' as string]: 9 }}>
                <em>~60–65%</em>
                <b>Faster dev handoff</b>
                <span>
                  Less time than by hand in Figma. Six and a quarter to seven months, down to two and
                  a half in Claude Code, with the design system as the source of truth.
                </span>
              </li>
            </ul>
          </div>
        </section>
    ),
    '04': (
        <section className="chapter" data-chapter="05" data-name="The problem">
          <div className="marker">
            <span className="marker-num">05</span>
            <span className="marker-name">The problem</span>
          </div>
          <div className="body">
            <h2 data-reveal>Many unstructured signals but, very few visible decisions.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              A late part shows up in a lot of places. On the floor, in the inbox, and on a call.
              Only a few of those signals become a decision.
            </p>
            <p className="stall-note" data-reveal style={{ ['--i' as string]: 2 }}>
              The money leaves while people are still looking. The line sits still, and people are
              still paid. A rush shipment costs extra. The date promised to the customer breaks.
            </p>
            <SignalBeams />
            <ol className="chain stall" aria-label="Where a delay gets stuck">
              <li className="link" data-reveal style={{ ['--i' as string]: 3 }}>
                <div className="link-dot" />
                <p className="link-who">The signal</p>
                <p className="link-what">There are many of these. Most of them never become a decision.</p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 4 }}>
                <div className="link-dot" />
                <p className="link-who">The impact</p>
                <p className="link-what">The line waits, the rush costs more, and the promise breaks.</p>
              </li>
              <li className="link is-here" data-reveal style={{ ['--i' as string]: 5 }}>
                <div className="link-dot" />
                <p className="link-who">The decision</p>
                <p className="link-what">This is the small end. The money has often already left.</p>
              </li>
            </ol>
          </div>
        </section>
    ),
    '05': (
        <section className="chapter" data-chapter="04" data-name="Understanding Domain">
          <div className="marker">
            <span className="marker-num">04</span>
            <span className="marker-name">Understanding Domain</span>
          </div>
          <div className="body">
            <h2 data-reveal>We kick-started discovery with SMEs.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              Functional product managers took us through a seat plant in workshops, mid-June 2026.
              That walk gave product and design one mental model of the plant, which we needed before
              anyone scoped a screen.
            </p>
            <h3 className="phase-title" data-reveal style={{ ['--i' as string]: 2 }}>
              A manufacturing plant runs in three phases.
            </h3>
            <ol className="phase-row" aria-label="The three phases of a manufacturing plant">
              <li data-reveal style={{ ['--i' as string]: 3 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M5 16h12" />
                  <path d="M13 11l6 5-6 5" />
                  <rect x="20" y="10" width="8" height="12" rx="1.5" />
                </svg>
                <h3>Source to pay</h3>
                <p>
                  The plant buys frame steel, foam chemistry, and cover fabric. Purchasing brings
                  those parts in, and receiving takes them at the dock.
                </p>
              </li>
              <li data-reveal style={{ ['--i' as string]: 4 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M6 20.5 16 25l10-4.5" />
                  <path d="M6 15.5 16 20l10-4.5" />
                  <path d="M6 10.5 16 15l10-4.5L16 6 6 10.5Z" />
                </svg>
                <h3>Plan to produce</h3>
                <p>
                  Planning sets what the line will make. Metal, foam, and cut and sew turn the parts
                  into a seat, then assembly and quality finish it.
                </p>
              </li>
              <li data-reveal style={{ ['--i' as string]: 5 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <rect x="3.5" y="11" width="14" height="9" rx="1.5" />
                  <path d="M17.5 14H23l3.5 3.2V20h-9" />
                  <circle cx="9" cy="22.2" r="1.6" />
                  <circle cx="22.5" cy="22.2" r="1.6" />
                </svg>
                <h3>Order to cash</h3>
                <p>
                  Shipping sends the finished seat to the OEM. The date on the customer order is the
                  promise this phase keeps.
                </p>
              </li>
            </ol>
          </div>
        </section>
    ),
    '05s': (
        <section className="chapter" data-chapter="06" data-name="Synthesized information">
          <div className="marker">
            <span className="marker-num">06</span>
            <span className="marker-name">Synthesized information</span>
          </div>
          <div className="body">
            <h2 data-reveal>Synthesized information.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              The June 2026 walkthrough became one map of a seat plant. Suppliers sit outside.
              Receiving is the first bay inside. From there the work runs through purchasing,
              planning, and the make line, then out through shipping to the OEM.
            </p>
            <DeskNote
              src="/work/manufacturing/plant-map-floor.png"
              title="Seat plant map"
              alt="The seat plant floor, from suppliers through shipping to the OEM"
            />
            <div className="v1-port plant-port">
              <InlineHtmlDoc
                src="/preview/qad-manufacturing.html?embed=1"
                select='[data-id="domain"] .map-embed'
                title="Seat plant map"
              />
            </div>
            <aside className="chaos-note" data-reveal style={{ ['--i' as string]: 2 }}>
              <span className="chaos-warn" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22">
                  <path
                    d="M12 3.2 22.2 21H1.8L12 3.2Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path d="M12 9.2v5.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="12" cy="17.4" r="0.9" fill="currentColor" />
                </svg>
              </span>
              <div className="chaos-copy">
                <p className="chaos-line">
                  This looks like a linear flow, but now imagine when everything is happening
                  simultaneously and nothing is linear.
                </p>
                <p className="chaos-rep">
                  <span>Source to pay</span>
                  <span className="op">and</span>
                  <span>Plan to produce</span>
                  <span className="op">and</span>
                  <span>Order to cash</span>
                  <span className="eq-total">at once</span>
                </p>
                <p>
                  The map is walked one bay at a time, because that is the only way to learn the
                  plant. The floor does not wait its turn. A truck at receiving, a kit already on
                  the line, and a seat promised to the OEM are the same minute. Alongside that, the
                  plant is serving multiple customers, maintaining the machines, and carrying many
                  other pain points at once.{' '}
                  <span className="chaos-hot">That is where it turns chaotic.</span>
                </p>
              </div>
            </aside>
          </div>
        </section>
    ),
    '05b': (
        <section className="chapter" data-chapter="08" data-name="Types of Issues">
          <div className="marker">
            <span className="marker-num">08</span>
            <span className="marker-name">Types of Issues</span>
          </div>
          <div className="body">
            <h2 data-reveal>What breaks the plan, and what the plant sees.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              In the June 2026 workshops, a disruption was the event and an exception was the open
              item a person had to clear. Pick a side, then a type.
            </p>
            <DisruptionLadder />
          </div>
        </section>
    ),
    '06': (
        <section className="chapter" data-chapter="09" data-name="Root cause">
          <div className="marker">
            <span className="marker-num">09</span>
            <span className="marker-name">Root cause</span>
          </div>
          <div className="body">
            <h2 data-reveal>Workshops kept returning to the same three gaps.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              Discovery with functional product managers, buyers, and planners, mid-June 2026. A late
              part was the signal. Judgment, cause, and the systems they already ran were why the
              decision stalled.
            </p>
            <div className="v1-port workshop-fold">
              <InlineHtmlDoc
                src="/preview/qad-manufacturing.html?embed=1"
                select='[data-id="problem"] .narrate'
                title="Root cause from the workshops"
              />
            </div>
          </div>
        </section>
    ),
    '07': (
        <section className="chapter" data-chapter="03" data-name="Process">
          <div className="marker">
            <span className="marker-num">03</span>
            <span className="marker-name">Process</span>
          </div>
          <div className="body">
            <h2 data-reveal>Design and product kept one sequence.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              The first MVP was small, and Champions of Manufacturing was already set for September
              2026. Design, product, and engineering had to agree the scope before a handoff could
              be trusted.
            </p>
            <ol className="chain chain--down" aria-label="How the first MVP ran">
              <li className="link" data-reveal style={{ ['--i' as string]: 2 }}>
                <div className="link-dot" />
                <p className="link-who">Discovery · mid-June 2026</p>
                <p className="link-what">
                  Workshops with subject matter experts opened discovery, onshore and offshore. We
                  learned the domain so product and design could share one mental model of the plant.
                </p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 3 }}>
                <div className="link-dot" />
                <p className="link-who">We scoped the MVP in phases.</p>
                <p className="link-what">
                  The phases were how we planned the work. The scope was the agreement product could
                  take to engineering.
                </p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 4 }}>
                <div className="link-dot" />
                <p className="link-who">The prototype moved every day.</p>
                <p className="link-what">
                  We iterated as new input arrived. Functional product managers stayed in the
                  critique, so the prototype fidelity stayed tied to the job.
                </p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 5 }}>
                <div className="link-dot" />
                <p className="link-who">Feasibility check workshops in Bangalore and Mumbai.</p>
                <p className="link-what">
                  We sat with leadership and engineering in person. The question was what engineering
                  could build, and what product still needed to refine.
                </p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 6 }}>
                <div className="link-dot" />
                <p className="link-who">The handoff had a plan.</p>
                <p className="link-what">
                  We planned the dev handoff with the frontend engineers and worked it beside them.
                  The design system was the source of truth for that handoff.
                </p>
              </li>
              <li className="link" data-reveal style={{ ['--i' as string]: 7 }}>
                <div className="link-dot" />
                <p className="link-who">Then we ran the build.</p>
                <p className="link-what">
                  The dev process covered planning, delivery, testing, and clearing bugs. Product and
                  engineering did that in one short span.
                </p>
              </li>
              <li className="link is-last" data-reveal style={{ ['--i' as string]: 8 }}>
                <div className="link-dot" />
                <p className="link-who">Champions of Manufacturing · September 2026</p>
                <p className="link-what">
                  We had to deliver MVP for Chicago and Munich. That date is what the sequence was
                  building toward.
                </p>
              </li>
            </ol>
          </div>
        </section>
    ),
    '09': (
        <section className="chapter" data-chapter="07" data-name="Pain">
          <div className="marker">
            <span className="marker-num">07</span>
            <span className="marker-name">Pain</span>
          </div>
          <div className="body">
            <h2 data-reveal>These are the personas involved.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              A buyer, a production planner, a VP, and customer service. Each one met the same late
              part in a different place.
            </p>
            <ol className="personas">
              <li className="persona-card" data-reveal style={{ ['--i' as string]: 2 }}>
                <h3>Buyer</h3>
                <ul>
                  <li>They are unable to decide how bad the late part is.</li>
                  <li>They run out of time chasing the purchase order, email, and the ERP.</li>
                  <li>By the time they can raise the alarm, the window to act has already narrowed.</li>
                </ul>
              </li>
              <li className="persona-card" data-reveal style={{ ['--i' as string]: 3 }}>
                <h3>Production planner</h3>
                <ul>
                  <li>They are unable to decide whether the line can still start.</li>
                  <li>They run out of time once the shortage shows up after the frozen zone.</li>
                  <li>The only decisions left are expedites and overtime.</li>
                </ul>
              </li>
              <li className="persona-card" data-reveal style={{ ['--i' as string]: 4 }}>
                <h3>VP</h3>
                <ul>
                  <li>They are unable to decide while the margin can still be saved.</li>
                  <li>They run out of time. The cost arrives after the call is already late.</li>
                  <li>Idle line time and premium freight show up too late to choose.</li>
                </ul>
              </li>
              <li className="persona-card" data-reveal style={{ ['--i' as string]: 5 }}>
                <h3>Customer service</h3>
                <ul>
                  <li>They are unable to decide what promise they can still keep.</li>
                  <li>They run out of time. The handoff reaches them with one piece of the story.</li>
                  <li>They have to defend a customer date the dock has already slipped.</li>
                </ul>
              </li>
            </ol>
          </div>
        </section>
    ),
    '09b': (
        <section className="chapter" data-chapter="10" data-name="Product approach">
          <div className="marker">
            <span className="marker-num">10</span>
            <span className="marker-name">Product approach</span>
          </div>
          <div className="body">
            <h2 className="h2-wide" data-reveal>
              Most important step:
              <br />
              Alignment with product goals
            </h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              We took some time to understand the product and business goals by attending in-person
              workshops with leadership and the product teams, and through extensive discussions to
              understand the goals. This helped us lock down the scope for design, and it enabled
              the design team to synthesize the workshop insights faster and get ready to move to
              the prototyping phase.
            </p>
            <h3 className="modules-label" data-reveal style={{ ['--i' as string]: 2 }}>
              Modules we designed for
            </h3>
            <ol className="modules" aria-label="Modules we designed for">
              <li className="module" data-reveal style={{ ['--i' as string]: 6 }}>
                <h3>
                  Data glossary and metric glossary
                  <span className="module-tail">
                    tailored to{' '}
                    <button
                      type="button"
                      className="term-tip"
                      aria-label="Supply delay. A part runs late. The supplier cannot ship, receiving stalls, the make line waits, and the date promised to the OEM slips."
                      title="A part runs late. The supplier cannot ship, receiving stalls, the make line waits, and the date promised to the OEM slips."
                      data-tip="A part runs late. The supplier cannot ship, receiving stalls, the make line waits, and the date promised to the OEM slips."
                    >
                      Supply delay
                    </button>{' '}
                    use case
                  </span>
                </h3>
                <p>The data glossary and metric glossary form a canonical layer.</p>
                <p>
                  Different businesses can understand the terms easily because the glossary is
                  specific to that industry and specific to that business, so it is very customizable.
                </p>
                <ul className="module-points">
                  <li>We want to enable customers to build their own layer with QAD engineer support.</li>
                  <li>
                    To start with, for MVP, we will give a glossary out of the box specifically
                    centered to the Supply delay use case.
                  </li>
                </ul>
              </li>
              <li className="module" data-reveal style={{ ['--i' as string]: 7 }}>
                <h3>Dashboard-building ability</h3>
                <p>
                  Businesses or personas can build out their dashboards easily. The main role for
                  building dashboards here was to reduce the operational costs.
                </p>
                <ul className="module-points">
                  <li>
                    Today, all floor managers keep reaching out to engineers to make changes in their
                    current dashboards, and that takes a few weeks of work.
                  </li>
                  <li>
                    Instead, we wanted to give the floor managers an opportunity to actually build
                    their own dashboards without reaching out to a lot of engineers and reduce the
                    time in building those dashboards.
                  </li>
                </ul>
              </li>
              <li className="module" data-reveal style={{ ['--i' as string]: 8 }}>
                <h3>AI assistant</h3>
                <p>An AI assistant that can help them answer basic queries.</p>
                <ul className="module-points">
                  <li>
                    For MVP 1, we targeted only what queries, not why queries and other root cause
                    analysis queries, so that we can see how the built application reacts and make
                    it more predictable.
                  </li>
                  <li>
                    These results cannot be directly trusted by the consumers because they would like
                    to validate where this data is coming from, what the source is, whether it is
                    actually correctly mapped, and whether it is pulling data from other ERP systems
                    that they have for themselves.
                  </li>
                  <li>We have to build trust with the consumer first.</li>
                  <li>
                    The consumer should feel more comfortable using the AI. That was our primary goal
                    in this feature.
                  </li>
                </ul>
              </li>
            </ol>
          </div>
        </section>
    ),
    '09c': (
        <section className="chapter" data-chapter="11" data-name="UX inputs">
          <div className="marker">
            <span className="marker-num">11</span>
            <span className="marker-name">UX inputs</span>
          </div>
          <div className="body">
            <h2 data-reveal>Three UX inputs for the product.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              We had to scope every piece that was going to be part of the product. While scoping,
              we identified these three key inputs for the product and shared them with product
              team. These were approved and we ran workshops and interviews to gather more workflow
              related insights.
            </p>
            <ScopeSheet />
            <ol className="trades">
              <li className="trade" data-reveal style={{ ['--i' as string]: 2 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M6 22V14" />
                  <path d="M12 22V9" />
                  <path d="M18 22v-7" />
                  <path d="M24 22V6" />
                  <path d="M4 26h24" />
                </svg>
                <h3>Use the metrics the plant already knows.</h3>
                <p>
                  The floor already trusts those KPIs. The same glossary can expand to a customer
                  who is not on QAD, or who stays on an older version.
                </p>
              </li>
              <li className="trade" data-reveal style={{ ['--i' as string]: 3 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <rect x="4" y="5" width="24" height="22" rx="2" />
                  <path d="M4 11h24" />
                  <path d="M15 11v16" />
                </svg>
                <h3>Open on prebuilt dashboards, not a blank canvas.</h3>
                <p>
                  People could see the data and play with it, instead of waiting weeks for an
                  engineer to change a chart.
                </p>
              </li>
              <li className="trade" data-reveal style={{ ['--i' as string]: 4 }}>
                <svg className="phase-ico" viewBox="0 0 32 32" aria-hidden="true">
                  <path d="M5 7h13a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H11l-3.5 3.5V18H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
                  <rect x="18.5" y="16" width="9.5" height="11" rx="1.5" />
                  <path d="M21 20h4.5M21 23h4.5" />
                </svg>
                <h3>Let the assistant answer what, and show the source.</h3>
                <p>
                  A count, a chart, a table, or a dashboard made in the moment is easier to trust
                  when the person can see where the number came from. Why, root cause, and a
                  recommendation stayed off this release. That work was planned for February 2027
                  scope.
                </p>
              </li>
            </ol>
          </div>
        </section>
    ),
    '13': (
        <section className="chapter" data-chapter="12" data-name="Design system exploration">
          <div className="marker">
            <span className="marker-num">12</span>
            <span className="marker-name">Design system exploration</span>
          </div>
          <div className="body">
            <h2 data-reveal>Setting up a system before we start.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              We explored a design system before the build. That meant aligning with the brand
              guidelines, and understanding the domain and the taste of the floor managers. For
              this, we collaborated with the marketing manager and legal teams as well and figured
              out the right theme to choose. We gave them four options, and out of that, the red
              and black theme was selected in the end because that goes well with QAD Red Zone
              theming.
            </p>
            <div className="stats space">
              <div className="stat" data-reveal style={{ ['--i' as string]: 2 }}>
                <span className="stat-num">150+</span>
                <span className="stat-cap">components designed</span>
              </div>
              <div className="stat" data-reveal style={{ ['--i' as string]: 3 }}>
                <span className="stat-num">3 weeks</span>
                <span className="stat-cap">to set the system up</span>
              </div>
              <div className="stat" data-reveal style={{ ['--i' as string]: 4 }}>
                <span className="stat-num">10+</span>
                <span className="stat-cap">styles explored with motion and accessibility in mind</span>
              </div>
            </div>
            <ThemeSystems />
            <DeskNote
              src="/work/manufacturing/theme-red-black.png"
              title="Design system explorations"
              alt="The red and black QAD design system the teams selected"
              full
            />
          </div>
        </section>
    ),
    '15d': (
        <section className="chapter" data-chapter="14" data-name="Decision map">
          <div className="marker">
            <span className="marker-num">14</span>
            <span className="marker-name">Decision map</span>
          </div>
          <div className="body">
            <h2 data-reveal>
              Ran agentic workflow discovery in parallel for building a experimental end state
              interface.
            </h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              While the MVP 1 was getting released, we also started working on a parallel
              track for Agentic Experience for Manufacturing Intelligence. We had workshops with
              about 16+ functional product managers found roughly sixteen decision loops. We could
              not map how a decision is carried out in real time, so this canvas closed on
              assumptions. Hence we cut those loops down to four, and kept the story on supply delay.
              We ran extensively with assumptions and tried to explore how the agentic experiece will
              be in the end state of the product. It was messy & uncertain, but exciting and beautiful!
            </p>
            <div className="v1-port flow-port">
              <InlineHtmlDoc
                src="/preview/qad-manufacturing.html?embed=1"
                select="#flowbox"
                title="Decision map"
              />
            </div>
            <DeskNote
              src="/work/manufacturing/resources/tracks.jpg"
              title="Decision map"
              alt="The supply-delay decision map, from the signal through impact"
              full
            />
          </div>
        </section>
    ),
    '15e': (
        <section className="chapter" data-chapter="13" data-name="Try prototype">
          <div className="marker">
            <span className="marker-num">13</span>
            <span className="marker-name">Try prototype</span>
          </div>
          <div className="body">
            <h2 data-reveal>Clickable prototype for MVP release (Sep, 2026)</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              This prototype shows the procurement manager's happy path.
            </p>
            <p className="lead" data-reveal style={{ ['--i' as string]: 2 }}>
              We named the pieces that make an AI response usable on a line, not just fluent.
            </p>
            <ol className="numbered">
              <li data-reveal style={{ ['--i' as string]: 3 }}>
                <i>1</i>
                <span>
                  Human in the loop <span className="num-rest">- The person decides the next action.</span>
                </span>
              </li>
              <li data-reveal style={{ ['--i' as string]: 4 }}>
                <i>2</i>
                <span>
                  Source & freshness <span className="num-rest">- A number shows where it came from, to build trust.</span>
                </span>
              </li>
              <li data-reveal style={{ ['--i' as string]: 5 }}>
                <i>3</i>
                <span>
                  A graceful decline <span className="num-rest">- If it cannot say why, it says so.</span>
                </span>
              </li>
              <li data-reveal style={{ ['--i' as string]: 6 }}>
                <i>4</i>
                <span>
                  What, not a guess <span className="num-rest">- Count, chart, table, or a dashboard made with data that user owns, not dummy data.</span>
                </span>
              </li>
            </ol>
            <a
              className="sep-responses"
              href="/mi/answers"
              target="_blank"
              rel="noreferrer"
              data-reveal
              style={{ ['--i' as string]: 7 }}
            >
              You can try AI responses here
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14 5h5v5M19 5l-9 9M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
                />
              </svg>
            </a>
            <a
              className="sep-proto"
              href="/mi/sep"
              target="_blank"
              rel="noreferrer"
              aria-label="Try prototype"
              title="Try prototype"
              data-reveal
              style={{ ['--i' as string]: 8 }}
            >
              <img
                src="/work/manufacturing/sepv4-home.jpg"
                width={2880}
                height={1800}
                alt="Procurement manager home in the September 2026 prototype"
              />
              <span className="sep-proto-note">
                Try prototype
                <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M14 5h5v5M19 5l-9 9M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
                  />
                </svg>
              </span>
            </a>
            <DeskNote
              src="/work/manufacturing/sepv4-home.jpg"
              title="Clickable prototype"
              alt="Procurement manager home in the September 2026 prototype"
            />
          </div>
        </section>
    ),
    '17': (
        <section className="chapter" data-chapter="15" data-name="With customers">
          <div className="marker">
            <span className="marker-num">15</span>
            <span className="marker-name">With customers</span>
          </div>
          <div className="body">
            <h2 data-reveal>Customers tried the supply delay prototype.</h2>
            <p className="lead" data-reveal style={{ ['--i' as string]: 1 }}>
              We took the MVP 1 & the end state experience demo to Champions of Manufacturing in
              September 2026 to Chicago and Munich.
            </p>
            <p className="lead" data-reveal style={{ ['--i' as string]: 2, marginTop: '1.35em' }}>
              Customers tried the MVP 1 we had built, in demo booths, built based on the supply
              delay use case to showcase the BI Analytics and AI capabilities. Then, Sanjay
              Brahmawar (QAD CEO) show cased a glimpse of the end state UI experience demo we
              worked upon, on stage, which received a roar of applause and hightend customer's
              expectations drastically.
            </p>
            <EventFilms />
          </div>
        </section>
    ),
    '19': (
        <section className="chapter" data-chapter="16" data-name="What’s next">
          <div className="marker">
            <span className="marker-num">16</span>
            <span className="marker-name">What’s next</span>
          </div>
          <div className="body">
            <h2 data-reveal>Outcomes, what we learned, and the pivot we are in now.</h2>
            <div className="outcome-call">
              <span>The outcomes</span>
              <ol>
                <li data-reveal style={{ ['--i' as string]: 1 }}>
                  The CEO showed the prototype on the center stage in Munich and Chicago, received huge appriciation from customers.
                </li>
                <li data-reveal style={{ ['--i' as string]: 2 }}>
                  30+ big size customers signed up in a few days post the event, to trt out the app with their own data from their plants.
                </li>
                <li data-reveal style={{ ['--i' as string]: 3 }}>
                  NVIDIA expressed appriciation & support for building out the AI capabilities with QAD.
                </li>
              </ol>
            </div>
            <div className="thoughts">
              <div className="thought" data-reveal>
                <p>
                  Customers did not want supply delay first. For upcoming release post
                  MVP September 2026, they asked for enabling agentic work for
                  mundane tasks first, that most of the users already do manually:
                  updating purchase orders, and closing the loop with suppliers.
                </p>
              </div>
              <div className="thought" data-reveal style={{ ['--i' as string]: 1 }}>
                <p>
                  Why, root cause, and a recommendation stay on the February 2027 track. The same
                  stretch covers users, tenants, audit, and governance.
                </p>
              </div>
              <div className="thought" data-reveal style={{ ['--i' as string]: 2 }}>
                <p>
                  An AI response was taking about 14 seconds. The bar we set was 4
                  seconds, and if it took longer, we ensured user is engaged with
                  dynamic text that shows process and tool calls in a compact way,
                  instead of a blank wait.
                </p>
              </div>
            </div>
          </div>
        </section>
    ),
  };

  return (
    <>
    <div
      className={[
        'mfg-v2',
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

      {order.map((id) => {
        const section = sections[id];
        return isValidElement(section) ? cloneElement(section, { key: id }) : null;
      })}


      <footer className="end">
        <Link to="/">
          <span>← Back</span>
          All cases
        </Link>
        <Link to="/kc">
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
          KynderConnect
        </Link>
      </footer>
    </div>
    <PageMenu
      title="Case"
      tab="Manufacturing"
      items={MFG_SECTIONS}
      order={order}
      onMove={moveSection}
    />
    </>
  );
}

