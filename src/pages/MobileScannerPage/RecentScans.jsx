import Icon from '../../components/common/Icon.jsx';

export default function RecentScans() {
  return (
    <section className="rounded-xl border border-slate-800 bg-[#111827] p-4" aria-labelledby="mobile-scan-history-title">
      <div className="flex items-center gap-2">
        <Icon className="material-symbols-outlined text-lg text-slate-400" aria-hidden="true">history</Icon>
        <h2 id="mobile-scan-history-title" className="text-xs font-bold uppercase tracking-wide text-slate-200">Lịch sử quét</h2>
      </div>
      <p className="mt-3 text-sm text-slate-400">Chưa có lượt quét trong bản xem trước này.</p>
    </section>
  );
}
