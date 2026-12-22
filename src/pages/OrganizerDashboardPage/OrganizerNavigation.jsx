import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';

export default function OrganizerNavigation() {
  return (
    <aside className={'w-full lg:w-60 shrink-0 space-y-space-md'}>
      {'\n'}
      <div
        className={'bg-[#141b2b] border border-[#232f45] rounded-xl p-space-md shadow-lg space-y-space-md'}
      >
        {'\n'}
        {'\n'}
        <AppLink
          className={
            'w-full py-2.5 px-3.5 bg-gradient-to-r from-primary-container to-blue-600 text-white rounded-xl font-label-lg text-label-lg flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 hover:brightness-110 transition-all font-bold'
          }
          to={'/tao-su-kien?step=info'}
        >
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'add'}</Icon>
          {'\n'}
          <span>{'Tạo Sự Kiện Mới'}</span>
          {'\n'}
        </AppLink>
        {'\n'}
        {'\n'}
        <div className={'space-y-1'}>
          {'\n'}
          <p
            className={
              'px-space-sm font-label-sm text-label-sm text-outline uppercase font-bold tracking-wider mb-2'
            }
          >
            {'Bàn Làm Việc'}
          </p>
          {'\n'}
          <AppLink
            className={
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg hover:bg-[#1a2438] hover:text-white transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'dashboard'}</Icon>
            {'\n'}
            <span>{'Tổng Quan'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          {'\n'}
          <AppLink
            className={
              'flex items-center justify-between px-3 py-2.5 rounded-lg bg-primary/10 border border-primary/25 text-primary font-label-lg text-label-lg font-semibold transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <div className={'flex items-center gap-3'}>
              {'\n'}
              <Icon
                className={'material-symbols-outlined text-[20px]'}
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {'confirmation_number'}
              </Icon>
              {'\n'}
              <span>{'Sự Kiện Của Tôi'}</span>
              {'\n'}
            </div>
            {'\n'}
            <span
              className={
                'bg-primary-container text-white font-label-sm text-label-sm px-2 py-0.5 rounded-full font-bold'
              }
            >
              {'3'}
            </span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg hover:bg-[#1a2438] hover:text-white transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'analytics'}</Icon>
            {'\n'}
            <span>{'Báo Cáo Doanh Thu'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg hover:bg-[#1a2438] hover:text-white transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'badge'}</Icon>
            {'\n'}
            <span>{'Quản Lý Soát Vé'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
          <AppLink
            className={
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-on-surface-variant font-label-lg text-label-lg hover:bg-[#1a2438] hover:text-white transition-colors'
            }
            href={'#'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'account_balance_wallet'}</Icon>
            {'\n'}
            <span>{'Cài Đặt Nhận Tiền'}</span>
            {'\n'}
          </AppLink>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={'pt-space-sm mt-space-sm bg-[#0c1322] border border-[#232f45] rounded-lg p-3 space-y-2'}
        >
          {'\n'}
          <div className={'flex items-center gap-2 text-on-surface-variant'}>
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px] text-tertiary'}>{'support_agent'}</Icon>
            {'\n'}
            <span className={'font-label-sm text-label-sm font-semibold text-white'}>
              {'CSKH Sự Kiện 24/7'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'Hotline ưu tiên: '}
            <span className={'font-semibold text-primary font-mono'}>{'1900 6886'}</span>
          </p>
          {'\n'}
        </div>
        {'\n'}
        <AppLink
          className={
            'flex items-center gap-3 px-3 py-2 rounded-lg text-error hover:bg-error-container/20 font-label-md text-label-md transition-colors'
          }
          href={'#'}
        >
          {'\n'}
          <Icon className={'material-symbols-outlined text-[20px]'}>{'logout'}</Icon>
          {'\n'}
          <span>{'Đăng Xuất'}</span>
          {'\n'}
        </AppLink>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-gradient-to-br from-[#141b2b] via-[#102347] to-[#0d3460] border border-primary/30 text-white rounded-xl p-space-md shadow-lg space-y-2'
        }
      >
        {'\n'}
        <p className={'font-label-sm text-label-sm tracking-wider uppercase text-primary font-bold'}>
          {'Hạn mức rút tiền tức thì'}
        </p>
        {'\n'}
        <p className={'font-headline-md text-headline-md font-bold text-white tracking-tight'}>
          {'2.500.000.000đ'}
        </p>
        {'\n'}
        <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
          {'Xem thời điểm có thể lập phiếu trong mục Thông tin nhận tiền sau khi sự kiện kết thúc.'}
        </p>
        {'\n'}
      </div>
      {'\n'}
    </aside>
  );
}
