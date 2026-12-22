import { useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import EventThumbnail from '../../components/booking/EventThumbnail.jsx';
import CopyableCode from '../../components/common/CopyableCode.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import useTicketQr from '../../hooks/useTicketQr.js';
import { ticketStatuses } from '../../services/tickets.js';
import { formatShowTime } from '../../utils/eventDetails.js';

function TicketInformation({ detail }) {
  const { ticket, venueAddress, holderEmail, holderPhone } = detail;
  return (
    <div className="ticket-dialog-details">
      <dl className="ticket-dialog-facts">
        <div className="account-detail-block">
          <dt><Icon aria-hidden="true">calendar_month</Icon> Suất diễn</dt>
          <dd><strong>{formatShowTime(ticket.startsAt)}</strong></dd>
          {ticket.showName && <dd>{ticket.showName}</dd>}
        </div>
        <div className="account-detail-block">
          <dt><Icon aria-hidden="true">location_on</Icon> Địa điểm</dt>
          <dd><strong>{ticket.venueName}</strong></dd>
          {venueAddress && <dd>{venueAddress}</dd>}
        </div>
      </dl>
      <section aria-label="Người giữ vé" className="ticket-dialog-holder">
        <div className="ticket-dialog-holder-heading">
          <span className="ticket-dialog-holder-icon"><Icon aria-hidden="true">person</Icon></span>
          <div className="min-w-0">
            <p className="text-sm text-[#414A52]">Loại vé · Người giữ vé</p>
            <p className="break-words font-bold">{[ticket.ticketType, ticket.holderName].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        {(holderEmail || holderPhone) && (
          <div className="ticket-dialog-contact">
            {holderEmail && <p><Icon aria-hidden="true">mail</Icon>{holderEmail}</p>}
            {holderPhone && <p><Icon aria-hidden="true">call</Icon>{holderPhone}</p>}
          </div>
        )}
      </section>
    </div>
  );
}

function TicketQrPanel({ ticket, qr, onClose }) {
  return (
    <section className="ticket-dialog-qr" aria-label="Quét mã check-in" data-visual-tone="dark">
      <div className="ticket-dialog-qr-heading">
        <h3>Quét mã check-in</h3>
        <button type="button" aria-label="Đóng chi tiết vé" className="ticket-dialog-icon-close" onClick={onClose}>
          <Icon aria-hidden="true">close</Icon>
        </button>
      </div>
      {ticket.status !== 'VALID' ? (
        <p className="ticket-dialog-qr-message">Vé không còn hiệu lực để hiển thị mã QR.</p>
      ) : qr.data ? (
        <>
          <div className="ticket-dialog-qr-frame">
            <QRCodeSVG value={qr.data.token} size={240} marginSize={4} aria-label="Mã QR vé có thời hạn" />
          </div>
          <p role="timer" className="ticket-dialog-timer">
            <Icon aria-hidden="true">schedule</Icon> Mã thay đổi sau {qr.remaining} giây
          </p>
        </>
      ) : qr.error ? (
        <div role="alert" className="ticket-dialog-qr-message">
          <p>{qr.error}</p>
          <button type="button" className="mt-3 min-h-11 underline" onClick={qr.reload}>Thử lại</button>
        </div>
      ) : (
        <p role="status" className="ticket-dialog-qr-message">Đang tải mã QR…</p>
      )}
      <CopyableCode code={ticket.ticketCode} label="mã vé" />
      <button type="button" className="ticket-dialog-close" onClick={onClose}>Đóng</button>
    </section>
  );
}

export default function TicketQRModal() {
  const { selectedTicket: detail, closeTicket, ticketError, ticketLoading } = usePageController();
  const ticket = detail?.ticket;
  const ticketCode = ticket?.ticketCode;
  const qr = useTicketQr(ticket);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!ticketCode) return;
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [ticketCode]);

  if (!ticket) return null;
  return (
    <dialog ref={dialogRef} aria-labelledby="ticket-title" className="ticket-dialog"
      onCancel={(event) => {
        event.preventDefault();
        closeTicket();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)
          closeTicket();
      }}>
      <div className="ticket-dialog-layout">
        <header className="ticket-dialog-event">
          <EventThumbnail url={ticket.thumbnailUrl} />
          <div className="min-w-0">
            <div className="ticket-dialog-badges">
              <span className="ticket-dialog-brand">NATFU Ticket</span>
              <span className="account-status" data-tone={ticket.status === 'VALID' ? 'success' : 'neutral'}>
                {ticketStatuses[ticket.status]}
              </span>
            </div>
            <h2 id="ticket-title">{ticket.eventTitle}</h2>
            <p className="account-event-subtitle">{ticket.ticketType}</p>
          </div>
        </header>
        <TicketQrPanel ticket={ticket} qr={qr} onClose={closeTicket} />
        <div className="ticket-dialog-info">
          <TicketInformation detail={detail} />
          {ticketLoading && <p role="status" className="ticket-dialog-notice">Đang tải chi tiết…</p>}
          {ticketError && <p role="alert" className="ticket-dialog-notice text-[#A93624]">{ticketError}</p>}
        </div>
      </div>
    </dialog>
  );
}
