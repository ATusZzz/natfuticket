import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RequireRole from './components/auth/RequireRole.jsx';
import { EVENT_AUTHOR_ROLES } from './data/eventCreation.js';
const HomePage = lazy(() => import('./pages/HomePage/index.jsx'));
const SearchPage = lazy(() => import('./pages/SearchPage/index.jsx'));
const CreateEventPage = lazy(() => import('./pages/CreateEventPage/index.jsx'));
const EventDetailsPage = lazy(() => import('./pages/EventDetailsPage/index.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage/index.jsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage/index.jsx'));
const OtpPage = lazy(() => import('./pages/OtpPage/index.jsx'));
const MyTicketsPage = lazy(() => import('./pages/MyTicketsPage/index.jsx'));
const ProfilePage = lazy(() => import('./pages/ProfilePage/index.jsx'));
const ChangePasswordPage = lazy(() => import('./pages/ChangePasswordPage/index.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage/index.jsx'));
const OrganizerDashboardPage = lazy(() => import('./pages/OrganizerDashboardPage/index.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage/index.jsx'));
const AdminEventRequestsPage = lazy(() => import('./pages/AdminDashboardPage/AdminEventRequestsPage.jsx'));
const AdminTransactionsPage = lazy(() => import('./pages/AdminDashboardPage/AdminTransactionsPage.jsx'));
const AdminPayoutPage = lazy(() => import('./pages/AdminDashboardPage/AdminPayoutPage.jsx'));
const AdminUsersPage = lazy(() => import('./pages/AdminDashboardPage/AdminUsersPage.jsx'));
const AdminSystemSettingsPage = lazy(() => import('./pages/AdminDashboardPage/AdminSystemSettingsPage.jsx'));
const BannerManagementPage = lazy(() => import('./pages/BannerManagementPage/index.jsx'));
const RevenueReportPage = lazy(() => import('./pages/RevenueReportPage/index.jsx'));
const CheckInPage = lazy(() => import('./pages/CheckInPage/index.jsx'));
const MobileScannerPage = lazy(() => import('./pages/MobileScannerPage/index.jsx'));
export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/trang_chu" element={<Navigate to="/" replace />} />
        <Route path="/tim-kiem-su-kien" element={<SearchPage />} />
        <Route path="/tim_kiem_su_kien" element={<Navigate to="/tim-kiem-su-kien" replace />} />
        <Route element={<RequireRole roles={EVENT_AUTHOR_ROLES} />}>
          <Route path="/tao-su-kien" element={<CreateEventPage />} />
        </Route>
        <Route path="/tao_su_kien" element={<Navigate to="/tao-su-kien?step=info" replace />} />
        <Route path="/chi-tiet-su-kien" element={<EventDetailsPage />} />
        <Route path="/chi_tiet_su_kien" element={<Navigate to="/chi-tiet-su-kien" replace />} />
        <Route path="/dang-nhap" element={<AuthPage />} />
        <Route path="/quen-mat-khau" element={<ForgotPasswordPage />} />
        <Route path="/xac-thuc-otp" element={<OtpPage />} />
        <Route element={<RequireRole roles={['CUSTOMER']} />}>
          <Route path="/ve-cua-toi" element={<MyTicketsPage />} />
        </Route>
        <Route element={<RequireRole roles={['CUSTOMER', 'ORGANIZER', 'ADMIN', 'STAFF']} />}>
          <Route path="/thong-tin-ca-nhan" element={<ProfilePage />} />
          <Route path="/doi-mat-khau" element={<ChangePasswordPage />} />
        </Route>
        <Route path="/ve_cua_toi" element={<Navigate to="/ve-cua-toi" replace />} />
        <Route path="/thanh-toan" element={<CheckoutPage />} />
        <Route path="/thanh_toan" element={<Navigate to="/thanh-toan" replace />} />
        <Route path="/ticket-qr" element={<Navigate to="/ve-cua-toi?tab=tickets" replace />} />
        <Route path="/ticket_qr" element={<Navigate to="/ticket-qr" replace />} />
        <Route element={<RequireRole roles={['ORGANIZER']} />}>
          <Route path="/tong-quan-btc" element={<OrganizerDashboardPage />} />
        </Route>
        <Route path="/tong_quan_btc" element={<Navigate to="/tong-quan-btc" replace />} />
        <Route element={<RequireRole roles={['ADMIN']} />}>
          <Route path="/tong-quan-admin" element={<AdminDashboardPage />} />
          <Route path="/yeu-cau-su-kien" element={<AdminEventRequestsPage />} />
          <Route path="/giao-dich-he-thong" element={<AdminTransactionsPage />} />
          <Route path="/doi-soat-thanh-toan" element={<AdminPayoutPage />} />
          <Route path="/quan-ly-nguoi-dung" element={<AdminUsersPage />} />
          <Route path="/cau-hinh-he-thong" element={<AdminSystemSettingsPage />} />
          <Route path="/quan-ly-banner" element={<BannerManagementPage />} />
          <Route path="/bao-cao-doanh-thu" element={<RevenueReportPage />} />
        </Route>
        <Route path="/tong_quan_admin" element={<Navigate to="/tong-quan-admin" replace />} />
        <Route path="/quan_ly_banner" element={<Navigate to="/quan-ly-banner" replace />} />
        <Route path="/bao_cao_doanh_thu" element={<Navigate to="/bao-cao-doanh-thu" replace />} />
        <Route element={<RequireRole roles={['ORGANIZER', 'STAFF']} />}>
          <Route path="/soat-ve" element={<CheckInPage />} />
        </Route>
        <Route path="/soat_ve" element={<Navigate to="/soat-ve" replace />} />
        <Route path="/giao-dien-mobile" element={<MobileScannerPage />} />
        <Route path="/giao_dien_mobile" element={<Navigate to="/giao-dien-mobile" replace />} />
        <Route path="/trang-chu" element={<Navigate to="/" replace />} />
        <Route path="/kham-pha" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
