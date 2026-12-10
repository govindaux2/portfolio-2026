import { useId, useRef, useState, type PointerEvent } from 'react';

export type PageMenuItem = {
  id: string;
  label: string;
  hint?: string;
};

type PageMenuProps = {
  title: string;
  tab?: string;
  items: PageMenuItem[];
  order: string[];
  onMove: (from: number, to: number) => void;
  defaultOpen?: boolean;
};

export function PageMenu({ title, tab = 'Sections', items, order, onMove, defaultOpen = false }: PageMenuProps) {
  const listId = useId();
  const listRef = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const byId = new Map(items.map((item) => [item.id, item]));
  const dragFrom = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);

  const indexFromPoint = (clientY: number) => {
    const items = listRef.current?.querySelectorAll<HTMLElement>('[data-section-index]');
    if (!items?.length) return null;
    let closest = 0;
    let best = Infinity;
    items.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const mid = rect.top + rect.height / 2;
      const dist = Math.abs(clientY - mid);
      const index = Number(el.dataset.sectionIndex);
      if (dist < best) {
        best = dist;
        closest = index;
      }
    });
    return closest;
  };

  const onPointerDown = (index: number) => (e: PointerEvent<HTMLLIElement>) => {
    if (e.button !== 0) return;
    dragFrom.current = index;
    setDragging(index);
    setOver(index);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* Pointer capture needs a real pointer. The move still tracks from this row. */
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLLIElement>) => {
    if (dragFrom.current == null) return;
    const next = indexFromPoint(e.clientY);
    if (next != null && next !== over) setOver(next);
  };

  const onPointerUp = () => {
    const from = dragFrom.current;
    const to = over;
    dragFrom.current = null;
    setDragging(null);
    setOver(null);
    if (from == null || to == null || from === to) return;
    onMove(from, to);
  };

  const toggleLabel = open ? 'Collapse' : 'Reorder sections';

  return (
    <aside className={`page-menu${open ? ' is-open' : ''}`} aria-label="Page layout">
      <div className="page-menu-bar">
        {open && (
          <button
            type="button"
            className="page-menu-toggle"
            aria-expanded={open}
            aria-controls={listId}
            onClick={() => setOpen(false)}
          >
            <span className="page-menu-kicker">Layout</span>
            <span className="page-menu-title">{title}</span>
          </button>
        )}
        <button
          type="button"
          className="page-menu-chevron"
          aria-expanded={open}
          aria-controls={listId}
          aria-label={toggleLabel}
          title={toggleLabel}
          data-tip={toggleLabel}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 6.5 8 10.5 12 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 4.5h10M3 8h10M3 11.5h10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div id={listId} className="page-menu-body">
          <div className="page-menu-tabs" role="tablist" aria-label="Pages">
            <button type="button" role="tab" aria-selected className="is-on">
              {tab}
            </button>
          </div>

          <ol ref={listRef} className="page-menu-list" aria-label={`${title} sections`}>
            {order.map((id, index) => {
              const meta = byId.get(id);
              if (!meta) return null;
              return (
                <li
                  key={id}
                  data-section-index={index}
                  className={
                    'page-menu-item' +
                    (dragging === index ? ' is-dragging' : '') +
                    (over === index && dragging !== index ? ' is-over' : '')
                  }
                  onPointerDown={onPointerDown(index)}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerUp}
                >
                  <span className="page-menu-grip" aria-hidden>
                    ⋮⋮
                  </span>
                  <span className="page-menu-copy">
                    <span className="page-menu-label">{meta.label}</span>
                    <span className="page-menu-hint">{meta.hint}</span>
                  </span>
                  <span className="page-menu-index">{index + 1}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </aside>
  );
}
