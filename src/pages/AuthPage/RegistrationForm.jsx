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
      >
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1'}>
          {'\n'}
          <label className={'font-label-md text-label-md text-slate-200 font-semibold'} htmlFor={'reg-name'}>
            {'Họ và Tên'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none'
              }
            >
              {'person'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-4 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'reg-name'}
              name="fullName"
              required
              maxLength={100}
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
              className={'font-label-md text-label-md text-slate-200 font-semibold'}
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
                'material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none'
              }
            >
              {'mail'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-10 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'reg-email'}
              name="email"
              required
              maxLength={254}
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
          <label className={'font-label-md text-label-md text-slate-200 font-semibold'} htmlFor={'reg-phone'}>
            {'Số điện thoại'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none'
              }
            >
              {'call'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-4 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'reg-phone'}
              name="phone"
              required
              maxLength={20}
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
            className={'font-label-md text-label-md text-slate-200 font-semibold'}
            htmlFor={'reg-password'}
          >
            {'Mật khẩu'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none'
              }
            >
              {'lock'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-10 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'reg-password'}
              name="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              placeholder={'Tối thiểu 8 ký tự, gồm số và ký tự đặc biệt'}
              type={controller.passwordVisibility['reg-password'] ? 'text' : 'password'}
            />
            {'\n'}
            <Button
              aria-label={'Ẩn hoặc hiện mật khẩu'}
              className={'absolute right-3 text-slate-400 hover:text-white p-1 transition-colors'}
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
            className={'font-label-md text-label-md text-slate-200 font-semibold'}
            htmlFor={'reg-confirm-password'}
          >
            {'Xác nhận mật khẩu'}
          </label>
          {'\n'}
          <div className={'relative flex items-center'}>
            {'\n'}
            <Icon
              className={
                'material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none'
              }
            >
              {'lock_reset'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full h-10 pl-11 pr-10 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'reg-confirm-password'}
              name="confirmation"
              required
              maxLength={128}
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
          <p role="alert" className="text-sm text-secondary">
            {controller.registrationError}
          </p>
        )}
        <Button
          className={
            'w-full h-12 bg-secondary-container hover:bg-[#ff7252] active:scale-[0.99] text-white font-label-lg text-label-lg rounded-xl shadow-[0_4px_20px_rgba(254,93,57,0.4)] transition-all flex items-center justify-center gap-2 mt-2 font-semibold'
          }
          type={'submit'}
        >
          {'\n'}
          <span>{'Đăng Ký Tài Khoản'}</span>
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
          'flex items-start gap-space-xs p-space-sm bg-[#0f172a]/90 border border-slate-700/60 rounded-xl'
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
        <p className={'font-body-sm text-body-sm text-slate-300'}>
          {
            '\n              Bạn sẽ nhập mã OTP 6 số ở bước tiếp theo để xác thực email đăng ký.\n            '
          }
        </p>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
