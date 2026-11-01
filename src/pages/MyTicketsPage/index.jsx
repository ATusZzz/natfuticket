import { useState } from 'react';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import AccountSidebar from './AccountSidebar.jsx';
import TicketDashboard from './TicketDashboard.jsx';
import TicketQRModal from './TicketQRModal.jsx';
import BookingsPanel from './BookingsPanel.jsx';
import TransactionsPanel from './TransactionsPanel.jsx';
import ProfilePanel from './ProfilePanel.jsx';
import useMyTickets from '../../hooks/useMyTickets.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/ve_cua_toi.css?inline';

const PANELS = {
  tickets: TicketDashboard,
  bookings: BookingsPanel,
  transactions: TransactionsPanel,
  profile: ProfilePanel,
};

export default function MyTicketsPage() {
  const controller = useMyTickets();
  const [activeTab, setActiveTab] = useState('tickets');
  const Panel = PANELS[activeTab] ?? TicketDashboard;

  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        <Header variant="ve_cua_toi" />

        <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px] text-[#20252B]">
          <div className="mx-auto w-full max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
            {/* Breadcrumb */}
            <nav
              className="mb-6 flex items-center gap-1.5 text-sm text-[#68727C]"
              aria-label="Đường dẫn trang"
            >
              <AppLink
                to="/"
                className="flex items-center gap-1 transition-colors hover:text-[#C94932]"
              >
                <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  home
                </Icon>
                Trang chủ
              </AppLink>
              <Icon
                className="material-symbols-outlined shrink-0 text-[16px]"
                aria-hidden="true"
              >
                chevron_right
              </Icon>
              <span className="font-semibold text-[#20252B]">Tài khoản &amp; Vé của tôi</span>
            </nav>

            {/* Layout 2 cột */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Sidebar */}
              <AccountSidebar activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Nội dung panel – chiếm phần còn lại */}
              <div className="min-w-0 lg:col-span-8 xl:col-span-9">
                <Panel />
              </div>
            </div>
          </div>

          {/* Modal QR */}
          <TicketQRModal />
        </main>

        <Footer variant="ve_cua_toi" />
      </PageControllerContext.Provider>
    </PageShell>
  );
}
