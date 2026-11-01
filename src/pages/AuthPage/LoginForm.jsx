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
      <form className={'flex flex-col gap-space-md'} onSubmit={controller.submitLogin}>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1.5'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-slate-200 font-semibold'}
            htmlFor={'login-email'}
          >
            {'Địa chỉ Email'}
          </label>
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
                'w-full h-11 pl-11 pr-4 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'login-email'}
              name="email"
              required
              placeholder={'Nhập địa chỉ email của bạn'}
              type={'email'}
            />
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-col gap-1.5'}>
          {'\n'}
          <label
            className={'font-label-md text-label-md text-slate-200 font-semibold'}
            htmlFor={'login-password'}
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
                'w-full h-11 pl-11 pr-11 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner'
              }
              id={'login-password'}
              name="password"
              required
              placeholder={'Nhập mật khẩu của bạn'}
              type={controller.passwordVisibility['login-password'] ? 'text' : 'password'}
            />
            {'\n'}
            <Button
              aria-label={'Ẩn hoặc hiện mật khẩu'}
              className={'absolute right-3 text-slate-400 hover:text-white p-1 transition-colors'}
              type={'button'}
              onClick={() => controller.togglePasswordVisibility('login-password')}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[20px]'} id={'login-eye-icon'}>
                {controller.passwordVisibility['login-password'] ? 'visibility_off' : 'visibility'}
              </Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex items-center justify-between text-body-sm font-body-sm pt-0.5'}>
          {'\n'}
          <label className={'flex items-center gap-2 cursor-pointer text-slate-300 select-none'}>
            {'\n'}
            <input
              className={
                'w-4 h-4 rounded text-primary-container border-slate-700 bg-[#0f172a] focus:ring-0 focus:ring-offset-0 cursor-pointer'
              }
              type={'checkbox'}
            />
            {'\n'}
            <span>{'Ghi nhớ đăng nhập'}</span>
            {'\n'}
          </label>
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
            'w-full h-12 bg-primary-container hover:bg-primary hover:text-on-primary-fixed active:scale-[0.99] text-white font-label-lg text-label-lg rounded-xl shadow-[0_4px_20px_rgba(77,142,255,0.4)] transition-all flex items-center justify-center gap-2 mt-1 font-semibold'
          }
          type={'submit'}
        >
          {'\n'}
          <span>{'Đăng Nhập'}</span>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'arrow_forward'}</Icon>
          {'\n'}
        </Button>
        {'\n'}
      </form>
      {'\n'}
      {controller.loginNotice && <p role="status" className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm leading-5 text-amber-100">{controller.loginNotice}</p>}
      {'\n'}
    </div>
  );
}
