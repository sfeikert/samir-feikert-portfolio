import { Suspense, lazy, startTransition, useCallback, useEffect, useRef, useState } from 'react';
import DiaText from './DiaText.jsx';
import DriftingGallery from './DriftingGallery.jsx';
import MinimalFooter from './MinimalFooter.jsx';
import SamirWordmark from './SamirWordmark.jsx';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';
import TextCursorProximity from './ui/TextCursorProximity.jsx';

const AboutOverlay = lazy(() => import('./AboutOverlay.jsx'));
const ExhibitionOverlay = lazy(() => import('./ExhibitionOverlay.jsx'));

const HERO_INTRO_PROXIMITY = {
  radius: 62,
  spread: 0.14,
  styles: {
    scale: { from: 1, to: 1.28 },
    y: { from: 0, to: -1.8 },
  },
};

function readViewFromLocation() {
  if (typeof window === 'undefined') return { view: 'work', scrollToInquiry: false };
  const params = new URLSearchParams(window.location.search);
  const overlay = params.get('overlay');
  const view = params.get('view');

  if (overlay === 'exhibition' || view === 'exhibition') {
    return { view: 'exhibition', scrollToInquiry: false };
  }
  if (overlay === 'about' || view === 'about') {
    return { view: 'about', scrollToInquiry: false };
  }
  if (view === 'inquiry') {
    return { view: 'about', scrollToInquiry: true };
  }
  return { view: 'work', scrollToInquiry: false };
}

function viewToUrl(view) {
  if (view === 'exhibition') return '/?overlay=exhibition';
  if (view === 'about') return '/?view=about';
  return '/';
}

