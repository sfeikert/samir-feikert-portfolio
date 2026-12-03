import SamirWordmark from './SamirWordmark.jsx';
import LiquidGlassButton from './ui/LiquidGlassButton.jsx';

export default function PortfolioHeader({ identity, activeView = 'work' }) {
  const handleWorkWordmarkClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const wordmarkLink =
    activeView === 'work' ? (
      <a
        href="#top"
        onClick={handleWorkWordmarkClick}
        aria-label={identity.name}
        className="sf-wordmark-link block w-full text-ink"
      >
        <SamirWordmark className="block w-full h-auto" />
        <span className="sr-only">{identity.name}</span>
      </a>
    ) : (
      <a
        href="/"
        aria-label={identity.name}
        className="sf-wordmark-link block w-full text-ink"
      >
        <SamirWordmark className="block w-full h-auto" />
        <span className="sr-only">{identity.name}</span>
      </a>
    );

  return (
    <header id="top" className="relative z-20 w-full px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4">
      {activeView === 'work' ? (
        <h1 className="m-0 w-full">{wordmarkLink}</h1>
      ) : (
        <div className="m-0 w-full">{wordmarkLink}</div>
      )}

      <nav
        aria-label="Hauptnavigation"
        className="relative z-10 mt-1.5 sm:-mt-1 lg:-mt-3.5 pb-3.5 sm:pb-4 border-b border-ink/15 flex items-center justify-between gap-2"
      >
        <div className="flex items-center gap-2 sm:gap-2.5">
          <LiquidGlassButton
            size="nav"
            href="/"
            aria-current={activeView === 'work' ? 'page' : undefined}
            className={activeView === 'work' ? 'font-medium ring-1 ring-ink/25' : ''}
          >
            Work
          </LiquidGlassButton>
          <LiquidGlassButton
            size="nav"
            href="/exhibition"
            aria-current={activeView === 'exhibition' ? 'page' : undefined}
            className={activeView === 'exhibition' ? 'font-medium ring-1 ring-ink/25' : ''}
          >
            Exhibition
          </LiquidGlassButton>
          <LiquidGlassButton
            size="nav"
            href="/about"
            aria-current={activeView === 'about' ? 'page' : undefined}
            className={activeView === 'about' ? 'font-medium ring-1 ring-ink/25' : ''}
          >
            About
          </LiquidGlassButton>
        </div>
      </nav>
    </header>
  );
}
