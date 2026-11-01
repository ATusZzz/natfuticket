import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import EventPreviewCard from '../../components/common/EventPreviewCard.jsx';
import { getPublicEvents } from '../../services/eventCatalog.js';

const featuredEvents = getPublicEvents().filter((event) => event.headline).slice(0, 4);

export default function FeaturedEvents() {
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
            Thông tin trong giao diện hiện là dữ liệu trình diễn; xem trang chi tiết để kiểm tra nội dung có sẵn.
          </p>
        </div>
        <AppLink
          to="/tim-kiem-su-kien"
          className="inline-flex items-center gap-2 rounded-full border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#414A52] transition hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
        >
          Tất cả sự kiện <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
        </AppLink>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {featuredEvents.map((event) => <EventPreviewCard key={event.id} event={event} />)}
      </div>
    </section>
  );
}