export default function PortfolioShell({ identity, rows, exhibitionItems }) {
  const [activeView, setActiveView] = useState('work');
  const [inquiryScrollTick, setInquiryScrollTick] = useState(0);
  const [showFloatingInquiry, setShowFloatingInquiry] = useState(false);

  const heroIntroRef = useRef(null);
  const heroInquiryBtnRef = useRef(null);
  const floatingControlsRef = useRef(null);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = readViewFromLocation();
      startTransition(() => {
        setActiveView(next.view);
      });
      if (next.scrollToInquiry) {
        setInquiryScrollTick((t) => t + 1);
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    if (showFloatingInquiry) return;
    const activeEl = document.activeElement;
    if (activeEl && floatingControlsRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
  }, [showFloatingInquiry]);

  useEffect(() => {
    if (activeView === 'about') {
      setShowFloatingInquiry(false);
      return;
    }

    const handleScroll = () => {
      if (activeView === 'work' && heroInquiryBtnRef.current) {
        setShowFloatingInquiry(heroInquiryBtnRef.current.getBoundingClientRect().bottom <= 0);
      } else {
        setShowFloatingInquiry(window.scrollY >= 240);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [activeView]);

  const selectView = useCallback(
    (nextView, { scrollToInquiry = false } = {}) => {
      if (nextView === 'work' && activeView === 'work') {
        return;
      }

      if (typeof window !== 'undefined') {
        const nextUrl = viewToUrl(nextView);
        const currentUrl = window.location.pathname + window.location.search;
        if (currentUrl !== nextUrl) {
          window.history.pushState(null, '', nextUrl);
        }
      }

      startTransition(() => {
        setActiveView(nextView);
      });

      if (scrollToInquiry) {
        setInquiryScrollTick((t) => t + 1);
      } else if (typeof window !== 'undefined' && window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [activeView]
  );

  const handleWordmarkClick = (e) => {
    e.preventDefault();
    if (activeView !== 'work') {
      selectView('work');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* Persistent Top Header: SAMIR FEIKERT Wordmark + Work / About / Exhibition Buttons */}
      <header id="top" className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4">
        <h1 className="m-0 w-full">
          <a
            href="#top"
            onClick={handleWordmarkClick}
            aria-label={identity.name}
            className="sf-wordmark-link block w-full text-ink"
          >
            <SamirWordmark className="block w-full h-auto" />
            <span className="sr-only">{identity.name}</span>
          </a>
        </h1>

        <nav
          aria-label="Hauptnavigation"
          className="relative z-10 mt-1.5 sm:-mt-1 lg:-mt-3.5 pb-3.5 sm:pb-4 border-b border-ink/15 flex items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 sm:gap-2.5">
            <LiquidGlassButton
              size="nav"
              aria-current={activeView === 'work' ? 'page' : undefined}
              onClick={() => selectView('work')}
              className={activeView === 'work' ? 'font-medium ring-1 ring-ink/25' : ''}
            >
              Work
            </LiquidGlassButton>
            <LiquidGlassButton
              size="nav"
              aria-current={activeView === 'exhibition' ? 'page' : undefined}
              onClick={() => selectView('exhibition')}
              className={activeView === 'exhibition' ? 'font-medium ring-1 ring-ink/25' : ''}
            >
              Exhibition
            </LiquidGlassButton>
            <LiquidGlassButton
              size="nav"
              aria-current={activeView === 'about' ? 'page' : undefined}
              onClick={() => selectView('about')}
              className={activeView === 'about' ? 'font-medium ring-1 ring-ink/25' : ''}
            >
              About
            </LiquidGlassButton>
          </div>
        </nav>
      </header>

      {/* Active Page Content Directly Beneath Persistent Header */}
      <main id="main-content">
        {activeView === 'work' && (
          <>
            <div className="w-full px-3 sm:px-5 lg:px-6 pt-4 sm:pt-10 lg:pt-12 pb-6 sm:pb-14 lg:pb-20 flex justify-end">
              <div className="w-[70%] max-w-[17rem] sm:w-full sm:max-w-[31rem]">
                {identity.heroIntro && (
                  <div
                    ref={heroIntroRef}
                    className="space-y-1.5 sm:space-y-2.5 font-mono font-normal text-[0.76rem] sm:text-[1.15rem] lg:text-[1.23rem] xl:text-[1.32rem] leading-[1.44] sm:leading-[1.42] tracking-[-0.01em] text-pretty text-ink/90"
                  >
                    <p>
                      <TextCursorProximity
                        containerRef={heroIntroRef}
                        {...HERO_INTRO_PROXIMITY}
                      >
                        {identity.heroIntro}
                      </TextCursorProximity>
                    </p>
                    {identity.heroFocusLead && identity.heroFocusWords?.length > 0 && (
                      <p>
                        <TextCursorProximity
                          containerRef={heroIntroRef}
                          {...HERO_INTRO_PROXIMITY}
                        >
                          {identity.heroFocusLead}
                        </TextCursorProximity>{' '}
                        <DiaText
                          words={identity.heroFocusWords}
                          suffix="."
                          duration={3200}
                          className="font-medium text-ink"
                          proximityContainerRef={heroIntroRef}
                          proximityProps={HERO_INTRO_PROXIMITY}
                        />
                      </p>
                    )}
                  </div>
                )}

                <div className={identity.heroIntro ? 'mt-5 sm:mt-7' : ''}>
                  <LiquidGlassButton
                    ref={heroInquiryBtnRef}
                    size="hero"
                    onClick={() => selectView('about', { scrollToInquiry: true })}
                    className="sf-inquiry-cta"
                    contentClassName="w-full justify-between gap-4 sm:gap-6"
                  >
                    <TextCursorProximity
                      containerRef={heroInquiryBtnRef}
                      radius={88}
                      spread={0.08}
                      styles={{
                        scale: { from: 1, to: 1.18 },
                      }}
                      className="font-medium"
                    >
                      Anfrage
                    </TextCursorProximity>
                    <span aria-hidden="true" className="sf-cta-arrow text-[14px] sm:text-[15px]">
                      →
                    </span>
                  </LiquidGlassButton>
                </div>
              </div>
            </div>

            <DriftingGallery rows={rows} />
          </>
        )}

        {activeView === 'about' && (
          <Suspense fallback={null}>
            <AboutOverlay identity={identity} scrollToInquiry={inquiryScrollTick} />
          </Suspense>
        )}

        {activeView === 'exhibition' && (
          <Suspense fallback={null}>
            <ExhibitionOverlay items={exhibitionItems} />
          </Suspense>
        )}
      </main>

      {/* Discreet Floating Scroll Inquiry CTA (hidden when already on About) */}
      <div
        ref={floatingControlsRef}
        aria-hidden={!showFloatingInquiry || undefined}
        className={`fixed top-[max(0.875rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] sm:top-5 sm:right-5 lg:right-6 z-30 flex items-center gap-2 sm:gap-2.5 transition-opacity duration-300 ${
          showFloatingInquiry ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <LiquidGlassButton
          size="nav"
          onClick={() => selectView('about', { scrollToInquiry: true })}
          tabIndex={showFloatingInquiry ? undefined : -1}
        >
          <span>Anfrage</span>
          <span aria-hidden="true" className="sf-cta-arrow-sm text-[12px]">
            →
          </span>
        </LiquidGlassButton>
      </div>

      <MinimalFooter />
    </>
  );
}
