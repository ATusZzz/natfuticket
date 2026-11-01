import CustomerHeader from './CustomerHeader.jsx';
import BrandLogo from '../common/BrandLogo.jsx';
import AccountMenu from './AccountMenu.jsx';
import Button from '../common/Button.jsx';
import Icon from '../common/Icon.jsx';
import AppLink from '../common/AppLink.jsx';

const customerVariants = new Set([
  'trang_chu',
  'tim_kiem_su_kien',
  'tao_su_kien',
  'chi_tiet_su_kien',
  've_cua_toi',
  'thanh_toan',
  'ticket_qr',
]);
const variants = {
  tong_quan_btc: () => (
    <header
      className={
        'fixed top-0 left-0 right-0 w-full z-50 bg-[#070e1d]/95 backdrop-blur border-b border-[#232f45] shadow-lg shadow-black/20'
      }
    >
      {'\n'}
      <div className={'h-16 px-gutter-mobile lg:px-margin flex items-center justify-between gap-space-md'}>
        {'\n'}
        <div className={'flex items-center gap-space-lg'}>
          {'\n'}
          <BrandLogo
            className={'font-headline-sm text-headline-sm text-primary tracking-tight font-extrabold'}
            linkClassName={'flex items-center gap-space-xs shrink-0'}
          />
          {'\n'}
          <span
            className={
              'hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider'
            }
          >
            {'Bàn Làm Việc'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <AppLink
            className={
              'hidden sm:flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors'
            }
            data-path={'kham-pha'}
            href={'#'}
            to={'/'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_back'}</Icon>
            {'\n'}
            <span>{'Về trang chủ NATFU Ticket'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <Button
            aria-label={'Thông báo hệ thống'}
            className={
              'relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-white transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'notifications'}</Icon>
            {'\n'}
            <span
              className={'absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary ring-2 ring-[#070e1d]'}
            ></span>
            {'\n'}
          </Button>
          {'\n'}
          <AccountMenu className={'flex items-center gap-space-sm pl-space-xs border-l border-[#232f45]'} />
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
  tong_quan_admin: () => (
    <header
      className={
        'fixed top-0 left-0 right-0 w-full z-50 bg-[#0c1322]/90 backdrop-blur-md border-b border-[#222f43] shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
      }
    >
      {'\n'}
      <div className={'h-16 px-4 lg:px-8 flex items-center justify-between gap-space-md'}>
        {'\n'}
        <div className={'flex items-center gap-space-lg'}>
          {'\n'}
          <BrandLogo
            className={'font-headline-sm text-primary tracking-tight font-extrabold text-xl'}
            linkClassName={'flex items-center gap-2.5 shrink-0'}
          />
          {'\n'}
          <span
            className={
              'hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-primary font-label-sm text-xs font-bold uppercase tracking-wider'
            }
          >
            {'Bàn Làm Việc'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <AppLink
            className={
              'hidden sm:flex items-center gap-1.5 font-label-md text-xs text-slate-400 hover:text-primary transition-colors'
            }
            data-path={'kham-pha'}
            href={'#'}
            to={'/'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_back'}</Icon>
            {'\n'}
            <span>{'Về trang chủ NATFU Ticket'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <Button
            aria-label={'Thông báo hệ thống'}
            className={
              'relative p-2 rounded-xl text-slate-400 hover:bg-[#141b2b] hover:text-white transition-colors border border-transparent hover:border-[#222f43]'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'notifications'}</Icon>
            {'\n'}
            <span
              className={'absolute top-2 right-2 w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_#ffb4a3]'}
            ></span>
            {'\n'}
          </Button>
          {'\n'}
          <AccountMenu className={'flex items-center gap-space-sm pl-space-xs border-l border-[#222f43]'} />
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
  quan_ly_banner: () => (
    <header
      className={
        'fixed top-0 left-0 right-0 w-full z-50 bg-surface-container-low/95 backdrop-blur-md border-b border-[#222F43]'
      }
    >
      {'\n'}
      <div className={'h-16 px-margin-sm lg:px-margin flex items-center justify-between gap-space-md'}>
        {'\n'}
        <div className={'flex items-center gap-space-lg'}>
          {'\n'}
          <BrandLogo
            className={'font-headline-sm text-headline-sm text-primary tracking-tight font-bold'}
            linkClassName={'flex items-center gap-space-xs shrink-0'}
          />
          {'\n'}
          <span
            className={
              'hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm uppercase tracking-wider'
            }
          >
            {'Bàn Làm Việc'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <AppLink
            className={
              'hidden sm:flex items-center gap-1 font-label-md text-on-surface-variant hover:text-primary transition-colors'
            }
            data-path={'kham-pha'}
            href={'#'}
            to={'/'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_back'}</Icon>
            {'\n'}
            <span>{'Về trang chủ NATFU Ticket'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <Button
            aria-label={'Thông báo hệ thống'}
            className={
              'relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'notifications'}</Icon>
            {'\n'}
            <span className={'absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary'}></span>
            {'\n'}
          </Button>
          {'\n'}
          <AccountMenu className={'flex items-center gap-space-sm pl-space-xs border-l border-[#222F43]'} />
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
  bao_cao_doanh_thu: () => (
    <header
      className={
        'fixed top-0 left-0 right-0 w-full z-50 bg-[#070e1d]/90 backdrop-blur-md border-b border-[#222f43] shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
      }
    >
      {'\n'}
      <div className={'h-16 px-4 lg:px-margin flex items-center justify-between gap-space-md'}>
        {'\n'}
        <div className={'flex items-center gap-space-lg'}>
          {'\n'}
          <BrandLogo
            className={
              'font-headline-sm text-headline-sm text-primary tracking-tight font-extrabold group-hover:text-primary-fixed transition-colors'
            }
            linkClassName={'flex items-center gap-2 shrink-0 group'}
          />
          {'\n'}
          <span
            className={
              'hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider'
            }
          >
            {'Bàn Làm Việc'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <AppLink
            className={
              'hidden sm:flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors'
            }
            data-path={'kham-pha'}
            href={'#'}
            to={'/'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_back'}</Icon>
            {'\n'}
            <span>{'Về trang chủ NATFU Ticket'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <Button
            aria-label={'Thông báo hệ thống'}
            className={
              'relative p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'notifications'}</Icon>
            {'\n'}
            <span
              className={
                'absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_rgba(255,180,163,0.8)]'
              }
            ></span>
            {'\n'}
          </Button>
          {'\n'}
          <AccountMenu className={'flex items-center gap-space-sm pl-space-xs border-l border-[#222f43]'} />
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
  soat_ve: () => (
    <header
      className={
        'fixed top-0 left-0 right-0 w-full z-50 bg-[#0c1322]/90 backdrop-blur-md border-b border-[#232f45] shadow-lg'
      }
    >
      {'\n'}
      <div className={'h-16 px-gutter-mobile lg:px-margin flex items-center justify-between gap-space-md'}>
        {'\n'}
        <div className={'flex items-center gap-space-lg'}>
          {'\n'}
          <BrandLogo
            className={
              'font-headline-sm text-headline-sm text-primary tracking-tight font-extrabold font-headline-sm'
            }
            linkClassName={'flex items-center gap-space-xs shrink-0'}
          />
          {'\n'}
          <span
            className={
              'hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary font-label-sm text-label-sm font-bold uppercase tracking-wider'
            }
          >
            {'Bàn Làm Việc'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <AppLink
            className={
              'hidden sm:flex items-center gap-1 font-label-md text-label-md text-on-surface-variant hover:text-primary transition-colors'
            }
            data-path={'kham-pha'}
            href={'#'}
            to={'/'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_back'}</Icon>
            {'\n'}
            <span>{'Về trang chủ NATFU Ticket'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <Button
            aria-label={'Thông báo hệ thống'}
            className={
              'relative p-2 rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'notifications'}</Icon>
            {'\n'}
            <span
              className={'absolute top-2 right-2 w-2 h-2 rounded-full bg-[#fe5d39] ring-2 ring-[#0c1322]'}
            ></span>
            {'\n'}
          </Button>
          {'\n'}
          <AccountMenu className={'flex items-center gap-space-sm pl-space-xs border-l border-[#232f45]'} />
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
  giao_dien_mobile: () => (
    <header
      className={
        'sticky top-0 z-40 bg-obsidian-900/95 backdrop-blur-md border-b border-slate-800/80 px-4 pt-3 pb-2.5'
      }
    >
      {'\n'}
      {'\n'}
      <div className={'flex items-center justify-between mb-2'}>
        {'\n'}
        <div className={'h-7 flex items-center gap-2'}>
          <BrandLogo className="font-mono font-bold text-sm tracking-wider text-white" />
          <div>
            <span
              className={
                'text-[10px] uppercase font-bold text-neonEmerald tracking-widest ml-1 bg-neonEmerald/10 px-1.5 py-0.5 rounded border border-neonEmerald/30'
              }
            >
              {'SCANNER'}
            </span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={
            'flex items-center gap-1.5 bg-emerald-950/70 border border-neonEmerald/40 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold text-emerald-300'
          }
        >
          {'\n'}
          <span className={'w-2 h-2 rounded-full bg-neonEmerald pulse-dot shadow-[0_0_8px_#10b981]'}></span>
          {'\n'}
          <span>{'ONLINE (<42ms)'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={'flex items-center justify-between bg-obsidian-850 border border-slate-800 rounded-lg p-2'}
      >
        {'\n'}
        <div className={'flex items-center gap-2 overflow-hidden'}>
          {'\n'}
          <div className={'p-1 rounded bg-slate-800 text-slate-300 shrink-0'}>
            {'\n'}
            <svg
              className={'w-4 h-4 text-cyan-400'}
              fill={'none'}
              stroke={'currentColor'}
              viewBox={'0 0 24 24'}
            >
              {'\n'}
              <path
                d={
                  'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4'
                }
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
                strokeWidth={'2'}
              ></path>
              {'\n'}
            </svg>
            {'\n'}
          </div>
          {'\n'}
          <div className={'truncate'}>
            {'\n'}
            <p className={'text-xs font-bold text-slate-100 uppercase tracking-wide truncate'}>
              {'CỔNG A · CỬA SỐ 3'}
            </p>
            {'\n'}
            <p className={'text-[10px] text-cyan-400 font-medium'}>{'Lối Fanzone VIP & VVIP'}</p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex items-center gap-1 shrink-0'}>
          {'\n'}
          {'\n'}
          <Button
            aria-label={'Đèn Flash'}
            className={
              'w-8 h-8 rounded-md bg-slate-800 active:bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30 transition-transform active:scale-95'
            }
            type={'button'}
          >
            {'\n'}
            <svg className={'w-4 h-4 fill-current'} viewBox={'0 0 20 20'}>
              {'\n'}
              <path
                clipRule={'evenodd'}
                d={
                  'M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z'
                }
                fillRule={'evenodd'}
              ></path>
              {'\n'}
            </svg>
            {'\n'}
          </Button>
          {'\n'}
          {'\n'}
          <Button
            aria-label={'Đổi Camera'}
            className={
              'w-8 h-8 rounded-md bg-slate-800 active:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-transform active:scale-95'
            }
            type={'button'}
          >
            {'\n'}
            <svg className={'w-4 h-4'} fill={'none'} stroke={'currentColor'} viewBox={'0 0 24 24'}>
              {'\n'}
              <path
                d={
                  'M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15'
                }
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
                strokeWidth={'2'}
              ></path>
              {'\n'}
            </svg>
            {'\n'}
          </Button>
          {'\n'}
          {'\n'}
          <Button
            aria-label={'Âm thanh'}
            className={
              'w-8 h-8 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-neonEmerald/30'
            }
            type={'button'}
          >
            {'\n'}
            <svg className={'w-4 h-4'} fill={'none'} stroke={'currentColor'} viewBox={'0 0 24 24'}>
              {'\n'}
              <path
                d={
                  'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z'
                }
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
                strokeWidth={'2'}
              ></path>
              {'\n'}
            </svg>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </header>
  ),
};

export default function Header({ variant }) {
  if (customerVariants.has(variant)) return <CustomerHeader />;
  const Component = variants[variant];
  return Component ? <Component /> : null;
}
