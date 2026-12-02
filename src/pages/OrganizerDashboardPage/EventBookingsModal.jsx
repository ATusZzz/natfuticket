import { useEffect, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchEventBookingDetail, fetchEventBookings, fetchTicketQuantities } from '../../services/organizerEvents.js';
import { formatVND } from '../../utils/classes.js';
import { ticketColor } from '../../utils/ticketColors.js';

const statuses = [
  ['', 'Tất cả'], ['CONFIRMED', 'Đã xác nhận'], ['PENDING', 'Chờ thanh toán'],
  ['REFUNDED', 'Đã hoàn tiền'], ['CANCELLED', 'Đã hủy'],
];
const statusMeta = {
  PENDING: ['Chờ thanh toán', 'border-amber-300 bg-amber-50 text-amber-900'],
  CONFIRMED: ['Đã xác nhận', 'border-emerald-300 bg-emerald-50 text-emerald-800'],
  CANCELLED: ['Đã hủy', 'border-red-300 bg-red-50 text-red-800'],
  REFUNDED: ['Đã hoàn tiền', 'border-slate-300 bg-slate-100 text-slate-700'],
};
const refundLabels = { WAITING: 'Chờ xử lý', PROCESSING: 'Đang xử lý', PENDING: 'Đang chờ', SUCCEEDED: 'Đã hoàn thành', FAILED: 'Thất bại', NEEDS_REVIEW: 'Cần kiểm tra' };
const ticketLabels = { VALID: 'Hợp lệ', USED: 'Đã sử dụng', CANCELLED: 'Đã hủy', EXPIRED: 'Hết hạn' };
const ticketStyles = { VALID: 'border-emerald-300 bg-emerald-50 text-emerald-800', USED: 'border-sky-200 bg-sky-50 text-sky-800', CANCELLED: 'border-red-200 bg-red-50 text-red-800', EXPIRED: 'border-slate-300 bg-slate-100 text-slate-700' };
const paymentLabels = { SEPAY: 'Chuyển khoản (SePay)', FREE: 'Miễn phí', VNPAY: 'VNPay' };
const shortCode = (code = '') => code.length > 16 ? `${code.slice(0, 5)}...${code.slice(-5)}` : code;
const date = (value) => {
  if (!value || Number.isNaN(new Date(value).getTime())) return '—';
  return new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(value));
};
const xml = (value) => [...String(value ?? '')].filter((char) => char.charCodeAt(0) >= 32 || ['\t', '\n', '\r'].includes(char)).join('').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const linesText = (item) => (item.ticketLines || []).map((line) => `${line.name} × ${line.quantity}`).join(', ') || item.ticketTypes || '—';

