import { useEffect, useRef, type ReactNode } from 'react';

const awards = [
  {
    src: '/work/ndla-v2/impact/award-execution.jpg',
    alt: 'Team Spotlight Award, 19 December 2025. For outstanding efforts and achievements: Is great at execution.',
  },
  {
    src: '/work/ndla-v2/impact/award-right.jpg',
    alt: 'Team Spotlight Award, 22 September 2025. For outstanding efforts and achievements: Does what’s right.',
  },
] as const;

function ImpactBlock({
  title,
  line,
  children,
}: {
  title: string;
  line: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('is-in');
      return;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        node.classList.add('is-in');
        watcher.disconnect();
      },
      { threshold: 0.2 },
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  return (
    <section className="ndla-impact-block" ref={ref}>
      <header>
        <h3>{title}</h3>
        <p>{line}</p>
      </header>
      {children}
    </section>
  );
}

export function NdlaImpact() {
  return (
    <div className="ndla-impact">
      <header className="ndla-impact-head">
        <h2>Impact</h2>
        <p>Achieved during last quarter of 2025,</p>
        <p className="ndla-impact-body">
          I received two Spotlight Awards for this application, and a peer left feedback I was glad to get. The quarter
          was a good one for learning.
        </p>
      </header>

      <ImpactBlock title="NDLA" line="2 Spotlight awards for great execution">
        <div className="ndla-impact-awards">
          {awards.map((award) => (
            <figure key={award.src}>
              <img src={award.src} alt={award.alt} />
            </figure>
          ))}
        </div>
      </ImpactBlock>

      <ImpactBlock title="Design system" line="Notable contribution to Design system">
        <figure className="ndla-impact-feedback">
          <img
            src="/work/ndla-v2/impact/feedback.jpg"
            alt="Feedback received from Vicky Peterson, 26 September 2025, on the design system and the NDLA handoff."
          />
        </figure>
      </ImpactBlock>
    </div>
  );
}
