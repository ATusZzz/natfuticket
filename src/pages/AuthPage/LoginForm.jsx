import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import { replaceClasses } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function LoginForm() {
  const controller = usePageController();
  return (
    <div
      id={'view-login'}
      className={replaceClasses(
        'flex flex-col gap-space-md',
        ['hidden', 'flex'],
        controller.authTab === 'login' ? ['flex'] : ['hidden'],
      )}
    >
      {'\n'}
      <form
        className={'flex flex-col gap-space-md'}
        onSubmit={controller.submitLogin}
        aria-busy={controller.loginBusy}
      >
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1.5'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'login-email'}
          >
            {'Địa chỉ Email'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none'
              }
            >
              {'mail'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-11 pl-11 pr-4 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'login-email'}
              name="email"
              autoComplete="username"
              disabled={controller.loginBusy}
              aria-invalid={Boolean(controller.loginFieldErrors.email)}
              aria-describedby={controller.loginFieldErrors.email ? 'login-email-error' : undefined}
              onChange={controller.clearLoginError}
              required
              placeholder={'Nhập địa chỉ email của bạn'}
              type={'email'}
            />
            {'\n'}
          </div>
          {controller.loginFieldErrors.email && (
            <p id="login-email-error" className="text-sm text-red-700">
              {controller.loginFieldErrors.email}
            </p>
          )}
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1.5'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'login-password'}
          >
            {'Mật khẩu'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none'
              }
            >
              {'lock'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-11 pl-11 pr-11 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'login-password'}
              name="password"
              autoComplete="current-password"
              disabled={controller.loginBusy}
              aria-invalid={Boolean(controller.loginFieldErrors.password)}
              aria-describedby={controller.loginFieldErrors.password ? 'login-password-error' : undefined}
              onChange={controller.clearLoginError}
              required
              placeholder={'Nhập mật khẩu của bạn'}
              type={controller.passwordVisibility['login-password'] ? 'text' : 'password'}
            />
            {'\n'}
            <Button
              aria-label={'Ẩn hoặc hiện mật khẩu'}
              className={'absolute right-3 text-[var(--vv-muted)] hover:text-primary p-1 transition-colors'}
              type={'button'}
              onClick={() => controller.togglePasswordVisibility('login-password')}
              disabled={controller.loginBusy}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[20px]'} id={'login-eye-icon'}>
                {controller.passwordVisibility['login-password'] ? 'visibility_off' : 'visibility'}
              </Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {controller.loginFieldErrors.password && (
            <p id="login-password-error" className="text-sm text-red-700">
              {controller.loginFieldErrors.password}
            </p>
          )}
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex items-center justify-end text-body-sm font-body-sm pt-0.5'}>
          {'\n'}
          {'\n'}
          <AppLink
            className={'text-primary font-label-md text-label-md hover:underline font-semibold'}
            to="/quen-mat-khau"
          >
            {'Quên mật khẩu?'}
          </AppLink>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <Button
          className={
            'w-full h-12 auth-submit vv-cta-text active:scale-[0.99] text-white font-label-lg text-label-lg rounded-xl transition-all flex items-center justify-center gap-2 mt-1 font-semibold'
          }
          type={'submit'}
          disabled={controller.loginBusy}
        >
          {'\n'}
          <span>{controller.loginBusy ? 'Đang đăng nhập...' : 'Đăng Nhập'}</span>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'arrow_forward'}</Icon>
          {'\n'}
        </Button>
        {'\n'}
      </form>
      {controller.loginError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-center text-sm text-red-700"
        >
          {controller.loginError}
        </p>
      )}
      {'\n'}
      {controller.loginNotice && (
        <p
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-5 text-amber-800"
        >
          {controller.loginNotice}
        </p>
      )}
      {'\n'}
    </div>
  );
}
