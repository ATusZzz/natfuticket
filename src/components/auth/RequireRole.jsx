import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuthSession from '../../hooks/useAuthSession.js';

export default function RequireRole({ roles }) {
  const { user, authLoading, authError, refreshUser } = useAuthSession();
  const location = useLocation();
  if (authLoading) {
    return (
      <p role="status" className="p-8 text-center">
        Đang kiểm tra phiên đăng nhập...
      </p>
    );
  }
  if (authError) {
    return (
      <div className="p-8 text-center">
        <p role="alert">{authError}</p>
        <button
          type="button"
          className="mt-4 underline"
          onClick={() => {
            void refreshUser().catch(() => {});
          }}
        >
          Thử lại
        </button>
      </div>
    );
  }
  if (!user) return <Navigate to="/dang-nhap" replace state={{ returnTo: location.pathname }} />;
  if (!roles.includes(user.role)) return <Navigate to="/home" replace />;
  return <Outlet />;
}
