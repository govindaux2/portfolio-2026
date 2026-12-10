import { useEffect, useRef, useState, type RefObject } from 'react'

export function SectionJump({
  page,
  initial = { id: '00', name: 'The project' },
}: {
  page: RefObject<HTMLDivElement | null>
  initial?: { id: string; name: string }
}) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(initial.id)
  const [sections, setSections] = useState<{ id: string; name: string }[]>([])
  const hideTimer = useRef<number | null>(null)

  useEffect(() => {
    const root = page.current
    if (!root) return
    setSections(
      [...root.querySelectorAll<HTMLElement>('[data-chapter]')]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => ({
          id: el.dataset.chapter || '',
          name: el.dataset.name || '',
        })),
    )
  }, [page])

  const show = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current)
    const root = page.current
    if (root) {
      setSections(
        [...root.querySelectorAll<HTMLElement>('[data-chapter]')]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => ({
          id: el.dataset.chapter || '',
          name: el.dataset.name || '',
        })),
      )
    }
    const num = root?.querySelector('#now-num')?.textContent?.trim()
    if (num) setCurrent(num)
    setOpen(true)
  }

  const hide = () => {
    hideTimer.current = window.setTimeout(() => setOpen(false), 180)
  }

  const go = (id: string) => {
    page.current
      ?.querySelector<HTMLElement>(`[data-chapter="${CSS.escape(id)}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setOpen(false)
  }

  return (
    <span
      className="nav-jump"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) hide()
      }}
    >
      <button
        type="button"
        className="nav-now"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Choose a section"
        onClick={() => (open ? setOpen(false) : show())}
      >
        <b id="now-num">{initial.id}</b> &nbsp;<span id="now-name">{initial.name}</span>
        <i className="nav-caret" aria-hidden="true" />
      </button>
      {open ? (
        <div className="nav-jump-menu" role="menu" aria-label="Sections">
          {sections.map((section) => (
            <button
              key={section.id}
              type="button"
              role="menuitem"
              aria-current={section.id === current ? 'true' : undefined}
              onClick={() => go(section.id)}
            >
              <b>{section.id}</b>
              <span>{section.name}</span>
            </button>
          ))}
        </div>
      ) : null}
    </span>
  )
}
