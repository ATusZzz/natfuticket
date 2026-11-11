import { formatVND } from '../../utils/classes.js';
import { formatShowTime, ticketSaleStatus } from '../../utils/eventDetails.js';

export default function EventTicketInformation({ tickets, show, eventStatus }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold text-[#20252B]">Loại vé</h3>
      {tickets.length === 0 ? (
        <p className="text-sm text-[#68727C]">Loại vé chưa được công bố.</p>
      ) : tickets.map((ticket) => {
        const status = ticketSaleStatus(eventStatus, show, ticket);
        return (
          <details key={ticket.id} className="rounded-xl border border-[#E2DED5] bg-white" data-ticket-id={ticket.id}>
            <summary className="cursor-pointer p-4 text-sm marker:text-[#C94932]">
              <span className="font-semibold text-[#20252B]">{ticket.name}</span>
              <span className="ml-3 font-bold text-[#A93624]">{ticket.price === 0 ? 'Miễn phí' : formatVND(ticket.price)}</span>
              <span className="mt-2 block pl-4 text-xs text-[#68727C]">{status}</span>
            </summary>
            <div className="space-y-3 border-t border-[#EAE6DE] px-4 pb-4 pt-3 text-sm text-[#68727C]">
              {ticket.description && <p className="whitespace-pre-line leading-6">{ticket.description}</p>}
              <dl className="grid gap-3 sm:grid-cols-2">
                <div><dt>Còn lại</dt><dd className="mt-1 font-semibold text-[#20252B]">{ticket.remainingQuantity} vé</dd></div>
                <div><dt>Tối đa mỗi đơn</dt><dd className="mt-1 font-semibold text-[#20252B]">{ticket.maxPerOrder} vé</dd></div>
                <div><dt>Mở bán</dt><dd className="mt-1 text-[#414A52]">{formatShowTime(ticket.saleStartAt)}</dd></div>
                <div><dt>Đóng bán</dt><dd className="mt-1 text-[#414A52]">{formatShowTime(ticket.saleEndAt)}</dd></div>
              </dl>
            </div>
          </details>
        );
      })}
    </div>
  );
}
