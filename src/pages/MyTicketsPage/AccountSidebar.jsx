import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';

const NAV_ITEMS = [
  { id: 'tickets', icon: 'confirmation_number', label: 'Vé của tôi' },
  { id: 'bookings', icon: 'receipt_long', label: 'Đơn đặt vé' },
  { id: 'transactions', icon: 'account_balance_wallet', label: 'Lịch sử giao dịch' },
];

export default function AccountSidebar({ activeTab, onTabChange }) {
  const { user, signOut } = useAuthSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function logout() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await signOut();
      navigate('/home');
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="flex w-full flex-col gap-4 lg:col-span-4 xl:col-span-3">
      <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-sm">
        <div className="h-24 bg-gradient-to-br from-[#6E263A] via-[#C94932] to-[#ED9A61]" />
        <div className="relative -mt-8 px-5 pb-5">
          <Avatar
            src={user?.avatarUrl}
            name={user?.fullName}
            className="h-16 w-16 border-4 border-white shadow-md"
          />
          <h2 className="mt-3 break-words text-base font-bold text-[#20252B]">
            {user?.fullName || 'Tài khoản của bạn'}
          </h2>
          {user?.email && <p className="mt-1 break-words text-xs text-[#68727C]">{user.email}</p>}
        </div>
      </div>
      <nav
        aria-label="Điều hướng tài khoản"
        className="rounded-2xl border border-[#E7E2D8] bg-white p-2 shadow-sm"
      >
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#FAE8E1] text-[#A93624]'
                      : 'text-[#414A52] hover:bg-[#F6F4EF] hover:text-[#20252B]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon
                    className="material-symbols-outlined shrink-0 text-[20px]"
                    style={item.filled && active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </Icon>
                  <span className="flex-1 text-left">{item.label}</span>
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-[#C94932]" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}

          <li>
            <div className="my-1 h-px bg-[#E7E2D8]" />
          </li>

          <li>
            <Button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#C94932] transition-colors hover:bg-[#FAE8E1]"
            >
              <Icon
                className="material-symbols-outlined shrink-0 text-[20px]"
                aria-hidden="true"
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
          {user && (
            <li className="border-t border-[#E7E2D8] pt-1">
              <Button
                type="button"
                onClick={logout}
                disabled={busy}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-[#C94932] hover:bg-[#FAE8E1] disabled:opacity-60"
              >
                <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  logout
                </Icon>
                {busy ? 'Đang đăng xuất...' : 'Đăng xuất'}
              </Button>
              {error && (
                <p role="alert" className="px-3 py-2 text-xs text-[#A93624]">
                  {error}
                </p>
              )}
            </li>
          )}
        </ul>
      </nav>
      <div className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm">
        <p className="text-sm font-bold text-[#C94932]">Bạn là Ban Tổ Chức?</p>
        <p className="mt-2 text-xs leading-5 text-[#68727C]">
          Đăng bán vé và quản lý khán giả trực tiếp với NATFU Ticket.
        </p>
        <AppLink
          to="/tao-su-kien?step=info"
          className="mt-3 inline-block text-sm font-semibold text-[#C94932]"
        >
          Tạo sự kiện
        </AppLink>
      </div>
    </aside>
  );
}
