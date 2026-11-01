import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AdminModulePage from '../AdminDashboardPage/AdminModulePage.jsx';

// ── Mock data [39] View Platform Revenue ─────────────────────────────────────
const PERIOD_TABS = ['Tháng này', 'Quý này', 'Năm nay', 'Tùy chỉnh'];

const KPI_CARDS = [
  {
    key: 'gmv',
    label: 'Tổng doanh thu vé (GMV)',
    value: '4.872.350.000đ',
    change: '+12,4%',
    up: true,
    icon: 'trending_up',
    color: 'text-[#C94932]',
    bg: 'bg-[#FAE8E1]',
  },
  {
    key: 'platform_fee',
    label: 'Phí nền tảng thu được',
    value: '243.617.500đ',
    change: '+11,8%',
    up: true,
    icon: 'account_balance',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
  },
  {
    key: 'payout',
    label: 'Đã thanh toán Organizer',
    value: '4.628.732.500đ',
    change: '+12,5%',
    up: true,
    icon: 'payments',
    color: 'text-sky-700',
    bg: 'bg-sky-50',
  },
  {
    key: 'tickets',
    label: 'Số vé bán ra',
    value: '2.841',
    change: '+8,2%',
    up: true,
    icon: 'confirmation_number',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
  },
];

const MONTHLY_DATA = [
  { month: 'T1', gmv: 210, fee: 10.5 },
  { month: 'T2', gmv: 185, fee: 9.25 },
  { month: 'T3', gmv: 340, fee: 17 },
  { month: 'T4', gmv: 420, fee: 21 },
  { month: 'T5', gmv: 390, fee: 19.5 },
  { month: 'T6', gmv: 510, fee: 25.5 },
  { month: 'T7', gmv: 475, fee: 23.75 },
  { month: 'T8', gmv: 580, fee: 29 },
  { month: 'T9', gmv: 620, fee: 31 },
  { month: 'T10', gmv: 487, fee: 24.35 },
  { month: 'T11', gmv: 0, fee: 0 },
  { month: 'T12', gmv: 0, fee: 0 },
];
const MAX_GMV = Math.max(...MONTHLY_DATA.map((d) => d.gmv));

const TOP_EVENTS = [
  { name: 'Anh Trai Vượt Ngàn Chông Gai · Hà Nội', tickets: 842, gmv: '2.105.000.000đ', fee: '105.250.000đ', status: 'Đã diễn ra' },
  { name: 'Hà Anh Tuấn · Sketch A Rose Tour', tickets: 634, gmv: '760.800.000đ', fee: '38.040.000đ', status: 'Sắp diễn ra' },
  { name: 'Monsoon Music Festival', tickets: 520, gmv: '338.000.000đ', fee: '16.900.000đ', status: 'Đã diễn ra' },
  { name: 'Vietnamese Concert · Đêm hội âm nhạc', tickets: 418, gmv: '288.420.000đ', fee: '14.421.000đ', status: 'Đã diễn ra' },
  { name: 'Giải bóng đá V-League Vòng 26', tickets: 427, gmv: '85.400.000đ', fee: '4.270.000đ', status: 'Đã diễn ra' },
];

