import { useLocation } from 'react-router-dom';
import AppLink from '../common/AppLink.jsx';
import Icon from '../common/Icon.jsx';

const organizerItems = [
  { label: 'Tổng quan', to: '/tong-quan-btc', icon: 'dashboard' },
  { label: 'Sự kiện của tôi', to: '/tong-quan-btc#managed-events', icon: 'event' },
  { label: 'Tạo sự kiện', to: '/tao-su-kien?step=info', icon: 'add_circle' },
  { label: 'Soát vé demo', to: '/soat-ve', icon: 'qr_code_scanner' },
];

const adminItems = [
  { label: 'Tổng quan', to: '/tong-quan-admin', icon: 'dashboard' },
  { label: 'Yêu cầu sự kiện', to: '/tong-quan-admin#pending-approvals', icon: 'fact_check' },
  { label: 'Giao dịch', to: '/tong-quan-admin#live-transactions', icon: 'receipt_long' },
  { label: 'Người dùng & vai trò', to: '/quan-ly-nguoi-dung', icon: 'group' },
  { label: 'Quản lý banner', to: '/quan-ly-banner', icon: 'ad_units' },
  { label: 'Doanh thu nền tảng', to: '/bao-cao-doanh-thu', icon: 'query_stats' },
  { label: 'Cấu hình hệ thống', to: '/cau-hinh-he-thong', icon: 'tune' },
];

const adminVariants = new Set([
  'tong_quan_admin',
  'quan_ly_banner',
  'bao_cao_doanh_thu',
  'quan_ly_nguoi_dung',
  'cau_hinh_he_thong',
]);
const organizerVariants = new Set(['tong_quan_btc', 'soat_ve']);

export default function Sidebar({ variant }) {
  const location = useLocation();
  const isAdmin = adminVariants.has(variant);
  if (!isAdmin && !organizerVariants.has(variant)) return null;

  const items = isAdmin ? adminItems : organizerItems;
  const title = isAdmin ? 'Quản trị viên · Demo' : 'Ban tổ chức · Demo';

  return (
    <aside className="fixed bottom-0 left-0 top-16 z-40 hidden w-64 overflow-y-auto border-r border-[#263248] bg-[#0c1322] p-4 lg:block">
      <div className="mb-5 rounded-xl border border-[#263248] bg-[#141b2b] p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Khu vực trình diễn</p>
        <p className="mt-1 text-sm font-semibold text-white">{title}</p>
        <p className="mt-1 text-xs leading-5 text-[#94A3B8]">Mở trực tiếp qua route; chưa có xác thực Backend.</p>
      </div>
      <nav aria-label={isAdmin ? 'Điều hướng quản trị viên' : 'Điều hướng ban tổ chức'} className="space-y-1">
        {items.map((item) => {
          const [pathname, hash = ''] = item.to.split('#');
          const active = location.pathname === pathname && location.hash === (hash ? `#${hash}` : '');
          return (
            <AppLink
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? 'border border-primary/25 bg-primary/10 text-primary' : 'text-[#A7B4C8] hover:bg-[#141b2b] hover:text-white'}`}
            >
              <Icon className="material-symbols-outlined text-[19px]" aria-hidden="true">{item.icon}</Icon>
              {item.label}
            </AppLink>
          );
        })}
      </nav>
      {isAdmin && <p className="mt-6 rounded-lg border border-[#263248] bg-[#101827] p-3 text-[11px] leading-5 text-[#718096]">Chỉ các quyền đã nêu trong tài liệu mới thuộc phạm vi. Màn hình demo không cấp quyền truy cập thật.</p>}
    </aside>
  );
}
