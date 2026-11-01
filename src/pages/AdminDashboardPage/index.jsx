import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PlatformStats from './PlatformStats.jsx';
import GrowthAnalytics from './GrowthAnalytics.jsx';
import PendingApprovals from './PendingApprovals.jsx';
import LiveTransactions from './LiveTransactions.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tong_quan_admin.css?inline';

export default function AdminDashboardPage() {
  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="tong_quan_admin" />
      <Sidebar variant="tong_quan_admin" />
      <main className="min-h-screen w-full bg-[#070e1d] pt-20 lg:pl-64">
        <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 lg:px-8">
          <section className="flex flex-col justify-between gap-4 rounded-[24px] border border-[#E2DED5] bg-gradient-to-r from-white to-[#F0EEE8] p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Khu vực quản trị · Demo</p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20252B]">Tổng quan nền tảng</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68727C]">Số liệu và hồ sơ trên màn hình là dữ liệu mẫu tĩnh; không lấy từ Backend và không đại diện trạng thái hệ thống hiện tại.</p>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-200">Chưa kết nối Backend</span>
          </section>
          <PlatformStats />
          <GrowthAnalytics />
          <PendingApprovals />
          <LiveTransactions />
          <p className="rounded-xl border border-[#334155] bg-[#101827] p-4 text-xs leading-5 text-[#94A3B8]">
            Quyền quản trị trong bản thật phải theo Use Case và được xác thực ở Backend. Các route demo được mở trực tiếp chỉ để xem giao diện.
          </p>
        </div>
      </main>
    </PageShell>
  );
}
