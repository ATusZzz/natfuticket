import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';

export default function AdminNavigation() {
  return (
    <aside className={'w-full xl:w-[260px] shrink-0 flex flex-col gap-4'}>
      {'\n'}
      <div
        className={'bg-[#0c1322] border border-[#222f43] rounded-xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.25)]'}
      >
        {'\n'}
        <div className={'flex items-center gap-2.5 mb-4 px-1'}>
          {'\n'}
          <div
            className={
              'w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary'
            }
          >
            {'\n'}
            <Icon
              className={'material-symbols-outlined text-[20px]'}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {'admin_panel_settings'}
            </Icon>
            {'\n'}
          </div>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-sm text-[10px] uppercase tracking-wider text-slate-400 font-bold'}>
              {'Hệ Thống Lõi'}
            </p>
            {'\n'}
            <p className={'font-headline-sm text-slate-100 text-[14px] font-bold leading-none'}>
              {'Trung Tâm Điều Hành'}
            </p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <nav className={'flex flex-col gap-1 text-slate-400 font-label-lg text-sm'}>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg bg-primary text-on-primary font-semibold shadow-md shadow-primary/20 transition-all'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon
                className={'material-symbols-outlined text-[19px]'}
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {'dashboard'}
              </Icon>
              {'\n'}
              <span>{'Tổng Quan Nền Tảng'}</span>
              {'\n'}
            </div>
            {'\n'}
            <span className={'w-1.5 h-1.5 rounded-full bg-on-primary'}></span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'group'}</Icon>
              {'\n'}
              <span>{'Quản Lý Người Dùng'}</span>
              {'\n'}
            </div>
            {'\n'}
            <span className={'font-label-sm text-xs text-slate-500'}>{'245k'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors group'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'verified_user'}</Icon>
              {'\n'}
              <span>{'Duyệt & Quản Lý Sự Kiện'}</span>
              {'\n'}
            </div>
            {'\n'}
            <span
              className={
                'px-2 py-0.5 rounded-full bg-secondary-container text-secondary-fixed font-label-sm text-[11px] font-bold border border-secondary/30'
              }
            >
              {'5 mới'}
            </span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'account_balance_wallet'}</Icon>
              {'\n'}
              <span>{'Giao Dịch & Dòng Tiền'}</span>
              {'\n'}
            </div>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors'
            }
            href={'#'}
            to={'/quan-ly-banner'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'ad_units'}</Icon>
              {'\n'}
              <span>{'Banner & Quảng Cáo'}</span>
              {'\n'}
            </div>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'query_stats'}</Icon>
              {'\n'}
              <span>{'Doanh Thu & Phí Dịch Vụ'}</span>
              {'\n'}
            </div>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-secondary transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'report_problem'}</Icon>
              {'\n'}
              <span>{'Báo Cáo & Khiếu Nại'}</span>
              {'\n'}
            </div>
            {'\n'}
            <span className={'w-2 h-2 rounded-full bg-secondary'}></span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#141b2b] hover:text-slate-200 transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-2.5'}>
              {'\n'}
              <Icon className={'material-symbols-outlined text-[19px]'}>{'tune'}</Icon>
              {'\n'}
              <span>{'Cài Đặt & Phân Quyền'}</span>
              {'\n'}
            </div>
            {'\n'}
          </AppLink>
          {'\n'}
        </nav>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'bg-[#141b2b] border border-[#222f43] rounded-xl p-4 flex flex-col gap-2.5'}>
        {'\n'}
        <div className={'flex items-center justify-between'}>
          {'\n'}
          <span className={'font-label-sm text-[11px] uppercase font-bold text-slate-400'}>
            {'Hạ Tầng API & Gateway'}
          </span>
          {'\n'}
          <span
            className={'inline-flex items-center gap-1.5 font-label-sm text-xs font-semibold text-tertiary'}
          >
            {'\n'}
            <span
              className={'w-2 h-2 rounded-full bg-tertiary animate-pulse shadow-[0_0_8px_#4edea3]'}
            ></span>
            {'\nỔn định\n'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <p className={'font-body-sm text-xs text-slate-400'}>
          {'Phản hồi trung bình: '}
          <strong className={'text-slate-200'}>{'42ms'}</strong>
        </p>
        {'\n'}
        <div className={'w-full bg-[#0c1322] border border-[#222f43] rounded-full h-1.5 overflow-hidden'}>
          {'\n'}
          <div className={'bg-tertiary h-full rounded-full'} style={{ width: '98.4%' }}></div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex justify-between items-center text-[11px] text-slate-500 font-label-sm'}>
          {'\n'}
          <span>{'Tải trọng máy chủ: 38%'}</span>
          {'\n'}
          <span>{'VNPT Cloud IDC'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </aside>
  );
}
