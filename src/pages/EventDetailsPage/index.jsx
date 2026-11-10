import { useLayoutEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import EventHero from './EventHero.jsx';
import EventInformation from './EventInformation.jsx';
import EventSection from './EventSection.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import { getPublicEventById, getPublicEventDetails } from '../../services/eventCatalog.js';
import { categories } from '../../data/categories.js';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';
import metadata from './metadata.json';
import css from '../../styles/generated/chi_tiet_su_kien.css?inline';

export default function EventDetailsPage() {
  const [searchParams] = useSearchParams();
  const { state } = useLocation();
  const requestedId = searchParams.get('event');
  const slug = searchParams.get('slug');
  const preview = slug && state?.eventPreview?.slug === slug ? state.eventPreview : null;
  const event = slug ? preview : getPublicEventById(requestedId || 'anh-trai');
  const details = event && !preview ? getPublicEventDetails(event.id) : null;
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [requestedId, slug]);

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="chi_tiet_su_kien" />
      <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px] text-[#20252B]">
        {event ? (
          <>
            <div className="w-full border-b border-[#334155]/40 bg-[#141b2b]/60">
              <nav aria-label="Đường dẫn sự kiện" className="mx-auto flex max-w-5xl items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-3 text-xs text-on-surface-variant lg:px-8">
                <AppLink to="/" className="flex items-center gap-1 hover:text-primary">
                  <Icon className="material-symbols-outlined text-base" aria-hidden="true">home</Icon>Trang chủ
                </AppLink>
                <Icon className="material-symbols-outlined text-sm" aria-hidden="true">chevron_right</Icon>
                <AppLink to={`/tim-kiem-su-kien?category=${event.categories[0] || 'all'}`} className="hover:text-primary">
                  {event.categoryName || categories.find((category) => category.id === event.categories[0])?.label || 'Sự kiện'}
                </AppLink>
                <Icon className="material-symbols-outlined text-sm" aria-hidden="true">chevron_right</Icon>
                <span className="font-semibold text-white">{event.title}</span>
              </nav>
            </div>
            <EventHero event={event} canPurchase={Boolean(details?.tickets?.length)} />
            <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 lg:px-8 lg:py-12" data-testid="event-information">
              {details ? (
                <EventInformation event={{ ...details, eventId: event.id }} />
              ) : (
                <EventSection id="event-demo-information" title="Thông tin sự kiện">
                  <div className="space-y-4">
                    <p className="text-sm leading-6 text-on-surface-variant">
                      {preview
                        ? 'Thông tin hiển thị được lấy từ suất diễn trong kết quả tìm kiếm.'
                        : 'Dữ liệu trình diễn hiện chỉ có các thông tin niêm yết cơ bản cho sự kiện này. Lịch diễn, nội dung giới thiệu và loại vé chưa được khai báo.'}
                    </p>
                    <dl className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-xl border border-[#334155] bg-[#0c1322] p-4">
                        <dt className="text-xs text-on-surface-variant">Ngày và giờ</dt>
                        <dd className="mt-1 text-sm font-semibold text-white">{formatEventDate(event.date)} · {event.time}</dd>
                      </div>
                      <div className="rounded-xl border border-[#334155] bg-[#0c1322] p-4">
                        <dt className="text-xs text-on-surface-variant">Địa điểm</dt>
                        <dd className="mt-1 text-sm font-semibold text-white">{event.venue}</dd>
                      </div>
                      <div className="rounded-xl border border-[#334155] bg-[#0c1322] p-4">
                        <dt className="text-xs text-on-surface-variant">Giá từ</dt>
                        <dd className="mt-1 text-sm font-semibold text-white">{event.price == null ? 'Chưa công bố' : event.price === 0 ? 'Miễn phí' : formatVND(event.price)}</dd>
                      </div>
                    </dl>
                    <AppLink to="/tim-kiem-su-kien" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white">
                      <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</Icon>
                      Quay lại danh sách sự kiện
                    </AppLink>
                  </div>
                </EventSection>
              )}
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-2xl px-4 py-24 text-center">
            <Icon className="material-symbols-outlined text-5xl text-primary" aria-hidden="true">event_busy</Icon>
            <h1 className="mt-4 text-2xl font-bold text-white">{slug ? 'Chưa có thông tin chi tiết' : 'Không tìm thấy sự kiện'}</h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              {slug ? 'Mở sự kiện từ trang Khám phá để xem thông tin của suất diễn.' : 'Sự kiện này không có trong dữ liệu trình diễn hiện tại.'}
            </p>
            <AppLink to="/tim-kiem-su-kien" className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-container">
              Khám phá sự kiện
            </AppLink>
          </div>
        )}
      </main>
      <Footer variant="chi_tiet_su_kien" />
    </PageShell>
  );
}
