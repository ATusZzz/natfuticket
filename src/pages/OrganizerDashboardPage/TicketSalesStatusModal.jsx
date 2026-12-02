import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchTicketSalesStatuses } from '../../services/organizerEvents.js';

const statusMeta = {
  NOT_OPEN: { label: 'Chưa mở bán', className: 'border-[#D5CFC2] bg-[#F0EEE8] text-[#414A52]' },
  OPEN: { label: 'Đang mở bán', className: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
  SOLD_OUT: { label: 'Đã bán hết', className: 'border-amber-300 bg-amber-50 text-amber-900' },
  ENDED: { label: 'Đã kết thúc', className: 'border-slate-300 bg-slate-100 text-slate-700' },
};

const number = (value) => Number(value || 0).toLocaleString('vi-VN');

function formatTime(value) {
  if (!value) return 'Chưa cập nhật';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(date);
}

function ProgressBar({ value, status }) {
  const tone = status === 'SOLD_OUT' ? 'bg-amber-500' : status === 'OPEN' ? 'bg-emerald-600' : 'bg-[#68727C]';
  return <div className="h-2 overflow-hidden rounded-full bg-[#E7E2D8]" aria-label={`Đã bán ${value}%`}>
    <div className={`h-full rounded-full transition-[width] ${tone}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
  </div>;
}

export default function TicketSalesStatusModal({ event, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedShow, setSelectedShow] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');
    setData(null);
    setSelectedShow('all');
    fetchTicketSalesStatuses(event, { signal: controller.signal })
      .then((response) => { if (active) setData(response); })
      .catch((requestError) => {
        if (active && requestError?.name !== 'AbortError') setError(requestError?.message || 'Không thể tải tình trạng bán vé. Vui lòng thử lại.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event]);

  useEffect(() => {
    const onKeyDown = (keyboardEvent) => { if (keyboardEvent.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const totals = useMemo(() => (data?.shows || []).flatMap((show) => show.ticketTypes || []).reduce(
    (summary, ticket) => ({ total: summary.total + Number(ticket.totalQuantity || 0), sold: summary.sold + Number(ticket.soldQuantity || 0), remaining: summary.remaining + Number(ticket.remainingQuantity || 0) }),
    { total: 0, sold: 0, remaining: 0 },
  ), [data]);
  const totalPercentage = totals.total ? Math.round(totals.sold * 100 / totals.total) : 0;

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(mouseEvent) => mouseEvent.target === mouseEvent.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="ticket-sales-status-title" className="fixed bottom-[2vh] left-1/2 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Tình trạng bán vé</p><h2 id="ticket-sales-status-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2></div>
        <Button type="button" onClick={onClose} aria-label="Đóng bảng tình trạng bán vé" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-xs font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-base" aria-hidden="true">close</Icon> Đóng</Button>
      </header>
      <div className="overflow-y-auto p-5 sm:p-6">
        <section className="mb-5 rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-4" aria-label="Tiến độ bán vé tổng">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-lg font-bold text-[#20252B]">Tiến độ bán vé</p><p className="mt-1 text-lg font-semibold text-[#414A52]">{number(totals.sold)} / {number(totals.total)} vé đã bán</p></div><p className="text-2xl font-extrabold text-[#20252B]">{totalPercentage}%</p></div>
          <div className="mt-3"><ProgressBar value={totalPercentage} status="OPEN" /></div>
          <p className="mt-2 text-base font-semibold text-[#276545]">Còn lại {number(totals.remaining)} vé</p>
        </section>
        {loading && <p role="status" className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Đang tải tình trạng bán vé...</p>}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {!loading && !error && !(data?.shows || []).length && <p className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Sự kiện này chưa có suất diễn hoặc loại vé được cấu hình.</p>}
        {!loading && !error && (data?.shows || []).length > 1 && <div className="mb-5 flex flex-wrap gap-2" aria-label="Lọc suất diễn">
          <button type="button" aria-pressed={selectedShow === 'all'} onClick={() => setSelectedShow('all')} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === 'all' ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>Tất cả ({data.shows.length} suất)</button>
          {data.shows.map((show) => <button key={show.showId} type="button" aria-pressed={selectedShow === String(show.showId)} onClick={() => setSelectedShow(String(show.showId))} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === String(show.showId) ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>{show.showName || `Suất ${show.showId}`}</button>)}
        </div>}
        {!loading && !error && (data?.shows || []).filter((show) => selectedShow === 'all' || String(show.showId) === selectedShow).map((show) => <section key={show.showId} className="mb-5 overflow-hidden rounded-2xl border border-[#E2DED5] last:mb-0">
          <div className="border-b border-[#E2DED5] bg-[#F6F4EF] px-4 py-3"><h3 className="text-lg font-bold text-[#20252B]">{show.showName}</h3><p className="mt-1 text-base text-[#68727C]">{show.venueName}</p></div>
          <div className="divide-y divide-[#EDE9E1]">{(show.ticketTypes || []).map((ticket) => {
            const meta = statusMeta[ticket.status] || statusMeta.ENDED;
            return <article key={ticket.ticketTypeId} className="p-4 sm:p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><h4 className="text-lg font-bold text-[#20252B]">{ticket.ticketTypeName}</h4><div className="mt-2 space-y-1 text-base leading-6 text-[#414A52]"><p>Mở bán: <span className="font-semibold">{formatTime(ticket.saleStartAt)}</span></p><p>Kết thúc: <span className="font-semibold">{formatTime(ticket.saleEndAt)}</span></p></div></div><span className={`inline-flex w-fit rounded-full border px-3 py-1 text-sm font-bold ${meta.className}`}>{meta.label}</span></div><div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"><div><div className="mb-2 flex items-center justify-between gap-3 text-base"><span className="font-semibold text-[#20252B]">Đã bán {number(ticket.soldQuantity)} / {number(ticket.totalQuantity)} vé</span><span className="font-bold text-[#20252B]">{ticket.soldPercentage}%</span></div><ProgressBar value={ticket.soldPercentage} status={ticket.status} /></div><p className="self-end text-base font-semibold text-[#276545]">Còn lại {number(ticket.remainingQuantity)} vé</p></div></article>;
          })}</div>
        </section>)}
      </div>
    </section>
  </div>;
}
