import { useEffect, useRef } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

const SHARE_CHANNELS = [
  { id: 'facebook', label: 'Facebook', icon: 'thumb_up', color: 'bg-[#1877F2]', textColor: 'text-white' },
  { id: 'zalo', label: 'Zalo', icon: 'chat', color: 'bg-[#0068FF]', textColor: 'text-white' },
  { id: 'copy', label: 'Sao chép link', icon: 'link', color: 'bg-[#1E293B]', textColor: 'text-white' },
];

export default function ShareTicketModal() {
  const { shareOpen, toggleShareModal } = usePageController();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!shareOpen) return;
    const onKey = (e) => { if (e.key === 'Escape') toggleShareModal(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [shareOpen, toggleShareModal]);

  if (!shareOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget) toggleShareModal(); }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#2A3A4F] bg-[#0F1D2E] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A3A4F] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C94932]/15 text-[#C94932]">
              <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">share</Icon>
            </span>
            <h3 id="share-modal-title" className="text-base font-bold text-white">
              Chia sẻ vé tham dự
            </h3>
          </div>
          <Button
            type="button"
            aria-label="Đóng"
            onClick={toggleShareModal}
            className="rounded-lg p-1.5 text-[#64748B] transition hover:bg-[#1E293B] hover:text-white"
          >
            <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">close</Icon>
          </Button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Cảnh báo bảo mật */}
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
            <Icon className="material-symbols-outlined mt-0.5 shrink-0 text-[18px] text-amber-400" aria-hidden="true">
              warning
            </Icon>
            <p className="text-xs leading-5 text-amber-200">
              <strong className="font-bold">Cảnh báo:</strong> Không chia sẻ mã QR vé công khai. Mỗi mã QR chỉ quét được <strong>1 lần duy nhất</strong> tại cổng kiểm soát.
            </p>
          </div>

          {/* Link demo */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Liên kết vé (demo)
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-[#2A3A4F] bg-[#0B1520] px-3 py-2.5">
              <Icon className="material-symbols-outlined shrink-0 text-[16px] text-[#64748B]" aria-hidden="true">link</Icon>
              <input
                readOnly
                value="natfu.ticket/ve/VV-DEMO-2027-001"
                className="min-w-0 flex-1 bg-transparent font-mono text-xs text-[#94A3B8] focus:outline-none"
                aria-label="Liên kết vé"
              />
              <Button
                type="button"
                disabled
                className="shrink-0 rounded-lg border border-[#2A3A4F] bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-[#64748B] opacity-60"
              >
                Chưa khả dụng
              </Button>
            </div>
          </div>

          {/* Kênh chia sẻ */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Chia sẻ qua
            </p>
            <div className="flex gap-2">
              {SHARE_CHANNELS.map((ch) => (
                <Button
                  key={ch.id}
                  type="button"
                  disabled
                  className={`flex flex-1 flex-col items-center gap-1.5 rounded-xl border border-[#2A3A4F] py-3 text-xs font-semibold opacity-50 ${ch.color} ${ch.textColor}`}
                >
                  <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {ch.icon}
                  </Icon>
                  {ch.label}
                </Button>
              ))}
            </div>
          </div>

          <p className="rounded-xl border border-[#2A3A4F] bg-[#0B1520] px-4 py-3 text-xs leading-5 text-[#64748B]">
            Tính năng chia sẻ cần Backend để kiểm soát quyền xem và tạo liên kết bảo mật tạm thời. Sẽ khả dụng trong phiên bản chính thức.
          </p>
        </div>

        {/* Footer */}
        <div className="border-t border-[#2A3A4F] px-6 py-4 flex justify-end">
          <Button
            type="button"
            onClick={toggleShareModal}
            className="vv-cta-text rounded-xl bg-[#C94932] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#A93624]"
          >
            Đóng
          </Button>
        </div>
      </section>
    </div>
  );
}
