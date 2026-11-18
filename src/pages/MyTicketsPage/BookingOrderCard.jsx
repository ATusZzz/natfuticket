import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import BookingStatusBadge from '../../components/booking/BookingStatusBadge.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';

export default function BookingOrderCard({ order, onOpen }) {
  const pending = order.status === 'PENDING' && Date.parse(order.expiresAt) > Date.parse(order.serverTime);
  return (
    <article
      className="overflow-hidden rounded-2xl border border-[#E2DED5] bg-white p-4 shadow-[0_4px_18px_rgba(32,37,43,0.04)] sm:p-5"
      aria-label={'Đơn ' + order.bookingCode}
    >
      <div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-5">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-[#F0EEE8] text-[#C94932] sm:aspect-[4/3]">
          <Icon className="text-3xl" aria-hidden="true">
            confirmation_number
          </Icon>
          {order.thumbnailUrl && (
            <img
              src={order.thumbnailUrl}
              alt=""
              loading="lazy"
              onError={(e) => {
                e.currentTarget.hidden = true;
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>
        <div className="min-w-0 space-y-2">
          <BookingStatusBadge status={order.status} cancelReason={order.cancelReason} />
          <h3 className="break-words text-lg font-extrabold leading-snug text-[#20252B]">
            {order.eventTitle}
          </h3>
          <p className="break-words text-xs font-semibold text-[#68727C]">{order.showName}</p>
          <p className="flex items-start gap-2 text-sm text-[#414A52]">
            <Icon className="mt-0.5 shrink-0 text-base text-[#C94932]" aria-hidden="true">
              calendar_month
            </Icon>
            {formatShowTime(order.startsAt)}
          </p>
          {order.venueName && (
            <p className="flex items-start gap-2 break-words text-sm text-[#414A52]">
              <Icon className="mt-0.5 shrink-0 text-base text-[#C94932]" aria-hidden="true">
                location_on
              </Icon>
              {order.venueName}
            </p>
          )}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[#EEEAE2] pt-4">
        <div className="min-w-0 space-y-1 text-xs text-[#68727C]">
          <p className="break-all">
            Mã đơn: <span className="font-semibold text-[#414A52]">{order.bookingCode}</span>
          </p>
          <p>Ngày đặt: {formatShowTime(order.bookingDate)}</p>
        </div>
        <div className="space-y-1">
          <p className="text-xs text-[#68727C]">Tổng thanh toán</p>
          <p className="text-xl font-extrabold text-[#A93624]">{formatVND(order.totalAmount)}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-[#D8D2C8] px-5 py-2 text-sm font-semibold text-[#414A52] hover:border-[#C94932] hover:bg-[#FFFBF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] sm:flex-none"
        >
          Xem chi tiết
        </button>
        {pending && (
          <AppLink
            to={'/thanh-toan?booking=' + encodeURIComponent(order.bookingCode)}
            className="vv-cta-text inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#C94932] px-5 py-2 text-sm font-semibold text-white hover:bg-[#A93624] sm:flex-none"
          >
            Thanh toán ngay
          </AppLink>
        )}
      </div>
    </article>
  );
}
