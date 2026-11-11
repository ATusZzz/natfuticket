import AppLink from '../../components/common/AppLink.jsx';
import EventItemCard from '../../components/common/EventItemCard.jsx';
import useHomeEvents from '../../hooks/useHomeEvents.js';

export default function UpcomingEvents() {
  const { events, loading, error, retry } = useHomeEvents('upcoming=true');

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
          <AppLink to="/tim-kiem-su-kien?upcoming=true" className="text-sm font-semibold text-[#A93624] hover:text-[#20252B]">
            Xem tất cả <span aria-hidden="true">→</span>
          </AppLink>
        </div>
        {loading ? (
          <p role="status" className="py-8 text-center text-sm text-[#68727C]">Đang tải sự kiện…</p>
        ) : error ? (
          <div className="space-y-3 py-8 text-center">
            <p role="alert" className="text-sm text-[#A93624]">{error}</p>
            <button type="button" onClick={retry} className="rounded-full bg-[#C94932] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A93624]">Thử lại</button>
          </div>
        ) : events.length === 0 ? (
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
