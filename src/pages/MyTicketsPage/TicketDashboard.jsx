import { useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import { getDemoTickets } from '../../services/mockTicketService.js';

const filters = [
  { id: 'upcoming', label: 'Sắp diễn ra', statuses: ['VALID'] },
  { id: 'used', label: 'Đã sử dụng', statuses: ['USED'] },
  { id: 'inactive', label: 'Đã hủy / Hết hạn', statuses: ['CANCELLED', 'EXPIRED'] },
  { id: 'all', label: 'Tất cả', statuses: ['VALID', 'USED', 'CANCELLED', 'EXPIRED'] },
];

const statusLabel = {
  VALID: 'Còn hiệu lực',
  USED: 'Đã sử dụng',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Đã hết hạn',
};

const statusStyle = {
  VALID: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  USED: 'border-slate-200 bg-slate-100 text-slate-700',
  CANCELLED: 'border-rose-200 bg-rose-50 text-rose-800',
  EXPIRED: 'border-amber-200 bg-amber-50 text-amber-800',
};

function formatDate(value, options = {}) {
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
    ...options,
  }).format(new Date(value));
}

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('vi-VN');
}

function TicketCard({ ticket, onOpen }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showTime = new Date(ticket.show.startTime);
  return (
    <article className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-[0_8px_28px_rgba(36,39,44,0.06)] transition-shadow hover:shadow-[0_14px_34px_rgba(36,39,44,0.10)]">
      <div className="grid min-w-0 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="relative min-h-[180px] overflow-hidden bg-gradient-to-br from-[#521B30] via-[#A9364E] to-[#E87855] md:min-h-full">
          {!imageFailed && (
            <img
              src={ticket.event.thumbnailUrl}
              alt={`Ảnh ${ticket.event.title}`}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/75 via-transparent to-[#111827]/10" />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
              confirmation_number
            </Icon>
            Vé minh họa
          </span>
        </div>

        <div className="min-w-0 p-4 sm:p-5 lg:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle[ticket.status]}`}>
              {statusLabel[ticket.status]}
            </span>
            <span className="font-mono text-xs font-semibold tracking-wide text-[#68727C]">
              {ticket.ticketCode}
            </span>
          </div>

          <h2 className="mt-3 break-words text-lg font-bold leading-snug text-[#20252B] sm:text-xl">
            {ticket.event.title}
          </h2>

          <div className="mt-4 grid gap-3 border-y border-[#EEEAE2] py-4 sm:grid-cols-2">
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAE8E1] text-[#A93624]">
                <Icon className="material-symbols-outlined" aria-hidden="true">calendar_month</Icon>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#68727C]">Thời gian</p>
                <p className="mt-1 text-sm font-semibold text-[#20252B]">
                  {formatDate(ticket.show.startTime, { weekday: 'short' })}
                </p>
                <p className="text-sm text-[#68727C]">
                  {showTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' })}
                </p>
              </div>
            </div>
            <div className="flex min-w-0 items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F2F3F1] text-[#59645D]">
                <Icon className="material-symbols-outlined" aria-hidden="true">location_on</Icon>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#68727C]">Địa điểm</p>
                <p className="mt-1 break-words text-sm font-semibold text-[#20252B]">{ticket.show.venue.name}</p>
                <p className="text-sm text-[#68727C]">{ticket.show.venue.city}</p>
              </div>
            </div>
            <div className="flex min-w-0 items-start gap-3 sm:col-span-2">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5F0E6] text-[#8B6A2B]">
                <Icon className="material-symbols-outlined" aria-hidden="true">sell</Icon>
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#68727C]">Loại vé</p>
                <p className="mt-1 text-sm font-semibold text-[#20252B]">{ticket.ticketType.name}</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="min-w-0 text-sm text-[#68727C]">
              Người tham dự: <span className="font-semibold text-[#20252B]">{ticket.holderName}</span>
            </p>
            <Button
              type="button"
              onClick={() => onOpen(ticket)}
              className="vv-cta-text inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#C94932] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#A93624] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624] sm:w-auto"
            >
              <Icon className="material-symbols-outlined text-[19px]" aria-hidden="true">qr_code_2</Icon>
              Xem mã QR
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function TicketDashboard() {
  const controller = usePageController();
  const tickets = useMemo(() => getDemoTickets(), []);
  const [activeFilter, setActiveFilter] = useState('upcoming');
  const [query, setQuery] = useState('');
  const filter = filters.find(({ id }) => id === activeFilter) ?? filters[0];
  const filteredTickets = tickets.filter((ticket) => {
    if (!filter.statuses.includes(ticket.status)) return false;
    const search = normalize(query.trim());
    return (
      !search ||
      normalize(ticket.ticketCode).includes(search) ||
      normalize(ticket.event.title).includes(search) ||
      normalize(ticket.ticketType.name).includes(search) ||
      normalize(ticket.holderName).includes(search)
    );
  });

  return (
    <section className="min-w-0 lg:col-span-12" aria-labelledby="tickets-title">
      <div className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-7 lg:p-8">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Tài khoản</p>
            <h2 id="tickets-title" className="mt-2 text-2xl font-extrabold tracking-tight text-[#20252B] sm:text-3xl">
              Vé của tôi
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#68727C] sm:text-base">
              Xem thông tin vé, suất diễn và trạng thái sử dụng.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { icon: 'event_upcoming', label: 'Sắp diễn ra', count: tickets.filter((item) => item.status === 'VALID').length, tone: 'bg-[#FAE8E1] text-[#A93624]' },
              { icon: 'task_alt', label: 'Đã dùng', count: tickets.filter((item) => item.status === 'USED').length, tone: 'bg-emerald-50 text-emerald-800' },
              { icon: 'history', label: 'Đã kết thúc', count: tickets.filter((item) => ['CANCELLED', 'EXPIRED'].includes(item.status)).length, tone: 'bg-[#F2F3F1] text-[#59645D]' },
            ].map((item) => (
              <div key={item.label} className="min-w-[90px] rounded-2xl border border-[#EEEAE2] bg-[#FCFBF9] px-3 py-3 text-center sm:min-w-[112px] sm:px-4">
                <span className={`mx-auto flex h-8 w-8 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">{item.icon}</Icon>
                </span>
                <span className="mt-2 block text-xl font-extrabold text-[#20252B]">{item.count.toString().padStart(2, '0')}</span>
                <span className="mt-0.5 block text-[11px] font-medium leading-4 text-[#68727C] sm:text-xs">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#F0D7A0] bg-[#FFF8E9] px-4 py-3.5 text-sm leading-6 text-[#634B1D]" role="note">
          <Icon className="mt-0.5 shrink-0 text-[20px]" aria-hidden="true">info</Icon>
          <p><strong className="font-bold">Dữ liệu minh họa.</strong> Đây không phải vé đã mua, không gắn với giao dịch thật và không thể dùng để vào sự kiện. Vé thật sẽ được tải từ tài khoản sau khi có Backend.</p>
        </div>

        <div className="mt-6 flex flex-col gap-4">
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lọc vé theo trạng thái">
            {filters.map((item) => {
              const count = tickets.filter((ticket) => item.statuses.includes(ticket.status)).length;
              const selected = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`ticket-filter-${item.id}`}
                  aria-selected={selected}
                  aria-controls="ticket-list"
                  onClick={() => setActiveFilter(item.id)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624] ${selected ? 'border-[#C94932] bg-[#FAE8E1] text-[#A93624]' : 'border-[#E7E2D8] bg-white text-[#68727C] hover:border-[#D8CFC0] hover:bg-[#FCFBF9]'}`}
                >
                  {item.label}
                  <span className={`rounded-full px-2 py-0.5 text-xs ${selected ? 'bg-white text-[#A93624]' : 'bg-[#F2F0EB] text-[#68727C]'}`}>{count}</span>
                </button>
              );
            })}
          </div>

          <label className="relative block w-full xl:ml-auto xl:max-w-sm">
            <span className="sr-only">Tìm vé theo mã, sự kiện, loại vé hoặc người tham dự</span>
            <Icon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-[#7A858D]" aria-hidden="true">search</Icon>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm tên sự kiện hoặc mã vé"
              className="min-h-11 w-full rounded-xl border border-[#E1DDD4] bg-[#FCFBF9] py-2.5 pl-11 pr-4 text-sm text-[#20252B] placeholder:text-[#8B949B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15"
            />
          </label>
        </div>

        <div id="ticket-list" role="tabpanel" aria-labelledby={`ticket-filter-${activeFilter}`} className="mt-5 space-y-4">
          {filteredTickets.length ? filteredTickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} onOpen={controller.openTicket} />
          )) : (
            <div className="rounded-2xl border border-dashed border-[#D8D2C8] bg-[#FCFBF9] px-5 py-12 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F0EB] text-[#68727C]">
                <Icon className="material-symbols-outlined text-[24px]" aria-hidden="true">confirmation_number</Icon>
              </span>
              <h3 className="mt-4 text-base font-bold text-[#20252B]">Không tìm thấy vé phù hợp</h3>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-[#68727C]">
                Thử đổi từ khóa hoặc chọn bộ lọc trạng thái khác.
              </p>
              {(query || activeFilter !== 'all') && (
                <Button
                  type="button"
                  onClick={() => { setQuery(''); setActiveFilter('all'); }}
                  className="mt-4 rounded-xl px-4 py-2 text-sm font-semibold text-[#A93624] hover:bg-[#FAE8E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#A93624]"
                >
                  Xem tất cả vé
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
