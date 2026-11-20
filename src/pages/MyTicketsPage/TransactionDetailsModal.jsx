import { useEffect } from 'react';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';
import { transactionStatuses, transactionReasons, refundStatuses } from '../../services/payments.js';
export default function TransactionDetailsModal({ controller: c }) {
  const open = !!c.selected;
  const closeTransaction = c.closeTransaction;
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') closeTransaction();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, closeTransaction]);
  if (!open) return null;
  const d = c.detail,
    t = d?.transaction ?? c.selected;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#18202A]/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) c.closeTransaction();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-title"
        className="my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="border-b border-[#EEEAE2] bg-[#F6F4EF] p-5 sm:p-6">
          <button
            autoFocus
            aria-label="Đóng chi tiết giao dịch"
            className="float-right min-h-11 min-w-11 rounded-full border border-[#D8D2C8]"
            onClick={c.closeTransaction}
          >
            ✕
          </button>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A93624]">Giao dịch</p>
          <h2 id="transaction-title" className="mt-2 pr-12 text-xl font-bold">
            Chi tiết thanh toán
          </h2>
          <p className="mt-3 text-2xl font-extrabold text-[#C94932]">{formatVND(t.amount)}</p>
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h3 className="font-bold">{t.eventTitle}</h3>
            <p className="mt-2 text-sm text-[#68727C]">{transactionStatuses[t.status] || t.status}</p>
          </div>
          <dl className="space-y-3 text-sm">
            {[
              ['Mã giao dịch', t.transactionCode],
              ['Mã cổng thanh toán', t.gatewayTransactionId || '—'],
              ['Mã đơn', t.bookingCode],
              ['Phương thức', t.method === 'FREE' ? 'Miễn phí' : t.method],
              ['Thời gian', t.paidAt ? formatShowTime(t.paidAt) : 'Chờ xác nhận'],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-1 sm:grid-cols-[145px_minmax(0,1fr)]">
                <dt className="text-[#68727C]">{label}</dt>
                <dd className="min-w-0 break-all font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {t.reason && (
            <p className="rounded-xl bg-[#FFF8E9] p-4 text-sm leading-6 text-[#715016]">
              {transactionReasons[t.reason] || 'Giao dịch cần được kiểm tra. Vui lòng liên hệ hỗ trợ.'}
            </p>
          )}
          {!d && !c.detailError && <p role="status">Đang tải chi tiết…</p>}
          {c.detailError && <p role="alert">{c.detailError}</p>}
          {d?.refunds.map((r) => (
            <div key={r.refundCode} className="rounded-xl border border-[#BDE0CB] bg-[#EEF8F1] p-4 text-sm">
              <h3 className="font-bold text-[#276545]">
                {refundStatuses[r.status] || r.status} · {formatVND(r.amount)}
              </h3>
              <p className="mt-2 leading-6">{transactionReasons[r.reason] || r.reason}</p>
              <p className="mt-2 break-all text-xs text-[#68727C]">
                {r.refundCode}
                {r.completedAt ? ' · ' + formatShowTime(r.completedAt) : ''}
              </p>
            </div>
          ))}
          {d?.booking.status === 'CONFIRMED' && (
            <div className="border-t border-[#EEEAE2] pt-4">
              <p className="text-sm text-[#68727C]">
                {d.emailStatus === 'FAILED'
                  ? 'Email xác nhận chưa gửi được. Vé của bạn vẫn hợp lệ.'
                  : d.emailStatus === 'SENT'
                    ? 'Đã gửi email xác nhận kèm PDF đến ' + d.booking.contactEmail + '.'
                    : 'Đang gửi email xác nhận kèm PDF đến ' + d.booking.contactEmail + '.'}
              </p>
              <button
                className="mt-3 min-h-11 rounded-full border border-[#D8D2C8] px-4 text-sm font-semibold disabled:opacity-50"
                disabled={c.sending || ['PENDING', 'SENDING'].includes(d.emailStatus)}
                onClick={c.resendEmail}
              >
                {c.sending ? 'Đang xử lý…' : 'Gửi lại email'}
              </button>
            </div>
          )}
          {c.message && (
            <p role="status" className="text-sm text-[#A93624]">
              {c.message}
            </p>
          )}
          <button
            className="min-h-11 w-full rounded-full border border-[#E2DED5] text-sm font-semibold"
            onClick={c.closeTransaction}
          >
            Đóng
          </button>
        </div>
      </section>
    </div>
  );
}
