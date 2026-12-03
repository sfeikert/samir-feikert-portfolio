import { useEffect, useRef } from 'react';
import DiaText from './DiaText.jsx';
import DriftingGallery from './DriftingGallery.jsx';
import FloatingInquiryButton from './FloatingInquiryButton.jsx';
import MinimalFooter from './MinimalFooter.jsx';
import PortfolioHeader from './PortfolioHeader.jsx';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';
import TextCursorProximity from './ui/TextCursorProximity.jsx';

const HERO_INTRO_PROXIMITY = {
  radius: 62,
  spread: 0.14,
  styles: {
    scale: { from: 1, to: 1.28 },
    y: { from: 0, to: -1.8 },
  },
};

export default function PortfolioShell({ identity, rows }) {
  const heroIntroRef = useRef(null);
  const heroInquiryBtnRef = useRef(null);

  // Backward-compatible redirect for bookmarked query-parameter views
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const overlay = params.get('overlay');
    const view = params.get('view');

    if (overlay === 'exhibition' || view === 'exhibition') {
      window.location.replace('/exhibition');
    } else if (overlay === 'about' || view === 'about') {
      window.location.replace('/about');
    } else if (view === 'inquiry') {
      window.location.replace('/about#anfrage');
    }
  }, []);

  return (
    <>
      <PortfolioHeader identity={identity} activeView="work" />

      <main id="main-content">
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
                href="/about#anfrage"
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
      </main>

      <FloatingInquiryButton targetRef={heroInquiryBtnRef} />

      <MinimalFooter />
    </>
  );
}
