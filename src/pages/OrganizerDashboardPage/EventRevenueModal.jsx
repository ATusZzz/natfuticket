import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchEventRevenue } from '../../services/organizerEvents.js';
import { formatVND } from '../../utils/classes.js';

function money(value) {
  return formatVND(Number(value || 0));
}

export default function EventRevenueModal({ event, onClose }) {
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
    fetchEventRevenue(event, { signal: controller.signal })
      .then((response) => { if (active) setData(response); })
      .catch((requestError) => {
        if (active && requestError?.name !== 'AbortError') setError(requestError?.message || 'Không thể tải doanh thu sự kiện. Vui lòng thử lại.');
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event]);

  useEffect(() => {
    const onKeyDown = (keyboardEvent) => { if (keyboardEvent.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const showTotals = useMemo(() => new Map((data?.shows || []).map((show) => [
    show.showId,
    (show.ticketTypes || []).reduce((total, ticket) => total + Number(ticket.revenue || 0), 0),
  ])), [data]);

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(mouseEvent) => mouseEvent.target === mouseEvent.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="event-revenue-title" className="fixed bottom-[2vh] left-1/2 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
        <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Doanh thu sự kiện</p><h2 id="event-revenue-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2></div>
        <Button type="button" onClick={onClose} aria-label="Đóng báo cáo doanh thu" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-xs font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-base" aria-hidden="true">close</Icon> Đóng</Button>
      </header>
      <div className="overflow-y-auto p-5 sm:p-6">
        <section className="mb-5 grid gap-3 sm:grid-cols-3" aria-label="Tổng hợp doanh thu">
          {[
            ['Tổng doanh thu', data?.totalRevenue, 'payments', 'text-[#20252B]'],
            [`Phí nền tảng ${Number(data?.platformFeePercent || 0).toLocaleString('vi-VN')}%`, data?.platformFee, 'account_balance', 'text-[#A93624]'],
            ['Doanh thu thuần dự kiến', data?.netRevenue, 'account_balance_wallet', 'text-emerald-700'],
          ].map(([label, value, icon, amountClass]) => <article key={label} className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-4"><Icon className="material-symbols-outlined text-xl text-[#C94932]" aria-hidden="true">{icon}</Icon><p className="mt-3 text-sm font-medium text-[#68727C]">{label}</p><p className={`mt-1 text-xl font-extrabold ${amountClass}`}>{money(value)}</p></article>)}
        </section>
        {loading && <p role="status" className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Đang tải doanh thu sự kiện...</p>}
        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        {!loading && !error && !(data?.shows || []).length && <p className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Sự kiện này chưa có loại vé được cấu hình.</p>}
        {!loading && !error && (data?.shows || []).length > 1 && <div className="mb-5 flex flex-wrap gap-2" aria-label="Lọc suất diễn">
          <button type="button" aria-pressed={selectedShow === 'all'} onClick={() => setSelectedShow('all')} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === 'all' ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>Tất cả ({data.shows.length} suất)</button>
          {data.shows.map((show) => <button key={show.showId} type="button" aria-pressed={selectedShow === String(show.showId)} onClick={() => setSelectedShow(String(show.showId))} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selectedShow === String(show.showId) ? 'border-[#414A52] bg-[#F6F4EF] text-[#20252B]' : 'border-[#DDD6C9] bg-white text-[#414A52]'}`}>{show.showName || `Suất ${show.showId}`}</button>)}
        </div>}
        {!loading && !error && (data?.shows || []).filter((show) => selectedShow === 'all' || String(show.showId) === selectedShow).map((show) => <section key={show.showId} className="mb-5 overflow-hidden rounded-2xl border border-[#E2DED5] last:mb-0">
          <div className="flex flex-col justify-between gap-2 border-b border-[#E2DED5] bg-[#F6F4EF] px-4 py-3 sm:flex-row sm:items-center"><div><h3 className="font-bold text-[#20252B]">{show.showName}</h3><p className="mt-1 text-xs text-[#68727C]">{show.venueName}</p></div><p className="text-sm font-extrabold text-[#20252B]">{money(showTotals.get(show.showId))}</p></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] table-fixed text-left text-sm"><thead className="border-b border-[#E2DED5] bg-white text-xs font-bold uppercase tracking-wide text-[#68727C]"><tr><th scope="col" className="px-4 py-3">Loại vé</th><th scope="col" className="px-4 py-3 text-right">Doanh thu</th></tr></thead><tbody className="divide-y divide-[#EDE9E1] text-[#414A52]">{(show.ticketTypes || []).map((ticket) => <tr key={ticket.ticketTypeId}><th scope="row" className="px-4 py-3.5 text-left font-semibold text-[#20252B]"><span>{ticket.ticketTypeName}</span><span className="ml-2 inline-block whitespace-nowrap rounded-full bg-[#FAE8E1] px-2 py-0.5 text-xs font-bold tabular-nums text-[#A93624]"><span className="sr-only">, tỷ lệ trên tổng doanh thu: </span>{(Number(data.totalRevenue) > 0 ? Number(ticket.revenue || 0) * 100 / Number(data.totalRevenue) : 0).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</span></th><td className="px-4 py-3.5 text-right font-bold tabular-nums text-[#20252B]">{money(ticket.revenue)}</td></tr>)}</tbody></table></div>
        </section>)}
      </div>
    </section>
  </div>;
}
