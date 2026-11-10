import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import EventHeroFacts from './EventHeroFacts.jsx';

export default function EventHeroDetails({ event, canPurchase }) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141b2b]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur">
        <Icon className="material-symbols-outlined text-base" aria-hidden="true">local_activity</Icon>
        {event.badge || 'Sự kiện'}
      </div>
      <div className="space-y-3">
        {event.headline && (
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">{event.headline}</p>
        )}
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
          {event.title}
        </h1>
      </div>
      <EventHeroFacts event={event} />
      {canPurchase ? (
        <div className="flex justify-center pt-1">
          <AppLink
            to={`/thanh-toan?event=${encodeURIComponent(event.id)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-secondary-container px-8 py-3.5 font-bold text-white shadow-lg shadow-[#ff5733]/30 transition hover:-translate-y-0.5 hover:bg-[#ea4a27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Icon className="material-symbols-outlined text-xl" aria-hidden="true">confirmation_number</Icon>
            Chọn vé trong demo
          </AppLink>
        </div>
      ) : (
        <p role="status" className="mx-auto max-w-xl rounded-xl border border-white/10 bg-[#0c1322]/80 px-4 py-3 text-sm text-on-surface-variant">
          {event.startsAt
            ? 'Thông tin đặt vé chưa có trên trang này.'
            : 'Bản demo hiện có thông tin giới thiệu cho sự kiện này, nhưng chưa có dữ liệu hạng vé để tiếp tục.'}
        </p>
      )}
    </div>
  );
}
