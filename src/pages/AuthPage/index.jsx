import AuthPanel from './AuthPanel.jsx';
import useAuth from '../../hooks/useAuth.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/dang_nhap.css?inline';

export default function AuthPage() {
  const controller = useAuth();
  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        <main className="w-full bg-[var(--vv-canvas)] min-h-screen">
          <AuthPanel />
        </main>
      </PageControllerContext.Provider>
    </PageShell>
  );
}
