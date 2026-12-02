import { siteIdentity } from '../data/projects.js';
import SfMonogram from './SfMonogram.jsx';
import RuixenGradientFooter from './ui/RuixenGradientFooter.jsx';

export default function MinimalFooter({ showBackLink = false }) {
  return (
    <RuixenGradientFooter
      id="contact-footer"
      gradientHeight="clamp(108px, 19vh, 180px)"
      grain={0.48}
      className={`w-full border-t border-ink/10 ${
        showBackLink ? 'mt-12 sm:mt-16' : 'mt-24 sm:mt-32 lg:mt-36'
      }`}
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-6 pb-5 sm:pb-7 font-mono font-semibold tracking-[-0.01em]">
        <div className="flex flex-col justify-between gap-10 sm:flex-row sm:items-start">
          <div className="flex items-center gap-2.5 text-ink">
            <SfMonogram className="h-[13px] w-auto block" />
            <span className="uppercase text-xs sm:text-sm tracking-[0.02em]">
              {siteIdentity.monogram}
            </span>
          </div>

          <nav
            aria-label="Footer-Navigation"
            className="grid grid-cols-2 gap-10 sm:gap-16 text-[11px] sm:text-xs uppercase tracking-[0.04em]"
          >
            <div>
              <h3 className="text-ink">Kontakt</h3>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                <li>
                  <a
                    href={`mailto:${siteIdentity.email}`}
                    className="normal-case tracking-[-0.01em] text-ink/75 hover:text-ink transition-colors"
                  >
                    {siteIdentity.email}
                  </a>
                </li>
                <li>
                  <a
                    href={siteIdentity.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Instagram ${siteIdentity.instagram.handle}`}
                    className="inline-flex items-center gap-2 normal-case tracking-[-0.01em] text-ink/75 hover:text-ink transition-colors"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4"
                    >
                      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
                      <circle cx="12" cy="12" r="4.25" />
                      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
                    </svg>
                    <span>samirfeikert</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-ink">Rechtliches</h3>
              <ul className="mt-3.5 flex flex-col gap-2.5">
                <li>
                  <a
                    href="/impressum"
                    className="text-ink/75 hover:text-ink transition-colors"
                  >
                    Impressum
                  </a>
                </li>
                <li>
                  <a
                    href="/datenschutz"
                    className="text-ink/75 hover:text-ink transition-colors"
                  >
                    Datenschutz
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
      </div>
    </RuixenGradientFooter>
  );
}
