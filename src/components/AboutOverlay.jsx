import { useEffect, useRef } from 'react';
import { aboutContent, siteIdentity } from '../data/projects.js';
import ContactCard from './ContactCard.jsx';

export default function AboutOverlay({
  identity,
  content = aboutContent,
  scrollToInquiry = 0,
}) {
  const fullIdentity = { ...siteIdentity, ...identity };
  const inquiryRef = useRef(null);

  useEffect(() => {
    if (!scrollToInquiry) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rafId = requestAnimationFrame(() => {
      inquiryRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [scrollToInquiry]);

  const instagram = fullIdentity.instagram || {
    handle: '@samirfeikert',
    url: 'https://www.instagram.com/samirfeikert/',
  };

  return (
    <div
      aria-label="About — Samir Feikert"
      className="sf-fade-in max-w-6xl mx-auto px-6 sm:px-8 lg:px-10 pt-10 sm:pt-16 lg:pt-20 pb-8 sm:pb-12 space-y-14 sm:space-y-20"
    >
      {/* 1. Open Editorial Intro + Portrait */}
      <section className="space-y-6 sm:space-y-10">
        <h2 className="max-w-4xl font-display font-medium text-2xl sm:text-4xl lg:text-5xl leading-[1.12] tracking-[-0.015em] text-ink">
          {content.headline}
        </h2>

        <div className="grid gap-8 sm:gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="order-2 lg:order-1 space-y-4 sm:space-y-5">
            <p className="font-sans font-normal text-lg sm:text-xl lg:text-2xl leading-[1.4] text-ink/90">
              {content.lead}
            </p>

            <div className="font-sans font-normal text-base sm:text-lg leading-[1.6] text-ink-muted whitespace-pre-line">
              {content.body}
            </div>
          </div>

          <figure className="order-1 lg:order-2 sf-no-callout overflow-hidden rounded-[18px] sm:rounded-[20px] bg-ink-tint">
            <img
              src="/media/about-samir-1400.webp"
              srcSet="/media/about-samir-800.webp 800w, /media/about-samir-1400.webp 1400w"
              sizes="(min-width: 1024px) 440px, 100vw"
              alt="Samir Feikert mit Kamera — Fotograf in Düsseldorf"
              width={1400}
              height={933}
              loading="eager"
              decoding="async"
              draggable={false}
              className="block w-full h-auto aspect-[3/2] object-cover object-center"
            />
          </figure>
        </div>
      </section>

      {/* 2. Frameless Inquiry Section */}
      <section
        id="anfrage"
        ref={inquiryRef}
        className="scroll-mt-20 pt-12 sm:pt-16 border-t border-ink/10"
      >
        <ContactCard
          email={fullIdentity.email}
          instagram={instagram}
        />
      </section>
    </div>
  );
}
