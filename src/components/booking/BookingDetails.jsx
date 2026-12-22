import { useEffect, useState } from 'react';
import AppLink from '../common/AppLink.jsx';
import Icon from '../common/Icon.jsx';
import CopyableCode from '../common/CopyableCode.jsx';
import BookingStatusBadge from './BookingStatusBadge.jsx';
import EventThumbnail from './EventThumbnail.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';
import { TECHNICAL_ERROR_MESSAGE } from '../../services/api.js';
import { cancelBooking, fetchBooking } from '../../services/bookings.js';
import { fetchPaymentInfo, payBooking, transactionReasons, refundStatuses } from '../../services/payments.js';

const reasons = {
  HOLD_EXPIRED: 'Hết thời gian giữ vé',
  USER_CANCELLED: 'Bạn đã hủy đơn',
  EVENT_CANCELLED: 'Sự kiện hoặc suất diễn đã hủy',
};

function EventFacts({ booking, compact }) {
  return (
    <dl className={compact ? 'space-y-3' : 'space-y-3 rounded-xl bg-[#F6F4EF] p-4'}>
      {[
        ['calendar_month', 'Thời gian', formatShowTime(booking.startsAt)],
        ['location_on', 'Địa điểm', booking.venueName],
      ].map(([icon, label, value]) => (
        <div key={label} className="flex items-start gap-3">
          <Icon className="mt-0.5 shrink-0 text-xl text-[#C94932]" aria-hidden="true">
            {icon}
          </Icon>
          <div className="min-w-0 space-y-1">
            <dt className="text-xs text-[#68727C]">{label}</dt>
            <dd className="break-words text-sm font-semibold leading-relaxed text-[#414A52]">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function EventInformation({ booking }) {
  return (
    <section aria-label="Sự kiện đã đặt" className="space-y-4">
      <div className="space-y-1">
        <h2 className="break-words text-xl font-extrabold leading-snug text-[#20252B] sm:text-2xl">
          {booking.eventTitle}
        </h2>
        <p className="text-sm font-semibold text-[#68727C]">{booking.showName}</p>
      </div>
      <EventFacts booking={booking} />
    </section>
  );
}

function BuyerInformation({ booking, compact }) {
  return (
    <section aria-label="Thông tin người mua" className={compact ? 'account-detail-block space-y-3' : 'space-y-3'}>
      <h3 className="text-sm font-bold text-[#20252B]">Thông tin người mua</h3>
      <dl className={compact ? 'space-y-2 text-sm' : 'space-y-3 text-sm'}>
        {[
          ['Họ và tên', booking.contactName],
          ['Email', booking.contactEmail],
          ['Số điện thoại', booking.contactPhone],
          ['Ngày đặt', formatShowTime(booking.bookingDate)],
        ].map(([label, value]) => (
          <div key={label} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
            <dt className="text-[#68727C]">{label}</dt>
            <dd className={`break-words font-medium text-[#414A52] ${compact ? 'text-right' : ''}`}>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function OrderSummary({ booking, compact }) {
  return (
    <section
      aria-label="Vé và tổng tiền"
      className="min-w-0 overflow-hidden rounded-xl border border-[#E2DED5]"
    >
      <h3
        className={
          'flex items-center justify-between gap-2 border-b border-[#E2DED5] bg-[#F6F4EF] px-4 text-sm font-bold text-[#20252B] ' +
          (compact ? 'py-2' : 'py-3')
        }
      >
        Vé đã chọn
        {compact && <span className="text-xs font-medium text-[#68727C]">{booking.items.reduce((sum, item) => sum + item.quantity, 0)} vé</span>}
      </h3>
      <ul className="divide-y divide-[#EEEAE2] px-4">
        {booking.items.map((item) => (
          <li
            key={item.ticketTypeId}
            className={'flex items-start justify-between gap-3 ' + (compact ? 'py-3' : 'py-4')}
          >
            <div className="min-w-0 space-y-1">
              <p className="break-words text-sm font-semibold text-[#20252B]">{item.name}</p>
              <p className="text-xs leading-relaxed text-[#68727C]">
                {item.quantity} vé × {formatVND(item.unitPrice)}
              </p>
            </div>
            <strong className="shrink-0 text-sm tabular-nums text-[#414A52]">
              {formatVND(item.subtotal)}
            </strong>
          </li>
        ))}
      </ul>
      <dl
        className={
          'border-t border-[#EEEAE2] px-4 text-sm ' + (compact ? 'space-y-2 py-3' : 'space-y-3 py-4')
        }
      >
        <div className="flex justify-between gap-3">
          <dt className="text-[#68727C]">Tiền vé</dt>
          <dd className="font-medium tabular-nums text-[#414A52]">{formatVND(booking.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#68727C]">
            Phí nền tảng{booking.platformFeePercent != null ? ` (${booking.platformFeePercent}%)` : ''}
          </dt>
          <dd className="font-medium tabular-nums text-[#414A52]">{formatVND(booking.platformFeeAmount)}</dd>
        </div>
      </dl>
      <div
        className={
          'flex flex-wrap items-center justify-between gap-2 border-t border-[#F1D7CB] bg-[#FFF3EC] px-4 ' +
          (compact ? 'py-3' : 'py-4')
        }
      >
        <span className="text-sm font-semibold text-[#783A28]">Tổng thanh toán</span>
        <strong className="text-2xl font-extrabold tabular-nums text-[#A93624]">
          {formatVND(booking.totalAmount)}
        </strong>
      </div>
    </section>
  );
}

function HoldNotice({ remaining }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F0D7A0] bg-[#FFF8E9] p-4">
      <div className="flex min-w-0 items-start gap-3">
        <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FBEAC1] text-[#805C18] sm:flex">
          <Icon className="text-xl" aria-hidden="true">
            schedule
          </Icon>
        </span>
        <div className="space-y-1">
          <p className="text-sm font-bold text-[#715016]">
            {remaining > 0 ? 'Thời gian giữ vé' : 'Đã hết thời gian giữ vé'}
          </p>
          <p className="text-xs leading-relaxed text-[#805C18]">
            {remaining > 0 ? 'Vé đang được giữ cho bạn' : 'Đang cập nhật trạng thái đơn…'}
          </p>
        </div>
      </div>
      <p
        role="timer"
        aria-label="Thời gian giữ vé còn lại"
        className="shrink-0 text-2xl font-extrabold leading-none tabular-nums tracking-wide text-[#805C18] sm:text-3xl"
      >
        {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
      </p>
    </div>
  );
}

export default function BookingDetails({ booking, onChange, embedded = false }) {
  const [remaining, setRemaining] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState('');
  useEffect(() => {
    if (booking.status !== 'PENDING') {
      setPaymentInfo(null);
      return;
    }
    const a = new AbortController();
    let timer;
    fetchPaymentInfo(booking.bookingCode, a.signal)
      .then((d) => {
        if (!a.signal.aborted) setPaymentInfo(d);
      })
      .catch((e) => {
        if (!a.signal.aborted) setError(e.message);
      });
    async function poll() {
      try {
        const updated = await fetchBooking(booking.bookingCode, a.signal);
        if (!a.signal.aborted) onChange(updated);
      } catch (e) {
        if (!a.signal.aborted) setError(e.message);
      }
      if (!a.signal.aborted) timer = setTimeout(poll, 3000);
    }
    timer = setTimeout(poll, 3000);
    return () => {
      a.abort();
      clearTimeout(timer);
    };
  }, [booking.bookingCode, booking.status, onChange]);
  async function pay() {
    if (busy) return;
    setBusy(true);
    setError('');
    setPaymentMessage('');
    try {
      const result = await payBooking(booking.bookingCode);
      setPaymentMessage(result.message);
      onChange(await fetchBooking(booking.bookingCode));
    } catch (e) {
      const uncertain = !e.status || e.status >= 500;
      setError(uncertain ? TECHNICAL_ERROR_MESSAGE + '. Vui lòng kiểm tra trạng thái đơn trước khi thanh toán lại.' : e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const deadline = performance.now() + Date.parse(booking.expiresAt) - Date.parse(booking.serverTime);
    let refreshed = false;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      setRemaining(seconds);
      if (!seconds && booking.status === 'PENDING' && !refreshed) {
        refreshed = true;
        fetchBooking(booking.bookingCode)
          .then(onChange)
          .catch((e) => setError(e.message));
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [booking.bookingCode, booking.expiresAt, booking.serverTime, booking.status, onChange]);
  async function cancel() {
    setBusy(true);
    setError('');
    try {
      onChange(await cancelBooking(booking.bookingCode));
      setConfirming(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className={
        embedded
          ? 'space-y-4 p-4 sm:p-5'
          : 'space-y-6 rounded-2xl border border-[#E2DED5] bg-white p-4 shadow-[0_4px_18px_rgba(32,37,43,0.04)] sm:p-7'
      }
      aria-label="Chi tiết đơn đặt vé"
    >
      <div className={embedded ? 'account-detail-meta' : 'flex flex-wrap items-center justify-between gap-3 border-b border-[#EEEAE2] pb-4'}>
        <BookingStatusBadge status={booking.status} cancelReason={booking.cancelReason} accountView={embedded} />
        {embedded ? <CopyableCode code={booking.bookingCode} label="mã đơn" showLabel /> : (
          <p className="min-w-0 break-all text-xs text-[#68727C]">
            Mã đơn <span className="ml-1 font-semibold text-[#414A52]">{booking.bookingCode}</span>
          </p>
        )}
      </div>
      {booking.status === 'PENDING' && <HoldNotice remaining={remaining} />}
      {booking.status === 'CONFIRMED' && (
        <div
          role="status"
          className="rounded-xl border border-[#BDE0CB] bg-[#EEF8F1] p-4 text-sm text-[#276545]"
        >
          <strong>Đặt vé thành công.</strong> Vé của bạn đã sẵn sàng.
          <AppLink to="/ve-cua-toi?tab=tickets" className="ml-2 font-semibold underline">
            Xem vé của tôi
          </AppLink>
        </div>
      )}
      {embedded ? (
        <>
          <div className="account-event account-detail-event">
            <EventThumbnail url={booking.thumbnailUrl} />
            <div className="min-w-0">
              <h3 className="account-event-title">{booking.eventTitle}</h3>
              <p className="account-event-subtitle">{booking.showName}</p>
            </div>
          </div>
          <div className="account-detail-grid">
            <section className="account-detail-block space-y-3" aria-label="Sự kiện đã đặt">
              <h3 className="text-sm font-bold">Thời gian &amp; Địa điểm</h3>
              <EventFacts booking={booking} compact />
            </section>
            <BuyerInformation booking={booking} compact />
          </div>
        </>
      ) : (
        <div className="min-w-0 space-y-5">
          <EventInformation booking={booking} />
          <div className="border-t border-[#EEEAE2] pt-5">
            <BuyerInformation booking={booking} />
          </div>
        </div>
      )}
      <OrderSummary booking={booking} compact={embedded} />
      {booking.cancelReason && !(embedded && booking.cancelReason === 'HOLD_EXPIRED') && (
        <p className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-3 text-sm font-medium text-[#68727C]">
          {reasons[booking.cancelReason]}
        </p>
      )}
      {!!booking.payments?.length && (
        <div className="space-y-3 rounded-xl border border-[#BDE0CB] bg-[#EEF8F1] p-4">
          <h3 className="text-sm font-bold text-[#276545]">Thông tin thanh toán</h3>
          {booking.payments.map((payment) => (
            <p key={payment.transactionCode} className="break-words text-sm leading-relaxed text-[#414A52]">
              {payment.transactionCode} · {payment.method === 'FREE' ? 'Miễn phí' : payment.method} ·{' '}
              {formatVND(payment.amount)}
              {payment.paidAt ? ' · ' + formatShowTime(payment.paidAt) : ''}
              {payment.reason && (
                <span className="mt-2 block">
                  {transactionReasons[payment.reason] || 'Giao dịch cần kiểm tra.'}
                </span>
              )}
              {payment.refundStatus && (
                <strong className="mt-2 block">
                  {refundStatuses[payment.refundStatus]} · {formatVND(payment.refundAmount)}
                </strong>
              )}
            </p>
          ))}
        </div>
      )}
      {booking.status === 'PENDING' && (
        <div className="border-t border-[#EEEAE2] pt-4">
          {paymentInfo && (
            <div className="mb-5 space-y-3 rounded-xl bg-[#F6F4EF] p-4 text-sm">
              <h3 className="text-base font-bold">Thanh toán</h3>
              <img
                alt="Mã QR chuyển khoản"
                className="mx-auto w-56 max-w-full rounded-xl bg-white"
                src={
                  'https://qr.sepay.vn/img?' +
                  new URLSearchParams({
                    acc: paymentInfo.accountNumber,
                    bank: 'ICB',
                    amount: paymentInfo.amount,
                    des: paymentInfo.paymentCode,
                  })
                }
              />
              <dl className="space-y-3">
                {[
                  ['Ngân hàng', paymentInfo.bankName],
                  ['Chủ tài khoản', paymentInfo.accountName],
                  ['Số tài khoản', paymentInfo.accountNumber],
                  ['Số tiền', formatVND(paymentInfo.amount)],
                  ['Nội dung chuyển khoản', paymentInfo.paymentCode],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs text-[#68727C]">{label}</dt>
                    <dd className="mt-1 break-all font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs leading-5 text-[#68727C]">
                Vui lòng chuyển đúng số tiền và nội dung thanh toán. Giao dịch thiếu hoặc thừa tiền sẽ không
                được xác nhận tự động. Nếu chuyển sai, vui lòng liên hệ bộ phận hỗ trợ NATFU Ticket.
              </p>
              <button
                type="button"
                disabled={busy || remaining <= 0}
                onClick={pay}
                className="vv-cta-text min-h-12 w-full rounded-full bg-[#C94932] px-5 py-3 font-semibold text-white disabled:opacity-50"
              >
                {busy ? 'Đang xử lý…' : 'Thanh toán'}
              </button>
              {paymentMessage && <p role="status">{paymentMessage}</p>}
            </div>
          )}
          {!confirming ? (
            <button
              type="button"
              disabled={busy || remaining <= 0}
              onClick={() => setConfirming(true)}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#D8D2C8] px-5 py-2 text-sm font-semibold text-[#68727C] hover:border-[#C94932] hover:bg-[#FFF3EC] hover:text-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] disabled:opacity-50"
            >
              Hủy đơn
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border border-[#F1D7CB] bg-[#FFF3EC] p-4">
              <p className="text-sm font-semibold text-[#783A28]">Bạn muốn hủy đơn này?</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={cancel}
                  className="vv-cta-text min-h-11 rounded-full bg-[#C94932] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A93624] disabled:opacity-50"
                >
                  {busy ? 'Đang hủy…' : 'Xác nhận hủy'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirming(false)}
                  className="min-h-11 rounded-full border border-[#D8D2C8] bg-white px-5 py-2 text-sm font-semibold text-[#414A52] disabled:opacity-50"
                >
                  Quay lại
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-[#FAE8E1] p-4 text-sm text-[#A93624]">
          {error}
        </p>
      )}
      {!embedded && (
        <AppLink
          to="/ve-cua-toi?tab=bookings"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#A93624] hover:underline"
        >
          <Icon className="text-lg" aria-hidden="true">
            arrow_back
          </Icon>
          Đơn đặt vé của tôi
        </AppLink>
      )}
    </section>
  );
}
