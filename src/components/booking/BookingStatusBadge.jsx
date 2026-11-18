import { bookingStatuses } from '../../services/bookings.js';

const statusStyles = {
  PENDING: 'border-[#F0D7A0] bg-[#FFF8E9] text-[#805C18]',
  CONFIRMED: 'border-[#BDE0CB] bg-[#EEF8F1] text-[#276545]',
  CANCELLED: 'border-[#E2DED5] bg-[#F0EEE8] text-[#68727C]',
  REFUNDED: 'border-[#C6DBEF] bg-[#EFF6FD] text-[#32658A]',
};

export default function BookingStatusBadge({ status, cancelReason }) {
  return (
    <span
      className={
        'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ' +
        (statusStyles[status] || statusStyles.CANCELLED)
      }
    >
      {cancelReason === 'HOLD_EXPIRED' ? 'Hết hạn giữ vé' : bookingStatuses[status]}
    </span>
  );
}
