import AdminModulePage from './AdminModulePage.jsx';
import { Navigate, useLocation } from 'react-router-dom';
import { AdminFeedback, AdminMetric } from '../../components/admin/AdminControls.jsx';
import Icon from '../../components/common/Icon.jsx';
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
      actions={
        <button
          type="button"
          aria-label="Làm mới tổng quan"
          disabled={resource.loading}
          onClick={resource.reload}
        >
          <Icon aria-hidden="true">refresh</Icon>
          Làm mới
        </button>
      }
    >
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && (
        <div className="admin-grid admin-dashboard-metrics">
          <AdminMetric icon="group" label="Tổng tài khoản" count={resource.data.totalUsers} />
          <AdminMetric icon="person_check" label="Tài khoản hoạt động" count={resource.data.activeUsers} />
          <AdminMetric icon="pending_actions" label="Sự kiện chờ duyệt" count={resource.data.pendingEvents} />
          <AdminMetric
            icon="event_available"
            label="Sự kiện đã xuất bản"
            count={resource.data.publishedEvents}
          />
          <AdminMetric
            icon="payments"
            label="Thanh toán thành công tháng này"
            amount={resource.data.month.grossAmount}
          />
          <AdminMetric
            icon="receipt_long"
            label="Phí ghi nhận trên đối soát tháng này"
            amount={resource.data.month.recordedPlatformFees}
          />
        </div>
      )}
    </AdminModulePage>
  );
}
