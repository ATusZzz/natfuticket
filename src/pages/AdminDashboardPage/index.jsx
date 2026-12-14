import AdminModulePage from './AdminModulePage.jsx';
import { Navigate, useLocation } from 'react-router-dom';
import { AdminFeedback, AdminMoney, AdminPanel } from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';

export default function AdminDashboardPage() {
  const { hash } = useLocation();
  const legacyPage = {
    '#pending-approvals': '/yeu-cau-su-kien',
    '#live-transactions': '/giao-dich-he-thong',
  }[hash];
  const resource = useAdminResource(legacyPage ? null : '/api/admin/dashboard');
  if (legacyPage) return <Navigate to={legacyPage} replace />;
  return (
    <AdminModulePage
      activeVariant="tong_quan_admin"
      title="Tổng quan nền tảng"
      summary="Theo dõi tài khoản, yêu cầu sự kiện và giao dịch từ dữ liệu hệ thống."
    >
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && (
        <div className="admin-grid admin-dashboard-metrics">
          <div className="admin-metric">
            <span>Tổng tài khoản</span>
            <strong>{resource.data.totalUsers}</strong>
          </div>
          <div className="admin-metric">
            <span>Tài khoản hoạt động</span>
            <strong>{resource.data.activeUsers}</strong>
          </div>
          <div className="admin-metric">
            <span>Sự kiện chờ duyệt</span>
            <strong>{resource.data.pendingEvents}</strong>
          </div>
          <div className="admin-metric">
            <span>Sự kiện đã xuất bản</span>
            <strong>{resource.data.publishedEvents}</strong>
          </div>
          <div className="admin-metric">
            <span>Thanh toán thành công tháng này</span>
            <strong>
              <AdminMoney value={resource.data.month.grossAmount} />
            </strong>
          </div>
          <div className="admin-metric">
            <span>Phí ghi nhận trên đối soát tháng này</span>
            <strong>
              <AdminMoney value={resource.data.month.recordedPlatformFees} />
            </strong>
          </div>
        </div>
      )}
      <AdminPanel>
        <button type="button" className="secondary" onClick={resource.reload}>
          Làm mới tổng quan
        </button>
      </AdminPanel>
    </AdminModulePage>
  );
}
