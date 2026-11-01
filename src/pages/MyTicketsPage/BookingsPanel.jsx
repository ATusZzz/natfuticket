import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { demoBookings } from '../../services/mockAccountService.js';

const STATUS_MAP = {
  CONFIRMED: { label: 'Đã xác nhận', style: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  PENDING: { label: 'Chờ thanh toán', style: 'border-amber-200 bg-amber-50 text-amber-800' },
  CANCELLED: { label: 'Đã hủy', style: 'border-rose-200 bg-rose-50 text-rose-800' },
  REFUNDED: { label: 'Đã hoàn tiền', style: 'border-sky-200 bg-sky-50 text-sky-800' },
};

function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function formatDate(value) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value));
}

function BookingRow({ booking }) {
  const [expanded, setExpanded] = useState(false);
  const st = STATUS_MAP[booking.status] ?? STATUS_MAP.CONFIRMED;
  return (
    <article className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-[0_4px_16px_rgba(36,39,44,0.05)] transition-shadow hover:shadow-[0_8px_24px_rgba(36,39,44,0.09)]">
      <div className="grid md:grid-cols-[160px_minmax(0,1fr)]">
        {/* Thumbnail */}
        <div className="relative hidden min-h-[120px] overflow-hidden bg-[#F0EEE8] md:block">
          <img
            src={booking.thumbnailUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        {/* Nội dung */}
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${st.style}`}
            >
              {st.label}
            </span>
            <span className="font-mono text-xs font-semibold text-[#68727C]">
              {booking.bookingCode}
            </span>
          </div>

          <h3 className="mt-2 break-words text-base font-bold text-[#20252B]">
            {booking.eventTitle}
          </h3>

          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#68727C]">
            <span className="flex items-center gap-1">
              <Icon className="material-symbols-outlined text-[14px] text-[#C94932]" aria-hidden="true">
                calendar_month
              </Icon>
              {formatDate(booking.eventDate)}
            </span>
            <span className="flex items-center gap-1">
              <Icon className="material-symbols-outlined text-[14px] text-[#C94932]" aria-hidden="true">
                location_on
              </Icon>
              {booking.venue}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-[#68727C]">Tổng tiền</p>
              <p className="text-base font-extrabold text-[#A93624]">{formatVND(booking.totalAmount)}</p>
            </div>
            <Button
              type="button"
              onClick={() => setExpanded((p) => !p)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-semibold text-[#414A52] transition hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624]"
            >
              Chi tiết vé
              <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {expanded ? 'expand_less' : 'expand_more'}
              </Icon>
            </Button>
          </div>

          {expanded && (
            <div className="mt-3 overflow-hidden rounded-xl border border-[#EEEAE2] bg-[#FCFBF9]">
              <table className="w-full text-sm">
                <thead className="border-b border-[#EEEAE2] bg-[#F6F4EF] text-xs font-semibold text-[#68727C]">
                  <tr>
                    <th className="px-4 py-2.5 text-left">Loại vé</th>
                    <th className="px-4 py-2.5 text-center">Số lượng</th>
                    <th className="px-4 py-2.5 text-right">Đơn giá</th>
                  </tr>
                </thead>
                <tbody>
                  {booking.ticketItems.map((item, i) => (
                    <tr key={i} className="border-b border-[#EEEAE2] last:border-0">
                      <td className="px-4 py-3 font-medium text-[#20252B]">{item.type}</td>
                      <td className="px-4 py-3 text-center text-[#68727C]">{item.quantity}</td>
                      <td className="px-4 py-3 text-right font-semibold text-[#20252B]">
                        {formatVND(item.unitPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function BookingsPanel() {
  const bookings = demoBookings;
  return (
    <section aria-labelledby="bookings-title">
      <div className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-7 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Tài khoản</p>
        <h2 id="bookings-title" className="mt-1 text-2xl font-extrabold tracking-tight text-[#20252B] sm:text-3xl">
          Đơn đặt vé
        </h2>
        <p className="mt-1 text-sm text-[#68727C]">
          Xem mã đơn, sự kiện, ngày đặt, tổng tiền và trạng thái đơn hàng.
        </p>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#F0D7A0] bg-[#FFF8E9] px-4 py-3.5 text-sm leading-6 text-[#634B1D]" role="note">
          <Icon className="mt-0.5 shrink-0 text-[20px]" aria-hidden="true">info</Icon>
          <p>
            <strong className="font-bold">Dữ liệu minh họa.</strong> Các đơn hàng dưới đây không phát sinh từ giao dịch thật và không đại diện trạng thái hệ thống hiện tại.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {bookings.length > 0 ? (
            bookings.map((b) => <BookingRow key={b.id} booking={b} />)
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D8D2C8] bg-[#FCFBF9] px-5 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F2F0EB] text-[#68727C]">
                <Icon className="material-symbols-outlined text-[24px]" aria-hidden="true">receipt_long</Icon>
              </span>
              <h3 className="mt-4 text-base font-bold text-[#20252B]">Chưa có đơn đặt vé nào</h3>
              <p className="mt-1 text-sm text-[#68727C]">Danh sách trống phù hợp theo Exception Flow đặc tả.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
