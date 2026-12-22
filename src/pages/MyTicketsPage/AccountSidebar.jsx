import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';

const NAV_ITEMS = [
  { id: 'tickets', icon: 'confirmation_number', label: 'Vé của tôi' },
  { id: 'bookings', icon: 'receipt_long', label: 'Đơn đặt vé' },
  { id: 'transactions', icon: 'account_balance_wallet', label: 'Lịch sử giao dịch' },
];

export default function AccountSidebar({ activeTab, onTabChange }) {
  return (
    <aside className="flex w-full flex-col gap-4 lg:col-span-3">
      <nav
        aria-label="Điều hướng tài khoản"
        className="rounded-2xl border border-[#E7E2D8] bg-white p-2 shadow-sm"
      >
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <Button
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={activeTab === item.id ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold ${activeTab === item.id ? 'bg-[#FAE8E1] text-[#A93624]' : 'text-[#414A52] hover:bg-[#F6F4EF]'}`}
              >
                <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {item.icon}
                </Icon>
                {item.label}
              </Button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm">
        <p className="text-sm font-bold text-[#C94932]">Bạn là Ban Tổ Chức?</p>
        <p className="mt-2 text-xs leading-5 text-[#68727C]">
          Đăng bán vé và quản lý khán giả trực tiếp với NATFU Ticket.
        </p>
        <AppLink
          to="/tao-su-kien?step=info"
          className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#FAE8E1] px-3 text-sm font-semibold text-[#A93624] hover:bg-[#FFF3EC]"
        >
          <Icon className="text-base" aria-hidden="true">add_circle</Icon>
          Tạo sự kiện
        </AppLink>
      </div>
    </aside>
  );
}
