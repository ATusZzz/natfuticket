import AdminModulePage from './AdminModulePage.jsx';
import PendingApprovals from './PendingApprovals.jsx';

export default function AdminEventRequestsPage() {
  return (
    <AdminModulePage
      activeVariant="yeu_cau_su_kien"
      title="Yêu cầu sự kiện"
      summary="Xem hồ sơ và xét duyệt các yêu cầu sự kiện."
    >
      <PendingApprovals />
    </AdminModulePage>
  );
}