function excelXml(rows) {
  const table = [['Mã đơn', 'Khách hàng', 'Số điện thoại', 'Email', 'Vé đặt', 'Tổng tiền (VND)', 'Thời gian', 'Trạng thái'], ...rows.map((item) => [item.bookingCode, item.contactName, item.contactPhone, item.contactEmail, linesText(item), Number(item.totalAmount || 0), date(item.bookingDate), (statusMeta[item.status] || [item.status])[0]])];
  const body = table.map((row) => `<Row>${row.map((value) => `<Cell><Data ss:Type="${typeof value === 'number' ? 'Number' : 'String'}">${xml(value)}</Data></Cell>`).join('')}</Row>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Don dat ve"><Table>${body}</Table></Worksheet></Workbook>`;
}

export default function EventBookingsModal({ event, onClose }) {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [ticketTypeId, setTicketTypeId] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [counts, setCounts] = useState(null);
  const [ticketOptions, setTicketOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [exporting, setExporting] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailError, setDetailError] = useState('');
  const [detailLoading, setDetailLoading] = useState(false);
  const options = useMemo(() => ({ keyword, status, ticketTypeId, page }), [keyword, status, ticketTypeId, page]);

  useEffect(() => {
    const controller = new AbortController(); let active = true;
    setLoading(true); setError('');
    fetchEventBookings(event, { ...options, signal: controller.signal })
      .then((value) => { if (active) setData(value); })
      .catch((err) => { if (active && err.name !== 'AbortError') { setData(null); setError(err.message || 'Không thể tải danh sách đơn đặt vé.'); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event, options]);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    setCounts(null);
    Promise.all(statuses.map(async ([key]) => [key, (await fetchEventBookings(event, { keyword, ticketTypeId, status: key, page: 0, signal: controller.signal })).totalElements]))
      .then((values) => { if (active) setCounts(Object.fromEntries(values)); })
      .catch(() => { if (active) setCounts(null); });
    return () => { active = false; controller.abort(); };
  }, [event, keyword, ticketTypeId]);
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    fetchTicketQuantities(event, { signal: controller.signal }).then((result) => {
      if (active) setTicketOptions(result.shows.flatMap((show) => (show.ticketTypes || []).map((ticket) => ({ id: ticket.ticketTypeId, label: `${ticket.ticketTypeName} · ${show.showName}` }))));
    }).catch(() => { if (active) setTicketOptions([]); });
    return () => { active = false; controller.abort(); };
  }, [event]);
  useEffect(() => {
    if (!selected) return undefined;
    const controller = new AbortController(); let active = true;
    setDetail(null); setDetailError(''); setDetailLoading(true);
    fetchEventBookingDetail(event, selected.bookingId, { signal: controller.signal })
      .then((value) => { if (active) setDetail(value); })
      .catch((err) => { if (active && err.name !== 'AbortError') setDetailError(err.message || 'Không thể tải chi tiết đơn.'); })
      .finally(() => { if (active) setDetailLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event, selected]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { if (selected) setSelected(null); else onClose(); } };
    document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key);
  }, [onClose, selected]);

  async function copyCode(code, label = 'mã đơn') {
    try { await navigator.clipboard.writeText(code); setNotice(`Đã sao chép ${label}.`); }
    catch { setNotice('Không thể sao chép tự động. Hãy chọn mã đầy đủ để sao chép.'); }
  }
  async function exportExcel() {
    setExporting(true); setNotice('');
    try {
      const all = []; let next = 0; let totalPages = 1;
      while (next < totalPages) {
        const result = await fetchEventBookings(event, { keyword, status, ticketTypeId, page: next });
        all.push(...result.items); totalPages = result.totalPages; next += 1;
      }
      const file = new Blob(['\ufeff', excelXml(all)], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const url = URL.createObjectURL(file); const link = document.createElement('a');
      link.href = url; link.download = 'don-dat-ve.xls'; document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`Đã xuất ${all.length.toLocaleString('vi-VN')} đơn theo bộ lọc hiện tại.`);
    } catch { setNotice('Không thể xuất danh sách. Vui lòng thử lại.'); }
    finally { setExporting(false); }
  }

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="bookings-title" className="fixed bottom-[2vh] left-1/2 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6"><div><p className="text-sm font-bold uppercase tracking-wider text-[#C94932]">Đơn đặt vé</p><h2 id="bookings-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2></div><Button type="button" onClick={onClose} className="rounded-xl border border-[#E2DED5] bg-white px-4 py-2 text-sm font-semibold">Đóng</Button></header>
      <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-2" aria-label="Lọc trạng thái">{statuses.map(([value, label]) => <button key={value} type="button" aria-pressed={status === value} onClick={() => { setStatus(value); setPage(0); }} className={`rounded-full border px-3 py-2 text-sm font-semibold ${status === value ? 'border-[#20252B] bg-[#20252B] !text-white' : 'border-[#D5CFC2] bg-white text-[#414A52]'}`}>{label}{counts && ` (${counts[value] ?? 0})`}</button>)}</div><Button type="button" disabled={loading || exporting} onClick={exportExcel} className="inline-flex items-center gap-2 rounded-xl border border-[#D5CFC2] bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50"><Icon className="material-symbols-outlined text-lg" aria-hidden="true">download</Icon>{exporting ? 'Đang xuất...' : 'Xuất Excel'}</Button></div>
        <div className="mb-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_19.2rem]"><input aria-label="Tìm đơn đặt vé" value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(0); }} placeholder="Tìm mã đơn, tên, SĐT hoặc email..." className="min-w-0 w-full rounded-xl border border-[#D5CFC2] px-4 py-2.5 text-sm"/><select aria-label="Lọc loại vé" value={ticketTypeId} onChange={(e) => { setTicketTypeId(e.target.value); setPage(0); }} className="min-w-0 w-full truncate rounded-xl border border-[#D5CFC2] bg-white px-4 py-2.5 text-sm"><option value="">Tất cả loại vé</option>{ticketOptions.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}</select></div>
        {notice && <p role="status" className="mb-3 text-sm text-[#276545]">{notice}</p>}{error && <p role="alert" className="mb-3 text-sm text-red-800">{error}</p>}
        <div className="overflow-x-auto rounded-2xl border border-[#E2DED5]"><table className="w-full min-w-[1030px] table-fixed text-left text-sm"><colgroup><col className="w-[15%]"/><col className="w-[24%]"/><col className="w-[18%]"/><col className="w-[12%]"/><col className="w-[12%]"/><col className="w-[15%]"/><col className="w-[4%]"/></colgroup><thead className="border-b border-[#E2DED5] bg-[#F6F4EF] text-xs font-bold uppercase tracking-wide text-[#68727C]"><tr><th scope="col" className="px-3 py-3">Mã đơn</th><th scope="col" className="px-3 py-3">Khách hàng</th><th scope="col" className="px-3 py-3">Vé đặt</th><th scope="col" className="px-3 py-3 text-right">Tổng tiền</th><th scope="col" className="px-3 py-3">Thời gian</th><th scope="col" className="px-3 py-3">Trạng thái</th><th scope="col" className="px-2 py-3"><span className="sr-only">Thao tác</span></th></tr></thead><tbody className="divide-y divide-[#EDE9E1]">
          {!loading && (data?.items || []).map((item) => { const meta = statusMeta[item.status] || [item.status, 'border-[#E2DED5] bg-[#F6F4EF] text-[#414A52]']; return <tr key={item.bookingId}>
            <td className="px-3 py-3"><div className="flex items-center gap-1"><span title={item.bookingCode} className="font-mono text-xs font-semibold text-[#20252B]">#{shortCode(item.bookingCode)}</span><button type="button" onClick={() => copyCode(item.bookingCode)} aria-label={`Sao chép mã đơn ${item.bookingCode}`} title="Sao chép mã đơn" className="rounded p-1 text-[#68727C] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-base" aria-hidden="true">content_copy</Icon></button></div></td>
            <td className="px-3 py-3"><p className="font-bold text-[#20252B]">{item.contactName}</p><p className="mt-1 break-all text-xs leading-5 text-[#68727C]">{item.contactPhone} · {item.contactEmail}</p></td>
            <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{item.ticketLines?.length ? item.ticketLines.map((line) => <span key={line.ticketTypeId} data-ticket-color-id={line.ticketTypeId} style={{ color: ticketColor(line.ticketTypeId).accent, backgroundColor: ticketColor(line.ticketTypeId).background }} className="rounded-lg px-2 py-1 text-xs font-semibold">{line.name} × {line.quantity}</span>) : <span className="rounded-lg bg-[#F6F4EF] px-2 py-1 text-xs">{item.ticketTypes || '—'}</span>}</div></td>
            <td className="break-all px-3 py-3 text-right font-bold tabular-nums">{formatVND(Number(item.totalAmount || 0))}</td><td className="px-3 py-3 tabular-nums">{date(item.bookingDate)}</td><td className="px-3 py-3"><span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${meta[1]}`}><span aria-hidden="true">●</span>{meta[0]}</span></td><td className="px-2 py-3 text-center"><button type="button" onClick={() => setSelected(item)} aria-label={`Xem chi tiết đơn ${item.bookingCode}`} title="Xem chi tiết" className="rounded p-1 text-[#414A52] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-xl" aria-hidden="true">visibility</Icon></button></td>
          </tr>; })}
          {loading && <tr><td colSpan="7" className="px-4 py-8 text-center text-[#68727C]">Đang tải đơn đặt vé...</td></tr>}
          {!loading && !error && !(data?.items || []).length && <tr><td colSpan="7" className="px-4 py-8 text-center text-[#68727C]">Không tìm thấy đơn đặt vé phù hợp.</td></tr>}
        </tbody></table></div>
        {data && data.totalPages > 1 && <div className="mt-4 flex items-center justify-between text-sm"><span className="text-[#68727C]">{data.totalElements} đơn đặt vé</span><div className="flex gap-2"><Button disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-lg border border-[#E2DED5] px-3 py-1.5 disabled:opacity-40">Trước</Button><span className="px-2 py-1.5">{page + 1}/{data.totalPages}</span><Button disabled={page >= data.totalPages - 1} onClick={() => setPage(page + 1)} className="rounded-lg border border-[#E2DED5] px-3 py-1.5 disabled:opacity-40">Sau</Button></div></div>}
      </div>
      {selected && <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#20252B]/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}>
        <section role="dialog" aria-modal="true" aria-labelledby="organizer-booking-detail-title" className="flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E2DED5] bg-white shadow-2xl">
          <header className="flex items-start justify-between gap-3 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4">
            <div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Chi tiết đơn đặt vé</p>
              <div className="mt-2 flex flex-wrap items-center gap-2"><h3 id="organizer-booking-detail-title" className="sr-only">Chi tiết đơn đặt vé</h3><p className="break-all font-mono text-base font-bold text-[#20252B]">{selected.bookingCode}</p><button type="button" onClick={() => copyCode(selected.bookingCode)} aria-label={`Sao chép mã đơn ${selected.bookingCode}`} title="Sao chép mã đơn" className="rounded p-1 text-[#68727C] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-lg" aria-hidden="true">content_copy</Icon></button><span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-bold ${(statusMeta[selected.status] || ['', 'border-[#E2DED5] bg-white text-[#414A52]'])[1]}`}><span aria-hidden="true">●</span>{(statusMeta[selected.status] || [selected.status])[0]}</span></div>
            </div><Button type="button" onClick={() => { setSelected(null); setNotice(''); }} className="shrink-0 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-sm font-semibold">Đóng</Button>
          </header>
          <div className="min-h-0 overflow-y-auto p-5">
            {notice && <p role="status" className="mb-3 text-sm text-[#276545]">{notice}</p>}
            <section aria-label="Tóm tắt đơn đặt vé" className="grid gap-4 rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-4 sm:grid-cols-2">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">Khách hàng</p><p className="mt-1 font-bold text-[#20252B]">{selected.contactName}</p><p className="mt-1 break-all text-sm text-[#68727C]">{selected.contactPhone} · {selected.contactEmail}</p>{[...new Set((selected.ticketLines || []).map((line) => line.showName).filter(Boolean))].map((name) => <p key={name} className="mt-1 text-sm text-[#414A52]">Suất diễn: {name}</p>)}</div>
              <div className="sm:text-right"><p className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">Tổng tiền</p><p className="mt-1 text-xl font-extrabold tabular-nums text-[#20252B]">{formatVND(Number(selected.totalAmount || 0))}</p><p className="mt-1 text-sm text-[#68727C]">Đặt lúc: {date(selected.bookingDate)}</p><p className="mt-1 text-sm text-[#68727C]">Thanh toán: {detailLoading ? 'Đang tải...' : detail?.paymentMethod ? (paymentLabels[detail.paymentMethod] || detail.paymentMethod) : 'Chưa có thông tin'}</p></div>
            </section>
            {detailLoading && <p role="status" className="mt-4">Đang tải chi tiết...</p>}{detailError && <p role="alert" className="mt-4 text-red-800">{detailError}</p>}
            {detail && <><h4 className="mt-5 font-bold text-[#20252B]">Vé đã phát hành ({detail.tickets?.length || 0})</h4>{detail.tickets?.length ? <ul className="mt-2 space-y-2">{detail.tickets.map((ticket) => <li key={ticket.ticketCode} className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><strong className="text-[#20252B]">{ticket.ticketTypeName}</strong><span className={`rounded-full border px-2.5 py-1 text-xs font-bold ${ticketStyles[ticket.status] || 'border-[#E2DED5] bg-white text-[#414A52]'}`}>{ticketLabels[ticket.status] || ticket.status}</span></div><div className="mt-2 flex items-start gap-1"><span className="min-w-0 break-all font-mono text-xs text-[#414A52]">{ticket.ticketCode}</span><button type="button" onClick={() => copyCode(ticket.ticketCode, 'mã vé')} aria-label={`Sao chép mã vé ${ticket.ticketCode}`} title="Sao chép mã vé" className="shrink-0 rounded p-1 text-[#68727C] hover:text-[#C94932]"><Icon className="material-symbols-outlined text-base" aria-hidden="true">content_copy</Icon></button></div>{ticket.status === 'USED' && ticket.checkInTime && <p className="mt-1 text-xs text-[#68727C]">Đã check-in: {date(ticket.checkInTime)}</p>}</li>)}</ul> : <p className="mt-2 text-sm text-[#68727C]">Chưa có vé được phát hành.</p>}
              <h4 className="mt-5 font-bold text-[#20252B]">Thông tin hoàn tiền</h4>{detail.refunds?.length ? <ul className="mt-2 space-y-2">{detail.refunds.map((refund) => <li key={refund.refundCode} className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-xs font-bold text-sky-800">{refundLabels[refund.status] || refund.status}</span><strong className="text-base tabular-nums text-sky-800">{formatVND(Number(refund.amount || 0))}</strong></div><p className="mt-2 break-all text-[#414A52]">Mã hoàn: <span className="font-mono text-xs">{refund.refundCode}</span></p>{refund.completedAt && <p className="mt-1 text-xs text-[#68727C]">Hoàn thành: {date(refund.completedAt)}</p>}</li>)}</ul> : <p className="mt-2 text-sm text-[#68727C]">Chưa có yêu cầu hoàn tiền.</p>}</>}
          </div>
        </section>
      </div>}
    </section>
  </div>;
}
