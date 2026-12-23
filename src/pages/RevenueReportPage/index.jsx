import { useMemo, useState } from 'react';
import AdminModulePage from '../AdminDashboardPage/AdminModulePage.jsx';
import { AdminPanel, AdminMoney, AdminDate } from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import { adminQuery } from '../../services/adminApi.js';
import RevenueTrend, { RevenueBreakdown } from './RevenueTrend.jsx';
import RevenueFilters from './RevenueFilters.jsx';
import { RevenueMetrics, PaymentMethods } from './RevenueSummary.jsx';
import EventReconciliations from './EventReconciliations.jsx';
import { groupRevenue, quickRange } from './revenuePeriods.js';
import './RevenueTrend.css';
import './RevenueReport.css';

const presets = {
  week: '7 ngày qua',
  thirty: '30 ngày qua',
  current: 'Tháng hiện tại',
  year: '12 tháng qua',
};

export default function RevenueReportPage() {
  const [customDates, setDates] = useState(null);
  const [query, setQuery] = useState({});
  const [source, setSource] = useState('all');
  const resource = useAdminResource(
    '/api/admin/revenue?' +
      adminQuery({
        ...query,
        source: source === 'all' ? undefined : source,
      }),
  );
  const unsupported = resource.data && (resource.data.source ?? 'all') !== source;
  const report = unsupported ? null : resource.data;
  const dates = customDates ?? { from: report?.from ?? '', to: report?.to ?? '' };
  const [period, setPeriod] = useState('day');
  const [preset, setPreset] = useState('current');
  const buckets = useMemo(() => groupRevenue(report, period), [report, period]);
  const rows = buckets.filter((bucket) => bucket.hasActivity);

  function applyPreset(key) {
    const range = key === 'current' ? {} : quickRange(key);
    setDates(key === 'current' ? null : range);
    setQuery(range);
    setPreset(key);
    setPeriod(key === 'year' ? 'month' : 'day');
    if (preset === key) resource.reload();
  }

  return (
    <AdminModulePage
      activeVariant="bao_cao_doanh_thu"
      title="Doanh thu toàn nền tảng"
      actions={
        <div className="revenue-presets" role="group" aria-label="Chọn nhanh kỳ báo cáo">
          {Object.entries(presets).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={key === preset} onClick={() => applyPreset(key)}>
              {label}
            </button>
          ))}
        </div>
      }
    >
      <RevenueFilters
        key={resource.loading ? 'loading' : 'ready'}
        source={source}
        onSource={setSource}
        dates={dates}
        setDates={setDates}
        resource={unsupported ? { ...resource, data: null } : resource}
        onSubmit={() => {
          setPreset(null);
          setQuery({ ...dates });
          resource.reload();
        }}
      />
      {unsupported && (
        <p role="alert">Máy chủ chưa hỗ trợ lọc nguồn giao dịch. Hãy chọn Tất cả hoặc cập nhật máy chủ.</p>
      )}
      {resource.loading && (
        <div className="report-loading" aria-hidden="true">
          <div className="admin-grid admin-dashboard-metrics">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <span />
        </div>
      )}
      {report && (
        <>
          {source !== 'all' && (
            <p className="admin-muted">
              Phí ghi nhận và tiền đã trả chỉ tính cho sự kiện xác định được một nguồn. Chọn Tất cả để xem
              phiếu có cả hai nguồn và chênh lệch trong kỳ.
            </p>
          )}
          <RevenueMetrics report={report} />
          {(report.pendingPayout < 0 ||
            report.eventReconciliations?.some((row) => row.pendingPayout < 0)) && (
            <p className="admin-muted">
              Chênh lệch có thể âm nếu kỳ này trả tiền vé của kỳ trước. Đây không phải tổng số tiền còn nợ ban
              tổ chức.
            </p>
          )}
          <div className="report-analytics">
            <RevenueTrend report={report} period={period} onPeriod={setPeriod} buckets={buckets} />
            <PaymentMethods methods={report.paymentMethods} />
          </div>
          <EventReconciliations events={report.eventReconciliations} />
          {rows.length > 0 && <RevenueBreakdown report={report} period={period} rows={rows} />}
          <AdminPanel title="Đối soát sự kiện tạo trong kỳ">
            <div className="admin-table-scroll">
              <table aria-label="Đối soát sự kiện">
                <thead>
                  <tr>
                    <th>Sự kiện</th>
                    <th>Doanh thu đối soát</th>
                    <th>Phí đã ghi nhận</th>
                    <th>Thực nhận Organizer</th>
                    <th>Trạng thái</th>
                    <th>Đã chuyển lúc</th>
                  </tr>
                </thead>
                <tbody>
                  {report.settlements.map((item) => (
                    <tr key={item.id}>
                      <td>{item.eventTitle}</td>
                      <td>
                        <AdminMoney value={item.grossAmount} />
                      </td>
                      <td>
                        <AdminMoney value={item.platformFee} />
                      </td>
                      <td>
                        <AdminMoney value={item.netAmount} />
                      </td>
                      <td>
                        {{
                          PENDING: 'Chờ thanh toán',
                          PROCESSING: 'Đang xử lý',
                          COMPLETED: 'Đã trả',
                          REJECTED: 'Đã từ chối',
                        }[item.status] ?? item.status}
                      </td>
                      <td>
                        <AdminDate value={item.transferredAt} />
                      </td>
                    </tr>
                  ))}
                  {!report.settlements.length && (
                    <tr>
                      <td colSpan={6}>Không có hồ sơ đối soát trong kỳ.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <details className="admin-report-note">
              <summary>Cách tính đối soát</summary>
              <p>
                Chênh lệch trong kỳ bằng Net GMV trừ phí ghi nhận và tiền đã chuyển trong cùng kỳ. Bảng theo sự kiện
                bao gồm cả sự kiện chỉ phát sinh phí hoặc chuyển tiền.
              </p>
              <p>
                Bảng hiển thị tối đa 100 hồ sơ gần nhất. Tổng phí tính trên toàn bộ hồ sơ tạo trong kỳ, trừ hồ
                sơ bị từ chối.
              </p>
              <p>
                Tiền đã chuyển tính theo ngày chuyển thực tế của hồ sơ hoàn tất. Phí lịch sử giữ nguyên khi
                cấu hình thay đổi.
              </p>
            </details>
          </AdminPanel>
        </>
      )}
    </AdminModulePage>
  );
}
