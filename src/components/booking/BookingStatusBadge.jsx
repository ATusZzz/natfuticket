import { bookingStatuses } from '../../services/bookings.js';

const statusStyles = {
  PENDING: 'border-[#F0D7A0] bg-[#FFF8E9] text-[#805C18]',
  CONFIRMED: 'border-[#BDE0CB] bg-[#EEF8F1] text-[#276545]',
  CANCELLED: 'border-[#E2DED5] bg-[#F0EEE8] text-[#68727C]',
  REFUNDED: 'border-[#C6DBEF] bg-[#EFF6FD] text-[#32658A]',
};

const accountTones = { PENDING: 'warning', CONFIRMED: 'success', CANCELLED: 'danger', REFUNDED: 'info' };

export default function BookingStatusBadge({ status, cancelReason, accountView = false }) {
  const expired = cancelReason === 'HOLD_EXPIRED';
  const label = expired ? 'Hết hạn giữ vé' : bookingStatuses[status];
  if (accountView) {
    return <span className="account-status" data-tone={expired ? 'neutral' : accountTones[status]}>{label}</span>;
  }
  return (
    <span
      className={
        'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ' +
        (statusStyles[status] || statusStyles.CANCELLED)
      }
    >
      {label}
    </span>
  );
}
