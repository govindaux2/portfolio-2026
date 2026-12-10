import { useEffect, useRef } from 'react';
import { CardFace, LimitChoice } from './ndla-proto';
import { UnfreezeScreen } from './ndla-proto-screens';
import { NdlaSilk } from './ndla-silk';

function ExpressArrow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const found = canvas.getContext('2d');
    if (!found) return;
    const ctx: CanvasRenderingContext2D = found;

    const w = 74;
    const h = 26;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const streaks = [
      { y: 0, weight: 5, speed: 0.85, phase: 0.05, len: 0.62 },
      { y: -4.5, weight: 1.3, speed: 1.35, phase: 0.22, len: 0.4 },
      { y: 4.5, weight: 1.3, speed: 1.15, phase: 0.48, len: 0.36 },
      { y: -7, weight: 0.8, speed: 1.7, phase: 0.12, len: 0.28 },
      { y: 7, weight: 0.8, speed: 1.55, phase: 0.66, len: 0.3 },
      { y: -2, weight: 1.1, speed: 2.05, phase: 0.37, len: 0.22 },
      { y: 2.2, weight: 0.9, speed: 1.9, phase: 0.71, len: 0.24 },
      { y: 0, weight: 1.6, speed: 1.25, phase: 0.84, len: 0.18 },
    ];
    let frame = 0;
    let seen = true;

    function arrowBody(mid: number) {
      ctx.beginPath();
      ctx.moveTo(16, 9);
      ctx.bezierCurveTo(28, 9, 34, 8.5, 42, 6.4);
      ctx.quadraticCurveTo(56, 5.6, 66, mid);
      ctx.quadraticCurveTo(56, 20.4, 42, 19.6);
      ctx.bezierCurveTo(34, 17.5, 28, 17, 16, 17);
      ctx.quadraticCurveTo(5, 17, 5, mid);
      ctx.quadraticCurveTo(5, 9, 16, 9);
      ctx.closePath();
    }

    function paint(now: number) {
      frame = window.requestAnimationFrame(paint);
      if (!seen || document.hidden) return;
      const t = reduce ? 0.35 : now / 1000;
      const mid = h / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      arrowBody(mid);
      ctx.clip();
      const body = ctx.createLinearGradient(0, 0, 66, 0);
      body.addColorStop(0, 'rgba(255, 190, 80, 0)');
      body.addColorStop(0.28, 'rgba(255, 186, 70, 0.12)');
      body.addColorStop(1, 'rgba(255, 236, 180, 0.55)');
      ctx.fillStyle = body;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const streak of streaks) {
        const span = w * streak.len;
        const head = ((t * streak.speed + streak.phase) % 1) * (62 + span);
        const x = head - span;
        const flash = 0.55 + 0.45 * Math.sin(t * 7 + streak.phase * 12);
        const fade = ctx.createLinearGradient(x, 0, x + span, 0);
        fade.addColorStop(0, 'rgba(255, 170, 50, 0)');
        fade.addColorStop(0.62, `rgba(255, 214, 120, ${0.35 * flash})`);
        fade.addColorStop(1, `rgba(255, 252, 236, ${0.95 * flash})`);
        ctx.shadowColor = 'rgba(255, 220, 150, 0.95)';
        ctx.shadowBlur = streak.weight > 3 ? 8 : 3.4;
        ctx.fillStyle = fade;
        ctx.fillRect(x, mid + streak.y - streak.weight / 2, span, streak.weight);
      }
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 1.2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255, 210, 120, 0.8)';
      ctx.shadowBlur = 6;
      arrowBody(mid);
      const edge = ctx.createLinearGradient(0, 0, 28, 0);
      edge.addColorStop(0, 'rgba(255, 243, 196, 0.04)');
      edge.addColorStop(0.55, 'rgba(255, 243, 196, 0.22)');
      edge.addColorStop(1, 'rgba(255, 243, 196, 0.9)');
      ctx.strokeStyle = edge;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(52, mid, 3.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.9)';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(52, mid);
      ctx.lineTo(52, mid - 1.8);
      ctx.moveTo(52, mid);
      ctx.lineTo(53.6, mid + 0.5);
      ctx.stroke();
      ctx.restore();
    }

    const view = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
    });
    view.observe(canvas);
    frame = window.requestAnimationFrame(paint);
    return () => {
      window.cancelAnimationFrame(frame);
      view.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="ndla-cover-express-arrow" width={74} height={26} aria-hidden="true" />;
}

export function NdlaCover() {
  return (
    <header className="ndla-cover" data-chapter="00" data-name="Cover">
      <div className="ndla-cover-stage">
        <NdlaSilk />
        <div className="ndla-cover-copy">
          <p className="ndla-cover-kicker">Wells Fargo · NDLA</p>
          <h1>A faster small-business line of credit.</h1>
          <div className="ndla-outcomes">
            <p>These are the outcomes.</p>
            <ol>
              <li>
                <b>Express processing</b>
                <span>So that a simple file skips the 4+ days of wait.</span>
              </li>
              <li>
                <b>Reduced clicks</b>
                <span>Streamlined 4 pages to 1</span>
              </li>
              <li>
                <b>Frozen score</b>
                <span>A reminder to avoid flagging after submit</span>
              </li>
            </ol>
          </div>
        </div>
        <div className="ndla-still">
          <div className="ndla-cover-row">
            <CardFace />
            <p>Name on card change</p>
            <span className="ndla-cover-arm" aria-hidden="true" />
          </div>
          <div className="ndla-cover-row">
            <div className="ndla-cover-limit">
              <LimitChoice />
            </div>
            <p>Credit limit request</p>
            <span className="ndla-cover-arm" aria-hidden="true" />
          </div>
          <div className="ndla-cover-row">
            <div className="ndla-cover-unfreeze">
              <UnfreezeScreen bare />
            </div>
            <p>Credit unfreeze</p>
            <span className="ndla-cover-arm" aria-hidden="true" />
          </div>
          <p className="ndla-cover-express">
            <ExpressArrow />
            <span>Express processing.</span>
          </p>
        </div>
      </div>
    </header>
  );
}

