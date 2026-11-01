import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import { demoProfile } from '../../services/mockAccountService.js';

const NAV_ITEMS = [
  { id: 'tickets', icon: 'confirmation_number', label: 'Vé của tôi', filled: true },
  { id: 'bookings', icon: 'receipt_long', label: 'Đơn đặt vé' },
  { id: 'transactions', icon: 'account_balance_wallet', label: 'Lịch sử giao dịch' },
  { id: 'profile', icon: 'person', label: 'Thông tin cá nhân' },
];

export default function AccountSidebar({ activeTab, onTabChange }) {
  const [logoutHover, setLogoutHover] = useState(false);
  return (
    <aside className="flex w-full flex-col gap-4 lg:col-span-4 xl:col-span-3">
      {/* ── Card profile ── */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-[0_8px_28px_rgba(36,39,44,0.06)]">
        <div className="relative bg-gradient-to-br from-[#6E263A] via-[#C94932] to-[#ED9A61] px-5 pb-14 pt-5">
          <span
            className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[24px] border-white/10"
            aria-hidden="true"
          />
        </div>
        <div className="-mt-10 px-5 pb-5">
          <div className="flex items-end gap-3">
            <div className="relative shrink-0">
              <img
                alt={demoProfile.fullName}
                src={demoProfile.avatarUrl}
                className="h-16 w-16 rounded-full border-4 border-white object-cover shadow-md"
              />
              <span
                className="absolute bottom-0 right-0 h-4 w-4 rounded-full border-2 border-white bg-emerald-400"
                title="Đang hoạt động"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <h2 className="truncate text-base font-extrabold text-[#20252B]">
                {demoProfile.fullName}
              </h2>
              <p className="truncate text-xs text-[#68727C]">{demoProfile.email}</p>
            </div>
          </div>

          {/* Tier + điểm tích lũy */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#F0D7A0] bg-[#FFF8E9] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/20">
                <Icon
                  className="material-symbols-outlined text-[18px] text-amber-600"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  stars
                </Icon>
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                  {demoProfile.memberTier}
                </p>
                <p className="text-sm font-extrabold text-amber-800">
                  {demoProfile.loyaltyPoints.toLocaleString('vi-VN')}{' '}
                  <span className="text-xs font-medium">điểm</span>
                </p>
              </div>
            </div>
            <Button
              type="button"
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 transition hover:bg-amber-50"
            >
              Đổi quà
            </Button>
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav
        className="rounded-2xl border border-[#E7E2D8] bg-white p-2 shadow-[0_8px_28px_rgba(36,39,44,0.06)]"
        aria-label="Điều hướng tài khoản"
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
              onMouseEnter={() => setLogoutHover(true)}
              onMouseLeave={() => setLogoutHover(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#C94932] transition-colors hover:bg-[#FAE8E1]"
            >
              <Icon
                className="material-symbols-outlined shrink-0 text-[20px]"
                aria-hidden="true"
              >
                logout
              </Icon>
              Đăng xuất
            </Button>
          </li>
        </ul>
      </nav>

      {/* ── CTA BTC ── */}
      <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-gradient-to-br from-white to-[#F0EEE8] p-4 shadow-sm">
        <div className="flex items-center gap-2 text-[#C94932]">
          <Icon className="material-symbols-outlined" aria-hidden="true">
            event_available
          </Icon>
          <span className="font-bold text-sm">Bạn là Ban Tổ Chức?</span>
        </div>
        <p className="mt-1 text-xs text-[#68727C] leading-5">
          Đăng bán vé và quản lý khán giả trực tiếp với NATFU Ticket Organizer Pro.
        </p>
        <AppLink
          to="/tong-quan-btc"
          className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-[#C94932] hover:underline"
        >
          Vào Trung tâm BTC
          <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
            arrow_forward
          </Icon>
        </AppLink>
      </div>
    </aside>
  );
}
