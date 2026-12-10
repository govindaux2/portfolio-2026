import { useState } from 'react';
import { FLOW_BANDS, type FlowNode } from './flowNodes';
import './seat-plant-flow.css';

function NodeCard({
  node,
  active,
  dimmed,
  onEnter,
  onLeave,
}: {
  node: FlowNode;
  active: boolean;
  dimmed: boolean;
  onEnter: () => void;
  onLeave: () => void;
}) {
  const body = (
    <>
      <span className="seat-flow-cutout">
        <img src={node.src} alt="" />
      </span>
      {node.pill ? <span className="seat-flow-pill">{node.pill}</span> : null}
      <span className="seat-flow-dialog" hidden={!active}>
        <strong>{node.label}</strong>
        <span className={`phase-tag ${node.seg}`}>{node.segLabel}</span>
        <span className="hot-block">
          <i>What happens</i>
          <span className="seat-flow-desc">{node.desc}</span>
        </span>
        <span className="hot-block">
          <i>Personas</i>
          <ul>
            {node.people.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </span>
      </span>
    </>
  );

  const className = [
    'seat-flow-node',
    `is-${node.seg}`,
    active ? 'is-on' : '',
    dimmed ? 'is-dim' : '',
    node.risk ? 'is-risk' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (node.href) {
    return (
      <a
        className={className}
        href={node.href}
        data-node={node.id}
        aria-label={node.label}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        onFocus={onEnter}
        onBlur={onLeave}
      >
        {body}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={className}
      data-node={node.id}
      aria-label={node.label}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
    >
      {body}
    </button>
  );
}

export function SeatPlantFlowMap() {
  const [hot, setHot] = useState<string | null>(null);

  return (
    <div className="seat-flow" data-seat-flow>
      <header className="seat-flow-hero">
        <p className="seat-flow-kicker">Plant floor · Tier-1 seat plant</p>
        <h1>One flow. Top to bottom.</h1>
        <p className="seat-flow-lede">
          Suppliers → plant → customers. Hover a cutout for phase, what happens, and personas.
          Open a plant bay for margin detail.
        </p>
        <p className="seat-flow-style">
          One flow · distinct islands · red direction line.
        </p>
      </header>

      <div className="seat-flow-legend" aria-label="Legend">
        <span className="path-in">
          <i /> Suppliers in
        </span>
        <span className="path-make">
          <i /> Make line
        </span>
        <span className="path-out">
          <i /> Customers out
        </span>
        <span className="stp">
          <i /> Source to pay
        </span>
        <span className="ptp">
          <i /> Plan to produce
        </span>
        <span className="otc">
          <i /> Order to cash
        </span>
      </div>

      <div className="seat-flow-stack">
        {FLOW_BANDS.map((band) => (
          <div className="seat-flow-band" key={band.id} data-band={band.id}>
            <div className="seat-flow-cap">
              <span className={`band-kicker ${band.pathClass}`}>{band.kicker}</span>
              <strong>{band.title}</strong>
              <span className={`phase-cap ${band.phaseClass}`}>{band.phaseLabel}</span>
            </div>
            <div className={`seat-flow-stage${hot ? ' is-hot' : ''}`}>
              {band.nodes.map((node) => (
                <NodeCard
                  key={node.id}
                  node={node}
                  active={hot === node.id}
                  dimmed={!!hot && hot !== node.id}
                  onEnter={() => setHot(node.id)}
                  onLeave={() => setHot(null)}
                />
              ))}
            </div>
            {band.note ? <p className="seat-flow-note">{band.note}</p> : null}
          </div>
        ))}
      </div>

      <p className="seat-flow-hint">
        Order on this flow: suppliers → receiving → purchasing → planning → metal → foam → cut &amp;
        sew → assembly → quality → shipping.
      </p>
    </div>
  );
}
