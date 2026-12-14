import { useLocation } from 'react-router-dom';
import AppLink from '../../components/common/AppLink.jsx';
import { adminItems } from '../../data/adminNavigation.js';
import { useLayoutEffect, useMemo, useRef } from 'react';
import '../../styles/admin.css';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tong_quan_admin.css?inline';

export default function AdminModulePage({ title, actions, activeVariant, children }) {
  const location = useLocation();
  const mobileNav = useRef(null);
  useLayoutEffect(() => {
    const nav = mobileNav.current;
    const active = nav.querySelector('[aria-current="page"]');
    if (active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [location.pathname, location.hash]);
  const pageMetadata = useMemo(
    () => ({ ...metadata, id: activeVariant, title: `${title} | NATFU Ticket` }),
    [activeVariant, title],
  );

  return (
    <PageShell metadata={pageMetadata} css={css}>
      <Header variant="tong_quan_admin" />
      <Sidebar variant={activeVariant} />
      <main className="admin-workspace">
        <div className="admin-content">
          <nav ref={mobileNav} className="admin-mobile-nav" aria-label="Điều hướng quản trị trên điện thoại">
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
          <div className="admin-page-heading">
            <h1>{title}</h1>
            {actions}
          </div>
          {children}
        </div>
      </main>
    </PageShell>
  );
}
