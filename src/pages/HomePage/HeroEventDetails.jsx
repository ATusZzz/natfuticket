import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';

export default function HeroEventDetails({ event }) {
  return (
    <div className="max-w-4xl mx-auto space-y-space-md text-white text-center animate-[banner-reveal_450ms_ease-out] motion-reduce:animate-none">
      <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-[#FF5E3A]/20 border border-[#FF5E3A]/50 text-[#FF5E3A] shadow-lg shadow-[#FF5E3A]/10">
        <Icon className="material-symbols-outlined text-[16px]">local_fire_department</Icon>
        <span className="font-label-sm text-label-sm uppercase tracking-wider font-bold">{event.badge}</span>
      </div>
      <div className="space-y-space-xs">
        <span className="font-label-lg text-label-lg text-primary tracking-widest block font-bold uppercase">
          {event.headline}
        </span>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight max-w-3xl mx-auto leading-tight drop-shadow-md">
          {event.title}
        </h1>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-space-md text-[#CBD5E1] font-body-md text-body-md pt-space-xs">
        <div className="flex items-center gap-space-xs">
          <Icon className="material-symbols-outlined text-[#FF5E3A] text-[20px]">calendar_today</Icon>
          <span className="text-white font-semibold">
            {formatEventDate(event.date)} - {event.time}
          </span>
        </div>
        <span className="hidden sm:inline text-[#475569]">•</span>
        <div className="flex items-center gap-space-xs">
          <Icon className="material-symbols-outlined text-primary text-[20px]">stadium</Icon>
          <span>{event.venue}</span>
        </div>
        <span className="hidden sm:inline text-[#475569]">•</span>
        <div className="flex items-center gap-space-xs">
          <Icon className="material-symbols-outlined text-[#FF5E3A] text-[20px]">confirmation_number</Icon>
          <span>
            Giá từ:{' '}
            <strong className="font-headline-sm text-headline-sm ml-1 text-[#FF8566]">
              {formatVND(event.price)}
            </strong>
          </span>
        </div>
      </div>
      <div className="pt-space-md flex items-center justify-center">
        <AppLink
          to={`/chi-tiet-su-kien?event=${event.id}`}
          className="group relative inline-flex items-center justify-center gap-space-xs px-space-xl py-3 rounded-lg bg-[#FF5E3A] hover:bg-[#E04D2B] text-white font-label-lg text-label-lg shadow-lg shadow-[#FF5E3A]/30 transition-all active:scale-95"
        >
          <Icon className="material-symbols-outlined text-[20px]">shopping_bag</Icon>
          <span>Mua Vé Ngay</span>
          <Icon className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-1">
            arrow_forward
          </Icon>
        </AppLink>
      </div>
    </div>
  );
}
