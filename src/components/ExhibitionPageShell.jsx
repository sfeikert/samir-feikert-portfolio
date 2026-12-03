import ExhibitionOverlay from './ExhibitionOverlay.jsx';
import FloatingInquiryButton from './FloatingInquiryButton.jsx';
import MinimalFooter from './MinimalFooter.jsx';
import PortfolioHeader from './PortfolioHeader.jsx';

export default function ExhibitionPageShell({ identity, exhibitionItems }) {
  return (
    <>
      <PortfolioHeader identity={identity} activeView="exhibition" />
      <main id="main-content">
        <ExhibitionOverlay items={exhibitionItems} />
      </main>
      <FloatingInquiryButton scrollThreshold={240} />
      <MinimalFooter />
    </>
  );
}
