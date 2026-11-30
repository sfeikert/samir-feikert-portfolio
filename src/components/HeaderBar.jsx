import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import DiaText from './DiaText.jsx';
import SamirWordmark from './SamirWordmark.jsx';
import SfMonogram from './SfMonogram.jsx';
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

export default function HeaderBar({ identity, showBackLink = false, exhibitionItems }) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showScrollMark, setShowScrollMark] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState(null);
  const lastTriggerRef = useRef(null);
  const mobileToggleRef = useRef(null);
  const heroIntroRef = useRef(null);
  const heroInquiryBtnRef = useRef(null);
  const floatingControlsRef = useRef(null);

  useEffect(() => {
    if (showScrollMark) return;
    const activeEl = document.activeElement;
    if (activeEl && floatingControlsRef.current?.contains(activeEl)) {
      activeEl.blur();
    }
  }, [showScrollMark]);

  useEffect(() => {
    if (showBackLink) return;
    const handleScroll = () => {
      const heroCta = heroInquiryBtnRef.current;
      if (heroCta) {
        setShowScrollMark(heroCta.getBoundingClientRect().bottom <= 0);
      } else {
        setShowScrollMark(window.scrollY >= 580);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [showBackLink]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileDrawerOpen]);

  const handleScrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToOverview = (e, closeDrawer = false) => {
    if (closeDrawer) {
      setMobileDrawerOpen(false);
    }
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      (e.button != null && e.button !== 0)
    ) {
      return;
    }
    if (typeof window !== 'undefined' && window.history.length > 1 && document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin && refUrl.pathname === '/') {
          e.preventDefault();
          window.history.back();
        }
      } catch {
        // Fall through to standard href="/" navigation
      }
    }
  };

  const openOverlay = (section, triggerEl) => {
    lastTriggerRef.current = triggerEl || document.activeElement;
    setActiveOverlay(section);
  };

  const closeOverlay = () => {
    setActiveOverlay(null);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    requestAnimationFrame(() => {
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
        trigger.focus({ preventScroll: true });
      } else if (
        mobileToggleRef.current &&
        mobileToggleRef.current.isConnected &&
        mobileToggleRef.current.getClientRects().length > 0
      ) {
        mobileToggleRef.current.focus({ preventScroll: true });
      }
    });
  };

  return (
    <>
      {!showBackLink ? (
        /* =====================================================================
           STARTSEITE: Full-Bleed SAMIR FEIKERT Wordmark + Liquid Glass Bar + Hairline + Interactive Intro & Hero CTA
           ===================================================================== */
        <header
          id="top"
          className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4 pb-6 sm:pb-14 lg:pb-20"
        >
          <h1 className="m-0 w-full">
            <a
              href="#top"
              onClick={handleScrollToTop}
              aria-label={identity.name}
              className="block w-full text-ink"
            >
              <SamirWordmark className="block w-full h-auto" />
              <span className="sr-only">{identity.name}</span>
            </a>
          </h1>

          {/* Single-Row Liquid Glass Navigation + Crisp Full-Width Hairline beneath */}
          <nav
            aria-label="Hauptnavigation"
            className="relative z-10 mt-1.5 sm:-mt-1 lg:-mt-3.5 pb-3.5 sm:pb-4 border-b border-ink/15 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 sm:gap-2.5">
              <LiquidGlassButton
                size="nav"
                onClick={(e) => openOverlay('about', e.currentTarget)}
              >
                About
              </LiquidGlassButton>
              <LiquidGlassButton
                size="nav"
                onClick={(e) => openOverlay('exhibition', e.currentTarget)}
              >
                Exhibition
              </LiquidGlassButton>
            </div>
          </nav>

          {/* Flush-Left Monospace Intro Statement with Cursor Proximity + Elongated Liquid Glass Anfrage CTA */}
          <div className="pt-4 sm:pt-10 lg:pt-12 flex justify-end">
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
                  onClick={(e) => openOverlay('inquiry', e.currentTarget)}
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
        </header>
      ) : (
        /* =====================================================================
           PROJECT DETAIL PAGES: Compact Unified Liquid Glass Header
           ===================================================================== */
        <header className="relative z-30 w-full px-3 min-[360px]:px-4 sm:px-8 lg:px-10 pt-[max(1rem,env(safe-area-inset-top))] pb-3 shrink-0 flex items-center justify-between gap-1.5 min-[360px]:gap-2">
          <div className="flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-2.5">
            <LiquidGlassButton href="/" onClick={handleBackToOverview} size="nav">
              ← Übersicht
            </LiquidGlassButton>

            <nav aria-label="Hauptnavigation" className="hidden sm:flex items-center gap-2 sm:gap-2.5">
              <LiquidGlassButton
                size="nav"
                onClick={(e) => openOverlay('about', e.currentTarget)}
              >
                About
              </LiquidGlassButton>
              <LiquidGlassButton
                size="nav"
                onClick={(e) => openOverlay('exhibition', e.currentTarget)}
              >
                Exhibition
              </LiquidGlassButton>
            </nav>

            <LiquidGlassButton
              ref={mobileToggleRef}
              size="iconSm"
              onClick={() => setMobileDrawerOpen((prev) => !prev)}
              aria-expanded={mobileDrawerOpen}
              aria-label={mobileDrawerOpen ? 'Menü schließen' : 'Menü öffnen'}
              className="sm:hidden"
            >
              {mobileDrawerOpen ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="w-3.5 h-3.5 fill-none stroke-current"
                  strokeWidth="1.5"
                >
                  <path d="M2 2L14 14M14 2L2 14" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 18 12" className="w-4 h-3 fill-current">
                  <rect y="0" width="18" height="1.5" />
                  <rect y="5.25" width="18" height="1.5" />
                  <rect y="10.5" width="18" height="1.5" />
                </svg>
              )}
            </LiquidGlassButton>
          </div>

          <div className="flex items-center gap-1.5 min-[360px]:gap-2 sm:gap-2.5">
            <LiquidGlassButton href="/" aria-label="Zur Startseite" size="nav" className="min-w-[40px]">
              <SfMonogram className="h-[12px] sm:h-[12.5px] w-auto block" />
            </LiquidGlassButton>
            <LiquidGlassButton
              size="nav"
              onClick={(e) => openOverlay('inquiry', e.currentTarget)}
            >
              <span>Anfrage</span>
              <span aria-hidden="true" className="sf-cta-arrow-sm text-[12px]">
                →
              </span>
            </LiquidGlassButton>
          </div>
        </header>
      )}

      {/* Mobile Fullscreen Menu (Project Detail Pages on narrow screens) */}
      {showBackLink && mobileDrawerOpen && (
        <nav
          aria-label="Mobilnavigation"
          className="fixed inset-0 top-16 z-40 bg-white px-6 py-10 sm:hidden flex flex-col gap-5 font-display font-normal uppercase text-3xl tracking-[0em] text-ink sf-fade-in"
        >
          <a
            href="/"
            onClick={(e) => handleBackToOverview(e, true)}
            className="text-left py-2 hover:text-ink-muted active:opacity-70 transition-colors cursor-pointer"
          >
            Übersicht
          </a>
          <button
            type="button"
            onClick={(e) => {
              openOverlay('about', e.currentTarget);
              setMobileDrawerOpen(false);
            }}
            className="text-left py-2 hover:text-ink-muted active:opacity-70 transition-colors cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={(e) => {
              openOverlay('exhibition', e.currentTarget);
              setMobileDrawerOpen(false);
            }}
            className="text-left py-2 hover:text-ink-muted active:opacity-70 transition-colors cursor-pointer"
          >
            Exhibition
          </button>
          <button
            type="button"
            onClick={(e) => {
              openOverlay('inquiry', e.currentTarget);
              setMobileDrawerOpen(false);
            }}
            className="text-left py-2 hover:text-ink-muted active:opacity-70 transition-colors cursor-pointer"
          >
            Anfrage
          </button>
        </nav>
      )}

      {/* Lazy-Loaded About & Exhibition Fullscreen Overlays */}
      <Suspense fallback={null}>
        {(activeOverlay === 'about' || activeOverlay === 'inquiry') && (
          <AboutOverlay
            isOpen={true}
            initialSection={activeOverlay}
            onClose={closeOverlay}
            identity={identity}
          />
        )}

        {activeOverlay === 'exhibition' && (
          <ExhibitionOverlay
            isOpen={true}
            onClose={closeOverlay}
            identity={identity}
            items={exhibitionItems}
          />
        )}
      </Suspense>

      {/* Discreet Floating Scroll Controls on Start Page (fade in only after scrolling past hero) */}
      {!showBackLink && (
        <div
          ref={floatingControlsRef}
          aria-hidden={!showScrollMark || undefined}
          className={`fixed top-[max(0.875rem,env(safe-area-inset-top))] right-[max(0.75rem,env(safe-area-inset-right))] sm:top-5 sm:right-5 lg:right-6 z-30 flex items-center gap-2 sm:gap-2.5 transition-opacity duration-300 ${
            showScrollMark ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          <LiquidGlassButton
            size="nav"
            onClick={handleScrollToTop}
            aria-label="Nach oben scrollen"
            tabIndex={showScrollMark ? undefined : -1}
            className="min-w-[40px]"
          >
            <SfMonogram className="h-[12px] sm:h-[12.5px] w-auto block" />
          </LiquidGlassButton>
          <LiquidGlassButton
            size="nav"
            onClick={(e) => openOverlay('inquiry', e.currentTarget)}
            tabIndex={showScrollMark ? undefined : -1}
          >
            <span>Anfrage</span>
            <span aria-hidden="true" className="sf-cta-arrow-sm text-[12px]">
              →
            </span>
          </LiquidGlassButton>
        </div>
      )}
    </>
  );
}
