import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import EventItemCard from '../../components/common/EventItemCard.jsx';
import useHomeEvents from '../../hooks/useHomeEvents.js';

export default function UpcomingEvents() {
  const { events, loading, error } = useHomeEvents('upcoming=true');

  return (
    <section className="w-full border-y border-[#E2DED5] bg-[#F0EEE8] py-12" aria-labelledby="more-events-title">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#A93624]">Lịch hẹn sắp tới</p>
            <h2 id="more-events-title" className="text-2xl font-bold tracking-tight text-[#20252B] sm:text-3xl">
              Sự kiện sắp tới
            </h2>
          </div>
          <AppLink
            to="/tim-kiem-su-kien?upcoming=true"
            className="inline-flex items-center gap-2 rounded-full border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#414A52] transition hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
          >
            Xem tất cả <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
          </AppLink>
        </div>
        {loading ? (
          <p role="status" className="py-8 text-center text-sm text-[#68727C]">Đang tải sự kiện…</p>
        ) : error ? null : events.length === 0 ? (
          <p role="status" className="py-8 text-center text-sm text-[#68727C]">Chưa có sự kiện sắp tới.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {events.map((event) => <EventItemCard key={event.id} event={event} />)}
          </div>
        )}
      </div>
    </section>
  );
}
