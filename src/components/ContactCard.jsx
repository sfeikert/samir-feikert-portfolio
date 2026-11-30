import { useRef, useState } from 'react';

function MailIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="w-4 h-4"
    >
      <rect x="3" y="5" width="18" height="14" />
      <path d="M3 6.5L12 13l9-6.5" />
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
      strokeLinecap="square"
      strokeLinejoin="miter"
      className="w-4 h-4"
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="4.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className="w-4 h-4"
    >
      <path d="M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11z" />
      <circle cx="12" cy="10" r="2" />
    </svg>
  );
}

const INPUT_CLASS =
  'w-full rounded-none border border-ink/20 bg-white px-3 py-2.5 font-sans text-sm text-ink placeholder:text-ink-muted/60 focus-visible:outline-none focus-visible:border-ink transition-colors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactCard({
  email = 'mail@samirfeikert.com',
  instagram = { handle: '@samirfeikert', url: 'https://www.instagram.com/samirfeikert/' },
  location = 'Düsseldorf',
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
    <div className="relative grid w-full border border-ink/15 bg-white md:grid-cols-2 lg:grid-cols-3">
      {/* Left: Editorial Copy & 3 Direct Contact Tiles (Zero Phone / Street) */}
      <div className="flex flex-col justify-between px-5 py-7 sm:px-8 sm:py-9 lg:col-span-2">
        <div className="space-y-4">
          <h3 className="font-display font-medium uppercase text-2xl sm:text-3xl lg:text-4xl leading-[1.08] tracking-[-0.015em] text-ink">
            Anfrage
          </h3>
          <p className="max-w-xl font-sans text-sm sm:text-base leading-[1.55] text-ink-muted">
            Für Auftragsarbeiten oder freie Projekte schreibe mir gerne über das Formular oder
            direkt per E-Mail.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href={`mailto:${email}`}
            onClick={handleCopyEmail}
            className="group flex items-center gap-3 py-2 text-ink hover:opacity-80 transition-opacity"
          >
            <div className="shrink-0 bg-ink-tint border border-ink/10 p-3 text-ink">
              <MailIcon />
            </div>
            <div className="min-w-0">
              <p className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink">
                E-Mail {copied && <span className="text-ink-muted normal-case font-normal">· Kopiert</span>}
              </p>
              <p className="font-sans text-xs text-ink-muted truncate underline underline-offset-4 group-hover:text-ink transition-colors">
                {email}
              </p>
            </div>
          </a>

          <a
            href={instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Instagram ${instagram.handle}`}
            className="group flex items-center gap-3 py-2 text-ink hover:opacity-80 transition-opacity"
          >
            <div className="shrink-0 bg-ink-tint border border-ink/10 p-3 text-ink">
              <InstagramIcon />
            </div>
            <div className="min-w-0">
              <p className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink">
                Instagram
              </p>
              <p className="font-sans text-xs text-ink-muted truncate underline underline-offset-4 group-hover:text-ink transition-colors">
                {instagram.handle}
              </p>
            </div>
          </a>

          <div className="flex items-center gap-3 py-2 text-ink sm:col-span-2 lg:col-span-1">
            <div className="shrink-0 bg-ink-tint border border-ink/10 p-3 text-ink">
              <MapPinIcon />
            </div>
            <div className="min-w-0">
              <p className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink">
                Standort
              </p>
              <p className="font-sans text-xs text-ink-muted truncate">{location}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Monochrome Inquiry Form Panel */}
      <div className="flex items-center border-t border-ink/15 bg-ink-tint p-5 sm:p-7 md:col-span-1 md:border-t-0 md:border-l">
        {status === 'success' ? (
          <div className="w-full space-y-4 py-4" aria-live="polite">
            <p className="font-display font-medium uppercase text-sm tracking-[0.02em] text-ink">
              Anfrage gesendet
            </p>
            <p className="font-sans text-sm leading-relaxed text-ink-muted">
              Danke für deine Nachricht — sie ist direkt bei mir eingegangen und ich melde mich
              zeitnah zurück.
            </p>
            <button
              type="button"
              onClick={() => {
                mountedAtRef.current = Date.now();
                setStatus('idle');
              }}
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 border border-ink bg-white text-ink hover:bg-ink hover:text-white font-sans text-xs uppercase tracking-[0.06em] rounded-none transition-colors cursor-pointer"
            >
              Weitere Nachricht schreiben
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="w-full space-y-3.5">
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
                className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink"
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
                className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink"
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
                className="font-sans font-medium text-xs uppercase tracking-[0.04em] text-ink"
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
                className={`${INPUT_CLASS} min-h-[96px] resize-y`}
              />
            </div>

            {status === 'error' && errorText && (
              <div role="alert" className="space-y-1.5 border border-ink/20 bg-white p-3 text-xs text-ink">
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

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full inline-flex items-center justify-center min-h-[44px] px-5 py-3 bg-ink text-white border border-ink hover:bg-white hover:text-ink disabled:opacity-50 font-sans text-xs uppercase tracking-[0.08em] rounded-none transition-colors cursor-pointer"
            >
              {status === 'submitting' ? 'Wird gesendet…' : 'Anfrage senden'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
