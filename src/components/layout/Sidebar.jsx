import { adminItems } from '../../data/adminNavigation.js';
import { EVENT_AUTHOR_ROLES } from '../../data/eventCreation.js';
import { useLocation } from 'react-router-dom';
import AppLink from '../common/AppLink.jsx';
import Icon from '../common/Icon.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';

const organizerItems = [
  { label: 'Tổng quan', to: '/tong-quan-btc', icon: 'dashboard' },
  { label: 'Sự kiện của tôi', to: '/tong-quan-btc#managed-events', icon: 'event' },
  { label: 'Tạo sự kiện', to: '/tao-su-kien?step=info', icon: 'add_circle', roles: EVENT_AUTHOR_ROLES },
];

const adminVariants = new Set([
  'tong_quan_admin',
  'yeu_cau_su_kien',
  'giao_dich_he_thong',
  'doi_soat_thanh_toan',
  'quan_ly_banner',
  'bao_cao_doanh_thu',
  'quan_ly_nguoi_dung',
  'cau_hinh_he_thong',
]);
const organizerVariants = new Set(['tong_quan_btc', 'soat_ve']);

export default function Sidebar({ variant }) {
  const location = useLocation();
  const { user } = useAuthSession();
  const isAdmin = adminVariants.has(variant);
  if (!isAdmin && !organizerVariants.has(variant)) return null;

  const items = isAdmin ? adminItems : organizerItems.filter(
    (item) => !item.roles || item.roles.includes(user?.role),
  );
  return (
    <aside
      className={`fixed bottom-0 left-0 top-16 z-40 hidden w-64 overflow-y-auto border-r p-4 lg:block ${isAdmin ? 'admin-sidebar' : 'border-[#263248] bg-[#0c1322]'}`}
    >
      {isAdmin ? (
        <div className="admin-sidebar-title">
          <Icon aria-hidden="true">admin_panel_settings</Icon>
          Quản trị viên
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-[#263248] bg-[#141b2b] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Quản lý sự kiện</p>
          <p className="mt-1 text-sm font-semibold text-white">Ban tổ chức</p>
          <p className="mt-1 text-xs leading-5 text-[#94A3B8]">Quản lý sự kiện và vận hành soát vé.</p>
        </div>
      )}
      <nav aria-label={isAdmin ? 'Điều hướng quản trị viên' : 'Điều hướng ban tổ chức'} className="space-y-1">
        {items.map((item) => {
          const [pathname, hash = ''] = item.to.split('#');
          const active = location.pathname === pathname && location.hash === (hash ? `#${hash}` : '');
          return (
            <AppLink
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={
                isAdmin
                  ? 'admin-nav-link'
                  : `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${active ? 'border border-primary/25 bg-primary/10 text-primary' : 'text-[#A7B4C8] hover:bg-[#141b2b] hover:text-white'}`
              }
            >
              <Icon className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {item.icon}
              </Icon>
              {item.label}
            </AppLink>
          );
        })}
      </nav>
    </aside>
  );
}
