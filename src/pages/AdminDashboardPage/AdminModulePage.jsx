import { useLocation } from 'react-router-dom';
import AppLink from '../../components/common/AppLink.jsx';
import { adminItems } from '../../data/adminNavigation.js';
import { useMemo } from 'react';
import '../../styles/admin.css';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tong_quan_admin.css?inline';

export default function AdminModulePage({ title, summary, activeVariant, children }) {
  const location = useLocation();
  const pageMetadata = useMemo(
    () => ({ ...metadata, id: activeVariant, title: `${title} | NATFU Ticket` }),
    [activeVariant, title],
  );

  return (
    <PageShell metadata={pageMetadata} css={css}>
      <Header variant="tong_quan_admin" />
      <Sidebar variant={activeVariant} />
      <main className="min-h-screen w-full bg-[#070e1d] pt-20 lg:pl-64">
        <div className="mx-auto max-w-[1500px] space-y-6 px-4 py-6 lg:px-8">
          <section className="rounded-[24px] border border-[#E2DED5] bg-gradient-to-r from-white to-[#F0EEE8] p-5 shadow-sm sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
              Khu vực quản trị
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#20252B]">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#68727C]">{summary}</p>
            <p className="admin-access-badge">Chỉ dành cho tài khoản Admin</p>
          </section>
          <nav className="admin-mobile-nav" aria-label="Điều hướng quản trị trên điện thoại">
            {adminItems.map((item) => (
              <AppLink
                key={item.to}
                to={item.to}
                aria-current={location.pathname + location.hash === item.to ? 'page' : undefined}
              >
                {item.label}
              </AppLink>
            ))}
          </nav>
          {children}
        </div>
      </main>
    </PageShell>
  );
}
