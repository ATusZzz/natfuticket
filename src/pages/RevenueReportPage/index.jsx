import { useState } from 'react';
import AdminModulePage from '../AdminDashboardPage/AdminModulePage.jsx';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminMoney,
  AdminDate,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import { adminQuery } from '../../services/adminApi.js';
import { downloadRevenueCsv } from '../../services/adminReports.js';

export default function RevenueReportPage() {
  const [dates, setDates] = useState({ from: '', to: '' });
  const [query, setQuery] = useState({});
  const resource = useAdminResource('/api/admin/revenue?' + adminQuery(query));
  const report = resource.data;
  const max = report ? Math.max(1, ...report.daily.map((day) => Number(day.grossAmount))) : 1;
  return (
    <AdminModulePage
      activeVariant="bao_cao_doanh_thu"
      title="Doanh thu toàn nền tảng"
      summary="Theo dõi thanh toán thành công, giá trị thuộc đơn đã hoàn và số tiền đối soát thực tế. Khoảng ngày tính theo giờ Việt Nam."
    >
      <AdminPanel title="Kỳ báo cáo">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery({ ...dates });
          }}
        >
          <AdminField label="Từ ngày">
            <input
              type="date"
              required
              value={dates.from}
              onChange={(event) => setDates({ ...dates, from: event.target.value })}
            />
          </AdminField>
          <AdminField label="Đến ngày">
            <input
              type="date"
              required
              value={dates.to}
              onChange={(event) => setDates({ ...dates, to: event.target.value })}
            />
          </AdminField>
          <button type="submit">Xem báo cáo</button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setQuery({});
              setDates({ from: '', to: '' });
              resource.reload();
            }}
          >
            Tháng hiện tại
          </button>
          <button
            type="button"
            disabled={!report || resource.loading}
            onClick={() => downloadRevenueCsv(report)}
          >
            Xuất CSV
          </button>
        </form>
        <AdminFeedback {...resource} retry={resource.reload} />
      </AdminPanel>
      {report && (
        <>
          <div className="admin-grid">
            {[
              ['Thanh toán thành công', report.grossAmount],
              ['Giá trị thuộc đơn đã hoàn', report.refundedBookingAmount],
              ['Doanh thu còn lại', report.netSales],
              ['Phí ghi nhận trên đối soát', report.recordedPlatformFees],
              ['Đã chuyển Organizer', report.paidOutAmount],
            ].map(([label, value]) => (
              <div className="admin-metric" key={label}>
                <span>{label}</span>
                <strong>
                  <AdminMoney value={value} />
                </strong>
              </div>
            ))}
            <div className="admin-metric">
              <span>Vé trong đơn đã xác nhận</span>
              <strong>{report.ticketsSold}</strong>
            </div>
          </div>
          <AdminPanel title={`Thanh toán theo ngày · ${report.from} → ${report.to}`}>
            <p className="admin-muted">
              {report.successfulPayments} giao dịch thành công · Múi giờ {report.timeZone}. Mỗi báo
              cáo tối đa 366 ngày.
            </p>
            {report.daily.length ? (
              <div
                className="admin-chart"
                role="img"
                aria-label="Biểu đồ tiền thanh toán thành công theo ngày"
              >
                {report.daily.map((day) => (
                  <div key={day.day} title={`${day.day}: ${day.grossAmount} VND`}>
                    <i
                      style={{ height: `${Math.max(1, (Number(day.grossAmount) / max) * 90)}%` }}
                    />
                    <small>{day.day.slice(5)}</small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="admin-notice">Không có thanh toán thành công trong kỳ.</p>
            )}
            <div className="admin-table-scroll">
              <table aria-label="Doanh thu theo ngày">
                <thead>
                  <tr>
                    <th>Ngày thanh toán</th>
                    <th>Thành công</th>
                    <th>Thuộc đơn đã hoàn</th>
                    <th>Còn lại</th>
                  </tr>
                </thead>
                <tbody>
                  {report.daily.map((day) => (
                    <tr key={day.day}>
                      <td>{day.day}</td>
                      <td>
                        <AdminMoney value={day.grossAmount} />
                      </td>
                      <td>
                        <AdminMoney value={day.refundedBookingAmount} />
                      </td>
                      <td>
                        <AdminMoney value={day.netSales} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="admin-muted">
              Giá trị thuộc đơn đã hoàn được xác định theo trạng thái đã hoàn tiền hiện tại của đơn
              và ngày thanh toán gốc. Đây chưa phải báo cáo dòng tiền hoàn theo ngày hoàn; hệ thống
              hiện chưa có sổ giao dịch hoàn tiền riêng.
            </p>
          </AdminPanel>
          <AdminPanel title="Đối soát sự kiện tạo trong kỳ">
            <p className="admin-muted">
              Tối đa 100 hồ sơ gần nhất. Tổng phí tính trên toàn bộ hồ sơ không bị từ chối được tạo
              trong kỳ; tiền đã chuyển tính theo ngày chuyển thực tế của hồ sơ đã hoàn tất. Các chỉ
              số dùng mốc ngày riêng, không tính lại phí lịch sử theo cấu hình hiện tại.
            </p>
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
                      <td>{item.status}</td>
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
          </AdminPanel>
        </>
      )}
    </AdminModulePage>
  );
}
