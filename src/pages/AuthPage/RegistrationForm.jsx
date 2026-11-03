import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { replaceClasses } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function RegistrationForm() {
  const controller = usePageController();
  return (
    <div
      id={'view-register'}
      className={replaceClasses(
        'hidden flex-col gap-space-md',
        ['hidden', 'flex'],
        controller.authTab === 'register' ? ['flex'] : ['hidden'],
      )}
    >
      {'\n'}
      <form
        className={'flex flex-col gap-space-sm'}
        onSubmit={controller.submitRegistration}
        onInput={controller.clearRegistrationError}
        aria-busy={controller.registrationBusy}
      >
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'reg-name'}
          >
            {'Họ và Tên'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none'
              }
            >
              {'person'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-4 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'reg-name'}
              name="fullName"
              required
              maxLength={150}
              disabled={controller.registrationBusy}
              aria-invalid={Boolean(controller.registrationFieldErrors.fullName)}
              autoComplete="name"
              placeholder={'Ví dụ: Nguyễn Văn A'}
              type={'text'}
            />
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <div className={'flex items-center justify-between'}>
            {'\n'}
            <label
              className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
              htmlFor={'reg-email'}
            >
              {'Địa chỉ Email'}
            </label>
            {'\n'}
            {'\n'}
          </div>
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
                'w-full h-10 pl-11 pr-10 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'reg-email'}
              name="email"
              required
              maxLength={254}
              disabled={controller.registrationBusy}
              aria-invalid={Boolean(controller.registrationFieldErrors.email)}
              autoComplete="email"
              placeholder={'name@example.com'}
              type={'email'}
            />
            {'\n'}
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'reg-phone'}
          >
            {'Số điện thoại'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none'
              }
            >
              {'call'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-4 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'reg-phone'}
              name="phone"
              required
              maxLength={20}
              disabled={controller.registrationBusy}
              aria-invalid={Boolean(controller.registrationFieldErrors.phone)}
              autoComplete="tel"
              placeholder={'09xx xxx xxx'}
              type={'tel'}
            />
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'reg-password'}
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
                'w-full h-10 pl-11 pr-10 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'reg-password'}
              name="password"
              required
              minLength={8}
              maxLength={72}
              disabled={controller.registrationBusy}
              aria-invalid={Boolean(controller.registrationFieldErrors.password)}
              autoComplete="new-password"
              placeholder={'Tối thiểu 8 ký tự, có chữ hoa, chữ thường và số'}
              type={controller.passwordVisibility['reg-password'] ? 'text' : 'password'}
            />
            {'\n'}
            <Button
              aria-label={'Ẩn hoặc hiện mật khẩu'}
              className={'absolute right-3 text-[var(--vv-muted)] hover:text-primary p-1 transition-colors'}
              type={'button'}
              onClick={() => controller.togglePasswordVisibility('reg-password')}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[20px]'} id={'reg-eye-icon'}>
                {controller.passwordVisibility['reg-password'] ? 'visibility_off' : 'visibility'}
              </Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
          {'\n'}
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-[var(--vv-ink)] font-semibold'}
            htmlFor={'reg-confirm-password'}
          >
            {'Xác nhận mật khẩu'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none'
              }
            >
              {'lock_reset'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-10 auth-input rounded-xl font-body-md text-body-md transition-all'
              }
              id={'reg-confirm-password'}
              name="confirmation"
              required
              maxLength={72}
              disabled={controller.registrationBusy}
              aria-invalid={Boolean(controller.registrationFieldErrors.confirmation)}
              autoComplete="new-password"
              placeholder={'Nhập lại mật khẩu'}
              type={'password'}
            />
            {'\n'}
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        {'\n'}
        {'\n'}
        {controller.registrationError && (
          <div role="alert" className="text-sm text-red-700" id="registration-error">
            <p>{controller.registrationError}</p>
            {Object.keys(controller.registrationFieldErrors).length > 0 && (
              <ul className="list-disc pl-5 mt-1">
                {[...new Set(Object.values(controller.registrationFieldErrors))].map((message) => (
                  <li key={message}>{message}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        <Button
          className={
            'w-full h-12 auth-submit vv-cta-text active:scale-[0.99] text-white font-label-lg text-label-lg rounded-xl transition-all flex items-center justify-center gap-2 mt-2 font-semibold disabled:opacity-60 disabled:cursor-wait'
          }
          type={'submit'}
          disabled={controller.registrationBusy}
        >
          {'\n'}
          <span>{controller.registrationBusy ? 'Đang đăng ký...' : 'Đăng Ký Tài Khoản'}</span>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'how_to_reg'}</Icon>
          {'\n'}
        </Button>
        {'\n'}
      </form>
      {'\n'}
      {'\n'}
      <div
        className={
          'flex items-start gap-space-xs p-space-sm bg-[var(--vv-accent-soft)] border border-[var(--vv-border)] rounded-xl'
        }
      >
        {'\n'}
        <Icon
          className={'material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5'}
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          {'verified_user'}
        </Icon>
        {'\n'}
        <p className={'font-body-sm text-body-sm text-[var(--vv-muted)]'}>
          {'Bạn sẽ nhập mã OTP được gửi đến email đăng ký để xác thực tài khoản (kiểm tra mục Thư rác).'}
        </p>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
