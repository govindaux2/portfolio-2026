import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Slide 16:9, 1920×1080. The stage scales to the chapter.
 * Entrance: arrow rises into the tip, then the steps from Empathise up to Deliver.
 */

const steps = [
  { title: 'Deliver', note: 'Specs, handoff (Approvals & Dev),\nQA, scale', left: 1206, top: 176 },
  { title: 'Prototype & Test', note: 'Testing, iteration,\nedge cases, feasibility', left: 1185, top: 336 },
  { title: 'Synthesize & Ideate', note: 'Mental models,\nFlows, IA', left: 1146, top: 496 },
  { title: 'Define', note: 'Problem framing + success metrics,\nprototyping', left: 1034, top: 616 },
  { title: 'Empathise', note: 'Users & behavioural science,\nBusiness goals, constraints', left: 848, top: 760 },
] as const;

export function NdlaApproach() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const fit = () => node.style.setProperty('--fit', String(node.clientWidth / 1920));
    fit();
    const watcher = new ResizeObserver(fit);
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      node.classList.add('is-in');
      return;
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        node.classList.add('is-in');
        watcher.disconnect();
      },
      { threshold: 0.4 },
    );
    watcher.observe(node);
    return () => watcher.disconnect();
  }, []);

  return (
    <figure className="ndla-approach" ref={root}>
      <div className="ndla-approach-stage">
        <p className="ndla-approach-think">Design Thinking</p>
        <p className="ndla-approach-balance">
          <span>Balancing </span>
          <strong>UX, Business, & Technology</strong>
        </p>
        <div className="ndla-approach-arrow">
          <span>
            <img src="/work/ndla-v2/approach-arrow.svg" alt="" width={370} height={413} />
          </span>
        </div>
        <ol className="ndla-approach-steps">
          {steps.map((step, index) => (
            <li key={step.title} style={{ left: step.left, top: step.top, animationDelay: `${0.2 + (steps.length - 1 - index) * 0.11}s` }}>
              <strong>
                <i>{steps.length - index}</i>
                {step.title}
              </strong>
              <span>{step.note}</span>
            </li>
          ))}
        </ol>
      </div>
    </figure>
  );
}