function BarChart() {
  return (
    <div aria-label="Biểu đồ doanh thu theo tháng" role="img">
      <div className="flex h-44 items-end gap-1.5">
        {MONTHLY_DATA.map((d) => {
          const pct = MAX_GMV > 0 ? (d.gmv / MAX_GMV) * 100 : 0;
          return (
            <div key={d.month} className="group relative flex flex-1 flex-col items-center gap-1">
              {d.gmv > 0 && (
                <div className="absolute -top-7 hidden rounded-lg border border-[#E7E2D8] bg-white px-2 py-1 text-[10px] font-bold text-[#20252B] shadow group-hover:block">
                  {d.gmv}tr
                </div>
              )}
              <div
                className={`w-full rounded-t-lg transition-all duration-300 ${d.gmv > 0 ? 'bg-[#C94932] group-hover:bg-[#A93624]' : 'bg-[#E7E2D8]'}`}
                style={{ height: `${Math.max(pct, d.gmv > 0 ? 4 : 1)}%` }}
              />
              <span className="text-[9px] text-[#68727C]">{d.month}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-1 text-right text-[10px] text-[#68727C]">Đơn vị: triệu đồng · Dữ liệu minh họa</p>
    </div>
  );
}

export default function RevenueReportPageContent() {
  return (
    <AdminModulePage
      activeVariant="bao_cao_doanh_thu"
      title="Báo cáo doanh thu nền tảng"
      summary="Theo dõi tổng giá trị giao dịch vé bán ra, phí nền tảng và các khoản liên quan đến đối soát cho Organizer. Số liệu bên dưới là dữ liệu minh họa bố cục."
    >
      {/* ── Bộ lọc thời gian + Xuất báo cáo ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 overflow-x-auto rounded-xl border border-[#E7E2D8] bg-white p-1">
          {PERIOD_TABS.map((tab, i) => (
            <button
              key={tab}
              type="button"
              disabled
              className={`min-h-9 shrink-0 rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                i === 0
                  ? 'bg-[#C94932] text-white'
                  : 'text-[#68727C] hover:bg-[#F6F4EF]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            disabled
            className="flex items-center gap-1.5 rounded-xl border border-[#E7E2D8] bg-white px-4 py-2 text-sm font-semibold text-[#414A52] opacity-60"
          >
            <Icon className="material-symbols-outlined text-[18px] text-[#C94932]" aria-hidden="true">table_view</Icon>
            Xuất Excel (CSV)
          </Button>
          <Button
            type="button"
            disabled
            className="flex items-center gap-1.5 rounded-xl border border-[#E7E2D8] bg-white px-4 py-2 text-sm font-semibold text-[#414A52] opacity-60"
          >
            <Icon className="material-symbols-outlined text-[18px] text-[#C94932]" aria-hidden="true">verified</Icon>
            Tải PDF ký số
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPI_CARDS.map((kpi) => (
          <div
            key={kpi.key}
            className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white p-5 shadow-[0_4px_16px_rgba(36,39,44,0.05)] transition hover:shadow-[0_8px_24px_rgba(36,39,44,0.09)]"
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${kpi.bg}`}>
                <Icon className={`material-symbols-outlined text-[22px] ${kpi.color}`} aria-hidden="true">
                  {kpi.icon}
                </Icon>
              </span>
              <span
                className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                  kpi.up ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                }`}
              >
                <Icon className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  {kpi.up ? 'trending_up' : 'trending_down'}
                </Icon>
                {kpi.change}
              </span>
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-[#68727C]">
              {kpi.label}
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#20252B]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* ── Biểu đồ + Top sự kiện ── */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        {/* Bar chart */}
        <section className="xl:col-span-3 rounded-2xl border border-[#E7E2D8] bg-white p-5" aria-labelledby="chart-title">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Biểu đồ doanh thu</p>
              <h3 id="chart-title" className="mt-0.5 text-base font-extrabold text-[#20252B]">
                Doanh thu theo tháng — 2025
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#68727C]">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 rounded-sm bg-[#C94932]" /> GMV
              </span>
            </div>
          </div>
          <BarChart />
        </section>

        {/* Top events */}
        <section className="xl:col-span-2 overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white" aria-labelledby="top-events-title">
          <div className="border-b border-[#E7E2D8] px-5 py-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Top sự kiện</p>
            <h3 id="top-events-title" className="mt-0.5 text-base font-extrabold text-[#20252B]">
              Doanh thu cao nhất
            </h3>
          </div>
          <ul className="divide-y divide-[#EEEAE2]">
            {TOP_EVENTS.map((ev, i) => (
              <li key={i} className="flex items-start gap-3 px-5 py-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F6F4EF] text-xs font-extrabold text-[#68727C]">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#20252B]">{ev.name}</p>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-[#68727C]">
                    <span>{ev.tickets} vé · {ev.gmv}</span>
                  </div>
                </div>
                <span
                  className={`mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    ev.status === 'Sắp diễn ra'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-[#E7E2D8] bg-[#F6F4EF] text-[#68727C]'
                  }`}
                >
                  {ev.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* ── Bảng chi tiết payout ── */}
      <section className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white" aria-labelledby="payout-title">
        <div className="border-b border-[#E7E2D8] px-5 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Đối soát</p>
          <h3 id="payout-title" className="mt-0.5 text-base font-extrabold text-[#20252B]">
            Chi tiết doanh thu & phí nền tảng theo sự kiện
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-sm" aria-label="Bảng doanh thu chi tiết">
            <thead className="bg-[#F6F4EF] text-xs font-semibold uppercase tracking-wide text-[#68727C]">
              <tr>
                <th className="px-5 py-3 text-left">Sự kiện</th>
                <th className="px-5 py-3 text-center">Vé bán</th>
                <th className="px-5 py-3 text-right">GMV</th>
                <th className="px-5 py-3 text-right">Phí nền tảng (5%)</th>
                <th className="px-5 py-3 text-right">Payout Organizer</th>
                <th className="px-5 py-3 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE2]">
              {TOP_EVENTS.map((ev, i) => (
                <tr key={i} className="transition hover:bg-[#FCFBF9]">
                  <td className="max-w-[220px] truncate px-5 py-3.5 font-medium text-[#20252B]">{ev.name}</td>
                  <td className="px-5 py-3.5 text-center text-[#68727C]">{ev.tickets}</td>
                  <td className="px-5 py-3.5 text-right font-semibold text-[#20252B]">{ev.gmv}</td>
                  <td className="px-5 py-3.5 text-right text-[#C94932]">{ev.fee}</td>
                  <td className="px-5 py-3.5 text-right font-semibold text-[#20252B]">
                    {/* Simulated payout = gmv minus fee */}
                    {ev.gmv}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${
                        ev.status === 'Sắp diễn ra'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-[#E7E2D8] bg-[#F6F4EF] text-[#68727C]'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminModulePage>
  );
}
