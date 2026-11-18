import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLink from '../../components/common/AppLink.jsx';
import BookingDetailsModal from './BookingDetailsModal.jsx';
import BookingOrderCard from './BookingOrderCard.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';
import { bookingStatuses, fetchBooking, fetchBookings } from '../../services/bookings.js';

export default function BookingsPanel() {
  const { user, authLoading } = useAuthSession();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const page = Math.max(0, Number(params.get('page')) || 0);
  const code = params.get('booking') || '';
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const activeCode = useRef(code);
  activeCode.current = code;
  const updateOrder = useCallback((order) => {
    if (order.bookingCode === activeCode.current) setSelected(order);
    setRevision((value) => value + 1);
  }, []);
  useEffect(() => {
    if (authLoading || !user || user.role !== 'CUSTOMER') return;
    const abort = new AbortController();
    setLoading(true);
    setError('');
    fetchBookings(status, page, abort.signal)
      .then((list) => {
        if (!abort.signal.aborted) setData(list);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [user, authLoading, status, page, revision]);
  useEffect(() => {
    setSelected(null);
    setDetailError('');
    if (!code || authLoading || user?.role !== 'CUSTOMER') return;
    const abort = new AbortController();
    setDetailLoading(true);
    fetchBooking(code, abort.signal)
      .then((order) => {
        if (!abort.signal.aborted) setSelected(order);
      })
      .catch((e) => {
        if (!abort.signal.aborted) setDetailError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setDetailLoading(false);
      });
    return () => abort.abort();
  }, [code, user, authLoading]);
  useEffect(() => {
    const pending = data?.items.find((order) => order.status === 'PENDING');
    if (!pending) return;
    const delay = Math.max(0, Date.parse(pending.expiresAt) - Date.parse(pending.serverTime));
    const timer = setTimeout(() => setRevision((v) => v + 1), Math.min(delay, 2_147_483_647));
    return () => clearTimeout(timer);
  }, [data]);
  function change(values) {
    const next = new URLSearchParams(params);
    Object.entries(values).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  }
  if (authLoading) return <p>Đang tải…</p>;
  if (!user)
    return (
      <AppLink to="/dang-nhap" state={{ returnTo: '/ve-cua-toi?tab=bookings' }}>
        Đăng nhập để xem đơn đặt vé
      </AppLink>
    );
  if (user.role !== 'CUSTOMER') return <p>Chỉ khách hàng được xem đơn đặt vé cá nhân.</p>;
  return (
    <section className="space-y-5" aria-label="Đơn đặt vé">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Đơn đặt vé</h2>
        <label className="flex items-center gap-2">
          Trạng thái
          <select
            aria-label="Trạng thái đơn"
            className="min-h-11 appearance-none rounded-xl border border-[#E2DED5] bg-white bg-none px-3 py-2 focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-[#C94932]"
            value={status}
            onChange={(e) => change({ status: e.target.value, page: '', booking: '' })}
          >
            <option value="">Tất cả</option>
            {Object.entries(bookingStatuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p role="status">Đang tải đơn…</p>
      ) : error ? (
        <p role="alert" className="text-[#A93624]">
          {error}
        </p>
      ) : (
        <>
          {!data?.items.length && <p>Chưa có đơn đặt vé phù hợp.</p>}
          {data?.items.map((order) => (
            <BookingOrderCard
              key={order.bookingCode}
              order={order}
              onOpen={() => change({ booking: order.bookingCode })}
            />
          ))}
          {!!data?.items.length && (
            <nav aria-label="Phân trang đơn đặt vé" className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={!page}
                onClick={() => change({ page: String(page - 1), booking: '' })}
              >
                Trang trước
              </button>
              <span>
                Trang {page + 1} · {data?.total || 0} đơn
              </span>
              <button
                type="button"
                disabled={!data?.hasMore}
                onClick={() => change({ page: String(page + 1), booking: '' })}
              >
                Trang sau
              </button>
            </nav>
          )}
        </>
      )}
      {code && (
        <BookingDetailsModal
          booking={selected}
          loading={detailLoading}
          error={detailError}
          onChange={updateOrder}
          onClose={() => change({ booking: '' })}
        />
      )}
    </section>
  );
}
