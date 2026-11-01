import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { formatVND } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

const colors = { ga: 'text-primary', vip: 'text-[#fe5d39]', vvip: 'text-tertiary' };
export default function TicketSelection() {
  const controller = usePageController();
  return (
    <section
      id="ticket-tiers-section"
      className="p-5 sm:p-6 bg-[#141b2b] border border-[#334155] rounded-2xl shadow-xl space-y-5"
      aria-labelledby="ticket-selection-title"
    >
      <div className="pb-4 border-b border-[#334155]/60 space-y-2">
        <h2
          id="ticket-selection-title"
          className="font-headline-lg text-2xl text-white font-bold flex items-center gap-2"
        >
          <Icon className="material-symbols-outlined text-primary text-[24px]" aria-hidden="true">
            confirmation_number
          </Icon>
          Chọn vé
        </h2>
        <p className="text-sm text-[#94a3b8]">
          Chọn hạng vé và số lượng trước khi điền thông tin khách hàng.
        </p>
      </div>
      <div className="space-y-4">
        {controller.ticketTiers.map((tier) => (
          <article
            key={tier.id}
            data-tier={tier.id}
            className="p-4 sm:p-5 rounded-xl bg-[#0c1322] border border-[#334155] hover:border-primary/60 transition-colors"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex-1 min-w-0 space-y-2">
                <h3 className="font-headline-sm text-lg font-bold text-white">{tier.name}</h3>
                <p className="text-sm text-[#94a3b8]">{tier.description}</p>
                <p className="text-xs text-[#94a3b8]">Tối đa 8 vé / hạng vé</p>
              </div>
              <div className="space-y-3 md:text-right shrink-0">
                <p className={`text-2xl font-extrabold ${colors[tier.id]}`}>
                  {formatVND(tier.price)}
                  <span className="block mt-1 text-xs font-normal text-[#94a3b8]">/vé (Đã gồm thuế)</span>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    aria-label={`Giảm số lượng ${tier.name}`}
                    disabled={controller.quantities[tier.id] === 0}
                    onClick={() => controller.updateQty(tier.id, -1)}
                    className="w-9 h-9 rounded-lg bg-[#191f2f] border border-[#334155] text-white font-bold hover:bg-[#232a3a] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    −
                  </Button>
                  <span
                    id={`qty-${tier.id}`}
                    className="w-8 text-center text-sm font-bold text-white"
                    aria-live="polite"
                  >
                    {controller.quantities[tier.id]}
                  </span>
                  <Button
                    type="button"
                    aria-label={`Tăng số lượng ${tier.name}`}
                    disabled={controller.quantities[tier.id] === 8}
                    onClick={() => controller.updateQty(tier.id, 1)}
                    className="w-9 h-9 rounded-lg bg-[#191f2f] border border-[#334155] text-white font-bold hover:bg-[#232a3a] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    +
                  </Button>
                  <Button
                    type="button"
                    aria-label={`Chọn vé ${tier.name}`}
                    disabled={controller.quantities[tier.id] === 8}
                    onClick={() => controller.selectSingleTier(tier.id)}
                    className="ml-1 px-4 py-2 rounded-lg bg-primary-container hover:bg-[#3b82f6] text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Chọn vé
                  </Button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
      {controller.error && (
        <p role="alert" className="text-sm text-[#ffb4a3]">
          {controller.error}
        </p>
      )}
      <div className="p-4 rounded-xl bg-[#0c1322] border border-[#334155] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs text-[#94a3b8]">Tạm tính tiền vé</p>
          <p id="total-price-display" className="text-xl text-secondary font-extrabold" aria-live="polite">
            {controller.totalDisplay}
          </p>
        </div>
        <Button
          type="button"
          onClick={controller.proceedToCheckout}
          className="px-5 py-3 rounded-xl bg-primary-container hover:bg-[#3b82f6] text-white text-sm font-semibold"
        >
          Tiếp tục đặt vé
        </Button>
      </div>
    </section>
  );
}
