import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { LabLanding } from './components/LabLanding';
import { dielectricLayersGuide, guideForLaboratory } from './content/guides';
import { useI18n } from './i18n';
import { RouteErrorBoundary } from './components/RouteErrorBoundary';

const SmithIntroduction = lazy(() => import('./labs/SmithIntroduction'));
const SingleStubMatching = lazy(() => import('./labs/SingleStubMatching'));
const SeriesStubMatching = lazy(() => import('./labs/SeriesStubMatching'));
const LCMatching = lazy(() => import('./labs/LCMatching'));
const QuarterWaveTransformer = lazy(() => import('./labs/QuarterWaveTransformer'));
const DoubleStubMatching = lazy(() => import('./labs/DoubleStubMatching'));
const DielectricLayers = lazy(() => import('./labs/DielectricLayers'));
const GuidesLanding = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.GuidesLanding })));
const SmithGuidePage = lazy(() => import('./components/SmithGuidePage').then((module) => ({ default: module.SmithGuidePage })));
const SingleStubGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.SingleStubGuidePage })));
const SeriesStubGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.SeriesStubGuidePage })));
const LCMatchingGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.LCMatchingGuidePage })));
const QuarterWaveGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.QuarterWaveGuidePage })));
const DoubleStubGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.DoubleStubGuidePage })));
const DielectricLayersGuidePage = lazy(() => import('./components/LabGuides').then((module) => ({ default: module.DielectricLayersGuidePage })));

const laboratories = {
  'smith-introduction': SmithIntroduction,
  'single-stub': SingleStubMatching,
  'series-stub': SeriesStubMatching,
  'lc-matching': LCMatching,
  'quarter-wave': QuarterWaveTransformer,
  'double-stub': DoubleStubMatching,
  'dielectric-layers': DielectricLayers,
};

const guidePages = {
  guides: GuidesLanding,
  'smith-guide': SmithGuidePage,
  'single-stub-guide': SingleStubGuidePage,
  'series-stub-guide': SeriesStubGuidePage,
  'lc-matching-guide': LCMatchingGuidePage,
  'quarter-wave-guide': QuarterWaveGuidePage,
  'double-stub-guide': DoubleStubGuidePage,
  'dielectric-layers-guide': DielectricLayersGuidePage,
};

type Page = keyof typeof laboratories | keyof typeof guidePages | 'laboratories';

function isGuidePage(page: Page): page is keyof typeof guidePages {
  return Object.hasOwn(guidePages, page);
}

const pageTitles: Record<Page, readonly [string, string]> = {
  laboratories: ['Interactive Electromagnetics Laboratories', 'Laboratorios interactivos de electromagnetismo'],
  'smith-introduction': ['Introduction to Smith Chart', 'Introducción al diagrama de Smith'],
  'single-stub': ['Single-Stub Matching', 'Adaptación con un stub'],
  'series-stub': ['Series-Stub Matching', 'Adaptación con un stub en serie'],
  'lc-matching': ['LC Matching', 'Adaptación con L y C'],
  'quarter-wave': ['Quarter-Wave Transformer', 'Transformador de cuarto de onda'],
  'double-stub': ['Double-Stub Matching', 'Adaptación con dos stubs'],
  'dielectric-layers': ['Two dielectric layers', 'Dos capas dieléctricas'],
  guides: ['Guides', 'Guías'],
  'smith-guide': ['Introduction to Smith Chart Guide', 'Guía del diagrama de Smith'],
  'single-stub-guide': ['Single-Stub Matching Guide', 'Guía de adaptación con un stub'],
  'series-stub-guide': ['Series-Stub Matching Guide', 'Guía de adaptación con un stub en serie'],
  'lc-matching-guide': ['LC Matching Guide', 'Guía de adaptación con L y C'],
  'quarter-wave-guide': ['Quarter-Wave Transformer Guide', 'Guía del transformador de cuarto de onda'],
  'double-stub-guide': ['Double-Stub Matching Guide', 'Guía de adaptación con dos stubs'],
  'dielectric-layers-guide': ['Two dielectric layers guide', 'Guía de dos capas dieléctricas'],
};

const routes: Record<Exclude<Page, 'laboratories'>, string> = {
  'smith-introduction': '#/labs/introduction-to-smith-chart',
  'single-stub': '#/labs/single-stub-matching',
  'series-stub': '#/labs/series-stub-matching',
  'lc-matching': '#/labs/lc-matching',
  'quarter-wave': '#/labs/quarter-wave-transformer',
  'double-stub': '#/labs/double-stub-matching',
  'dielectric-layers': dielectricLayersGuide.labHref,
  guides: '#/guides',
  'smith-guide': '#/guides/introduction-to-smith-chart',
  'single-stub-guide': '#/guides/single-stub-matching',
  'series-stub-guide': '#/guides/series-stub-matching',
  'lc-matching-guide': '#/guides/lc-matching',
  'quarter-wave-guide': '#/guides/quarter-wave-transformer',
  'double-stub-guide': '#/guides/double-stub-matching',
  'dielectric-layers-guide': dielectricLayersGuide.href,
};

