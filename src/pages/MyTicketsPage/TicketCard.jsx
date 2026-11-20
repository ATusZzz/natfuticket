import Icon from '../../components/common/Icon.jsx';
import { ticketStatuses } from '../../services/tickets.js';
import { formatShowTime } from '../../utils/eventDetails.js';
export default function TicketCard({ ticket, onOpen }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-[#E2DED5] bg-white shadow-sm">
      <div className="flex flex-col sm:flex-row">
        {ticket.thumbnailUrl && (
          <img
            className="h-40 w-full object-cover sm:h-auto sm:w-36"
            src={ticket.thumbnailUrl}
            alt=""
            loading="lazy"
          />
        )}
        <div className="min-w-0 flex-1 p-5">
          <span className="inline-flex rounded-full bg-[#F6F4EF] px-3 py-1 text-xs font-semibold text-[#68727C]">
            {ticketStatuses[ticket.status]}
          </span>
          <h3 className="mt-3 text-lg font-bold leading-snug">{ticket.eventTitle}</h3>
          <p className="mt-2 flex items-start gap-2 text-sm text-[#68727C]">
            <Icon className="shrink-0 text-lg">calendar_month</Icon>
            {formatShowTime(ticket.startsAt)}
          </p>
          <p className="mt-2 flex items-start gap-2 text-sm text-[#68727C]">
            <Icon className="shrink-0 text-lg">location_on</Icon>
            {ticket.venueName}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEEAE2] pt-4">
            <span className="text-sm font-semibold">{ticket.ticketType}</span>
            <button
              type="button"
              onClick={() => onOpen(ticket)}
              className="vv-cta-text min-h-11 rounded-full bg-[#C94932] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A93624]"
            >
              Xem vé
            </button>
          </div>
          <p className="mt-3 break-all font-mono text-xs text-[#68727C]">{ticket.ticketCode}</p>
        </div>
      </div>
    </article>
  );
}
