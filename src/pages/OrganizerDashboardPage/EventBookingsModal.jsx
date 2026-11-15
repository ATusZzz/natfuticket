import { useEffect, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import { fetchEventBookings } from '../../services/organizerEvents.js';
import { formatVND } from '../../utils/classes.js';
const statusMeta = {
  PENDING: ['Chờ thanh toán', 'border-amber-300 bg-amber-50 text-amber-900'],
  CONFIRMED: ['Đã xác nhận', 'border-emerald-300 bg-emerald-50 text-emerald-800'],
  CANCELLED: ['Đã hủy', 'border-red-300 bg-red-50 text-red-800'],
  REFUNDED: ['Đã hoàn tiền', 'border-slate-300 bg-slate-100 text-slate-700'],
};
const date = (v) =>
  v ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(v)) : '—';
export default function EventBookingsModal({ event, onClose }) {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const c = new AbortController();
    let active = true;
    setLoading(true);
    fetchEventBookings(event, { keyword, status, page, signal: c.signal })
      .then((x) => active && setData(x))
      .catch((e) => active && setError(e.message || 'Không thể tải danh sách đơn đặt vé.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
      c.abort();
    };
  }, [event, keyword, status, page]);
  useEffect(() => {
    const fn = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookings-title"
        className="flex max-h-[90vh] w-full max-w-7xl flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Đơn đặt vé</p>
            <h2 id="bookings-title" className="mt-1 text-xl font-bold text-[#20252B] sm:text-2xl">
              {event.title}
            </h2>
          </div>
          <Button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-xs font-semibold"
          >
            Đóng
          </Button>
        </header>
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(0);
              }}
              placeholder="Tìm mã đơn, người mua, email hoặc số điện thoại"
              className="min-w-0 flex-1 rounded-xl border border-[#E2DED5] px-3 py-2 text-sm"
            />
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(0);
              }}
          className="w-[168px] rounded-xl border border-[#E2DED5] px-3 py-2 text-sm"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="PENDING">Chờ thanh toán</option>
              <option value="CONFIRMED">Đã xác nhận</option>
              <option value="CANCELLED">Đã hủy</option>
              <option value="REFUNDED">Đã hoàn tiền</option>
            </select>
          </div>
          {error && (
            <p role="alert" className="mb-3 text-sm text-red-800">
              {error}
            </p>
          )}
          <div className="overflow-x-auto rounded-2xl border border-[#E2DED5]">
            <table className="min-w-[1080px] w-full text-left text-sm">
              <thead className="border-b border-[#E2DED5] bg-[#F6F4EF] text-xs font-bold uppercase tracking-wide text-[#68727C]">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Người mua</th>
                  <th className="px-4 py-3">Liên hệ</th>
                  <th className="px-4 py-3">Loại vé</th>
                  <th className="px-4 py-3 text-right">Số vé</th>
                  <th className="px-4 py-3 text-right">Tổng tiền</th>
                  <th className="px-4 py-3">Thời gian đặt</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9E1]">
                {!loading &&
                  (data?.items || []).map((x) => {
                    const m = statusMeta[x.status] || [
                      x.status,
                      'border-[#E2DED5] bg-[#F6F4EF] text-[#414A52]',
                    ];
                    return (
                      <tr key={x.bookingId}>
                        <td className="px-4 py-3 font-semibold text-[#20252B]">{x.bookingCode}</td>
                        <td className="px-4 py-3">{x.contactName}</td>
                        <td className="px-4 py-3 text-[#68727C]">
                          <div>{x.contactEmail}</div>
                          <div>{x.contactPhone}</div>
                        </td>
                        <td className="px-4 py-3">{x.ticketTypes}</td>
                        <td className="px-4 py-3 text-right">{x.ticketQuantity}</td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {formatVND(Number(x.totalAmount || 0))}
                        </td>
                        <td className="px-4 py-3">{date(x.bookingDate)}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${m[1]}`}
                          >
                            {m[0]}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                {loading && (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-[#68727C]">
                      Đang tải đơn đặt vé...
                    </td>
                  </tr>
                )}
                {!loading && !(data?.items || []).length && (
                  <tr>
                    <td colSpan="8" className="px-4 py-8 text-center text-[#68727C]">
                      Không tìm thấy đơn đặt vé phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {data && data.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-[#68727C]">{data.totalElements} đơn đặt vé</span>
              <div className="flex gap-2">
                <Button
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-[#E2DED5] px-3 py-1.5 disabled:opacity-40"
                >
                  Trước
                </Button>
                <span className="px-2 py-1.5">
                  {page + 1}/{data.totalPages}
                </span>
                <Button
                  disabled={page >= data.totalPages - 1}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-[#E2DED5] px-3 py-1.5 disabled:opacity-40"
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
