import { Link } from 'react-router-dom';
import { KcProto } from './KcProto';

export function KcPlayPage() {
  return (
    <div className="kc-play">
      <header className="kc-play-bar">
        <Link to="/illuminev2#prototype" aria-label="Back to the case" title="Back to the case" data-tip="Back to the case">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M15 5 8 12l7 7" />
          </svg>
        </Link>
      </header>
      <KcProto />
    </div>
  );
}
