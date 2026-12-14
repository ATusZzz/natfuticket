import AdminModulePage from './AdminModulePage.jsx';
import PendingApprovals from './PendingApprovals.jsx';

export default function AdminEventRequestsPage() {
  return (
    <AdminModulePage activeVariant="yeu_cau_su_kien" title="Yêu cầu sự kiện">
      <PendingApprovals />
    </AdminModulePage>
  );
}
