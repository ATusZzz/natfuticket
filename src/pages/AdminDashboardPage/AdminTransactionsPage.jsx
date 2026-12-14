import AdminModulePage from './AdminModulePage.jsx';
import LiveTransactions from './LiveTransactions.jsx';

export default function AdminTransactionsPage() {
  return (
    <AdminModulePage
      activeVariant="giao_dich_he_thong"
      title="Giao dịch hệ thống"
      summary="Tra cứu giao dịch thanh toán và xem chi tiết đơn hàng."
    >
      <LiveTransactions />
    </AdminModulePage>
  );
}
