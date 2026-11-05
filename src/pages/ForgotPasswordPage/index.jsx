import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import AuthFrame from '../../components/auth/AuthFrame.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import usePasswordRecovery from '../../hooks/usePasswordRecovery.js';
import PasswordRecoveryForm from './PasswordRecoveryForm.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/quen_mat_khau.css?inline';

export default function ForgotPasswordPage() {
  const controller = usePasswordRecovery();
  return (
    <PageShell metadata={metadata} css={css}>
      <main className="w-full bg-[var(--vv-canvas)] min-h-screen">
        <AuthFrame title={controller.pending ? 'Đặt lại mật khẩu' : 'Quên mật khẩu'} tone="light">
          <div className="space-y-5">
            <p id="recovery-instructions" className="text-sm text-[var(--vv-muted)] text-center">
              {controller.pending
                ? 'Nhập mã OTP đã gửi đến email để đặt mật khẩu mới (kiểm tra mục Thư rác).'
                : 'Nhập email đã xác thực để nhận mã OTP đặt lại mật khẩu.'}
            </p>
            <PasswordRecoveryForm controller={controller} />
            <AppLink
              to="/dang-nhap"
              className="flex justify-center items-center gap-1 text-sm text-[var(--vv-muted)] hover:text-[var(--vv-accent)]"
            >
              <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </Icon>
              Quay lại đăng nhập
            </AppLink>
          </div>
        </AuthFrame>
      </main>
    </PageShell>
  );
}
