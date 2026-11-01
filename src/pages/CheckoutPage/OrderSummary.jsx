import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';

export default function OrderSummary({ controller }) {
  return (
    <aside
      className="lg:col-span-4 lg:sticky lg:top-20 min-w-0 bg-[#0f172a] border border-[#222f43] rounded-2xl p-5 sm:p-6 shadow-xl space-y-5"
      aria-label="Tóm tắt đơn hàng"
    >
      <h2 className="font-headline-sm text-lg text-white font-bold">Tóm tắt đơn hàng</h2>
      <div className="flex items-center gap-3 rounded-xl border border-[#222f43] bg-[#141b2b] p-3">
        <img src={controller.event.image} alt="" className="w-16 h-16 rounded-lg object-cover shrink-0" />
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-bold text-white">{controller.event.title}</h3>
          <p className="text-xs text-[#94a3b8]">
            {controller.event.time} · {formatEventDate(controller.event.date)}
          </p>
          <p className="text-xs text-[#94a3b8]">{controller.event.venue}</p>
        </div>
      </div>
      <div className="space-y-3" aria-live="polite">
        {controller.selectedTickets.length ? (
          controller.selectedTickets.map((tier) => (
            <div key={tier.id} className="flex justify-between gap-3 text-sm">
              <span className="text-white">
                {tier.quantity} × {tier.name}
              </span>
              <span className="text-white font-semibold whitespace-nowrap">
                {formatVND(tier.quantity * tier.price)}
              </span>
            </div>
          ))
        ) : (
          <p className="text-sm text-[#94a3b8]">Chưa chọn vé</p>
        )}
      </div>
      <dl className="border-t border-[#222f43] pt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-[#94a3b8]">Số lượng vé</dt>
          <dd className="text-white">{controller.totalTickets}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#94a3b8]">Tiền vé</dt>
          <dd className="text-white">{formatVND(controller.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#94a3b8]">Phí dịch vụ</dt>
          <dd className="text-white">{formatVND(controller.serviceFee)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-[#222f43] pt-4">
          <dt className="text-white font-bold">Tổng thanh toán</dt>
          <dd className="text-[#fe5d39] text-xl font-extrabold" data-testid="checkout-total">
            {formatVND(controller.totalAmount)}
          </dd>
        </div>
      </dl>
    </aside>
  );
}
