import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import EventItemCard from '../../components/common/EventItemCard.jsx';
import useHomeEvents from '../../hooks/useHomeEvents.js';

export default function FeaturedEvents() {
  const { events, loading, error, retry } = useHomeEvents('featured=true&upcoming=true');

  return (
    <section className="mx-auto w-full max-w-7xl px-4 pb-12 pt-14 lg:px-8" aria-labelledby="featured-events-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#C94932]">
            <Icon className="material-symbols-outlined text-xl" aria-hidden="true">stars</Icon>
            <span className="text-xs font-bold uppercase tracking-[0.16em]">Gợi ý khám phá</span>
          </div>
          <h2 id="featured-events-title" className="text-2xl font-bold tracking-tight text-[#20252B] sm:text-3xl">
            Sự kiện nổi bật
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-[#68727C]">
            Những sự kiện nổi bật sắp diễn ra, được chọn để bạn khám phá.
          </p>
        </div>
        <AppLink
          to="/tim-kiem-su-kien?featured=true&upcoming=true"
          className="inline-flex items-center gap-2 rounded-full border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#414A52] transition hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
        >
          Xem tất cả <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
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
        <p role="status" className="py-8 text-center text-sm text-[#68727C]">Chưa có sự kiện nổi bật sắp diễn ra.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {events.map((event) => <EventItemCard key={event.id} event={event} />)}
        </div>
      )}
    </section>
  );
}
