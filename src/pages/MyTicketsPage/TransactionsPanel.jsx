import useTransactions from '../../hooks/useTransactions.js';
import { transactionStatuses } from '../../services/payments.js';
import TransactionCard from './TransactionCard.jsx';
import TransactionDetailsModal from './TransactionDetailsModal.jsx';
import { AccountListHeader, AccountListResults, AccountPagination } from './AccountListControls.jsx';

const transactionFilters = [['', 'Tất cả'], ...Object.entries(transactionStatuses)];
const monthFormat = new Intl.DateTimeFormat('en-GB', { month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' });

function transactionMonth(transaction) {
  const date = new Date(transaction.paidAt);
  return transaction.paidAt && Number.isFinite(date.getTime()) ? `Tháng ${monthFormat.format(date)}` : 'Chưa có thời gian giao dịch';
}

export default function TransactionsPanel() {
  const c = useTransactions();
  const groups = new Map();
  for (const transaction of c.data?.items ?? []) {
    const month = transactionMonth(transaction);
    if (!groups.has(month)) groups.set(month, []);
    groups.get(month).push(transaction);
  }
  return (
    <section className="account-list-panel account-transaction-panel" aria-label="Lịch sử giao dịch">
      <AccountListHeader title="Lịch sử giao dịch" description="Theo dõi các khoản thanh toán, phương thức và trạng thái giao dịch."
        filterLabel="Trạng thái giao dịch" filters={transactionFilters}
        status={c.status} onFilter={c.setStatus}
        result={!c.loading && !c.error && c.data ? `Hiển thị ${c.data.items.length} trên ${c.data.total} giao dịch` : ''} />
      <AccountListResults data={c.error ? null : c.data} loading={c.loading}>
        {c.loading ? (
          <p role="status">Đang tải giao dịch…</p>
        ) : c.error ? (
          <div role="alert">
            <p>{c.error}</p>
            <button className="mt-2 underline" onClick={c.loadTransactions}>
              Thử lại
            </button>
          </div>
        ) : (
          <>
            {!c.data?.items.length && (
              <p className="account-empty">
                Chưa có giao dịch phù hợp.
              </p>
            )}
            {[...groups].map(([month, transactions]) => (
              <section key={month} className="account-transaction-month" aria-label={month}>
                <h3>{month}</h3>
                {transactions.map((t) => (
                  <TransactionCard key={t.transactionCode} transaction={t} onOpen={c.openTransaction} />
                ))}
              </section>
            ))}
          </>
        )}
      </AccountListResults>
      {!c.error && <AccountPagination data={c.data} page={c.page} label="Phân trang giao dịch"
        loading={c.loading} onChange={c.setPage} />}
      <TransactionDetailsModal controller={c} />
    </section>
  );
}
