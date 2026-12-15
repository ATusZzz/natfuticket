import AppLink from '../../components/common/AppLink.jsx';
import CopyableCode from '../../components/common/CopyableCode.jsx';
import BookingStatusBadge from '../../components/booking/BookingStatusBadge.jsx';
import EventThumbnail from '../../components/booking/EventThumbnail.jsx';
import EventCardFacts from './EventCardFacts.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';

export default function BookingOrderCard({ order, onOpen }) {
  const pending = order.status === 'PENDING' && Date.parse(order.expiresAt) > Date.parse(order.serverTime);
  const primary = order.status === 'CONFIRMED' ? ' account-action-primary' : '';
  return (
    <article className="account-record" aria-label={'Đơn ' + order.bookingCode}>
      <div className="account-record-header">
        <div className="account-record-meta">
          <CopyableCode code={order.bookingCode} label="mã đơn" />
          <p>Đặt lúc {formatShowTime(order.bookingDate)}</p>
        </div>
        <BookingStatusBadge status={order.status} cancelReason={order.cancelReason} accountView />
      </div>
      <div className="account-record-body">
        <div className="account-event">
          <EventThumbnail url={order.thumbnailUrl} />
          <div className="min-w-0">
            <h3 className="account-event-title">{order.eventTitle}</h3>
            <p className="account-event-subtitle">{order.showName}</p>
            <EventCardFacts startsAt={order.startsAt} venue={order.venueName} />
          </div>
        </div>
        <div className="account-record-actions">
          <div>
            <p className="account-record-label">Tổng thanh toán</p>
            <p className="account-record-amount">{formatVND(order.totalAmount)}</p>
          </div>
          <button type="button" className={'account-action' + primary} onClick={onOpen}>Xem chi tiết</button>
          {pending && (
            <AppLink to={'/thanh-toan?booking=' + encodeURIComponent(order.bookingCode)}
              className="account-action account-action-primary">Thanh toán ngay</AppLink>
          )}
        </div>
      </div>
    </article>
  );
}
