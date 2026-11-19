import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';
import { transactionStatuses } from '../../services/payments.js';
export default function TransactionCard({ transaction: t, onOpen }) {
  return (
    <article className="rounded-2xl border border-[#E2DED5] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 text-base font-bold">{t.eventTitle}</h3>
        <span
          className={
            'rounded-full px-3 py-1 text-xs font-semibold ' +
            (t.status === 'SUCCESS' ? 'bg-[#EEF8F1] text-[#276545]' : 'bg-[#FFF8E9] text-[#715016]')
          }
        >
          {transactionStatuses[t.status] || t.status}
        </span>
      </div>
      <p className="mt-3 break-all font-mono text-xs text-[#68727C]">{t.transactionCode}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-lg font-bold">{formatVND(t.amount)}</p>
          <p className="mt-1 text-xs text-[#68727C]">
            {t.method === 'FREE' ? 'Miễn phí' : t.method} ·{' '}
            {t.paidAt ? formatShowTime(t.paidAt) : 'Chờ xác nhận'}
          </p>
        </div>
        <button
          className="min-h-11 rounded-full border border-[#D8D2C8] px-4 py-2 text-sm font-semibold text-[#A93624]"
          onClick={() => onOpen(t)}
        >
          Xem chi tiết
        </button>
      </div>
    </article>
  );
}
