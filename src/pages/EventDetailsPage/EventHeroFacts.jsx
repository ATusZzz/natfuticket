import Icon from '../../components/common/Icon.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';

export default function EventHeroFacts({ event }) {
  const facts = [
    {
      icon: 'calendar_clock',
      label: 'Thời gian',
      value: `${event.time} · ${formatEventDate(event.date)}`,
      note: event.startsAt ? 'Thời gian bắt đầu suất diễn' : 'Thời gian theo dữ liệu trình diễn',
      color: 'text-secondary-container',
    },
    {
      icon: 'pin_drop',
      label: 'Địa điểm',
      value: event.venue,
      note: 'Thông tin địa điểm sự kiện',
      color: 'text-primary',
    },
    {
      icon: 'confirmation_number',
      label: 'Giá hiển thị',
      value: event.price == null ? 'Chưa công bố' : event.price === 0 ? 'Miễn phí' : `Từ ${formatVND(event.price)}`,
      note: event.startsAt ? 'Giá theo hạng vé trong kết quả' : 'Giá tham khảo từ danh sách demo',
      color: 'text-secondary-container',
    },
  ];

  return (
    <div data-testid="event-hero-facts" className="grid grid-cols-1 gap-3 pt-2 text-left md:grid-cols-3">
      {facts.map((fact) => (
        <article key={fact.label} aria-label={fact.label} className="flex min-w-0 items-start gap-3 rounded-xl border border-[#334155]/60 bg-[#141b2b]/85 p-4 text-on-surface backdrop-blur-md">
          <Icon className={`material-symbols-outlined mt-0.5 shrink-0 text-2xl ${fact.color}`} aria-hidden="true">{fact.icon}</Icon>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-xs uppercase tracking-wide text-on-surface-variant">{fact.label}</p>
            <p className="break-words text-sm font-bold text-white sm:text-base">{fact.value}</p>
            <p className="text-xs leading-5 text-on-surface-variant">{fact.note}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
