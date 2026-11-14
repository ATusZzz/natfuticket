import AdminModulePage from './AdminModulePage.jsx';
import PendingApprovals from './PendingApprovals.jsx';
import LiveTransactions from './LiveTransactions.jsx';

export default function AdminDashboardPage() {
  return (
    <AdminModulePage
      activeVariant="tong_quan_admin"
      title="Quản trị nền tảng"
      summary="Xem hồ sơ sự kiện và tra cứu giao dịch trong hệ thống."
    >
      <PendingApprovals />
      <LiveTransactions />
    </AdminModulePage>
  );
}
