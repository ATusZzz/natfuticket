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
      <main className="w-full bg-[#070e1d] min-h-screen">
        <AuthFrame title="Quên mật khẩu">
          <div className="space-y-5">
            <p id="recovery-instructions" className="text-sm text-slate-400 text-center">
              Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.
            </p>
            <PasswordRecoveryForm controller={controller} />
            <AppLink
              to="/dang-nhap"
              className="flex justify-center items-center gap-1 text-sm text-slate-400 hover:text-white"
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
