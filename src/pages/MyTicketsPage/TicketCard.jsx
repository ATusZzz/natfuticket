import EventThumbnail from '../../components/booking/EventThumbnail.jsx';
import EventCardFacts from './EventCardFacts.jsx';
import { ticketStatuses } from '../../services/tickets.js';

export default function TicketCard({ ticket, onOpen }) {
  const valid = ticket.status === 'VALID';
  return (
    <article className="account-record">
      <div className="account-record-header">
        <div className="account-record-meta">
          <CopyableCode code={ticket.ticketCode} label="mã vé" />
          <span className="break-words font-semibold">{ticket.ticketType}</span>
        </div>
        <span className="account-status" data-tone={valid ? 'success' : 'neutral'}>{ticketStatuses[ticket.status]}</span>
      </div>
      <div className="account-record-body">
        <div className="account-event">
          <EventThumbnail url={ticket.thumbnailUrl} />
          <div className="min-w-0">
            <h3 className="account-event-title">{ticket.eventTitle}</h3>
            <p className="account-event-subtitle">Hạng vé: <strong>{ticket.ticketType}</strong></p>
            <EventCardFacts startsAt={ticket.startsAt} venue={ticket.venueName} />
          </div>
        </div>
        <div className="account-record-actions">
          <button type="button" className={valid ? 'account-action account-action-primary' : 'account-action'}
            onClick={() => onOpen(ticket)}>
            <Icon className="text-base" aria-hidden="true">qr_code_2</Icon>
            Xem vé
          </button>
        </div>
      </div>
    </article>
  );
}
import CopyableCode from '../../components/common/CopyableCode.jsx';
import Icon from '../../components/common/Icon.jsx';
