import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function RecentScansTable() {
  const controller = usePageController();
  const checkedIn = controller.manualResult === 'used';
  return (
    <section className="overflow-hidden rounded-2xl border border-[#263248] bg-[#101827]" aria-labelledby="demo-scan-history-title">
      <div className="flex items-center gap-2 border-b border-[#263248] px-5 py-4">
        <Icon className="material-symbols-outlined text-lg text-primary" aria-hidden="true">history</Icon>
        <h2 id="demo-scan-history-title" className="font-bold text-white">Lịch sử phiên demo</h2>
      </div>
      {checkedIn ? (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
          <div>
            <p className="font-mono font-semibold text-white">#VV-AT-998812</p>
            <p className="mt-1 text-xs text-[#94A3B8]">Đã xác nhận trong bộ nhớ phiên hiện tại</p>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">Demo</span>
        </div>
      ) : (
        <p className="px-5 py-8 text-sm text-[#94A3B8]">Chưa có lượt xác nhận trong phiên này.</p>
      )}
    </section>
  );
}
