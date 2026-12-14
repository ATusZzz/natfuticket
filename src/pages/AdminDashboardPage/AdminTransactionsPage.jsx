import AdminModulePage from './AdminModulePage.jsx';
import LiveTransactions from './LiveTransactions.jsx';

export default function AdminTransactionsPage() {
  return (
    <AdminModulePage activeVariant="giao_dich_he_thong" title="Giao dịch hệ thống">
      <LiveTransactions />
    </AdminModulePage>
  );
}
