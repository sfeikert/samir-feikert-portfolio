import AboutOverlay from './AboutOverlay.jsx';
import MinimalFooter from './MinimalFooter.jsx';
import PortfolioHeader from './PortfolioHeader.jsx';

export default function AboutPageShell({ identity }) {
  return (
    <>
      <PortfolioHeader identity={identity} activeView="about" />
      <main id="main-content">
        <AboutOverlay identity={identity} />
      </main>
      <MinimalFooter />
    </>
  );
}
