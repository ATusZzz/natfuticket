import Icon from '../../components/common/Icon.jsx';

export default function OrganizerStats() {
  return (
    <div className={'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md'}>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-[#141b2b] border border-[#232f45] hover:border-primary/40 rounded-xl p-space-md shadow-md relative overflow-hidden flex flex-col justify-between transition-colors'
        }
      >
        {'\n'}
        <div className={'flex items-start justify-between'}>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-sm text-label-sm uppercase font-bold text-outline tracking-wider'}>
              {'Tổng Doanh Thu'}
            </p>
            {'\n'}
            <h3 className={'font-headline-md text-headline-md font-bold text-white mt-1'}>
              {'4.850.000.000đ'}
            </h3>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center shrink-0'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'payments'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-1.5 mt-space-md text-tertiary font-label-md text-label-md'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[16px]'}>{'trending_up'}</Icon>
          {'\n'}
          <span className={'font-semibold'}>{'+18%'}</span>
          {'\n'}
          <span className={'text-on-surface-variant font-normal'}>{'so với tháng trước'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-[#141b2b] border border-[#232f45] hover:border-secondary/40 rounded-xl p-space-md shadow-md flex flex-col justify-between transition-colors'
        }
      >
        {'\n'}
        <div className={'flex items-start justify-between'}>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-sm text-label-sm uppercase font-bold text-outline tracking-wider'}>
              {'Tổng Vé Đã Bán'}
            </p>
            {'\n'}
            <h3 className={'font-headline-md text-headline-md font-bold text-white mt-1'}>
              {'8.420 '}
              <span className={'font-body-md text-body-md text-outline font-normal'}>{'/ 10.000'}</span>
            </h3>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-secondary/10 border border-secondary/25 text-secondary flex items-center justify-center shrink-0'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'confirmation_number'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'mt-space-md space-y-1.5'}>
          {'\n'}
          <div className={'flex justify-between font-label-sm text-label-sm'}>
            {'\n'}
            <span className={'text-on-surface-variant'}>{'Tỷ lệ lấp đầy'}</span>
            {'\n'}
            <span className={'font-bold text-primary'}>{'84.2%'}</span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'w-full bg-[#070e1d] border border-[#232f45] h-2 rounded-full overflow-hidden'}>
            {'\n'}
            <div
              className={'bg-gradient-to-r from-primary to-primary-container h-full rounded-full'}
              style={{ width: '84.2%' }}
            ></div>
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
          'bg-[#141b2b] border border-[#232f45] hover:border-tertiary/40 rounded-xl p-space-md shadow-md flex flex-col justify-between transition-colors'
        }
      >
        {'\n'}
        <div className={'flex items-start justify-between'}>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-sm text-label-sm uppercase font-bold text-outline tracking-wider'}>
              {'Sự Kiện Đang Chạy'}
            </p>
            {'\n'}
            <h3 className={'font-headline-md text-headline-md font-bold text-white mt-1'}>
              {'3 '}
              <span className={'font-body-md text-body-md text-outline font-normal'}>{'sự kiện'}</span>
            </h3>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-tertiary/10 border border-tertiary/25 text-tertiary flex items-center justify-center shrink-0'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'event_available'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'flex items-center gap-2 mt-space-md font-label-md text-label-md text-on-surface-variant'
          }
        >
          {'\n'}
          <span
            className={'inline-block w-2.5 h-2.5 rounded-full bg-tertiary shadow-[0_0_6px_#4edea3]'}
          ></span>
          {'\n'}
          <span className={'text-on-surface'}>
            {'2 Đang mở bán • '}
            <span className={'text-outline'}>{'1 Bản nháp'}</span>
          </span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-[#141b2b] border border-[#232f45] hover:border-tertiary/40 rounded-xl p-space-md shadow-md flex flex-col justify-between transition-colors'
        }
      >
        {'\n'}
        <div className={'flex items-start justify-between'}>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-sm text-label-sm uppercase font-bold text-outline tracking-wider'}>
              {'Lượt Check-in Hôm Nay'}
            </p>
            {'\n'}
            <h3 className={'font-headline-md text-headline-md font-bold text-white mt-1'}>
              {'1.250 '}
              <span className={'font-body-md text-body-md text-outline font-normal'}>{'lượt'}</span>
            </h3>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-tertiary/10 border border-tertiary/25 text-tertiary flex items-center justify-center shrink-0'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'qr_code_scanner'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'flex items-center gap-1.5 mt-space-md text-on-surface-variant font-label-md text-label-md'
          }
        >
          {'\n'}
          <Icon className={'material-symbols-outlined text-[16px] text-primary'}>{'sensors'}</Icon>
          {'\n'}
          <span>{'12 máy quét đang trực tuyến'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
