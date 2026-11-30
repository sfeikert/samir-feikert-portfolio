import { useCallback, useEffect, useRef, useState } from 'react';
import { aboutContent, siteIdentity } from '../data/projects.js';
import ContactCard from './ContactCard.jsx';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      el.getClientRects().length > 0
  );
}

export default function AboutOverlay({
  isOpen,
  onClose,
  identity,
  content = aboutContent,
  initialSection = 'about',
}) {
  const fullIdentity = { ...siteIdentity, ...identity };
  const [isClosing, setIsClosing] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const inquiryRef = useRef(null);
  const closeTimerRef = useRef(null);
  const isClosingRef = useRef(false);

  const requestClose = useCallback(() => {
    if (isClosingRef.current) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      onClose();
      return;
    }
    isClosingRef.current = true;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      isClosingRef.current = false;
      onClose();
    }, 180);
  }, [onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setIsClosing(false);
      isClosingRef.current = false;
      return;
    }

    const focusRaf = requestAnimationFrame(() => {
      if (closeButtonRef.current) {
        closeButtonRef.current.focus({ preventScroll: true });
      } else {
        dialogRef.current?.focus({ preventScroll: true });
      }
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        requestClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !dialogRef.current?.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current?.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(focusRaf);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, requestClose]);

  useEffect(() => {
    if (!isOpen || initialSection !== 'inquiry') return;
    const rafId = requestAnimationFrame(() => {
      inquiryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, initialSection]);

  if (!isOpen) return null;

  const instagram = fullIdentity.instagram || {
    handle: '@samirfeikert',
    url: 'https://www.instagram.com/samirfeikert/',
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="About & Anfrage — Samir Feikert"
      tabIndex={-1}
      className={`fixed inset-0 z-50 bg-white text-ink overflow-y-auto outline-none ${
        isClosing ? 'sf-fade-out pointer-events-none' : 'sf-fade-in'
      }`}
    >
      {/* Top Header */}
      <div className="sticky top-0 z-20 w-full px-6 sm:px-8 lg:px-10 pt-[max(1rem,env(safe-area-inset-top))] pb-4 bg-white/95 backdrop-blur-sm flex items-center justify-between border-b border-ink/10">
        <div className="flex items-center gap-4">
          <span className="font-display font-medium uppercase text-sm sm:text-base tracking-[0.02em]">
            About & Anfrage
          </span>
          <span className="hidden sm:inline font-sans text-xs text-ink-muted tracking-[0.12px]">
            — {fullIdentity.subtitle}
          </span>
        </div>
        <LiquidGlassButton
          ref={closeButtonRef}
          size="close"
          onClick={requestClose}
          aria-label="Schließen"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="w-3.5 h-3.5 fill-none stroke-current"
            strokeWidth="1.5"
          >
            <path d="M2 2L14 14M14 2L2 14" />
          </svg>
        </LiquidGlassButton>
      </div>

      {/* Main Content Area (Floating Frosted Glass Cards) */}
      <div className="max-w-5xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16 space-y-7 sm:space-y-9">
        {/* 1. Core Statement (Über mich) + Portrait */}
        <section className="sf-glass-panel rounded-[28px] sm:rounded-[32px] p-6 sm:p-10 lg:p-12 space-y-6 sm:space-y-8">
          <h2 className="font-display font-medium text-2xl sm:text-4xl lg:text-5xl leading-[1.12] tracking-[-0.015em] text-ink">
            {content.headline}
          </h2>

          <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
            <div className="order-2 lg:order-1 space-y-4 sm:space-y-5">
              <p className="font-sans font-normal text-lg sm:text-xl lg:text-2xl leading-[1.4] text-ink/90">
                {content.lead}
              </p>

              <div className="font-sans font-normal text-base sm:text-lg leading-[1.6] text-ink-muted whitespace-pre-line">
                {content.body}
              </div>
            </div>

            <figure className="order-1 lg:order-2 sf-no-callout overflow-hidden rounded-[20px] sm:rounded-[22px] border border-ink/15 bg-ink-tint">
              <img
                src="/media/about-samir-1400.webp"
                srcSet="/media/about-samir-800.webp 800w, /media/about-samir-1400.webp 1400w"
                sizes="(min-width: 1024px) 380px, 100vw"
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

        {/* 2. Anfrage & Kontakt (Frosted ContactCard) */}
        <section
          id="anfrage"
          ref={inquiryRef}
          className="scroll-mt-24"
        >
          <ContactCard
            email={fullIdentity.email}
            instagram={instagram}
          />
        </section>

        {/* 3. Subtle Legal Links */}
        <div className="pt-6 pb-4 px-2 border-t border-ink/[0.08] flex items-center justify-end gap-6 font-sans text-xs text-ink-muted/75 tracking-[0.12px]">
          <a
            href="/impressum"
            className="inline-flex items-center min-h-[44px] hover:text-ink active:opacity-70 transition-colors"
          >
            Impressum
          </a>
          <a
            href="/datenschutz"
            className="inline-flex items-center min-h-[44px] hover:text-ink active:opacity-70 transition-colors"
          >
            Datenschutz
          </a>
        </div>
      </div>
    </div>
  );
}