export function pageForHash(hash: string): Page {
  const normalized = hash.replace(/\/$/, '');
  for (const [page, route] of Object.entries(routes)) {
    if (normalized === route) return page as Exclude<Page, 'laboratories'>;
  }
  return 'laboratories';
}

function currentPage(): Page {
  return typeof window === 'undefined' ? 'laboratories' : pageForHash(window.location.hash);
}

export default function App() {
  const { locale, setLocale, t } = useI18n();
  const [page, setPage] = useState(currentPage);
  const isGuide = isGuidePage(page);
  const Guide = isGuide ? guidePages[page] : null;
  const Laboratory = page === 'laboratories' || isGuide ? null : laboratories[page];
  const guide = page === 'laboratories' ? undefined : guideForLaboratory(routes[page]);
  const main = useRef<HTMLElement>(null);
  const previousPage = useRef(page);
  const pageMotion = useRef<Animation | null>(null);

  useEffect(() => {
    const navigate = () => {
      const nextPage = currentPage();
      const canonical = nextPage === 'laboratories' ? '#/' : routes[nextPage];
      if (window.location.hash !== canonical) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search + canonical);
      }
      setPage(nextPage);
    };
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    document.title = `EMWaves ${__APP_VERSION__} — ` + t(...pageTitles[page]);
    if (previousPage.current !== page) {
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      pageMotion.current?.cancel();
      if (typeof window.matchMedia === 'function'
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
        && typeof main.current?.animate === 'function') {
        pageMotion.current = main.current?.animate([
          { opacity: .5, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' }) ?? null;
      }
      previousPage.current = page;
    }
  }, [page, t]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault();
        main.current?.focus();
      }}>{t('Skip to content', 'Ir al contenido')}</a>
      <header className="app-header">
        <a className="brand" href="#/" aria-label={t('EMWaves home', 'Inicio de EMWaves')}>
          <svg className="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="17" /><circle cx="28" cy="20" r="9" /><path d="M3 20h34M9 7c0 13 11 13 28 13M9 33c0-13 11-13 28-13" /><circle className="brand-mark__point" cx="16" cy="12" r="3" /></svg>
          <span>EM<span className="brand-light">Waves</span></span>
        </a>
        <nav className="main-nav" aria-label={t('Main navigation', 'Navegación principal')}>
          <a className="nav-item nav-link active" href="#/" aria-current={page === 'laboratories' ? 'page' : undefined}>{t('Laboratories', 'Laboratorios')}</a>
        </nav>
      </header>

      <main id="main-content" ref={main} tabIndex={-1} className={page === 'laboratories' ? 'catalog-main' : 'lab-main'}>
        <RouteErrorBoundary key={page}>
        {page === 'laboratories' ? <LabLanding /> : Guide ? (
          <Suspense fallback={<p className="muted" role="status">{t('Loading guide…', 'Cargando guía…')}</p>}>
            <Guide />
          </Suspense>
        ) : (
          <>
            <div className="lab-page-heading">
              <a className="back-to-labs" href="#/"><span aria-hidden="true">←</span> {t('All laboratories', 'Todos los laboratorios')}</a>
              <div className="lab-page-title">
                <h1>{t(...pageTitles[page])}</h1>
                {guide && <a className="read-guide-button" href={guide.href}>{t('Read guide', 'Leer guía')}</a>}
              </div>
            </div>
            <div className="lab-with-guide">
              <div className="lab-workspace">
                <Suspense fallback={<p className="muted" role="status">{t('Loading laboratory…', 'Cargando laboratorio…')}</p>}>
                  {Laboratory && <Laboratory />}
                </Suspense>
              </div>
            </div>
          </>
        )}
        </RouteErrorBoundary>
      </main>
      <footer className="app-footer app-language-footer">
        <small className="app-copyright">© {new Date().getFullYear()} EMWaves</small>
        <label className="language-picker" htmlFor="app-language">
          <span>{t('Language', 'Idioma')}</span>
          <select id="app-language" value={locale} onChange={(event) => setLocale(event.target.value === 'es' ? 'es' : 'en')}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </label>
      </footer>
    </div>
  );
}
