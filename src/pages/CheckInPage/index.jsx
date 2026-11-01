import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import ManualCheckIn from './ManualCheckIn.jsx';
import VerifiedTicket from './VerifiedTicket.jsx';
import RecentScansTable from './RecentScansTable.jsx';
import useCheckIn from '../../hooks/useCheckIn.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import { bookingEvent } from '../../data/booking.js';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/soat_ve.css?inline';

export default function CheckInPage() {
  const controller = useCheckIn();
  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        <Header variant="soat_ve" />
        <Sidebar variant="soat_ve" />
        <main className="min-h-screen w-full bg-[#070e1d] pt-20 text-on-surface lg:pl-64">
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
            <section className="flex flex-col justify-between gap-5 rounded-[24px] border border-[#E2DED5] bg-gradient-to-br from-white to-[#F0EEE8] p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-200">
                  <Icon className="material-symbols-outlined text-base" aria-hidden="true">science</Icon>
                  Giao diện soát vé demo
                </span>
                <h1 className="mt-3 text-xl font-extrabold leading-tight text-[#20252B] sm:text-2xl">{bookingEvent.title}</h1>
                <p className="mt-2 text-sm text-[#68727C]">{bookingEvent.venue} · Mã vé mẫu: <code className="font-mono font-semibold text-[#20252B]">VV-AT-998812</code></p>
              </div>
              <div className="flex shrink-0 items-center gap-3 rounded-xl border border-[#334155] bg-[#0c1322]/70 px-4 py-3">
                <Icon className="material-symbols-outlined text-2xl text-primary" aria-hidden="true">task_alt</Icon>
                <div>
                    <p className="text-xs text-[#68727C]">Xác nhận trong phiên này</p>
                  <p id="checkedInCount" className="text-xl font-extrabold text-[#20252B]">{controller.checkedInCount.toLocaleString('vi-VN')}</p>
                </div>
              </div>
            </section>

            <div className="grid items-start gap-5 lg:grid-cols-2">
              <div className="space-y-5">
                <section className="rounded-2xl border border-[#263248] bg-[#101827] p-5 sm:p-6" aria-labelledby="camera-demo-title">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <h2 id="camera-demo-title" className="font-bold text-white">Quét mã QR</h2>
                      <p className="mt-1 text-sm text-[#94A3B8]">Camera chưa kết nối trong bản demo.</p>
                    </div>
                    <Icon className="material-symbols-outlined rounded-xl bg-slate-800 p-3 text-2xl text-slate-400" aria-hidden="true">no_photography</Icon>
                  </div>
                  <div data-visual-tone="dark" className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#080c16] p-6 text-center">
                    <Icon className="material-symbols-outlined text-4xl text-slate-500" aria-hidden="true">qr_code_scanner</Icon>
                    <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">Khung xem trước không quét hoặc xác thực QR. Dùng mã mẫu ở biểu mẫu dưới để trình bày trạng thái UI.</p>
                    <Button type="button" disabled className="mt-4 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-500 disabled:cursor-not-allowed">
                      Camera chưa khả dụng
                    </Button>
                  </div>
                </section>

                <section className="rounded-2xl border border-[#263248] bg-[#101827] p-5 sm:p-6" aria-labelledby="manual-checkin-title">
                  <div className="mb-4 flex items-start gap-3">
                    <Icon className="material-symbols-outlined rounded-xl bg-primary/10 p-3 text-2xl text-primary" aria-hidden="true">keyboard</Icon>
                    <div>
                      <h2 id="manual-checkin-title" className="font-bold text-white">Thử xác minh mã mẫu</h2>
                      <p className="mt-1 text-sm leading-5 text-[#94A3B8]">Chỉ <code className="font-mono text-white">VV-AT-998812</code> có trạng thái mẫu; mã khác không được xác minh.</p>
                    </div>
                  </div>
                  <ManualCheckIn />
                  <p className="mt-4 text-xs text-[#718096]">Phím tắt: <kbd className="rounded border border-[#334155] bg-[#0c1322] px-1.5 py-0.5 font-mono text-white">F2</kbd> để nhập · <kbd className="rounded border border-[#334155] bg-[#0c1322] px-1.5 py-0.5 font-mono text-white">Enter</kbd> để xác nhận sau khi mã mẫu hợp lệ.</p>
                </section>
              </div>

              <div className="space-y-5">
                {controller.manualResult === 'valid' ? (
                  <VerifiedTicket />
                ) : controller.manualResult === 'used' ? (
                  <section className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-6" role="status">
                    <Icon className="material-symbols-outlined text-3xl text-amber-200" aria-hidden="true">check_circle</Icon>
                    <h2 className="mt-3 font-bold text-white">Mã mẫu đã được xác nhận</h2>
                    <p className="mt-1 text-sm leading-6 text-amber-100/80">Tải lại trang sẽ xóa bộ đếm và trạng thái phiên demo này.</p>
                  </section>
                ) : (
                  <section className="rounded-2xl border border-[#263248] bg-[#101827] p-6" aria-live="polite">
                    <Icon className="material-symbols-outlined text-3xl text-slate-500" aria-hidden="true">confirmation_number</Icon>
                    <h2 className="mt-3 font-bold text-white">Chưa có kết quả xác minh</h2>
                    <p className="mt-1 text-sm leading-6 text-[#94A3B8]">Kết quả mẫu sẽ xuất hiện sau khi nhập đúng mã demo. Không có dữ liệu vé thật được đọc ở đây.</p>
                  </section>
                )}
                <RecentScansTable />
                <p className="rounded-xl border border-[#334155] bg-[#0c1322] p-4 text-xs leading-5 text-[#94A3B8]">
                  Các thao tác chỉ thay đổi giao diện và bộ đếm trong bộ nhớ của trình duyệt. Hệ thống chưa kết nối camera, API vé hoặc dữ liệu check-in.
                </p>
              </div>
            </div>
          </div>
        </main>
      </PageControllerContext.Provider>
    </PageShell>
  );
}
