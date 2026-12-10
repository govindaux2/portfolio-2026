import { useEffect, useState } from 'react';

const shots = [
  {
    src: '/work/ndla-v2/screens/business.png',
    full: '/work/ndla-v2/screens/business-full.jpg?v=3',
    label: 'Business info',
    style: { left: '0%', top: '5.15%', width: '37.34%', height: '46.97%' },
  },
  {
    src: '/work/ndla-v2/screens/personal.png',
    full: '/work/ndla-v2/screens/personal-full.jpg?v=3',
    label: 'Personal info',
    style: { left: '38.2%', top: '5.15%', width: '40.77%', height: '46.97%' },
  },
  {
    src: '/work/ndla-v2/screens/credit.png',
    full: '/work/ndla-v2/screens/credit-full.jpg?v=3',
    label: 'Credit request',
    style: { left: '0%', top: '53.03%', width: '49.79%', height: '39.55%' },
  },
  {
    src: '/work/ndla-v2/screens/credit-tall.png',
    full: '/work/ndla-v2/screens/credit-tall-full.jpg?v=3',
    label: 'Credit request',
    style: { left: '50.64%', top: '53.03%', width: '14.31%', height: '39.39%' },
  },
  {
    src: '/work/ndla-v2/screens/terms.png',
    full: '/work/ndla-v2/screens/terms-full.jpg?v=3',
    label: 'T&Cs',
    style: { left: '65.81%', top: '53.03%', width: '34.05%', height: '21.52%' },
  },
] as const;

export function NdlaScreens() {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="ndla-key-screens">
      <h2>
        Key screens from existing flow
        <br />
        for filling application online
      </h2>
      <div className="ndla-screens">
        <p className="is-business">Business info</p>
        <p className="is-personal">Personal info</p>
        <p className="is-credit">Credit request</p>
        <p className="is-terms">T&amp;Cs</p>
        {shots.map((shot) => (
          <button
            key={shot.src}
            type="button"
            style={shot.style}
            aria-label={`Open ${shot.label}`}
            onClick={() => setOpen(shot.full)}
          >
            <img src={shot.src} alt="" draggable={false} />
          </button>
        ))}
      </div>
      {open ? (
        <div className="ndla-screen-modal" role="dialog" aria-modal="true" aria-label="Screen">
          <button type="button" className="ndla-screen-scrim" aria-label="Close" onClick={() => setOpen(null)} />
          <img src={open} alt="" />
          <button
            type="button"
            className="ndla-screen-close"
            aria-label="Close"
            title="Close"
            data-tip="Close"
            onClick={() => setOpen(null)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
      ) : null}
    </div>
  );
}
