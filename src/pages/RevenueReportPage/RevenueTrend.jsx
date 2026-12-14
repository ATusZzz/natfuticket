import { useEffect, useState } from 'react';
import { AdminMoney, AdminPanel } from '../../components/admin/AdminControls.jsx';
import { downloadRevenueCsv } from '../../services/adminReports.js';
import Icon from '../../components/common/Icon.jsx';
import { formatDate, periodLabel, periods } from './revenuePeriods.js';

const amounts = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
const baseSeries = { netSales: 'Giá trị giao dịch ròng', refundedBookingAmount: 'Thuộc đơn đã hoàn' };
const allSeries = { ...baseSeries, platformRevenue: 'Doanh thu thực nền tảng' };

function axisStep(max) {
  const rough = Math.max(max / 4, 0.01);
  const base = 10 ** Math.floor(Math.log10(rough));
  return [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => step * base >= rough) * base;
}

function axisLabel(value) {
  if (value >= 1e9) return amounts.format(value / 1e9) + ' tỷ';
  if (value >= 1e6) return amounts.format(value / 1e6) + ' tr';
  if (value >= 1e3) return amounts.format(value / 1e3) + ' nghìn';
  return amounts.format(value);
}

function RevenuePlot({ buckets, period, lines, series }) {
  const [active, setActive] = useState(null);
  const paths = lines ? Object.keys(series) : series.platformRevenue ? ['platformRevenue'] : [];
  const step = axisStep(Math.max(...buckets.map((row) => Math.max(row.grossAmount, row.platformRevenue)), 1));
  const y = (value) => 100 - (value / (4 * step)) * 100;
  const dense = buckets.length > 12 && period !== 'month';
  const selected = active && buckets[active.index];
  const isOpen = Boolean(selected);

  useEffect(() => {
    if (!isOpen) return;
    function dismiss(event) {
      if (event.key === 'Escape') setActive(null);
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [isOpen]);

  function show(button, index) {
    const slot = button.getBoundingClientRect();
    const plot = button.closest('.revenue-plot').getBoundingClientRect();
    const center = slot.left - plot.left + slot.width / 2;
    setActive({ index, left: center > plot.width / 2 ? center - 302 : center + 16 });
  }

  return (
    <div
      className="revenue-plot"
      role="group"
      aria-label={'Biểu đồ doanh thu theo ' + periods[period].toLowerCase()}
      onMouseLeave={() => setActive(null)}
    >
      <div className="revenue-axis" aria-hidden="true">
        {[4, 3, 2, 1, 0].map((tick) => (
          <span key={tick}>{axisLabel(step * tick)}</span>
        ))}
      </div>
      <div
        className="revenue-scroll"
        onScroll={(event) => {
          const focused = event.currentTarget.querySelector('.revenue-slot:focus-visible');
          if (focused) show(focused, Number(focused.dataset.index));
          else setActive(null);
        }}
      >
        <div
          className="revenue-track"
          data-dense={dense}
          data-compact={buckets.length > 5}
          style={{ '--count': buckets.length }}
        >
          {paths.length > 0 && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {paths.map((field) => (
                <polyline
                  key={field}
                  className={field}
                  points={buckets
                    .map((row, index) => [((index + 0.5) / buckets.length) * 100, y(row[field])].join(','))
                    .join(' ')}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          )}
          {buckets.map((row, index) => (
            <button
              type="button"
              key={row.from}
              className="revenue-slot"
              data-index={index}
              tabIndex={index === 0 ? 0 : -1}
              onKeyDown={(event) => {
                const slot = event.currentTarget;
                const next =
                  event.key === 'ArrowLeft' ? slot.previousElementSibling : slot.nextElementSibling;
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                  event.preventDefault();
                  if (next?.matches('button')) next.focus();
                }
              }}
              aria-label={
                periodLabel(row) +
                ', thanh toán ' +
                amounts.format(row.grossAmount) +
                ' ₫, thuộc đơn đã hoàn ' +
                amounts.format(row.refundedBookingAmount) +
                ' ₫, Net GMV ' +
                amounts.format(row.netSales) +
                ' ₫' +
                (series.platformRevenue
                  ? ', doanh thu thực nền tảng ' + amounts.format(row.platformRevenue) + ' ₫'
                  : '')
              }
              data-active={index === active?.index}
              onFocus={(e) => show(e.currentTarget, index)}
              onMouseEnter={(e) => show(e.currentTarget, index)}
              onClick={(e) => show(e.currentTarget, index)}
              onBlur={() => setActive(null)}
            >
              {paths.map((field) => (
                <i key={field} className={field} style={{ top: y(row[field]) + '%' }} />
              ))}
              {!lines && (
                <span className="revenue-stack" style={{ height: 100 - y(row.grossAmount) + '%' }}>
                  <span className="refundedBookingAmount" style={{ flexGrow: row.refundedBookingAmount }} />
                  <span className="netSales" style={{ flexGrow: row.netSales }} />
                </span>
              )}
              {(!dense || index % 3 === 0) && (
                <small>
                  {period === 'month' ? formatDate(row.from).slice(3) : formatDate(row.from).slice(0, 5)}
                </small>
              )}
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <div role="tooltip" className="revenue-hover" style={{ '--anchor': active.left + 'px' }}>
          <strong>{periodLabel(selected)}</strong>
          <div>
            Thành công{' '}
            <b>
              <AdminMoney value={selected.grossAmount} />
            </b>
          </div>
          {Object.entries(series).map(([key, label]) => (
            <div key={key}>
              <span className={key}>{label}</span>
              <b>
                <AdminMoney value={selected[key]} />
              </b>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RevenueTrend({ report, period, onPeriod, buckets }) {
  const [lines, setLines] = useState(false);
  const series = report.daily.some((day) => day.platformRevenue != null) ? allSeries : baseSeries;
  return (
    <AdminPanel className="admin-panel revenue-trend">
      <div className="revenue-trend-heading">
        <div>
          <h2>Doanh thu theo thời gian</h2>
          <p>
            <span>{periodLabel(report)}</span>
            <span>
              {report.successfulPayments} giao dịch thành công · {report.ticketsSold} vé đã bán
            </span>
          </p>
        </div>
        <div className="revenue-tools">
          <div className="revenue-switch" role="group" aria-label="Nhóm theo thời gian">
            {Object.entries(periods).map(([key, label]) => (
              <button type="button" key={key} aria-pressed={period === key} onClick={() => onPeriod(key)}>
                {label}
              </button>
            ))}
          </div>
          <div className="revenue-switch" role="group" aria-label="Kiểu biểu đồ">
            <button
              type="button"
              aria-label="Biểu đồ cột"
              title="Biểu đồ cột"
              aria-pressed={!lines}
              onClick={() => setLines(false)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 16V9M10 16V4M16 16V7" strokeWidth="3" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Biểu đồ đường"
              title="Biểu đồ đường"
              aria-pressed={lines}
              onClick={() => setLines(true)}
            >
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M2 15L8 8L12 11L18 4" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      {buckets.length ? (
        <>
          <div className="revenue-legend">
            {Object.entries(series).map(([key, label]) => (
              <span key={key} className={key}>
                {label}
              </span>
            ))}
            <span>Đơn vị VND</span>
          </div>
          <RevenuePlot key={period} buckets={buckets} period={period} lines={lines} series={series} />
        </>
      ) : (
        <p className="admin-notice">Không có thanh toán thành công trong kỳ.</p>
      )}
    </AdminPanel>
  );
}

export function RevenueBreakdown({ report, period, rows }) {
  const unit = periods[period];
  const hasFees = report.daily.some((day) => day.platformRevenue != null);
  return (
    <AdminPanel className="admin-panel report-history">
      <div className="report-history-heading">
        <h2>Chi tiết theo {unit.toLowerCase()}</h2>
        <button type="button" className="secondary" onClick={() => downloadRevenueCsv(report, rows, unit)}>
          <Icon aria-hidden="true">download</Icon>Xuất CSV
        </button>
      </div>
      <div className="admin-table-scroll revenue-breakdown">
        <table aria-label={'Doanh thu theo ' + unit.toLowerCase()}>
          <thead>
            <tr>
              <th>{unit}</th>
              <th>Thành công</th>
              <th>Thuộc đơn đã hoàn</th>
              <th>Net GMV</th>
              {hasFees && <th>Doanh thu thực nền tảng</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.from}>
                <td>{periodLabel(row)}</td>
                <td data-label="Thành công">
                  <AdminMoney value={row.grossAmount} />
                </td>
                <td data-label="Thuộc đơn đã hoàn">
                  <AdminMoney value={row.refundedBookingAmount} />
                </td>
                <td data-label="Net GMV">
                  <AdminMoney value={row.netSales} />
                </td>
                {hasFees && (
                  <td data-label="Doanh thu thực nền tảng">
                    <AdminMoney value={row.platformRevenue} />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <details className="admin-report-note">
        <summary>Cách tính thanh toán và hoàn tiền</summary>
        <p>Kỳ báo cáo tối đa 366 ngày, theo múi giờ {report.timeZone}. Tuần bắt đầu từ thứ Hai.</p>
        <p>
          Biểu đồ hiển thị đến ngày hiện tại. Bảng chi tiết bao gồm các kỳ có thanh toán thành công hoặc ghi
          nhận phí nền tảng.
        </p>
        <p>
          Giá trị đơn đã hoàn dựa trên trạng thái hoàn tiền hiện tại và được tính theo ngày thanh toán gốc.
        </p>
      </details>
    </AdminPanel>
  );
}
