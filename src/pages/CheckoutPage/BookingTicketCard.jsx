import { formatVND } from '../../utils/classes.js';

const controlClass =
  'flex h-11 w-11 shrink-0 items-center justify-center text-xl font-semibold text-[#A93624] transition-colors hover:bg-[#FAE8E1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C94932] disabled:cursor-not-allowed disabled:text-[#A3A8AC] disabled:hover:bg-transparent';

export default function BookingTicketCard({ ticket, quantity, maxQuantity, available, status, onChange, highlighted }) {
  const selected = available && (quantity > 0 || highlighted);
  return (
    <article
      id={'booking-ticket-' + ticket.id}
      tabIndex={-1}
      aria-labelledby={'ticket-title-' + ticket.id}
      className={`booking-ticket-card grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 rounded-2xl border p-4 transition-colors sm:p-5 ${selected ? 'border-[#C94932] bg-[#FFFBF8]' : 'border-[#E2DED5] bg-white'} ${available && highlighted ? 'ring-2 ring-inset ring-[#C94932]' : ''}`}
      data-unavailable={!available || undefined}
    >
      <div className="flex min-w-0 items-start gap-2">
        <h3 id={'ticket-title-' + ticket.id} className="min-w-0 break-words text-base font-bold text-[#20252B]">
          {ticket.name}
        </h3>
        <span className="booking-ticket-status max-w-[65%] shrink-0 rounded-full bg-[#F0EEE8] px-2.5 py-1 text-xs font-semibold text-[#414A52]">
          {available ? `Còn ${ticket.remainingQuantity} vé` : status}
        </span>
      </div>
      <label htmlFor={'ticket-quantity-' + ticket.id} className="justify-self-center text-sm font-semibold leading-6 text-[#414A52]">
        Tối đa: {quantity}/{ticket.maxPerOrder}
      </label>
      <div className="min-w-0 space-y-2">
        <p className={`flex min-h-11 items-center break-words text-lg font-extrabold ${available ? 'text-[#A93624]' : 'text-[#414A52]'}`}>
          {ticket.price === 0 ? 'Miễn phí' : formatVND(ticket.price)}
        </p>
        {ticket.description && (
          ticket.description.length > 100 || ticket.description.includes('\n') ? (
            <details className="text-sm text-[#68727C]">
              <summary className="cursor-pointer font-semibold text-[#A93624]">Xem mô tả</summary>
              <p className="mt-2 whitespace-pre-line break-words leading-6">{ticket.description}</p>
            </details>
          ) : (
            <p className="whitespace-pre-line break-words text-sm leading-6 text-[#68727C]">
              {ticket.description}
            </p>
          )
        )}
      </div>
      <div className="inline-flex overflow-hidden rounded-xl border border-[#D8D2C8] bg-white">
        <button
          type="button"
          aria-label={'Giảm số lượng ' + ticket.name}
          className={controlClass}
          disabled={!available || quantity <= 0}
          onClick={() => onChange(quantity - 1)}
        >
          −
        </button>
        <input
          id={'ticket-quantity-' + ticket.id}
          aria-label={'Số lượng ' + ticket.name}
          aria-describedby={'ticket-limit-' + ticket.id}
          className="booking-quantity-input h-11 w-14 border-x border-y-0 border-[#E2DED5] bg-white p-0 text-center text-base font-bold text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-inset focus:ring-[#C94932] disabled:text-[#A3A8AC]"
          type="number"
          inputMode="numeric"
          step="1"
          min="0"
          max={maxQuantity}
          disabled={!available}
          value={quantity}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          aria-label={'Tăng số lượng ' + ticket.name}
          className={controlClass}
          disabled={!available || quantity >= maxQuantity}
          onClick={() => onChange(quantity + 1)}
        >
          +
        </button>
      </div>
      <span id={'ticket-limit-' + ticket.id} className="sr-only">
        Giới hạn loại vé: {ticket.maxPerOrder} vé mỗi đơn; có thể chọn tối đa {maxQuantity} vé với lựa chọn
        hiện tại.
      </span>
    </article>
  );
}
