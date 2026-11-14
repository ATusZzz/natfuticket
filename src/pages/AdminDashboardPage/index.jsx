import AdminModulePage from './AdminModulePage.jsx';
import PendingApprovals from './PendingApprovals.jsx';

export default function AdminDashboardPage() {
  return (
    <AdminModulePage
      activeVariant="tong_quan_admin"
      title="Quản trị nền tảng"
      summary="Xem hồ sơ sự kiện trong hệ thống."
    >
      <PendingApprovals />
    </AdminModulePage>
  );
}
