import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import HeroBanner from './HeroBanner.jsx';
import CategoryFilters from './CategoryFilters.jsx';
import FeaturedEvents from './FeaturedEvents.jsx';
import UpcomingEvents from './UpcomingEvents.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/trang_chu.css?inline';

export default function HomePage() {
  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="trang_chu" />
      <main className={'min-h-screen w-full bg-[#F6F4EF] pt-[72px]'}>
        <div className={'flex flex-col w-full'}>
          {'\n'}
          {'\n'}
          <HeroBanner />
          {'\n'}
          {'\n'}
          <CategoryFilters />
          {'\n'}
          {'\n'}
          <FeaturedEvents />
          {'\n'}
          {'\n'}
          <UpcomingEvents />
          {'\n'}
        </div>
      </main>
      <Footer variant="trang_chu" />
    </PageShell>
  );
}
