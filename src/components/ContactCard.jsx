import { useRef, useState } from 'react';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 7L12 13l8.5-6" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-4 h-4"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

const INPUT_CLASS = 'sf-glass-input';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactCard({
  email = 'mail@samirfeikert.com',
  instagram = { handle: '@samirfeikert', url: 'https://www.instagram.com/samirfeikert/' },
}) {
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [errorText, setErrorText] = useState('');
  const [copied, setCopied] = useState(false);
  const mountedAtRef = useRef(Date.now());

  const handleCopyEmail = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(email)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        })
        .catch(() => {});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = senderEmail.trim();
    const cleanMessage = message.trim();

    if (!cleanName) {
      setStatus('error');
      setErrorText('Bitte gib deinen Namen an.');
      return;
    }
    if (!EMAIL_RE.test(cleanEmail)) {
      setStatus('error');
      setErrorText('Bitte gib eine gültige E-Mail-Adresse ein.');
      return;
    }
    if (cleanMessage.length < 5) {
      setStatus('error');
      setErrorText('Bitte schreibe kurz ein paar Worte zu deinem Projekt.');
      return;
    }

    setStatus('submitting');
    setErrorText('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          message: cleanMessage,
          website,
          startedAt: mountedAtRef.current,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.ok) {
        setStatus('error');
        setErrorText(
          payload?.error ||
            'Das Formular konnte gerade nicht gesendet werden. Nutze gerne den direkten E-Mail-Link unten.'
        );
        return;
      }

      setStatus('success');
      setName('');
      setSenderEmail('');
      setMessage('');
      setWebsite('');
    } catch {
      setStatus('error');
      setErrorText(
        'Verbindungsfehler beim Senden. Schreibe mir gerne direkt per E-Mail über den Link unten.'
      );
    }
  };

  const fallbackSubject = `Projektanfrage — ${name.trim() || 'Samir Feikert Website'}`;
  const fallbackBody = message.trim()
    ? `${message.trim()}\n\nAbsender: ${name.trim()} (${senderEmail.trim()})`
    : '';
  const mailtoFallbackHref = `mailto:${email}?subject=${encodeURIComponent(
    fallbackSubject
  )}${fallbackBody ? `&body=${encodeURIComponent(fallbackBody)}` : ''}`;
  const gmailFallbackHref = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(
    email
  )}&su=${encodeURIComponent(fallbackSubject)}${
    fallbackBody ? `&body=${encodeURIComponent(fallbackBody)}` : ''
  }`;

  return (
    <div className="sf-glass-panel relative grid w-full rounded-[28px] sm:rounded-[32px] overflow-hidden md:grid-cols-2 lg:grid-cols-3">
      {/* Left: Editorial Copy & 2 Direct Contact Tiles (E-Mail + Instagram) */}
      <div className="flex flex-col justify-between px-6 py-7 sm:px-10 sm:py-10 lg:col-span-2">
        <div className="space-y-3.5">
          <h3 className="font-display font-medium uppercase text-2xl sm:text-3xl lg:text-4xl leading-[1.08] tracking-[-0.015em] text-ink">
            Anfrage
          </h3>
          <p className="max-w-xl font-sans text-sm sm:text-base leading-[1.55] text-ink-muted">
            Für Auftragsarbeiten oder freie Projekte schreibe mir gerne über das Formular oder
            direkt per E-Mail.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:gap-4 sm:grid-cols-2">
          <a
            href={`mailto:${email}`}
            onClick={handleCopyEmail}
            className="group flex items-center gap-3.5 rounded-2xl p-2.5 -mx-2.5 text-ink hover:bg-white/75 transition-colors"
          >
            <div className="shrink-0 rounded-full bg-white/85 border border-ink/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_4px_rgba(0,0,0,0.03)] p-3 text-ink">
              <MailIcon />
            </div>
            <div className="min-w-0">
              <p className="font-sans font-medium text-xs text-ink">
                E-Mail {copied && <span className="text-ink-muted font-normal">· Kopiert</span>}
              </p>
              <p className="font-sans text-xs text-ink-muted truncate group-hover:text-ink transition-colors">
                {email}
              </p>
            </div>
          </a>

          <a
            href={instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${instagram.handle}`}
            className="group flex items-center gap-3.5 rounded-2xl p-2.5 -mx-2.5 text-ink hover:bg-white/75 transition-colors"
          >
            <div className="shrink-0 rounded-full bg-white/85 border border-ink/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_4px_rgba(0,0,0,0.03)] p-3 text-ink">
              <InstagramIcon />
            </div>
            <div className="min-w-0">
              <p className="font-sans font-medium text-xs text-ink">
                Instagram
              </p>
              <p className="font-sans text-xs text-ink-muted truncate group-hover:text-ink transition-colors">
                {instagram.handle}
              </p>
            </div>
          </a>
        </div>
      </div>

      {/* Right: Apple-Inspired Frosted Inquiry Form Panel */}
      <div className="flex items-center border-t border-ink/15 bg-ink-tint/55 p-6 sm:p-8 md:col-span-1 md:border-t-0 md:border-l">
        {status === 'success' ? (
          <div className="w-full space-y-5 py-4" aria-live="polite">
            <p className="font-display font-medium uppercase text-sm tracking-[0.02em] text-ink">
              Anfrage gesendet
            </p>
            <p className="font-sans text-sm leading-relaxed text-ink-muted">
              Danke für deine Nachricht — sie ist direkt bei mir eingegangen und ich melde mich
              zeitnah zurück.
            </p>
            <LiquidGlassButton
              size="nav"
              onClick={() => {
                mountedAtRef.current = Date.now();
                setStatus('idle');
              }}
            >
              Weitere Nachricht schreiben
            </LiquidGlassButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="w-full space-y-4">
            {/* Hidden honeypot against automated bots */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="sf-contact-website">Website</label>
              <input
                id="sf-contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sf-contact-name"
                className="font-sans font-medium text-[12px] text-ink/75 pl-1"
              >
                Name
              </label>
              <input
                id="sf-contact-name"
                name="name"
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dein Name"
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sf-contact-email"
                className="font-sans font-medium text-[12px] text-ink/75 pl-1"
              >
                E-Mail
              </label>
              <input
                id="sf-contact-email"
                name="email"
                type="email"
                required
                maxLength={200}
                autoComplete="email"
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className={INPUT_CLASS}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sf-contact-message"
                className="font-sans font-medium text-[12px] text-ink/75 pl-1"
              >
                Nachricht
              </label>
              <textarea
                id="sf-contact-message"
                name="message"
                required
                rows={4}
                maxLength={4000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Projekt, Zeitraum oder Idee …"
                className={`${INPUT_CLASS} min-h-[104px] resize-y`}
              />
            </div>

            {status === 'error' && errorText && (
              <div
                role="alert"
                className="space-y-1.5 rounded-2xl border border-ink/12 bg-white/80 p-3.5 text-xs text-ink"
              >
                <p>{errorText}</p>
                <p className="text-ink-muted">
                  <a
                    href={mailtoFallbackHref}
                    className="text-ink underline underline-offset-4 hover:opacity-70"
                  >
                    Per E-Mail-App senden
                  </a>
                  {' · '}
                  <a
                    href={gmailFallbackHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink underline underline-offset-4 hover:opacity-70"
                  >
                    In Gmail öffnen
                  </a>
                </p>
              </div>
            )}

            <div className="pt-1">
              <LiquidGlassButton
                type="submit"
                size="hero"
                disabled={status === 'submitting'}
                className="w-full"
                contentClassName="w-full justify-center gap-2.5"
              >
                <span className="font-medium">
                  {status === 'submitting' ? 'Wird gesendet…' : 'Anfrage senden'}
                </span>
                {status !== 'submitting' && (
                  <span aria-hidden="true" className="sf-cta-arrow-sm text-[13px] leading-none">
                    →
                  </span>
                )}
              </LiquidGlassButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
