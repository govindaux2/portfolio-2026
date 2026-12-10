import type { ReactNode } from 'react';
import './kc-cover.css';
import { COLORS, ThermalWash } from './CoverThermal';

const a = '/work/illumine-v2/cover548';

/** Cover from Figma 548:74. Auto layout, sized off the frame width. Type is Inter Tight. */
export function KcCover() {
  return (
    <div className="kc-fit" data-node-id="548:74">
      <div className="kc-frame">
        <div className="kc-hero" data-node-id="549:3">
          <div className="kc-pill" data-node-id="548:80">
            <ThermalWash className="kc-pill-wash" colors={COLORS} speed={0.45} ribbon />
            <span className="kc-pill-inset" />
          </div>
          <div className="kc-title" data-node-id="549:4">
            <div className="kc-cats" data-node-id="549:5">
              <span data-node-id="548:172">Childcare</span>
              <span data-node-id="548:170">Mobile app design</span>
            </div>
            <p className="kc-word" data-node-id="548:168">
              KynderConnect
            </p>
          </div>
          <div className="kc-illu" data-node-id="549:6">
            <img alt="" src={`${a}/bunny.png`} data-node-id="548:162" />
          </div>
        </div>

        <div className="kc-row" data-node-id="549:7">
          <div className="kc-overview" data-node-id="549:8">
            <div className="kc-head" data-node-id="549:9">
              <h1 data-node-id="548:164">
                <span className="soft">Effective</span>
                Records keeping
              </h1>
              <p data-node-id="548:165">
                An intuitive and easy-to-use platform that allows childcare specialists to manage and
                organize all childcare records with ease. Say goodbye to the hassle of manual data entry
                and focus solely on child&apos;s needs &amp; growth.
              </p>
            </div>
          </div>
          <div className="kc-icons">
            <Tile glyph="car" scale={1.12} />
            <Tile glyph="bottle" />
            <Tile glyph="palette" />
            <Tile glyph="checkin" />
            <Tile glyph="meal" />
            <Tile glyph="diaper" />
            <Tile glyph="nap" />
            <Tile label="CR" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Tile({ glyph, label, scale = 1 }: { glyph?: keyof typeof glyphs; label?: string; scale?: number }) {
  const paths = glyph ? glyphs[glyph] : null;
  return (
    <div className="kc-tile">
      {label ? (
        <span>{label}</span>
      ) : paths ? (
        <Mark scale={scale}>
          {paths.map((d) => (
            <path key={d} d={d} />
          ))}
        </Mark>
      ) : null}
    </div>
  );
}

/** Tabler outline set. Thin stroke, same family. */
const glyphs: Record<string, string[]> = {
  car: [
    'M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5',
  ],
  bottle: [
    'M8 6h8v-2a1 1 0 0 0 -1 -1h-6a1 1 0 0 0 -1 1v2z',
    'M16 6l1.094 1.759a6 6 0 0 1 .906 3.17v8.071a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-8.071a6 6 0 0 1 .906 -3.17l1.094 -1.759',
    'M12 16m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M10 10h4',
  ],
  palette: [
    'M12 21a9 9 0 0 1 0 -18c4.97 0 9 3.582 9 8c0 1.06 -.474 2.078 -1.318 2.828c-.844 .75 -1.989 1.172 -3.182 1.172h-2.5a2 2 0 0 0 -1 3.75a1.3 1.3 0 0 1 -1 2.25',
    'M8.5 10.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
    'M12.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
    'M16.5 10.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
  ],
  checkin: [
    'M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0',
    'M6 21v-2a4 4 0 0 1 4 -4h4',
    'M15 19l2 2l4 -4',
  ],
  meal: [
    'M4 11h16a1 1 0 0 1 1 1v.5c0 1.5 -2.517 5.573 -4 6.5v1a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-1c-1.687 -1.054 -4 -5 -4 -6.5v-.5a1 1 0 0 1 1 -1z',
    'M12 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2',
    'M16 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2',
    'M8 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2',
  ],
  diaper: [
    'M3 8.323c0 -.579 0 -.868 .044 -1.11a2.7 2.7 0 0 1 2.17 -2.169c.239 -.044 .529 -.044 1.109 -.044h11.353c.579 0 .868 0 1.11 .044a2.7 2.7 0 0 1 2.169 2.17c.044 .24 .044 .53 .044 1.11v2.676a9 9 0 0 1 -18 0z',
    'M17 9h4',
    'M3 9h4',
    'M14.25 19.7v-1.4a6.3 6.3 0 0 1 6.3 -6.3',
    'M9.75 19.7v-1.4a6.3 6.3 0 0 0 -6.3 -6.3',
  ],
  nap: [
    'M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z',
    'M17 4a2 2 0 0 0 2 2a2 2 0 0 0 -2 2a2 2 0 0 0 -2 -2a2 2 0 0 0 2 -2',
    'M19 11h2m-1 -1v2',
  ],
};

function Mark({ scale, children }: { scale: number; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ ['--s' as string]: String(scale) }}
    >
      {children}
    </svg>
  );
}
