import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import WalletToast from './WalletToast.jsx';
import ShareTicketModal from './ShareTicketModal.jsx';
import TicketPass from './TicketPass.jsx';
import useElectronicTicket from '../../hooks/useElectronicTicket.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/ticket_qr.css?inline';

export default function ElectronicTicketPage() {
  const controller = useElectronicTicket();
  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        {'\n'}
        <Header variant="ticket_qr" />
        {'\n'}
        <main className={'relative min-h-screen w-full overflow-hidden bg-surface-container-lowest pt-[72px]'}>
          {'\n'}
          {'\n'}
          <div
            className={
              'pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-primary/10 rounded-full blur-[130px]'
            }
          ></div>
          {'\n'}
          <div
            className={
              'pointer-events-none absolute top-1/3 -right-40 w-[450px] h-[450px] bg-tertiary-container/10 rounded-full blur-[140px]'
            }
          ></div>
          {'\n'}
          <div
            className={
              'pointer-events-none absolute bottom-20 -left-40 w-[400px] h-[400px] bg-secondary-container/15 rounded-full blur-[130px]'
            }
          ></div>
          {'\n'}
          <div className={'flex flex-col w-full relative z-10'}>
            {'\n'}
            {'\n'}
            <div
              className={'w-full bg-surface-container/60 backdrop-blur-md border-b border-outline-variant/25'}
            >
              {'\n'}
              <div
                className={
                  'max-w-5xl mx-auto px-margin-mobile lg:px-margin py-space-sm flex flex-wrap items-center justify-between gap-space-sm'
                }
              >
                {'\n'}
                <AppLink
                  className={
                    'inline-flex items-center gap-space-xs text-on-surface-variant hover:text-primary transition-colors py-1.5 px-3 rounded-lg hover:bg-surface-container-high font-label-lg text-label-lg'
                  }
                  data-path={'ve-cua-toi'}
                  href={'#'}
                  to={'/ve-cua-toi'}
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[20px]'}>{'arrow_back'}</Icon>
                  {'\n'}
                  <span>{'Quay lại danh sách vé'}</span>
                  {'\n'}
                </AppLink>
                {'\n'}
                <div className={'flex items-center flex-wrap gap-2'}>
                  {'\n'}
                  <Button
                    className={
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/30 text-on-surface font-label-md text-label-md transition-all active:scale-95'
                    }
                    id={'btn-print'}
                    onClick={() => window.print()}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[18px] text-primary'}>
                      {'picture_as_pdf'}
                    </Icon>
                    {'\n'}
                    <span>{'In vé / Lưu thành PDF'}</span>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest border border-outline-variant/30 text-on-surface font-label-md text-label-md transition-all active:scale-95'
                    }
                    id={'btn-wallet'}
                    onClick={() => controller.toggleWalletToast()}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[18px] text-tertiary'}>{'wallet'}</Icon>
                    {'\n'}
                    <span>{'Thêm vào Wallet'}</span>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary-container text-secondary-fixed hover:bg-secondary-container/90 border border-secondary/40 font-label-md text-label-md transition-all active:scale-95 shadow-md shadow-secondary-container/20'
                    }
                    id={'btn-share'}
                    onClick={() => controller.toggleShareModal()}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[18px]'}>{'share'}</Icon>
                    {'\n'}
                    <span>{'Chia sẻ vé'}</span>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
            </div>
            {'\n'}
            {'\n'}
            <WalletToast />
            {'\n'}
            {'\n'}
            <div
              className={
                'w-full max-w-5xl mx-auto px-margin-mobile lg:px-margin py-space-lg lg:py-space-xl flex flex-col items-center'
              }
            >
              {'\n'}
              {'\n'}
              <div className={'w-full max-w-3xl flex items-center justify-between mb-space-md px-2'}>
                {'\n'}
                <div
                  className={
                    'inline-flex items-center gap-2 bg-primary/10 border border-primary/30 text-primary px-3.5 py-1 rounded-full font-label-md text-label-md'
                  }
                >
                  {'\n'}
                  <span className={'relative flex h-2 w-2'}>
                    {'\n'}
                    <span
                      className={
                        'animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75'
                      }
                    ></span>
                    {'\n'}
                    <span className={'relative inline-flex rounded-full h-2 w-2 bg-primary'}></span>
                    {'\n'}
                  </span>
                  {'\n'}
                  <span>{'Mã vé mẫu · không phải vé đã phát hành'}</span>
                  {'\n'}
                </div>
                {'\n'}
                <div
                  className={
                    'hidden sm:flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm bg-surface-container-low px-3 py-1 rounded-full border border-outline-variant/20'
                  }
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>{'schedule'}</Icon>
                  {'\n'}
                  <span>{'Dữ liệu thời gian chỉ phục vụ trình diễn giao diện'}</span>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <div
                className={
                  'w-full max-w-3xl bg-surface-container-low/95 border border-outline-variant/40 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-md overflow-hidden relative print:shadow-none print:w-full print:max-w-none'
                }
              >
                {'\n'}
                {'\n'}
                <div
                  className={'h-2.5 w-full bg-gradient-to-r from-primary via-tertiary to-secondary relative'}
                ></div>
                {'\n'}
                {'\n'}
                <TicketPass />
                {'\n'}
                {'\n'}
                <div
                  className={
                    'relative w-full py-2 bg-surface-container-low flex items-center justify-center overflow-hidden'
                  }
                >
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'absolute -left-4 w-8 h-8 rounded-full bg-surface-container-lowest border-r border-outline-variant/30 shadow-[inset_-3px_0_6px_rgba(0,0,0,0.5)] z-10'
                    }
                  ></div>
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'w-full mx-6 h-[1.5px] bg-outline-variant/40 [background-size:12px_2px] [background-image:linear-gradient(to_right,#8c909f_60%,transparent_40%)] bg-repeat-x'
                    }
                  ></div>
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'absolute bg-surface-container-high border border-outline-variant/40 text-on-surface-variant px-3.5 py-0.5 rounded-full font-label-sm text-label-sm uppercase tracking-wider select-none font-bold shadow-md'
                    }
                  >
                    {'\n          Phần soát vé • Tear Along Line\n'}
                  </div>
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'absolute -right-4 w-8 h-8 rounded-full bg-surface-container-lowest border-l border-outline-variant/30 shadow-[inset_3px_0_6px_rgba(0,0,0,0.5)] z-10'
                    }
                  ></div>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'p-space-lg lg:p-space-xl bg-surface-container-low/95 relative flex flex-col items-center text-center'
                  }
                >
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none select-none'
                    }
                  >
                    {'\n'}
                    <span
                      className={
                        'font-headline-xl text-[120px] font-black uppercase tracking-tighter text-on-surface'
                      }
                    >
                      {'VÉ THẬT'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div className={'relative z-10 flex flex-col items-center max-w-md w-full'}>
                    {'\n'}
                    {'\n'}
                    <div
                      className={
                        'flex items-center gap-1.5 text-secondary font-label-md text-label-md mb-space-sm bg-secondary-container/30 border border-secondary/30 px-3.5 py-1 rounded-full'
                      }
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[16px] animate-spin'}>
                        {'autorenew'}
                      </Icon>
                      {'\n'}
                      <span>{'Mã bảo mật cập nhật tự động mỗi 30s'}</span>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div
                      className={
                        'p-5 bg-white rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.5)] border-4 border-surface-container-highest relative group'
                      }
                    >
                      {'\n'}
                      {'\n'}
                      <svg
                        className={'w-48 h-48 sm:w-56 sm:h-56 mx-auto'}
                        fill={'none'}
                        viewBox={'0 0 160 160'}
                        xmlns={'http://www.w3.org/2000/svg'}
                      >
                        {'\n'}
                        {'\n'}
                        <rect fill={'#FFFFFF'} height={'160'} width={'160'}></rect>
                        {'\n'}
                        {'\n'}
                        <rect fill={'#0C1322'} height={'40'} rx={'4'} width={'40'} x={'10'} y={'10'}></rect>
                        {'\n'}
                        <rect fill={'#FFFFFF'} height={'28'} rx={'2'} width={'28'} x={'16'} y={'16'}></rect>
                        {'\n'}
                        <rect fill={'#004395'} height={'16'} rx={'2'} width={'16'} x={'22'} y={'22'}></rect>
                        {'\n'}
                        {'\n'}
                        <rect fill={'#0C1322'} height={'40'} rx={'4'} width={'40'} x={'110'} y={'10'}></rect>
                        {'\n'}
                        <rect fill={'#FFFFFF'} height={'28'} rx={'2'} width={'28'} x={'116'} y={'16'}></rect>
                        {'\n'}
                        <rect fill={'#004395'} height={'16'} rx={'2'} width={'16'} x={'122'} y={'22'}></rect>
                        {'\n'}
                        {'\n'}
                        <rect fill={'#0C1322'} height={'40'} rx={'4'} width={'40'} x={'10'} y={'110'}></rect>
                        {'\n'}
                        <rect fill={'#FFFFFF'} height={'28'} rx={'2'} width={'28'} x={'16'} y={'116'}></rect>
                        {'\n'}
                        <rect fill={'#004395'} height={'16'} rx={'2'} width={'16'} x={'22'} y={'122'}></rect>
                        {'\n'}
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'6'} x={'58'} y={'12'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'12'} x={'68'} y={'12'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'6'} x={'88'} y={'12'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'16'} x={'58'} y={'24'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'16'} width={'6'} x={'80'} y={'24'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'10'} x={'92'} y={'24'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'6'} x={'58'} y={'36'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'6'} x={'70'} y={'36'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'88'} y={'36'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'14'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'6'} x={'36'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'12'} x={'48'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'24'} x={'68'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'16'} x={'100'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'22'} x={'124'} y={'58'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'18'} width={'6'} x={'14'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'28'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'18'} width={'6'} x={'48'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'10'} x={'62'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'6'} x={'94'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'110'} y={'70'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'18'} width={'14'} x={'132'} y={'70'}></rect>
                        {'\n'}
                        {'\n'}
                        <rect fill={'#FFFFFF'} height={'28'} rx={'6'} width={'28'} x={'66'} y={'66'}></rect>
                        {'\n'}
                        <rect fill={'#004395'} height={'20'} rx={'4'} width={'20'} x={'70'} y={'70'}></rect>
                        {'\n'}
                        <path
                          d={'M76 77 L80 84 L85 74'}
                          stroke={'#FFFFFF'}
                          strokeLinecap={'round'}
                          strokeLinejoin={'round'}
                          strokeWidth={'2.5'}
                        ></path>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'18'} x={'14'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'6'} x={'38'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'18'} x={'58'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'6'} x={'82'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'24'} x={'98'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'16'} x={'130'} y={'94'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'58'} y={'106'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'10'} x={'80'} y={'106'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'16'} width={'6'} x={'98'} y={'106'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'12'} x={'112'} y={'106'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'132'} y={'106'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'24'} width={'6'} x={'58'} y={'118'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'14'} x={'72'} y={'118'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'24'} width={'6'} x={'112'} y={'118'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'20'} x={'126'} y={'118'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'8'} x={'72'} y={'130'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'6'} width={'16'} x={'88'} y={'130'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'8'} x={'126'} y={'130'}></rect>
                        {'\n'}
                        <rect fill={'#0C1322'} height={'12'} width={'6'} x={'140'} y={'130'}></rect>
                        {'\n'}
                      </svg>
                      {'\n'}
                      {'\n'}
                      <div
                        className={'mt-4 pt-3 border-t border-slate-200 w-full flex flex-col items-center'}
                      >
                        {'\n'}
                        <div className={'h-9 w-full flex items-center justify-between px-1 overflow-hidden'}>
                          {'\n'}
                          <span className={'w-1.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-2.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-3 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-2 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-3.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-2 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-2.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-1 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-0.5 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                          <span className={'w-2 h-full bg-[#0C1322]'}></span>
                          {'\n'}
                        </div>
                        {'\n'}
                        <p
                          className={
                            'font-mono text-label-md text-[#0C1322] font-bold tracking-[0.25em] mt-1.5'
                          }
                        >
                          {'\n              8934521 998812\n'}
                        </p>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div
                      className={
                        'mt-space-md bg-secondary-container/20 border border-secondary-container/40 rounded-xl p-space-sm flex items-start gap-2.5 text-left w-full'
                      }
                    >
                      {'\n'}
                      <Icon
                        className={'material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5'}
                      >
                        {'lock'}
                      </Icon>
                      {'\n'}
                      <p className={'font-body-sm text-body-sm text-on-surface leading-snug'}>
                        {'\n'}
                        <strong className={'font-semibold text-secondary'}>{'Cảnh báo bảo mật:'}</strong>
                        {' Mã QR chỉ có giá trị quét '}
                        <strong>{'1 lần duy nhất'}</strong>
                        {
                          ' khi qua cửa kiểm soát. Tuyệt đối không chụp ảnh chia sẻ mã QR lên mạng xã hội để tránh nguy cơ bị chiếm đoạt quyền vào cửa.\n'
                        }
                      </p>
                      {'\n'}
                    </div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'bg-surface-container border-t border-outline-variant/30 p-space-md lg:p-space-lg'
                  }
                >
                  {'\n'}
                  <h3
                    className={
                      'font-label-lg text-label-lg text-on-surface font-bold uppercase tracking-wide mb-space-xs flex items-center gap-1.5'
                    }
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[18px] text-primary'}>{'rule'}</Icon>
                    {'\n          Lưu ý quan trọng cho khán giả tại sự kiện\n'}
                  </h3>
                  {'\n'}
                  <div
                    className={
                      'grid grid-cols-1 md:grid-cols-3 gap-space-sm text-on-surface-variant font-body-sm text-body-sm'
                    }
                  >
                    {'\n'}
                    <div className={'flex items-start gap-2'}>
                      {'\n'}
                      <Icon
                        className={
                          'material-symbols-outlined text-[18px] text-on-surface-variant shrink-0 mt-0.5'
                        }
                      >
                        {'group'}
                      </Icon>
                      {'\n'}
                      <span>
                        {'Khán giả từ đủ '}
                        <strong>{'14 tuổi'}</strong>
                        {' trở lên. Mang theo CCCD bản cứng hoặc VNeID để đối soát ngẫu nhiên.'}
                      </span>
                      {'\n'}
                    </div>
                    {'\n'}
                    <div className={'flex items-start gap-2'}>
                      {'\n'}
                      <Icon
                        className={
                          'material-symbols-outlined text-[18px] text-on-surface-variant shrink-0 mt-0.5'
                        }
                      >
                        {'no_photography'}
                      </Icon>
                      {'\n'}
                      <span>
                        {
                          'Không mang theo máy ảnh chuyên nghiệp (ống kính rời), gậy selfie, chai lọ thủy tinh, và vũ khí/vật nhọn.'
                        }
                      </span>
                      {'\n'}
                    </div>
                    {'\n'}
                    <div className={'flex items-start gap-2'}>
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5'}>
                        {'support_agent'}
                      </Icon>
                      {'\n'}
                      <div>
                        {'\n'}
                        <span>{'Gặp sự cố quét vé hoặc thất lạc chỗ ngồi?'}</span>
                        {'\n'}
                        <p className={'font-label-md text-label-md text-primary font-bold mt-0.5'}>
                          {'Hotline cửa: 1900 6868 (Ext 1)'}
                        </p>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                  </div>
                  {'\n'}
                  {'\n'}
                  <div
                    className={
                      'mt-space-md pt-space-xs border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-on-surface-variant/80 font-label-sm text-label-sm'
                    }
                  >
                    {'\n'}
                    <span>{'Hệ thống vé: NATFU Ticket Engine v4.2.0 • Hash: #VV-HASH-0941a8'}</span>
                    {'\n'}
                    <span>{'Phát hành lúc: 14:20:11 - 10/03/2025'}</span>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <div
                className={
                  'w-full max-w-3xl mt-space-lg flex flex-col sm:flex-row items-center justify-between gap-space-sm text-on-surface-variant font-body-sm text-body-sm print:hidden'
                }
              >
                {'\n'}
                <div className={'flex items-center gap-2'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[20px] text-secondary'}>
                    {'help_outline'}
                  </Icon>
                  {'\n'}
                  <span>{'Bạn cần hỗ trợ đổi thông tin người xem?'}</span>
                  {'\n'}
                  <AppLink
                    className={'text-primary hover:underline font-semibold font-label-md text-label-md'}
                    href={'#'}
                  >
                    {'Gửi yêu cầu trước 48h'}
                  </AppLink>
                  {'\n'}
                </div>
                {'\n'}
                <div className={'flex items-center gap-space-xs'}>
                  {'\n'}
                  <Button
                    aria-label={'Cuộn lên đầu trang'}
                    className={
                      'p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors'
                    }
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'vertical_align_top'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
            </div>
            {'\n'}
            {'\n'}
            <ShareTicketModal />
            {'\n'}
            {'\n'}
            {'\n'}
          </div>
          {'\n'}
        </main>
        {'\n'}
        <Footer variant="ticket_qr" />
        {'\n'}
      </PageControllerContext.Provider>
    </PageShell>
  );
}
