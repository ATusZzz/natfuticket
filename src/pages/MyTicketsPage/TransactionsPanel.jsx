import useTransactions from '../../hooks/useTransactions.js';
import { transactionStatuses } from '../../services/payments.js';
import TransactionCard from './TransactionCard.jsx';
import TransactionDetailsModal from './TransactionDetailsModal.jsx';
export default function TransactionsPanel() {
  const c = useTransactions();
  return (
    <section className="space-y-5" aria-label="Lịch sử giao dịch">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Lịch sử giao dịch</h2>
        <label className="flex items-center gap-2 text-sm">
          Trạng thái
          <select
            value={c.status}
            onChange={(e) => c.setStatus(e.target.value)}
            className="min-h-11 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 pr-10"
          >
            <option value="">Tất cả</option>
            {Object.entries(transactionStatuses).map(([s, label]) => (
              <option key={s} value={s}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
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
            <p className="rounded-2xl border border-dashed border-[#D8D2C8] bg-white p-8 text-center text-[#68727C]">
              Chưa có giao dịch phù hợp.
            </p>
          )}
          {c.data?.items.map((t) => (
            <TransactionCard key={t.transactionCode} transaction={t} onOpen={c.openTransaction} />
          ))}
          {!!c.data?.total && (
            <nav
              className="flex items-center justify-between gap-3 text-sm"
              aria-label="Phân trang giao dịch"
            >
              <button
                className="min-h-11 disabled:opacity-40"
                disabled={!c.page}
                onClick={() => c.setPage(c.page - 1)}
              >
                Trang trước
              </button>
              <span>
                Trang {c.page + 1} · {c.data.total} giao dịch
              </span>
              <button
                className="min-h-11 disabled:opacity-40"
                disabled={!c.data.hasMore}
                onClick={() => c.setPage(c.page + 1)}
              >
                Trang sau
              </button>
            </nav>
          )}
        </>
      )}
      <TransactionDetailsModal controller={c} />
    </section>
  );
}
