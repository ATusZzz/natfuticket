import { useSearchParams } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import AccountSidebar from './AccountSidebar.jsx';
import TicketDashboard from './TicketDashboard.jsx';
import TicketQRModal from './TicketQRModal.jsx';
import BookingsPanel from './BookingsPanel.jsx';
import TransactionsPanel from './TransactionsPanel.jsx';
import useMyTickets from '../../hooks/useMyTickets.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/ve_cua_toi.css?inline';

const PANELS = {
  tickets: { component: TicketDashboard, label: 'Vé của tôi' },
  bookings: { component: BookingsPanel, label: 'Đơn đặt vé' },
  transactions: { component: TransactionsPanel, label: 'Lịch sử giao dịch' },
};

export default function MyTicketsPage() {
  const [params, setParams] = useSearchParams();
  const requestedTab = params.get('tab');
  const activeTab = Object.hasOwn(PANELS, requestedTab) ? requestedTab : 'tickets';
  const controller = useMyTickets(activeTab === 'tickets');
  const setActiveTab = (tab) => setParams({ tab });
  const { component: Panel, label } = PANELS[activeTab];

  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        <Header variant="ve_cua_toi" />

        <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px] text-[#20252B]">
          <div className="mx-auto w-full max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
            {/* Breadcrumb */}
            <nav
              className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-[#68727C]"
              aria-label="Đường dẫn trang"
            >
              <AppLink to="/" className="flex items-center gap-1 transition-colors hover:text-[#C94932]">
                <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  home
                </Icon>
                Trang chủ
              </AppLink>
              <Icon className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">
                chevron_right
              </Icon>
              <AppLink to="/ve-cua-toi" className="hover:text-[#C94932]">Tài khoản &amp; Vé của tôi</AppLink>
              <Icon className="shrink-0 text-[16px]" aria-hidden="true">chevron_right</Icon>
              <span aria-current="page" className="font-semibold text-[#20252B]">{label}</span>
            </nav>

            {/* Layout 2 cột */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Sidebar */}
              <AccountSidebar activeTab={activeTab} onTabChange={setActiveTab} />

              {/* Nội dung panel – chiếm phần còn lại */}
              <div className="min-w-0 lg:col-span-9">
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
