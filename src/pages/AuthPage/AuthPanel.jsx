import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AuthFrame from '../../components/auth/AuthFrame.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';
import LoginForm from './LoginForm.jsx';
import RegistrationForm from './RegistrationForm.jsx';

export default function AuthPanel() {
  const controller = usePageController();
  return (
    <AuthFrame title="Chào mừng bạn đến với NATFU Ticket">
      <div className="grid grid-cols-2 p-1 bg-[#0f172a] border border-slate-700/60 rounded-xl mb-space-md relative">
        <Button
          id="tab-btn-login"
          type="button"
          className={
            controller.authTab === 'login'
              ? 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 bg-primary-container text-white shadow-[0_0_18px_rgba(77,142,255,0.45)] font-semibold'
              : 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 text-slate-400 hover:text-white'
          }
          onClick={() => controller.switchAuthTab('login')}
        >
          <Icon className="material-symbols-outlined text-[18px]">login</Icon>
          <span>Đăng Nhập</span>
        </Button>
        <Button
          id="tab-btn-register"
          type="button"
          className={
            controller.authTab === 'register'
              ? 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 bg-primary-container text-white shadow-[0_0_18px_rgba(77,142,255,0.45)] font-semibold'
              : 'py-2.5 rounded-lg font-label-lg text-label-lg transition-all duration-300 flex items-center justify-center gap-1.5 text-slate-400 hover:text-white'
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
