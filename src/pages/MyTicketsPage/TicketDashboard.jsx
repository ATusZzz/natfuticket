import { usePageController } from '../../hooks/PageControllerContext.jsx';
import TicketCard from './TicketCard.jsx';
import { AccountListHeader, AccountListResults, AccountPagination } from './AccountListControls.jsx';

const ticketFilters = [
  ['VALID', 'Còn hiệu lực'],
  ['USED', 'Đã sử dụng'],
  ['INACTIVE', 'Đã hủy / Hết hạn'],
  ['ALL', 'Tất cả'],
];

export default function TicketDashboard() {
  const c = usePageController();
  const counts = c.data?.statusCounts;
  const statusTotals = counts && {
    VALID: counts.VALID ?? 0,
    USED: counts.USED ?? 0,
    INACTIVE: (counts.CANCELLED ?? 0) + (counts.EXPIRED ?? 0),
    ALL: Object.values(counts).reduce((total, count) => total + count, 0),
  };
  const filters = ticketFilters.map(([value, label]) => [
    value, statusTotals ? `${label} (${statusTotals[value]})` : label,
  ]);
  return (
    <section className="account-list-panel" aria-label="Vé của tôi">
      <AccountListHeader title="Vé của tôi"
        description="Quản lý vé điện tử và xuất trình mã check-in khi tham dự sự kiện."
        filterLabel="Trạng thái vé" filters={filters} status={c.status} onFilter={c.setStatus}
        result={!c.loading && !c.error && c.data ? `${c.data.total} vé` : ''}>
        <label className="account-ticket-search">
          <span className="sr-only">Tìm vé</span>
          <Icon aria-hidden="true">search</Icon>
          <input
            type="search"
            maxLength={100}
            value={c.query}
            onChange={(e) => c.setQuery(e.target.value)}
            placeholder="Tìm tên sự kiện hoặc mã vé"
          />
        </label>
      </AccountListHeader>
      <AccountListResults data={c.error ? null : c.data} loading={c.loading}>
        {c.loading ? (
          <p role="status">Đang tải vé…</p>
        ) : c.error ? (
          <div role="alert">
            <p>{c.error}</p>
            <button className="mt-2 underline" onClick={c.loadTickets}>
              Thử lại
            </button>
          </div>
        ) : (
          <>
            {!c.data?.items.length && (
              <p className="account-empty">
                Chưa có vé phù hợp.
              </p>
            )}
            {c.data?.items.map((t) => (
              <TicketCard key={t.ticketCode} ticket={t} onOpen={c.openTicket} />
            ))}
          </>
        )}
      </AccountListResults>
      {!c.error && <AccountPagination data={c.data} page={c.page} label="Phân trang vé"
        loading={c.loading} onChange={c.setPage} />}
    </section>
  );
}
import Icon from '../../components/common/Icon.jsx';
