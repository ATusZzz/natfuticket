import { useEffect, useRef } from 'react';
import Icon from '../../components/common/Icon.jsx';
import BookingDetails from '../../components/booking/BookingDetails.jsx';

export default function BookingDetailsModal({ booking, loading, error, onChange, onClose }) {
  const dialogRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      const target = opener?.isConnected ? opener : document.querySelector('[aria-label="Trạng thái đơn"]');
      target?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-dialog-title"
      className="account-booking-dialog overflow-hidden rounded-2xl border border-[#E2DED5] bg-white p-0 text-[#20252B] shadow-2xl backdrop:bg-[#20252B]/50"
      style={{ margin: 0 }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
          onClose();
      }}
    >
      <div className="account-booking-dialog-content">
        <div className="flex items-center justify-between gap-3 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-3">
          <h2
            id="booking-dialog-title"
            className="flex items-center gap-3 text-base font-extrabold text-[#20252B]"
          >
            <Icon className="text-xl text-[#C94932]" aria-hidden="true">
              confirmation_number
            </Icon>
            Chi tiết đơn đặt vé
          </h2>
          <button
            type="button"
            aria-label="Đóng chi tiết đơn"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#68727C] hover:bg-[#F0EEE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
          >
            <Icon className="text-xl" aria-hidden="true">
              close
            </Icon>
          </button>
        </div>
        <div className="account-booking-dialog-body">
          {loading ? (
            <p role="status" className="p-5">
              Đang tải chi tiết…
            </p>
          ) : error ? (
            <p role="alert" className="p-5 text-[#A93624]">
              {error}
            </p>
          ) : (
            booking && <BookingDetails booking={booking} onChange={onChange} embedded />
          )}
        </div>
        <div className="account-booking-dialog-footer">
          <button type="button" className="account-action" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </dialog>
  );
}
