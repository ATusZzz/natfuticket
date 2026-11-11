import { useLayoutEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useEventDetail from '../../hooks/useEventDetail.js';
import EventHero from './EventHero.jsx';
import EventInformation from './EventInformation.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/chi_tiet_su_kien.css?inline';

export default function EventDetailsPage() {
  const [params] = useSearchParams();
  const slug = params.get('slug');
  const { event, loading, notFound } = useEventDetail(slug);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="chi_tiet_su_kien" />
      <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px] text-[#20252B]">
        {loading ? (
          <p role="status" className="px-4 py-20 text-center text-sm text-[#68727C]">Đang tải sự kiện…</p>
        ) : notFound ? (
          <div className="mx-auto max-w-2xl px-4 py-24 text-center">
            <Icon className="material-symbols-outlined text-5xl text-[#C94932]" aria-hidden="true">event_busy</Icon>
            <h1 className="mt-4 text-2xl font-bold">Không tìm thấy sự kiện</h1>
            <AppLink to="/tim-kiem-su-kien" className="vv-cta-text mt-6 inline-flex rounded-full bg-[#C94932] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A93624]">Khám phá sự kiện</AppLink>
          </div>
        ) : event ? (
          <>
            <div className="border-b border-[#E2DED5] bg-white">
              <nav aria-label="Đường dẫn sự kiện" className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-3 text-xs text-[#68727C] lg:px-8">
                <AppLink to="/home" className="hover:text-[#A93624]">Trang chủ</AppLink>
                <Icon className="material-symbols-outlined text-sm" aria-hidden="true">chevron_right</Icon>
                <AppLink to={'/tim-kiem-su-kien?category=' + encodeURIComponent(event.category.slug)} className="hover:text-[#A93624]">{event.category.name}</AppLink>
                <Icon className="material-symbols-outlined text-sm" aria-hidden="true">chevron_right</Icon>
                <span className="font-semibold text-[#20252B]">{event.title}</span>
              </nav>
            </div>
            <EventHero event={event} />
            <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 lg:px-8 lg:py-10" data-testid="event-information">
              <EventInformation event={event} />
            </div>
          </>
        ) : null}
      </main>
      <Footer variant="chi_tiet_su_kien" />
    </PageShell>
  );
}
