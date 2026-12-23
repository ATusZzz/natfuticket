import { AdminMetric, AdminMoney, AdminPanel } from '../../components/admin/AdminControls.jsx';
import { formatDate } from './revenuePeriods.js';

const percent = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

function Change({ value, comparison }) {
  if (value == null) return null;
  const { previousFrom, previousTo } = comparison;
  const label = (value > 0 ? '+' : '') + percent.format(value) + '%';
  const detail =
    previousFrom && previousTo
      ? 'So với ' + formatDate(previousFrom) + ' – ' + formatDate(previousTo)
      : 'So với kỳ trước';
  return (
    <span
      className="report-change"
      data-sign={Math.sign(value)}
      title={detail}
      aria-label={label + ' ' + detail}
    >
      {label}
    </span>
  );
}

export function RevenueMetrics({ report }) {
  const { comparison } = report;
  return (
    <div className="admin-grid admin-dashboard-metrics revenue-kpis">
      <AdminMetric icon="payments" label="Thanh toán thành công" amount={report.grossAmount} />
      <AdminMetric icon="undo" label="Giá trị thuộc đơn đã hoàn" amount={report.refundedBookingAmount} />
      <AdminMetric
        icon="account_balance_wallet"
        label="Giá trị giao dịch ròng (Net GMV)"
        count={
          <>
            <AdminMoney value={report.netSales} />
            <Change value={comparison?.netSalesChangePercent} comparison={comparison} />
          </>
        }
      />
      <AdminMetric
        icon="receipt_long"
        label="Doanh thu thực nền tảng"
        count={
          <>
            <AdminMoney value={report.recordedPlatformFees} />
            <Change value={comparison?.platformRevenueChangePercent} comparison={comparison} />
            {report.estimatedPlatformFees != null && (
              <small className="report-estimate">
                Phí dự kiến · <AdminMoney value={report.estimatedPlatformFees} />
              </small>
            )}
          </>
        }
      />
      <AdminMetric icon="account_balance" label="Đã chuyển Organizer" amount={report.paidOutAmount} />
      <AdminMetric
        icon="schedule"
        label="Chênh lệch trong kỳ"
        amount={report.pendingPayout}
        count={
          report.pendingPayout == null || report.eventReconciliations?.some((row) => row.mixedSources)
            ? '—'
            : undefined
        }
      />
    </div>
  );
}

export function PaymentMethods({ methods = [] }) {
  const total = methods.reduce((sum, item) => sum + Number(item.netSales), 0);
  return (
    <AdminPanel className="admin-panel report-methods">
      <h2>Cổng thanh toán</h2>
      <p>Tỷ trọng theo Net GMV</p>
      {!methods.length ? (
        <p className="admin-notice">Chưa có giao dịch trong kỳ.</p>
      ) : (
        <ul>
          {methods.map((item) => {
            const share = total > 0 ? (item.netSales / total) * 100 : 0;
            return (
              <li key={item.method}>
                <div>
                  <strong>{item.method}</strong>
                  <b>{percent.format(share)}%</b>
                </div>
                <progress value={share} max="100" aria-label={'Tỷ trọng ' + item.method} />
                <div>
                  <span>{item.transactionCount} giao dịch</span>
                  <span>
                    <AdminMoney value={item.netSales} />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AdminPanel>
  );
}
