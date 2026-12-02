import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchTicketQuantities } from '../../services/organizerEvents.js';

const number = (value) => Number(value || 0).toLocaleString('vi-VN');
const percent = (sold, total) => total > 0 ? Math.min(100, Math.max(0, (sold / total) * 100)) : 0;
const percentLabel = (value) => `${Number(value.toFixed(1)).toLocaleString('vi-VN')}%`;
const emptyTotals = () => ({ total: 0, sold: 0, held: 0, available: 0 });
const sumTickets = (tickets) => tickets.reduce((sum, ticket) => ({
  total: sum.total + Number(ticket.totalQuantity || 0),
  sold: sum.sold + Number(ticket.soldQuantity || 0),
  held: sum.held + Number(ticket.heldQuantity || 0),
  available: sum.available + Number(ticket.availableQuantity || 0),
}), emptyTotals());

function formatShowStart(value) {
  if (!value) return 'Chưa thiết lập thời gian';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

function Progress({ sold, total, label, className = '' }) {
  const value = percent(sold, total);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Number(value.toFixed(1))} className={`h-2 overflow-hidden rounded-full bg-[#E2DED5] ${className}`}>
      <div className="h-full rounded-full bg-[#C85C45]" style={{ width: `${value}%` }} />
    </div>
  );
}

