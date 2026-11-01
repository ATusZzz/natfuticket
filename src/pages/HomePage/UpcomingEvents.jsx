import AppLink from '../../components/common/AppLink.jsx';
import EventPreviewCard from '../../components/common/EventPreviewCard.jsx';
import { getPublicEvents } from '../../services/eventCatalog.js';

const discoveryEvents = getPublicEvents().filter((event) => !event.headline).slice(0, 4);

export default function UpcomingEvents() {
  return (
    <section className="w-full border-y border-[#E2DED5] bg-[#F0EEE8] py-12" aria-labelledby="more-events-title">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#A93624]">Mở rộng lựa chọn</p>
            <h2 id="more-events-title" className="text-2xl font-bold tracking-tight text-[#20252B] sm:text-3xl">
              Khám phá thêm sự kiện
            </h2>
          </div>
          <AppLink to="/tim-kiem-su-kien" className="text-sm font-semibold text-[#A93624] hover:text-[#20252B]">
            Tìm theo danh mục <span aria-hidden="true">→</span>
          </AppLink>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {discoveryEvents.map((event) => <EventPreviewCard key={event.id} event={event} />)}
        </div>
      </div>
    </section>
  );
}
