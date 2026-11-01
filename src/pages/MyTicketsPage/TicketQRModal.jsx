import { useEffect } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

function formatShow(value) {
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value));
}

export default function TicketQRModal() {
  const { selectedTicket, closeTicket } = usePageController();

  useEffect(() => {
    if (!selectedTicket) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') closeTicket();
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [closeTicket, selectedTicket]);

  if (!selectedTicket) return null;

  return (
    <div
      id="ticket-qr-modal"
      className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#18202A]/55 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeTicket();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="ticket-detail-title"
        className="relative my-auto w-full max-w-lg overflow-hidden rounded-[28px] border border-[#E7E2D8] bg-white shadow-[0_24px_80px_rgba(17,24,39,0.24)]"
      >
        <div className="relative overflow-hidden bg-gradient-to-br from-[#6E263A] via-[#C94932] to-[#ED9A61] px-6 pb-6 pt-7 text-white sm:px-8">
          <span className="absolute -right-12 -top-16 h-48 w-48 rounded-full border-[28px] border-white/10" aria-hidden="true" />
          <Button
            type="button"
            aria-label="Đóng chi tiết vé"
            onClick={closeTicket}
            className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Icon className="material-symbols-outlined" aria-hidden="true">close</Icon>
          </Button>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/75">Chi tiết vé minh họa</p>
          <h2 id="ticket-detail-title" className="mt-2 max-w-sm pr-8 text-2xl font-extrabold leading-tight sm:text-3xl">
            {selectedTicket.event.title}
          </h2>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold">
            {selectedTicket.ticketCode}
          </p>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-[#FCFBF9] p-4">
              <p className="text-xs font-medium text-[#68727C]">Suất diễn</p>
              <p className="mt-1 text-sm font-semibold leading-5 text-[#20252B]">{formatShow(selectedTicket.show.startTime)}</p>
            </div>
            <div className="rounded-2xl bg-[#FCFBF9] p-4">
              <p className="text-xs font-medium text-[#68727C]">Loại vé</p>
              <p className="mt-1 text-sm font-semibold leading-5 text-[#20252B]">{selectedTicket.ticketType.name}</p>
            </div>
          </div>

          <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#D8D2C8] bg-[#FCFBF9] px-5 py-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2F0EB] text-[#68727C]">
              <Icon className="material-symbols-outlined text-[28px]" aria-hidden="true">qr_code_2</Icon>
            </span>
            <p className="mt-3 text-sm font-bold text-[#20252B]">Mã QR chưa được cấp</p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-[#68727C]">
              Bản demo không tạo mã vào cửa. Vé và trạng thái này không được phát hành từ hệ thống bán vé.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#F0D7A0] bg-[#FFF8E9] p-3.5 text-xs leading-5 text-[#634B1D]">
            <Icon className="mt-0.5 shrink-0 text-[18px]" aria-hidden="true">info</Icon>
            <p>Thông tin chỉ để trình diễn bố cục. Khi có Backend, màn hình này sẽ hiển thị vé gắn với tài khoản đã xác thực.</p>
          </div>

          <Button
            type="button"
            onClick={closeTicket}
            className="min-h-11 w-full rounded-xl border border-[#E1DDD4] bg-white px-4 py-2.5 text-sm font-bold text-[#20252B] transition-colors hover:bg-[#F6F4EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624]"
          >
            Đóng
          </Button>
        </div>
      </section>
    </div>
  );
}
