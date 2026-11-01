import { useId, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { formatVND } from '../../utils/classes.js';
import EventSection from './EventSection.jsx';

function TicketInformation({ ticket }) {
  const [expanded, setExpanded] = useState(false);
  const contentId = useId();
  return (
    <article className="overflow-hidden rounded-xl border border-[#334155] bg-[#0c1322]">
      <Button
        type="button"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={() => setExpanded((value) => !value)}
        className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-[#191f2f] transition-colors"
      >
        <span className="min-w-0 flex items-center gap-3 text-white">
          <Icon
            className={`material-symbols-outlined text-[20px] shrink-0 text-on-surface-variant transition-transform ${expanded ? 'rotate-90' : ''}`}
            aria-hidden="true"
          >
            chevron_right
          </Icon>
          <span className="text-sm">{ticket.name}</span>
        </span>
        <span className="text-sm sm:text-base text-primary font-bold whitespace-nowrap shrink-0">
          {formatVND(ticket.price)}
        </span>
      </Button>
      <div
        id={contentId}
        hidden={!expanded}
        className="border-t border-[#334155] p-4 text-sm text-on-surface-variant leading-6"
      >
        {ticket.description}
      </div>
    </article>
  );
}

export default function EventTicketInformation({ tickets, serviceFee }) {
  return (
    <EventSection id="event-ticket-information" title="Thông tin vé">
      <div className="space-y-3">
        {tickets.map((ticket) => (
          <TicketInformation key={ticket.id} ticket={ticket} />
        ))}
      </div>
      <p className="mt-4 text-xs text-on-surface-variant leading-5">
        Phí dịch vụ: {formatVND(serviceFee)}/vé. Tổng tiền được hiển thị tại bước Thanh toán.
      </p>
    </EventSection>
  );
}
