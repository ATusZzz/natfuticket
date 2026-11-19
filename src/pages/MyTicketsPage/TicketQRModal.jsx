import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import useTicketQr from '../../hooks/useTicketQr.js';
import { ticketStatuses } from '../../services/tickets.js';
import { formatShowTime } from '../../utils/eventDetails.js';
export default function TicketQRModal() {
  const { selectedTicket: detail, closeTicket, ticketError, ticketLoading } = usePageController();
  const ticket = detail?.ticket;
  const qr = useTicketQr(ticket);
  useEffect(() => {
    if (!ticket) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const key = (e) => {
      if (e.key === 'Escape') closeTicket();
    };
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener('keydown', key);
    };
  }, [ticket, closeTicket]);
  if (!ticket) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#18202A]/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeTicket();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-title"
        className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div data-visual-tone="dark" className="bg-[#C94932] p-6 text-white">
          <button
            autoFocus
            type="button"
            aria-label="Đóng chi tiết vé"
            className="float-right min-h-11 min-w-11 rounded-full border border-white/40"
            onClick={closeTicket}
          >
            ✕
          </button>
          <p className="text-xs font-semibold uppercase tracking-wider">NATFU Ticket</p>
          <h2 id="ticket-title" className="mt-3 pr-10 text-xl font-bold">
            {ticket.eventTitle}
          </h2>
          <p className="mt-2 text-sm">{ticketStatuses[ticket.status]}</p>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-[#68727C]">Suất diễn</dt>
              <dd className="mt-1 font-semibold">
                {ticket.showName} · {formatShowTime(ticket.startsAt)}
              </dd>
            </div>
            <div>
              <dt className="text-[#68727C]">Địa điểm</dt>
              <dd className="mt-1">
                {ticket.venueName}
                {detail.venueAddress ? ' · ' + detail.venueAddress : ''}
              </dd>
            </div>
            <div>
              <dt className="text-[#68727C]">Loại vé · Người giữ vé</dt>
              <dd className="mt-1">
                {ticket.ticketType} · {ticket.holderName}
              </dd>
            </div>
          </dl>
          {ticketLoading && (
            <p role="status" className="text-sm">
              Đang tải chi tiết…
            </p>
          )}
          {ticketError && <p role="alert">{ticketError}</p>}
          <div className="flex flex-col items-center rounded-2xl bg-[#F6F4EF] p-5">
            {ticket.status !== 'VALID' ? (
              <p className="py-8 text-sm text-[#68727C]">Vé không còn hiệu lực để hiển thị mã QR.</p>
            ) : qr.data ? (
              <>
                <QRCodeSVG
                  value={qr.data.token}
                  size={260}
                  marginSize={4}
                  className="h-auto max-w-full"
                  aria-label="Mã QR vé có thời hạn"
                />
                <p role="timer" className="mt-3 text-sm text-[#68727C]">
                  Mã thay đổi sau {qr.remaining} giây
                </p>
              </>
            ) : qr.error ? (
              <div role="alert" className="text-center text-sm">
                <p>{qr.error}</p>
                <button className="mt-3 min-h-11 underline" onClick={qr.reload}>
                  Thử lại
                </button>
              </div>
            ) : (
              <p role="status" className="py-10 text-sm">
                Đang tải mã QR…
              </p>
            )}
            <p className="mt-3 break-all text-center font-mono text-xs">{ticket.ticketCode}</p>
          </div>
          {detail.holderEmail && (
            <p className="break-words text-sm text-[#68727C]">
              {detail.holderEmail} · {detail.holderPhone}
            </p>
          )}
          <button
            className="min-h-11 w-full rounded-full border border-[#E2DED5] text-sm font-semibold"
            onClick={closeTicket}
          >
            Đóng
          </button>
        </div>
      </section>
    </div>
  );
}