export default function TicketQuantityModal({ event, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedShow, setSelectedShow] = useState('all');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true); setError(''); setData(null); setSelectedShow('all');
    fetchTicketQuantities(event, { signal: controller.signal })
      .then((response) => { if (active) setData(response); })
      .catch((requestError) => {
        if (active && requestError?.name !== 'AbortError') setError(requestError?.message || 'Không thể tải số liệu vé. Vui lòng thử lại.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event]);

  useEffect(() => {
    const onKeyDown = (keyboardEvent) => { if (keyboardEvent.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const shows = data?.shows || [];
  const totals = useMemo(() => sumTickets(shows.flatMap((show) => show.ticketTypes || [])), [data]);
  const selectedShows = selectedShow === 'all' ? shows : shows.filter((show) => String(show.showId) === selectedShow);
  const soldPercent = percent(totals.sold, totals.total);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="ticket-quantity-title" className="fixed bottom-[2vh] left-1/2 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
          <div className="min-w-0"><p className="text-sm font-bold uppercase tracking-wide text-[#A93624]">Theo dõi số lượng vé</p><h2 id="ticket-quantity-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2></div>
          <Button type="button" onClick={onClose} aria-label="Đóng bảng theo dõi số lượng vé" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-4 py-2 text-sm font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-base" aria-hidden="true">close</Icon> Đóng</Button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6" style={{ scrollbarGutter: 'stable' }}>
          {loading && <p role="status" className="rounded-xl bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Đang tải số liệu vé...</p>}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {!loading && !error && !shows.length && <p className="rounded-xl bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Sự kiện này chưa có suất diễn hoặc loại vé được cấu hình.</p>}
          {!loading && !error && shows.length > 0 && <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Tổng hợp số lượng vé">
              {[
                ['Tổng phát hành', totals.total, 'confirmation_number'], ['Đã bán', totals.sold, 'shopping_cart'],
                ['Đang giữ', totals.held, 'hourglass_top'], ['Còn khả dụng', totals.available, 'event_available'],
              ].map(([label, value, icon]) => <article key={label} className="rounded-xl border border-[#DDD6C9] bg-[#F6F4EF] p-4 shadow-sm">
                <Icon className="material-symbols-outlined text-xl text-[#C94932]" aria-hidden="true">{icon}</Icon>
                <p className="mt-2 text-sm text-[#414A52]">{label}</p>
                <div className="mt-1 flex items-center justify-between gap-2"><p className="text-2xl font-extrabold text-[#20252B]">{number(value)}</p>{label === 'Đã bán' && <span className="rounded-full bg-[#FAE8E1] px-2.5 py-1 text-sm font-bold text-[#A93624]">{percentLabel(soldPercent)}</span>}</div>
              </article>)}
            </div>
            <div className="mt-5 flex items-center gap-4"><Progress sold={totals.sold} total={totals.total} label="Tổng tiến độ bán vé" className="h-4 flex-1" /><span className="shrink-0 text-base font-bold tabular-nums text-[#20252B]">{number(totals.sold)} / {number(totals.total)}</span></div>
            <div className="my-5 flex flex-wrap gap-2" aria-label="Lọc suất diễn">
              <button type="button" aria-pressed={selectedShow === 'all'} onClick={() => setSelectedShow('all')} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === 'all' ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>Tất cả ({shows.length} suất)</button>
              {shows.map((show) => <button key={show.showId} type="button" aria-pressed={selectedShow === String(show.showId)} onClick={() => setSelectedShow(String(show.showId))} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === String(show.showId) ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>{show.showName || `Suất ${show.showId}`}</button>)}
            </div>
            <div className="space-y-4">{selectedShows.map((show) => {
              const showTotals = sumTickets(show.ticketTypes || []);
              return <details key={show.showId} open className="overflow-hidden rounded-2xl border border-[#DDD6C9]">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 bg-[#F6F4EF] px-4 py-3"><div className="min-w-0"><h3 className="text-base font-bold text-[#20252B]">{show.showName}</h3><p className="mt-1 text-sm text-[#68727C]">{formatShowStart(show.startTime)} · {show.venueName || 'Chưa cập nhật địa điểm'}</p></div><div className="flex items-center gap-3"><Progress sold={showTotals.sold} total={showTotals.total} label={`Tiến độ bán vé ${show.showName}`} className="w-24 sm:w-36" /><span className="whitespace-nowrap text-sm font-semibold tabular-nums">{number(showTotals.sold)} / {number(showTotals.total)} ({percentLabel(percent(showTotals.sold, showTotals.total))})</span><Icon className="material-symbols-outlined text-xl" aria-hidden="true">expand_more</Icon></div></summary>
                <div className="overflow-x-auto"><table className="w-full min-w-[760px] table-fixed text-sm"><thead className="border-y border-[#E2DED5] text-xs font-bold uppercase text-[#414A52]"><tr><th scope="col" className="w-1/4 px-4 py-3 text-left">Loại vé</th>{['Tiến độ', 'Phát hành', 'Đã bán', 'Đang giữ', 'Khả dụng'].map((heading) => <th key={heading} scope="col" className="px-2 py-3 text-center">{heading}</th>)}</tr></thead><tbody className="divide-y divide-[#EDE9E1]">{(show.ticketTypes || []).map((ticket) => <tr key={ticket.ticketTypeId}><th scope="row" className="break-words px-4 py-3 text-left font-semibold text-[#20252B]">{ticket.ticketTypeName}</th><td className="px-3 py-3"><Progress sold={Number(ticket.soldQuantity || 0)} total={Number(ticket.totalQuantity || 0)} label={`Tiến độ bán vé ${ticket.ticketTypeName}`} className="mx-auto w-full max-w-[120px]" /></td><td className="px-2 py-3 text-center tabular-nums">{number(ticket.totalQuantity)}</td><td className="px-2 py-3 text-center tabular-nums">{number(ticket.soldQuantity)}</td><td className="px-2 py-3 text-center tabular-nums">{number(ticket.heldQuantity)}</td><td className="px-2 py-3 text-center font-bold tabular-nums">{Number(ticket.availableQuantity) === 0 ? <span className="rounded-full bg-[#F0EEE8] px-2 py-1 text-[#A93624]">Hết vé</span> : <span className="text-[#276545]">{number(ticket.availableQuantity)}</span>}</td></tr>)}</tbody></table></div>
              </details>;
            })}</div>
          </>}
        </div>
      </section>
    </div>
  );
}
