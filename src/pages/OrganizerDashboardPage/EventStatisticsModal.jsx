import { useEffect, useId, useMemo, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { fetchEventStatistics } from '../../services/organizerEvents.js';
import { ticketColor } from '../../utils/ticketColors.js';

const num = (v) => Number(v || 0).toLocaleString('vi-VN');
const pct = (value) => `${Number(value || 0).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
const clamp = (value) => Math.max(0, Math.min(100, Number(value) || 0));

function dateLabel(day) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  return match ? `${match[3]}/${match[2]}` : day;
}

function completeSalesDays(rows) {
  if (rows.length < 2 || !rows.every((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.day))) return rows;
  const first = Date.parse(`${rows[0].day}T00:00:00Z`);
  const last = Date.parse(`${rows.at(-1).day}T00:00:00Z`);
  const days = (last - first) / 86400000;
  if (!Number.isFinite(days) || days < 0 || days > 730) return rows;
  const values = new Map(rows.map((row) => [row.day, row]));
  return Array.from({ length: days + 1 }, (_, i) => {
    const day = new Date(first + i * 86400000).toISOString().slice(0, 10);
    return values.get(day) || { day, ticketsSold: 0 };
  });
}

function LineChart({ rows: salesRows }) {
  const rows = completeSalesDays(salesRows);
  const gradientId = useId().replace(/:/g, '');
  const width = 520, height = 300, left = 48, right = 16, top = 16, bottom = 42;
  const graphWidth = width - left - right, graphHeight = height - top - bottom;
  const highest = Math.max(1, ...rows.map((row) => Number(row.ticketsSold) || 0));
  const magnitude = 10 ** Math.floor(Math.log10(highest));
  const max = Math.max(4, Math.ceil(highest / (magnitude * 4)) * magnitude * 4);
  const times = rows.map((row) => Date.parse(`${row.day}T00:00:00Z`));
  const timed = times.every(Number.isFinite) && times.at(-1) > times[0];
  const points = rows.map((row, i) => ({
    x: rows.length === 1 ? left + graphWidth / 2 : left + graphWidth * (timed ? (times[i] - times[0]) / (times.at(-1) - times[0]) : i / (rows.length - 1)),
    y: top + graphHeight * (1 - Math.max(0, Number(row.ticketsSold) || 0) / max),
    ...row,
  }));
  // Horizontal control points keep the curve between neighbouring values.
  const path = points.map((point, i) => i === 0 ? `M ${point.x} ${point.y}` : `C ${(points[i - 1].x + point.x) / 2} ${points[i - 1].y}, ${(points[i - 1].x + point.x) / 2} ${point.y}, ${point.x} ${point.y}`).join(' ');
  const area = `${path} L ${points.at(-1).x} ${top + graphHeight} L ${points[0].x} ${top + graphHeight} Z`;
  const labelCount = Math.min(6, rows.length);
  const labelIndices = new Set(Array.from({ length: labelCount }, (_, i) => Math.round(i * (rows.length - 1) / Math.max(1, labelCount - 1))));
  return <div className="mt-2"><svg viewBox={`0 0 ${width} ${height}`} className="max-h-[235px] w-full" role="img" aria-label="Biểu đồ vé bán theo ngày">
    <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C94932" stopOpacity="0.3"/><stop offset="100%" stopColor="#C94932" stopOpacity="0.02"/></linearGradient></defs>
    {[0, 1, 2, 3, 4].map((i) => { const y = top + graphHeight * i / 4; return <g key={i}><line x1={left} x2={width - right} y1={y} y2={y} stroke="#E2DED5"/><text x={left - 8} y={y + 4} textAnchor="end" fill="#68727C" fontSize="12">{num(Math.round(max * (4 - i) / 4))}</text></g>; })}
    {points.length > 1 && <path d={area} fill={`url(#${gradientId})`}/>}
    {points.length > 1 && <path d={path} fill="none" stroke="#C94932" strokeWidth="3" strokeLinecap="round"/>}
    {points.map((point, i) => <g key={`${point.day}-${i}`}><circle cx={point.x} cy={point.y} r="5" fill="#C94932" stroke="white" strokeWidth="2"><title>{`${dateLabel(point.day)}: ${num(point.ticketsSold)} vé`}</title></circle>{labelIndices.has(i) && <text x={point.x} y={height - 14} textAnchor="middle" fill="#68727C" fontSize="12">{dateLabel(point.day)}</text>}</g>)}
  </svg><p className="text-xs text-[#68727C]">Di chuột vào điểm để xem số vé từng ngày.{rows === salesRows && rows.length > 1 ? ' Các điểm thể hiện những ngày có giao dịch.' : ''}</p></div>;
}

function DonutChart({ breakdown }) {
  const total = breakdown.reduce((sum, item) => sum + Number(item.soldQuantity || 0), 0);
  let previous = 0;
  const segments = breakdown.map((item) => {
    const start = previous;
    previous += Number(item.soldQuantity || 0);
    return `${ticketColor(item.ticketTypeId).accent} ${total ? start * 100 / total : 0}% ${total ? previous * 100 / total : 0}%`;
  });
  return <div className="mt-3 flex flex-1 flex-col items-center justify-center gap-5 sm:flex-row">
    <div role="img" aria-label={`Cơ cấu ${num(total)} vé đã bán`} className="relative h-52 w-52 shrink-0 rounded-full sm:h-56 sm:w-56" style={{ background: total ? `conic-gradient(${segments.join(',')})` : '#E2DED5' }}>
      <div className="absolute inset-[24%] flex items-center justify-center rounded-full bg-white text-center"><span className="text-3xl font-extrabold text-[#20252B]">{num(total)}</span></div>
    </div>
    <ul className="w-full space-y-2 text-sm sm:w-auto">{breakdown.map((item) => {
      const sold = Number(item.soldQuantity || 0);
      return <li key={`${item.showId}-${item.ticketTypeId}`} className={`flex items-start gap-2 ${sold ? 'font-semibold text-[#20252B]' : 'text-[#9CA3A8]'}`}><span data-ticket-color-id={item.ticketTypeId} className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${sold ? '' : 'opacity-40'}`} style={{ backgroundColor: ticketColor(item.ticketTypeId).accent }}/><span>{item.ticketTypeName}{item.showName ? ` (${item.showName})` : ''}: {num(sold)}{sold > 0 && ` (${pct(sold * 100 / total)})`}</span></li>;
    })}{!breakdown.length && <li className="text-[#68727C]">Chưa có loại vé.</li>}</ul>
  </div>;
}

export default function EventStatisticsModal({ event, onClose }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController(); let active = true;
    setLoading(true); setError('');
    fetchEventStatistics(event, { from, to, signal: controller.signal })
      .then((value) => { if (active) setData(value); })
      .catch((err) => { if (active && err?.name !== 'AbortError') setError(err.message || 'Không thể tải thống kê sự kiện.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [event, from, to]);
  useEffect(() => { const key = (e) => { if (e.key === 'Escape') onClose(); }; document.addEventListener('keydown', key); return () => document.removeEventListener('keydown', key); }, [onClose]);
  const breakdown = useMemo(() => data?.ticketBreakdown || [], [data]);
  const soldPercentage = Number(data?.issuedTickets) > 0 ? Number(data.soldTickets || 0) * 100 / Number(data.issuedTickets) : 0;
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-labelledby="event-statistics-title" className="fixed bottom-[2vh] left-1/2 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl">
      <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-3 sm:px-6"><div><p className="text-sm font-bold uppercase tracking-wider text-[#A93624]">Thống kê sự kiện</p><h2 id="event-statistics-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">{event.title}</h2></div><Button type="button" onClick={onClose} className="rounded-xl border border-[#E2DED5] bg-white px-4 py-2 text-sm font-semibold">Đóng</Button></header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-end gap-4">{[['Từ ngày', from, setFrom], ['Đến ngày', to, setTo]].map(([label, value, setter]) => <label key={label} className="text-sm font-semibold text-[#414A52]">{label}<input type="date" value={value} onChange={(e) => setter(e.target.value)} className="mt-1 block min-h-11 rounded-xl border border-[#D5CFC2] bg-white px-3 py-2 text-base text-[#20252B]" /></label>)}</div>
        <p className="mb-2 text-xs text-[#68727C]">Khoảng ngày áp dụng cho biểu đồ vé bán theo thời gian; các số liệu tổng là của toàn sự kiện.</p>
        {loading && <p role="status" className="text-sm text-[#68727C]">Đang tải thống kê...</p>}{error && <p role="alert" className="text-sm text-red-800">{error}</p>}
        {data && !loading && !error && <><div className="grid gap-3 sm:grid-cols-3">
          <article className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-3"><div className="flex items-center gap-2"><Icon className="material-symbols-outlined text-xl text-[#A93624]" aria-hidden="true">confirmation_number</Icon><p className="text-sm text-[#414A52]">Vé phát hành</p></div><p className="mt-1 text-2xl font-extrabold">{num(data.issuedTickets)}</p></article>
          <article className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-3"><div className="flex items-center gap-2"><Icon className="material-symbols-outlined text-xl text-[#A93624]" aria-hidden="true">shopping_cart</Icon><p className="text-sm text-[#414A52]">Vé đã bán</p></div><div className="mt-1 flex items-center justify-between gap-2"><p className="text-2xl font-extrabold">{num(data.soldTickets)}</p><span className="rounded-lg bg-[#FAE8E1] px-2.5 py-1 text-2xl font-bold leading-6 text-[#A93624]">{pct(soldPercentage)}</span></div></article>
          <article className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-3"><p className="text-sm text-[#414A52]">Đã check-in</p><p className="mt-1 text-2xl font-extrabold">{num(data.checkedInTickets)} - {pct(data.checkInPercentage)}</p><div role="progressbar" aria-label="Tỷ lệ check-in" aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamp(data.checkInPercentage)} className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#B6DFDB]"><div className="h-full rounded-full bg-[#278F89]" style={{ width: `${clamp(data.checkInPercentage)}%` }}/></div></article>
        </div><div className="mt-3 grid gap-4 lg:grid-cols-2"><section className="min-w-0 rounded-2xl border border-[#E2DED5] p-4"><h3 className="text-lg font-bold text-[#20252B]">Vé bán theo thời gian</h3>{data.dailySales.length ? <LineChart rows={data.dailySales}/> : <p className="mt-5 text-sm text-[#68727C]">Chưa có giao dịch thành công trong khoảng thời gian này.</p>}</section><section className="flex min-w-0 flex-col rounded-2xl border border-[#E2DED5] p-4"><h3 className="text-lg font-bold text-[#20252B]">Cơ cấu vé đã bán</h3><DonutChart breakdown={breakdown}/></section></div></>}
      </div>
    </section>
  </div>;
}
