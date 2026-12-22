import { useEffect, useId, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../common/Button.jsx';
import AppLink from '../common/AppLink.jsx';
import Icon from '../common/Icon.jsx';
import UserIcon from '../common/UserIcon.jsx';
import Avatar from '../common/Avatar.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';

const itemClassName =
  'flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-[#414A52] transition-colors hover:bg-[#F6F4EF] hover:text-[#20252B] focus-visible:bg-[#F6F4EF] focus-visible:text-[#20252B] focus-visible:outline-none';

export default function AccountMenu({ className = '', buttonClassName = '' }) {
  const { user, isAuthenticated, authLoading, signOut } = useAuthSession();
  const canViewTickets = user?.role === 'CUSTOMER';
  const displayName = user?.fullName?.trim() || user?.email || 'Tài khoản';
  const roleLink =
    user?.role === 'ORGANIZER'
      ? { label: 'Quản lý sự kiện', to: '/tong-quan-btc', icon: 'event' }
      : user?.role === 'ADMIN'
        ? { label: 'Quản trị', to: '/tong-quan-admin', icon: 'admin_panel_settings' }
        : user?.role === 'STAFF'
          ? { label: 'Soát vé', to: '/soat-ve', icon: 'qr_code_scanner' }
          : null;
  const [open, setOpen] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const logoutBusyRef = useRef(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);
  const itemsRef = useRef([]);
  const pendingFocus = useRef(null);
  const menuId = useId();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    if (pendingFocus.current !== null) {
      const items = itemsRef.current.filter((node) => node && !node.disabled);
      items.at(pendingFocus.current)?.focus();
      pendingFocus.current = null;
    }
    function onOutsidePointer(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function onEscape(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onOutsidePointer);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('pointerdown', onOutsidePointer);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  function handleArrowKeys(event) {
    const items = itemsRef.current.filter((node) => node && !node.disabled);
    const count = items.length;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        pendingFocus.current = event.key === 'ArrowDown' ? 0 : -1;
        setOpen(true);
      } else {
        const index = items.indexOf(event.target);
        const next =
          index < 0
            ? event.key === 'ArrowDown'
              ? 0
              : count - 1
            : event.key === 'ArrowDown'
              ? (index + 1) % count
              : (index - 1 + count) % count;
        items[next]?.focus();
      }
    }
    if (open && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault();
      items[event.key === 'Home' ? 0 : count - 1]?.focus();
    }
  }

  async function logout() {
    if (logoutBusyRef.current) return;
    logoutBusyRef.current = true;
    setLogoutBusy(true);
    setLogoutError('');
    try {
      await signOut();
      setOpen(false);
      navigate('/home', { replace: true });
    } catch (error) {
      setLogoutError(error.message || 'Chưa thể đăng xuất. Vui lòng thử lại.');
    } finally {
      logoutBusyRef.current = false;
      setLogoutBusy(false);
    }
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative flex items-center shrink-0 ${className}`}
      onKeyDown={handleArrowKeys}
      onBlur={(event) => {
        if (!logoutBusyRef.current && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        ref={triggerRef}
        type="button"
        aria-label="Tài khoản"
        disabled={authLoading}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2DED5] text-[#68727C] transition-colors hover:bg-[#F6F4EF] hover:text-[#20252B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] ${buttonClassName}`}
        onClick={() => setOpen((previous) => !previous)}
      >
        <Avatar src={user?.avatarUrl} name={displayName} className="h-full w-full" />
      </Button>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Menu tài khoản"
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E2DED5] bg-white py-1 shadow-[0_18px_38px_rgba(32,37,43,0.14)]"
        >
          {isAuthenticated ? (
            <>
              <div role="presentation" className="border-b border-[#E2DED5] px-4 py-3">
                <p className="break-words text-sm font-semibold text-[#20252B]">{displayName}</p>
              </div>
              <AppLink
                ref={(node) => {
                  itemsRef.current[0] = node;
                }}
                to="/thong-tin-ca-nhan"
                role="menuitem"
                className={itemClassName}
                onClick={() => setOpen(false)}
              >
                <UserIcon className="w-5 h-5" />
                <span>Thông tin cá nhân</span>
              </AppLink>
              <AppLink
                ref={(node) => {
                  itemsRef.current[1] = node;
                }}
                to="/doi-mat-khau"
                role="menuitem"
                className={itemClassName}
                onClick={() => setOpen(false)}
              >
                <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  lock
                </Icon>
                <span>Đổi mật khẩu</span>
              </AppLink>
              {canViewTickets && (
                <AppLink
                  ref={(node) => {
                    itemsRef.current[2] = node;
                  }}
                  to="/ve-cua-toi"
                  role="menuitem"
                  className={itemClassName}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    confirmation_number
                  </Icon>
                  <span>Vé của tôi</span>
                </AppLink>
              )}
              {roleLink && (
                <AppLink
                  ref={(node) => {
                    itemsRef.current[3] = node;
                  }}
                  to={roleLink.to}
                  role="menuitem"
                  className={itemClassName}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {roleLink.icon}
                  </Icon>
                  <span>{roleLink.label}</span>
                </AppLink>
              )}
              <Button
                ref={(node) => {
                  itemsRef.current[roleLink ? 4 : 3] = node;
                }}
                type="button"
                role="menuitem"
                className={`${itemClassName} border-t border-[#E2DED5] text-[#A93624]`}
                onClick={logout}
                disabled={logoutBusy}
              >
                <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  logout
                </Icon>
                <span>{logoutBusy ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
              </Button>
              {logoutError && (
                <p role="alert" className="px-4 py-2 text-sm text-red-700">
                  {logoutError}
                </p>
              )}
            </>
          ) : (
            <AppLink
              ref={(node) => {
                itemsRef.current[0] = node;
              }}
              to="/dang-nhap"
              state={{ returnTo: location.pathname + location.search + location.hash }}
              role="menuitem"
              className={itemClassName}
              onClick={() => setOpen(false)}
            >
              <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
                login
              </Icon>
              <span>Đăng nhập</span>
            </AppLink>
          )}
        </div>
      )}
    </div>
  );
}
