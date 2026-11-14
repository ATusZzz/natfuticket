import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchTicketQuantities } from '../../services/organizerEvents.js';

const number = (value) => Number(value || 0).toLocaleString('vi-VN');

function formatShowStart(value) {
  if (!value) return 'Chưa thiết lập thời gian';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

export default function TicketQuantityModal({ event, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setError('');
    setData(null);
    fetchTicketQuantities(event, { signal: controller.signal })
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError) => {
        if (active && requestError?.name !== 'AbortError') {
          setError(requestError?.message || 'Không thể tải số liệu vé. Vui lòng thử lại.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [event]);

  useEffect(() => {
    const onKeyDown = (keyboardEvent) => {
      if (keyboardEvent.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const totals = useMemo(() => (data?.shows || []).flatMap((show) => show.ticketTypes || []).reduce(
    (sum, ticket) => ({
      total: sum.total + Number(ticket.totalQuantity || 0),
      sold: sum.sold + Number(ticket.soldQuantity || 0),
      held: sum.held + Number(ticket.heldQuantity || 0),
      available: sum.available + Number(ticket.availableQuantity || 0),
    }),
    { total: 0, sold: 0, held: 0, available: 0 },
  ), [data]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(mouseEvent) => mouseEvent.target === mouseEvent.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="ticket-quantity-title" className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Theo dõi số lượng vé</p>
            <h2 id="ticket-quantity-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2>
          </div>
          <Button type="button" onClick={onClose} aria-label="Đóng bảng theo dõi số lượng vé" className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-xs font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932]">
            <Icon className="material-symbols-outlined text-base" aria-hidden="true">close</Icon> Đóng
          </Button>
        </header>

        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="mb-5 grid gap-3 sm:grid-cols-4" aria-label="Tổng hợp số lượng vé">
            {[
              ['Tổng phát hành', totals.total, 'confirmation_number'],
              ['Đã bán', totals.sold, 'shopping_cart'],
              ['Đang giữ', totals.held, 'hourglass_top'],
              ['Còn khả dụng', totals.available, 'event_available'],
            ].map(([label, value, icon]) => <article key={label} className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3.5">
              <Icon className="material-symbols-outlined text-lg text-[#C94932]" aria-hidden="true">{icon}</Icon>
              <p className="mt-2 text-xs font-medium text-[#68727C]">{label}</p>
              <p className="mt-0.5 text-xl font-extrabold text-[#20252B]">{number(value)}</p>
            </article>)}
          </div>

          {loading && <p role="status" className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Đang tải số liệu vé...</p>}
          {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {!loading && !error && !(data?.shows || []).length && <p className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-8 text-center text-sm text-[#68727C]">Sự kiện này chưa có suất diễn hoặc loại vé được cấu hình.</p>}
          {!loading && !error && (data?.shows || []).map((show) => <section key={show.showId} className="mb-5 overflow-hidden rounded-2xl border border-[#E2DED5] last:mb-0">
            <div className="border-b border-[#E2DED5] bg-[#F6F4EF] px-4 py-3">
              <h3 className="font-bold text-[#20252B]">{show.showName}</h3>
              <p className="mt-1 text-xs text-[#68727C]">{formatShowStart(show.startTime)} · {show.venueName}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-[720px] w-full text-left text-sm">
                <thead className="border-b border-[#E2DED5] bg-white text-xs font-bold uppercase tracking-wide text-[#68727C]"><tr><th className="px-4 py-3">Loại vé</th><th className="px-4 py-3 text-right">Phát hành</th><th className="px-4 py-3 text-right">Đã bán</th><th className="px-4 py-3 text-right">Đang giữ</th><th className="px-4 py-3 text-right">Khả dụng</th></tr></thead>
                <tbody className="divide-y divide-[#EDE9E1] text-[#414A52]">{(show.ticketTypes || []).map((ticket) => <tr key={ticket.ticketTypeId}><th scope="row" className="px-4 py-3.5 font-semibold text-[#20252B]">{ticket.ticketTypeName}</th><td className="px-4 py-3.5 text-right tabular-nums">{number(ticket.totalQuantity)}</td><td className="px-4 py-3.5 text-right tabular-nums">{number(ticket.soldQuantity)}</td><td className="px-4 py-3.5 text-right tabular-nums">{number(ticket.heldQuantity)}</td><td className="px-4 py-3.5 text-right font-bold tabular-nums text-emerald-700">{number(ticket.availableQuantity)}</td></tr>)}</tbody>
              </table>
            </div>
          </section>)}
        </div>
      </section>
    </div>
  );
}
