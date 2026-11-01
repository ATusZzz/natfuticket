import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';

export default function CameraViewfinder() {
  return (
    <section className="relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-2xl border border-slate-700 bg-[#080c16] p-5 text-center" aria-label="Trạng thái camera">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:18px_18px]" />
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-700 bg-slate-900 text-slate-400">
        <Icon className="material-symbols-outlined text-3xl" aria-hidden="true">no_photography</Icon>
      </div>
      <h2 className="relative mt-4 text-base font-bold text-white">Camera chưa được kết nối</h2>
      <p className="relative mt-2 max-w-xs text-xs leading-5 text-slate-400">
        Đây là bản xem trước giao diện điện thoại. Mã QR chưa được quét và không có quyền camera nào được yêu cầu.
      </p>
      <AppLink to="/soat-ve" className="relative mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
        <Icon className="material-symbols-outlined text-base" aria-hidden="true">keyboard</Icon>
        Nhập mã vé demo
      </AppLink>
    </section>
  );
}
