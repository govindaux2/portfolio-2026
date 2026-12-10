import { lazy, Suspense, type ReactNode, useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { RouteFallback } from './components/RouteFallback';
import { CasesHomePage } from './pages/CasesHomePage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useLayoutEffect(() => {
    if (hash) return;
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    requestAnimationFrame(() => {
      html.style.scrollBehavior = prev;
    });
  }, [pathname, hash]);
  return null;
}

const loadNdla = () => import('./pages/NdlaV2Page').then((m) => ({ default: m.NdlaV2Page }));
const loadManufacturing = () =>
  import('./pages/ManufacturingV2Page').then((m) => ({ default: m.ManufacturingV2Page }));
const loadIllumine = () => import('./pages/IllumineV2Page').then((m) => ({ default: m.IllumineV2Page }));

const NdlaV2Page = lazy(loadNdla);
const ManufacturingV2Page = lazy(loadManufacturing);
const IllumineV2Page = lazy(loadIllumine);

function Page({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<CasesHomePage />} />
        <Route
          path="/kc"
          element={
            <Page>
              <IllumineV2Page />
            </Page>
          }
        />
        <Route
          path="/ndla"
          element={
            <Page>
              <NdlaV2Page />
            </Page>
          }
        />
        <Route
          path="/mi"
          element={
            <Page>
              <ManufacturingV2Page />
            </Page>
          }
        />
        <Route path="/illuminev2" element={<Navigate to="/kc" replace />} />
        <Route path="/illuminev2/*" element={<Navigate to="/kc" replace />} />
        <Route path="/ndlav2" element={<Navigate to="/ndla" replace />} />
        <Route path="/ndlav2/*" element={<Navigate to="/ndla" replace />} />
        <Route path="/manufacturingv2" element={<Navigate to="/mi" replace />} />
        <Route path="/manufacturingv2/*" element={<Navigate to="/mi" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
