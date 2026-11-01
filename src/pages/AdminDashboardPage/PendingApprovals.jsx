import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function PendingApprovals() {
  return (
    <section
      id="pending-approvals"
      aria-labelledby="pending-approvals-title"
      className={'bg-[#0c1322] border border-[#222f43] rounded-xl p-4 lg:p-6 shadow-sm flex flex-col gap-4'}
    >
      {'\n'}
      <div
        className={
          'flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#222f43]'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-3'}>
          {'\n'}
          <div className={'w-2.5 h-6 bg-secondary rounded-full'}></div>
          {'\n'}
          <div>
            {'\n'}
            <h2 id="pending-approvals-title" className={'font-headline-sm text-base lg:text-lg text-slate-100 font-bold'}>
              {'Hồ Sơ Yêu Cầu Phê Duyệt Mới'}
            </h2>
            {'\n'}
            <p className={'font-body-sm text-xs text-slate-400'}>
              {'Danh sách và hồ sơ mẫu để trình bày khu vực duyệt sự kiện; chưa có dữ liệu để xác minh'}
            </p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-2'}>
          {'\n'}
          <span
            className={
              'px-3 py-1 rounded-full bg-secondary/10 border border-secondary/25 text-secondary font-label-md text-xs font-bold'
            }
          >
            {'5 hồ sơ mẫu'}
          </span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-[#141b2b] border border-[#222f43] rounded-xl p-4 lg:p-5 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5'
        }
      >
        {'\n'}
        <div className={'flex flex-col sm:flex-row gap-4 items-start sm:items-center min-w-0'}>
          {'\n'}
          <img
            className={'w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover shrink-0 border border-[#222f43]'}
            data-alt={'Áp phích lễ hội âm nhạc biển Sea Festival'}
            src={
              'https://lh3.googleusercontent.com/aida-public/AB6AXuBjbpRxpLEuqSzAolJ95ic3rvZ2dbq4f6SXus9rZ06fGQGU20H3QLmTrcQEd5A_EqQ75aIuYb39XEaRgaFJAh-dO9R5qWpM9hLqg85WyL2stUBLKetu4dYfQ5mxBujeoEauFYLdGewrZTJUouKHhbcTyRuYw_wuHhoPMGW0z_pxzi-hnItuzeHnjCq5O4l2r6DmvOyMFDdzHgIW3NpWSdGqi4rTIO3ZZ_qGCgBVyiLKIQK4v_pRVMIw'
            }
          />
          {'\n'}
          <div className={'flex flex-col gap-1 min-w-0'}>
            {'\n'}
            <div className={'flex flex-wrap items-center gap-2'}>
              {'\n'}
              <span
                className={
                  'px-2.5 py-0.5 rounded-full bg-secondary/15 border border-secondary/30 text-secondary font-label-sm text-[11px] font-bold uppercase tracking-wider'
                }
              >
                {'Đại Nhạc Hội'}
              </span>
              {'\n'}
              <span className={'font-label-sm text-xs text-slate-400 font-medium'}>
                {'Mã hồ sơ: #REQ-2025-089'}
              </span>
              {'\n'}
            </div>
            {'\n'}
            <h3 className={'font-headline-md text-base lg:text-lg text-slate-100 font-bold truncate'}>
              {'Đại Nhạc Hội Mùa Hè Sea Festival 2025'}
            </h3>
            {'\n'}
            <div
              className={
                'flex flex-wrap items-center gap-y-1 gap-x-4 text-slate-400 font-body-sm text-xs mt-1'
              }
            >
              {'\n'}
              <span className={'flex items-center gap-1 font-medium text-slate-300'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-[17px] text-primary'}>{'apartment'}</Icon>
                {'\nCát Tiên Sa Media\n'}
              </span>
              {'\n'}
              <span className={'flex items-center gap-1'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-[17px]'}>{'airplane_ticket'}</Icon>
                {'\nQuy mô: '}
                <strong className={'text-slate-200 font-semibold'}>{'8.000 vé'}</strong>
                {'\n'}
              </span>
              {'\n'}
              <span className={'flex items-center gap-1'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-[17px] text-secondary'}>
                  {'monetization_on'}
                </Icon>
                {'\nDự kiến GMV: '}
                <strong className={'text-secondary font-bold'}>{'4.200.000.000 ₫'}</strong>
                {'\n'}
              </span>
              {'\n'}
              <span className={'flex items-center gap-1'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-[17px]'}>{'calendar_today'}</Icon>
                {'\n18/08/2025 • Đà Nẵng\n'}
              </span>
              {'\n'}
            </div>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-wrap sm:flex-nowrap items-center gap-2 w-full xl:w-auto shrink-0'}>
          {'\n'}
          <Button
            className={
              'flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#1a2438] hover:bg-[#222f43] border border-[#222f43] text-slate-200 font-label-lg text-xs font-semibold transition-colors'
            }
            title={'Kiểm tra giấy phép Sở Văn Hóa và hợp đồng địa điểm'}
            type={'button'}
            disabled
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'description'}</Icon>
            {'\n'}
            <span>{'Xem Pháp Lý'}</span>
            {'\n'}
          </Button>
          {'\n'}
          <Button
            className={
              'flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-xs font-bold shadow-md shadow-primary/20 transition-all'
            }
            type={'button'}
            disabled
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'check_circle'}</Icon>
            {'\n'}
            <span>{'Phê Duyệt'}</span>
            {'\n'}
          </Button>
          {'\n'}
          <Button
            className={
              'flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-error-container/30 hover:bg-error-container/50 border border-error/30 text-error font-label-lg text-xs font-semibold transition-colors'
            }
            type={'button'}
            disabled
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'block'}</Icon>
            {'\n'}
            <span>{'Từ Chối / Bổ Sung'}</span>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'space-y-2'}>
        {'\n'}
        <div
          className={
            'p-3 rounded-lg bg-[#141b2b] border border-[#222f43] flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:border-slate-600 transition-colors'
          }
        >
          {'\n'}
          <div className={'flex items-center gap-2.5'}>
            {'\n'}
            <span className={'w-2 h-2 rounded-full bg-secondary shrink-0 shadow-[0_0_6px_#ffb4a3]'}></span>
            {'\n'}
            <span className={'font-label-lg text-xs font-semibold text-slate-200 truncate'}>
              {'Giải Chạy Bán Marathon Quốc Tế Hạ Long 2025'}
            </span>
            {'\n'}
            <span
              className={
                'hidden sm:inline-block px-2 py-0.5 rounded bg-[#0c1322] border border-[#222f43] text-slate-400 font-label-sm text-[11px]'
              }
            >
              {'Bollore Events'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center gap-4 justify-between md:justify-end'}>
            {'\n'}
            <span className={'font-body-sm text-xs text-slate-400'}>{'3.500 vé • 1.75 Tỷ ₫'}</span>
            {'\n'}
            <Button
              className={
                'p-1 rounded hover:bg-[#1a2438] text-primary font-label-sm text-xs font-semibold flex items-center gap-1'
              }
              disabled
            >
              {'\n'}
              <span>{'Chi tiết'}</span>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[15px]'}>{'chevron_right'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'p-3 rounded-lg bg-[#141b2b] border border-[#222f43] flex flex-col md:flex-row md:items-center justify-between gap-2.5 hover:border-slate-600 transition-colors'
          }
        >
          {'\n'}
          <div className={'flex items-center gap-2.5'}>
            {'\n'}
            <span className={'w-2 h-2 rounded-full bg-secondary shrink-0 shadow-[0_0_6px_#ffb4a3]'}></span>
            {'\n'}
            <span className={'font-label-lg text-xs font-semibold text-slate-200 truncate'}>
              {'Live Concert Acoustic: Những Lời Mộng Tưởng (Vũ.)'}
            </span>
            {'\n'}
            <span
              className={
                'hidden sm:inline-block px-2 py-0.5 rounded bg-[#0c1322] border border-[#222f43] text-slate-400 font-label-sm text-[11px]'
              }
            >
              {'Warner Music VN'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center gap-4 justify-between md:justify-end'}>
            {'\n'}
            <span className={'font-body-sm text-xs text-slate-400'}>{'2.200 vé • 2.64 Tỷ ₫'}</span>
            {'\n'}
            <Button
              className={
                'p-1 rounded hover:bg-[#1a2438] text-primary font-label-sm text-xs font-semibold flex items-center gap-1'
              }
              disabled
            >
              {'\n'}
              <span>{'Chi tiết'}</span>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[15px]'}>{'chevron_right'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </section>
  );
}
