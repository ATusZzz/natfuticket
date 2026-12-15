import { useLocation } from 'react-router-dom';
import useAuthSession from '../../hooks/useAuthSession.js';
import { EVENT_AUTHOR_ROLES } from '../../data/eventCreation.js';
import HeaderSearch from './HeaderSearch.jsx';
import AccountMenu from './AccountMenu.jsx';
import BrandLogo from '../common/BrandLogo.jsx';
import Button from '../common/Button.jsx';
import Icon from '../common/Icon.jsx';
import AppLink from '../common/AppLink.jsx';

const discoveryLink = {
  id: 'kham-pha',
  label: 'Khám phá',
  to: '/tim-kiem-su-kien',
  paths: ['/tim-kiem-su-kien', '/chi-tiet-su-kien'],
};

const createLink = { id: 'tao-su-kien', label: 'Tạo sự kiện', to: '/tao-su-kien?step=info', paths: ['/tao-su-kien'] };
const ticketsLink = { id: 've-cua-toi', label: 'Vé của tôi', to: '/ve-cua-toi', paths: ['/ve-cua-toi', '/ticket-qr'] };

export default function CustomerHeader() {
  const { pathname } = useLocation();
  const { user, authLoading } = useAuthSession();
  const isAdmin = user?.role === 'ADMIN';
  const visibleLinks = [discoveryLink];
  if (!authLoading && (!user || EVENT_AUTHOR_ROLES.includes(user.role))) visibleLinks.push(createLink);
  if (user?.role === 'CUSTOMER') visibleLinks.push(ticketsLink);
  return (
    <header
      data-customer-header
      className="fixed top-0 left-0 right-0 z-50 w-full border-b border-[#E2DED5] bg-white/[0.94] font-sans text-[14px] leading-[22px] text-[#20252B] shadow-[0_8px_24px_rgba(32,37,43,0.06)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
        <div className="flex items-center gap-2 shrink-0">
          <BrandLogo
            className="font-sans text-[20px] leading-[26px] font-bold tracking-tight text-[#C94932]"
            linkClassName="flex items-center gap-1"
          />
        </div>
        <HeaderSearch discoveryActive={discoveryLink.paths.includes(pathname)}
          formClassName={isAdmin ? 'lg:flex-[0_1_36rem]' : ''} />
        <div className={`flex shrink-0 items-center gap-3 ${isAdmin ? 'lg:contents' : 'lg:gap-8'}`}>
          <nav aria-label="Điều hướng chính"
            className={`hidden items-center gap-2 lg:flex ${isAdmin ? 'lg:flex-1 lg:justify-center' : ''}`}>
            {visibleLinks.map((link) => {
              const active = link.paths.includes(pathname);
              return (
                <AppLink
                  key={link.id}
                  to={link.to}
                  data-path={link.id}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-3 py-2 font-sans text-[13px] font-semibold leading-5 tracking-[0.01em] transition-colors ${active ? 'bg-[#FAE8E1] text-[#A93624]' : 'text-[#68727C] hover:bg-[#F0EEE8] hover:text-[#20252B]'}`}
                >
                  {link.label}
                </AppLink>
              );
            })}
          </nav>
          <div className={`flex shrink-0 items-center gap-2 pl-1 ${isAdmin ? 'lg:pl-0' : ''}`}>
            <Button
              aria-label="Thông báo"
              type="button"
              className="relative rounded-full border border-transparent p-2 text-[#68727C] transition-colors hover:border-[#E2DED5] hover:bg-[#F6F4EF] hover:text-[#20252B]"
            >
              <Icon className="material-symbols-outlined text-[22px]" aria-hidden="true">
                notifications
              </Icon>
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C94932] ring-2 ring-white" />
            </Button>
            <AccountMenu buttonClassName="!border-[#E2DED5] !text-[#414A52] hover:!bg-[#F0EEE8] hover:!text-[#20252B]" />
          </div>
        </div>
      </div>
    </header>
  );
}
