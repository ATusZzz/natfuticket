import { usePageController } from '../../hooks/PageControllerContext.jsx';
import TicketCard from './TicketCard.jsx';
export default function TicketDashboard() {
  const c = usePageController();
  return (
    <section className="space-y-5" aria-label="Vé của tôi">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold">Vé của tôi</h2>
        <span className="text-sm text-[#68727C]">{c.data?.total ?? 0} vé</span>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="ticket-filter">
          Trạng thái vé
        </label>
        <select
          id="ticket-filter"
          value={c.status}
          onChange={(e) => c.setStatus(e.target.value)}
          className="min-h-11 rounded-xl border border-[#E2DED5] bg-white px-4 py-2 pr-10 text-sm"
        >
          <option value="VALID">Còn hiệu lực</option>
          <option value="USED">Đã sử dụng</option>
          <option value="INACTIVE">Đã hủy / Hết hạn</option>
          <option value="ALL">Tất cả</option>
        </select>
        <label className="sr-only" htmlFor="ticket-search">
          Tìm vé
        </label>
        <input
          id="ticket-search"
          type="search"
          maxLength={100}
          value={c.query}
          onChange={(e) => c.setQuery(e.target.value)}
          placeholder="Tìm tên sự kiện hoặc mã vé"
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#E2DED5] bg-white px-4 py-2 text-sm"
        />
      </div>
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
            <p className="rounded-2xl border border-dashed border-[#D8D2C8] bg-white px-5 py-12 text-center text-[#68727C]">
              Chưa có vé phù hợp.
            </p>
          )}
          {c.data?.items.map((t) => (
            <TicketCard key={t.ticketCode} ticket={t} onOpen={c.openTicket} />
          ))}
          {!!c.data?.total && (
            <nav className="flex items-center justify-between gap-3 text-sm" aria-label="Phân trang vé">
              <button
                className="min-h-11 disabled:opacity-40"
                disabled={!c.page}
                onClick={() => c.setPage(c.page - 1)}
              >
                Trang trước
              </button>
              <span>
                Trang {c.page + 1} · {c.data.total} vé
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
    </section>
  );
}
