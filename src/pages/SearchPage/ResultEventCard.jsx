import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';

export default function ResultEventCard({ event }) {
  return (
    <article
      className="group min-w-0 overflow-hidden rounded-[20px] border border-[#E2DED5] bg-white shadow-[0_8px_24px_rgba(32,37,43,0.045)] transition duration-300 hover:-translate-y-1 hover:border-[#C94932]/40 hover:shadow-[0_18px_38px_rgba(32,37,43,0.12)]"
      data-testid="event-result"
      data-event-id={event.id}
      data-event-slug={event.slug}
      data-categories={event.categories.join(' ')}
    >
      <AppLink
        to={`/chi-tiet-su-kien?slug=${encodeURIComponent(event.slug)}`}
        state={{ eventPreview: event }}
        aria-label={`Xem chi tiết ${event.title}`}
        className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C94932]"
      >
        {/* Ảnh bìa – tỉ lệ 16:10 đồng nhất với EventPreviewCard trang chủ */}
        <div className="relative aspect-[16/10] overflow-hidden bg-[#F0EEE8]">
          {event.image ? (
            <img
              src={event.image}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[#899199]">
              <Icon className="material-symbols-outlined text-[36px]" aria-hidden="true">
                image
              </Icon>
            </div>
          )}
        </div>

        {/* Nội dung card */}
        <div className="flex h-full min-h-44 flex-col gap-3 p-4 sm:p-[18px]">
          <div className="min-w-0 flex-1">
            {/* Ngày giờ */}
            <p className="flex items-center gap-2 text-xs font-medium text-[#68727C]">
              <Icon className="material-symbols-outlined text-base text-[#C94932]" aria-hidden="true">
                calendar_month
              </Icon>
              <time dateTime={event.startsAt}>
                {formatEventDate(event.date)}
                {event.time ? ` · ${event.time}` : ''}
              </time>
            </p>

            {/* Tên sự kiện */}
            <h3 className="mt-2 line-clamp-2 min-h-12 text-base font-bold leading-6 text-[#20252B] transition-colors group-hover:text-[#A93624]">
              {event.title}
            </h3>

            {/* Địa điểm */}
            <p className="mt-2 flex items-center gap-2 truncate text-sm text-[#68727C]">
              <Icon
                className="material-symbols-outlined shrink-0 text-base text-[#C94932]"
                aria-hidden="true"
              >
                location_on
              </Icon>
              <span className="truncate">{event.venue}</span>
            </p>
          </div>

          {/* Giá vé + CTA */}
          <div className="flex items-end justify-between gap-3 border-t border-[#EAE6DE] pt-3">
            <div>
              <span className="block text-xs text-[#68727C]">
                {event.price == null || event.price === 0 ? 'Giá vé' : 'Giá từ'}
              </span>
              <span className="font-bold text-[#A93624]">
                {event.price == null
                  ? 'Chưa công bố'
                  : event.price === 0
                    ? 'Miễn phí'
                    : formatVND(event.price)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#C94932]">
              Chi tiết{' '}
              <Icon className="material-symbols-outlined text-lg" aria-hidden="true">
                arrow_forward
              </Icon>
            </span>
          </div>
        </div>
      </AppLink>
    </article>
  );
}
