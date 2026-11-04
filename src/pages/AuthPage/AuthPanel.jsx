import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AuthFrame from '../../components/auth/AuthFrame.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import LoginForm from './LoginForm.jsx';
import RegistrationForm from './RegistrationForm.jsx';

export default function AuthPanel() {
  const controller = usePageController();
  return (
    <AuthFrame title="Chào mừng bạn đến với NATFU Ticket" tone="light">
      <div className="grid grid-cols-2 p-1 bg-[var(--vv-surface-soft)] border border-[var(--vv-border)] rounded-xl mb-space-md relative">
        <Button
          id="tab-btn-login"
          disabled={controller.loginBusy || controller.registrationBusy}
          type="button"
          className={
            controller.authTab === 'login'
              ? 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 bg-white text-primary shadow-sm font-semibold'
              : 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 text-[var(--vv-muted)] hover:text-primary'
          }
          onClick={() => controller.switchAuthTab('login')}
        >
          <Icon className="material-symbols-outlined text-[18px]">login</Icon>
          <span>Đăng Nhập</span>
        </Button>
        <Button
          id="tab-btn-register"
          disabled={controller.loginBusy || controller.registrationBusy}
          type="button"
          className={
            controller.authTab === 'register'
              ? 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 bg-white text-primary shadow-sm font-semibold'
              : 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 text-[var(--vv-muted)] hover:text-primary'
          }
          onClick={() => controller.switchAuthTab('register')}
        >
          <Icon className="material-symbols-outlined text-[18px]">person_add</Icon>
          <span>Đăng Ký</span>
        </Button>
      </div>
      <LoginForm />
      <RegistrationForm />
    </AuthFrame>
  );
}
