import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import { bookingEvent } from '../../data/booking.js';
import { formatEventDate } from '../../utils/eventSearch.js';

export default function VerifiedTicket() {
  const controller = usePageController();
  return (
    <section className="overflow-hidden rounded-2xl border border-emerald-500/40 bg-[#0c1b18] p-5 shadow-lg sm:p-6" aria-labelledby="demo-ticket-result-title">
      <div className="flex items-start gap-3 border-b border-emerald-500/20 pb-4">
        <span className="rounded-xl bg-emerald-500/15 p-3 text-emerald-300">
          <Icon className="material-symbols-outlined text-2xl" aria-hidden="true">confirmation_number</Icon>
        </span>
        <div>
          <h2 id="demo-ticket-result-title" className="font-bold text-white">Mã vé mẫu hợp lệ trong demo</h2>
          <p className="mt-1 text-sm text-emerald-100/80">Kết quả minh họa tại trình duyệt; chưa xác thực qua máy chủ.</p>
        </div>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-emerald-100/60">Mã vé demo</dt>
          <dd className="mt-1 font-mono font-bold text-white">#VV-AT-998812</dd>
        </div>
        <div>
          <dt className="text-xs text-emerald-100/60">Người tham dự</dt>
          <dd className="mt-1 font-semibold text-white">Khách tham dự minh họa</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-emerald-100/60">Sự kiện</dt>
          <dd className="mt-1 font-semibold text-white">{bookingEvent.title}</dd>
          <dd className="mt-1 text-sm text-emerald-100/80">{bookingEvent.venue} · {formatEventDate(bookingEvent.date)} · {bookingEvent.time}</dd>
        </div>
      </dl>
      <Button type="button" onClick={controller.confirmEntry} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 font-bold text-[#071710] transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        <Icon className="material-symbols-outlined text-xl" aria-hidden="true">door_sliding</Icon>
        Xác nhận check-in demo
      </Button>
      <p className="mt-3 text-xs leading-5 text-emerald-100/60">Thao tác chỉ cập nhật bộ đếm trong phiên trình duyệt hiện tại và sẽ mất khi tải lại.</p>
    </section>
  );
}
