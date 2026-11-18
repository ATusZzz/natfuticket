import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import { formatVND } from '../../utils/classes.js';
import { findBookableShow, formatShowTime } from '../../utils/eventDetails.js';

export default function EventHero({ event }) {
  const [now, setNow] = useState(() => Date.now());
  const eventEndsAt = Date.parse(event.endDate);
  const ended = event.status === 'COMPLETED' || (Number.isFinite(eventEndsAt) && eventEndsAt <= now);
  const show = event.shows.find((item) => item.status !== 'COMPLETED' && new Date(item.endTime).getTime() > now) ?? event.shows.at(-1);

  useEffect(() => {
    if (!Number.isFinite(eventEndsAt) || eventEndsAt <= now) return;
    const delay = Math.min(Math.max(eventEndsAt - Date.now(), 0), 2_147_483_647);
    const timeout = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timeout);
  }, [eventEndsAt, now]);

  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const bookableShow = findBookableShow(event, now);
  const show =
    bookableShow ??
    event.shows.find(
      (item) => !['CANCELLED', 'COMPLETED'].includes(item.status) && Date.parse(item.endTime) > now,
    ) ??
    event.shows.at(-1);
  const image = event.images.find((item) => item.type === 'BANNER')?.url || event.thumbnailUrl;
  const prices = show?.ticketTypes.map((ticket) => ticket.price) ?? [];
  const price = prices.length ? Math.min(...prices) : null;
  const facts = [
    { icon: 'calendar_month', label: 'Thời gian', value: formatShowTime(show?.startTime || event.startDate) },
    { icon: 'location_on', label: 'Địa điểm', value: show?.venue.name || 'Chưa công bố' },
    {
      icon: 'confirmation_number',
      label: 'Giá từ',
      value: price == null ? 'Chưa công bố' : price === 0 ? 'Miễn phí' : formatVND(price),
    },
  ];

  return (
    <section className="border-b border-[#E2DED5] bg-white" aria-labelledby="event-title">
      <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-12">
        <div className="aspect-[4/3] overflow-hidden rounded-[24px] border border-[#E2DED5] bg-[#F0EEE8]">
          {image ? (
            <img src={image} alt={'Hình ảnh sự kiện ' + event.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[#899199]">
              <Icon className="material-symbols-outlined text-5xl" aria-hidden="true">
                image
              </Icon>
            </div>
          )}
        </div>
        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-[#FAE8E1] px-3 py-1.5 text-[#A93624]">
              {event.category.name}
            </span>
            {event.status === 'COMPLETED' && (
              <span className="rounded-full bg-[#F0EEE8] px-3 py-1.5 text-[#68727C]">Đã kết thúc</span>
            )}
          </div>
          <h1
            id="event-title"
            className="break-words text-3xl font-extrabold leading-tight tracking-tight text-[#20252B] sm:text-4xl"
          >
            {event.title}
          </h1>
          <dl className="space-y-4" data-testid="event-hero-facts">
            {facts.map((fact) => (
              <div key={fact.label} className="flex items-start gap-3">
                <Icon
                  className="material-symbols-outlined mt-0.5 shrink-0 text-xl text-[#C94932]"
                  aria-hidden="true"
                >
                  {fact.icon}
                </Icon>
                <div className="min-w-0">
                  <dt className="text-xs text-[#68727C]">{fact.label}</dt>
                  <dd className="mt-1 break-words text-sm font-semibold text-[#20252B]">{fact.value}</dd>
                </div>
              </div>
            ))}
          </dl>
          {event.shows.length > 0 && (
            <button type="button" disabled={ended} className="vv-cta-text inline-flex items-center gap-2 rounded-full bg-[#C94932] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#899199] disabled:hover:bg-[#899199]">
              <Icon className="material-symbols-outlined text-lg" aria-hidden="true">confirmation_number</Icon>
              Mua vé ngay
            </button>
            <div className="space-y-2">
              <button
                type="button"
                disabled={!bookableShow}
                aria-describedby={!bookableShow ? 'event-booking-status' : undefined}
                onClick={() => navigate('/thanh-toan?slug=' + encodeURIComponent(event.slug))}
                className="disabled:cursor-not-allowed disabled:bg-[#899199] vv-cta-text inline-flex items-center gap-2 rounded-full bg-[#C94932] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] focus-visible:ring-offset-2"
              >
                <Icon className="material-symbols-outlined text-lg" aria-hidden="true">
                  confirmation_number
                </Icon>
                Mua vé ngay
              </button>
              {!bookableShow && (
                <p id="event-booking-status" className="text-sm font-semibold text-[#68727C]">
                  Đã đóng bán
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
