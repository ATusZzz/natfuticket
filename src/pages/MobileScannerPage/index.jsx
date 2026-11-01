import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import EventStatus from './EventStatus.jsx';
import CameraViewfinder from './CameraViewfinder.jsx';
import RecentScans from './RecentScans.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/giao_dien_mobile.css?inline';

export default function MobileScannerPage() {
  return (
    <PageShell metadata={metadata} css={css}>
      <div className="relative mx-auto flex min-h-screen w-full max-w-[420px] flex-col overflow-x-hidden border-x border-slate-800/80 bg-[#080c16] pb-20 shadow-2xl">
        <Header variant="giao_dien_mobile" />
        <main className="flex flex-1 flex-col gap-4 px-4 py-4">
          <EventStatus />
          <CameraViewfinder />
          <RecentScans />
          <p className="rounded-lg border border-slate-800 bg-[#111827] p-3 text-[11px] leading-5 text-slate-500">
            Trạng thái camera và lịch sử chỉ được kết nối khi có dịch vụ soát vé. Màn hình này không xác nhận vé.
          </p>
        </main>
        <nav aria-label="Điều hướng demo soát vé" className="fixed bottom-0 z-50 w-full max-w-[420px] border-t border-slate-800 bg-[#080c16]/95 px-4 py-3 backdrop-blur">
          <div className="flex items-center justify-between gap-3">
            <Button type="button" disabled aria-current="page" className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-400 disabled:cursor-not-allowed disabled:opacity-80">
              <Icon className="material-symbols-outlined text-base" aria-hidden="true">qr_code_scanner</Icon>
              Camera chưa khả dụng
            </Button>
            <AppLink to="/soat-ve" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-xs font-bold text-white hover:bg-primary-container">
              <Icon className="material-symbols-outlined text-base" aria-hidden="true">keyboard</Icon>
              Soát mã mẫu
            </AppLink>
          </div>
        </nav>
      </div>
    </PageShell>
  );
}
