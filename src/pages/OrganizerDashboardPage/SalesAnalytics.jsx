import Button from '../../components/common/Button.jsx';

export default function SalesAnalytics() {
  return (
    <div className={'grid grid-cols-1 xl:grid-cols-12 gap-space-lg'}>
      {'\n'}
      {'\n'}
      <div
        className={
          'xl:col-span-8 bg-[#141b2b] border border-[#232f45] rounded-xl p-space-md shadow-lg space-y-space-md'
        }
      >
        {'\n'}
        <div className={'flex flex-wrap items-center justify-between gap-space-sm'}>
          {'\n'}
          <div>
            {'\n'}
            <h3 className={'font-headline-sm text-headline-sm text-white font-bold'}>
              {'Diễn Biến Doanh Số Bán Vé'}
            </h3>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
              {'Thống kê doanh thu theo ngày trong 14 ngày vừa qua (đơn vị: triệu VNĐ)'}
            </p>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center gap-2'}>
            {'\n'}
            <Button
              className={
                'px-2.5 py-1 rounded-lg bg-primary-container text-white font-label-sm text-label-sm font-semibold'
              }
            >
              {'14 Ngày'}
            </Button>
            {'\n'}
            <Button
              className={
                'px-2.5 py-1 rounded-lg hover:bg-[#1a2438] text-on-surface-variant font-label-sm text-label-sm transition-colors'
              }
            >
              {'30 Ngày'}
            </Button>
            {'\n'}
            <Button
              className={
                'px-2.5 py-1 rounded-lg hover:bg-[#1a2438] text-on-surface-variant font-label-sm text-label-sm transition-colors'
              }
            >
              {'Toàn chiến dịch'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'w-full h-56 pt-2'}>
          {'\n'}
          <svg
            className={'w-full h-full overflow-visible'}
            preserveAspectRatio={'none'}
            viewBox={'0 0 680 180'}
          >
            {'\n'}
            <defs>
              {'\n'}
              <linearGradient id={'obsidianGradient'} x1={'0'} x2={'0'} y1={'0'} y2={'1'}>
                {'\n'}
                <stop offset={'0%'} stopColor={'#4d8eff'} stopOpacity={'0.45'}></stop>
                {'\n'}
                <stop offset={'100%'} stopColor={'#4d8eff'} stopOpacity={'0.0'}></stop>
                {'\n'}
              </linearGradient>
              {'\n'}
            </defs>
            {'\n'}
            {'\n'}
            <line stroke={'#232f45'} strokeDasharray={'3 3'} x1={'0'} x2={'680'} y1={'30'} y2={'30'}></line>
            {'\n'}
            <line stroke={'#232f45'} strokeDasharray={'3 3'} x1={'0'} x2={'680'} y1={'75'} y2={'75'}></line>
            {'\n'}
            <line stroke={'#232f45'} strokeDasharray={'3 3'} x1={'0'} x2={'680'} y1={'120'} y2={'120'}></line>
            {'\n'}
            <line stroke={'#232f45'} x1={'0'} x2={'680'} y1={'165'} y2={'165'}></line>
            {'\n'}
            {'\n'}
            <path
              d={
                'M 0,140 Q 50,130 100,105 T 200,90 T 300,115 T 400,60 T 500,45 T 600,25 L 680,20 L 680,165 L 0,165 Z'
              }
              fill={'url(#obsidianGradient)'}
            ></path>
            {'\n'}
            {'\n'}
            <path
              d={'M 0,140 Q 50,130 100,105 T 200,90 T 300,115 T 400,60 T 500,45 T 600,25 L 680,20'}
              fill={'none'}
              stroke={'#adc6ff'}
              strokeLinecap={'round'}
              strokeWidth={'3'}
            ></path>
            {'\n'}
            {'\n'}
            <circle
              cx={'400'}
              cy={'60'}
              fill={'#070e1d'}
              r={'5'}
              stroke={'#adc6ff'}
              strokeWidth={'3'}
            ></circle>
            {'\n'}
            <circle
              cx={'600'}
              cy={'25'}
              fill={'#070e1d'}
              r={'5'}
              stroke={'#fe5d39'}
              strokeWidth={'3'}
            ></circle>
            {'\n'}
            <circle
              cx={'680'}
              cy={'20'}
              fill={'#fe5d39'}
              r={'6'}
              stroke={'#ffffff'}
              strokeWidth={'2'}
            ></circle>
            {'\n'}
          </svg>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center justify-between text-outline font-label-sm text-label-sm pt-2'}>
          {'\n'}
          <span>{'01/04'}</span>
          {'\n'}
          <span>{'03/04'}</span>
          {'\n'}
          <span>{'05/04'}</span>
          {'\n'}
          <span>{'07/04 (Đợt 2)'}</span>
          {'\n'}
          <span>{'09/04'}</span>
          {'\n'}
          <span>{'11/04'}</span>
          {'\n'}
          <span className={'text-primary font-bold'}>{'14/04 (Đỉnh 680tr)'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'xl:col-span-4 bg-[#141b2b] border border-[#232f45] rounded-xl p-space-md shadow-lg space-y-space-md flex flex-col justify-between'
        }
      >
        {'\n'}
        <div>
          {'\n'}
          <h3 className={'font-headline-sm text-headline-sm text-white font-bold'}>{'Cơ Cấu Hạng Vé'}</h3>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'Tỷ trọng doanh thu theo từng nhóm vé'}
          </p>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'relative flex items-center justify-center py-2'}>
          {'\n'}
          <svg className={'w-40 h-40 transform -rotate-90'} viewBox={'0 0 120 120'}>
            {'\n'}
            {'\n'}
            <circle cx={'60'} cy={'60'} fill={'none'} r={'48'} stroke={'#1f293d'} strokeWidth={'16'}></circle>
            {'\n'}
            {'\n'}
            <circle
              className={'transition-all duration-700'}
              cx={'60'}
              cy={'60'}
              fill={'none'}
              r={'48'}
              stroke={'#4edea3'}
              strokeDasharray={'301.59'}
              strokeDashoffset={'60.3'}
              strokeWidth={'16'}
            ></circle>
            {'\n'}
            {'\n'}
            <circle
              className={'transition-all duration-700'}
              cx={'60'}
              cy={'60'}
              fill={'none'}
              r={'48'}
              stroke={'#4d8eff'}
              strokeDasharray={'301.59'}
              strokeDashoffset={'165.8'}
              strokeWidth={'16'}
            ></circle>
            {'\n'}
            {'\n'}
            <circle
              className={'transition-all duration-700'}
              cx={'60'}
              cy={'60'}
              fill={'none'}
              r={'48'}
              stroke={'#fe5d39'}
              strokeDasharray={'301.59'}
              strokeDashoffset={'165.87'}
              strokeWidth={'16'}
            ></circle>
            {'\n'}
          </svg>
          {'\n'}
          <div
            className={
              'absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center'
            }
          >
            {'\n'}
            <span className={'font-label-sm text-label-sm text-outline font-bold uppercase tracking-wider'}>
              {'Tổng thu'}
            </span>
            {'\n'}
            <span className={'font-headline-sm text-headline-sm font-extrabold text-white'}>{'4.85 Tỷ'}</span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'space-y-2 pt-2'}>
          {'\n'}
          <div className={'flex items-center justify-between font-label-md text-label-md'}>
            {'\n'}
            <span className={'flex items-center gap-2'}>
              {'\n'}
              <span className={'w-3 h-3 rounded-full bg-[#fe5d39]'}></span>
              {'\n'}
              <span className={'text-white font-medium'}>{'VVIP Lounge'}</span>
              {'\n'}
            </span>
            {'\n'}
            <span className={'font-bold text-white'}>
              {'45% '}
              <span className={'text-outline font-normal text-body-sm'}>{'(2.18 Tỷ)'}</span>
            </span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center justify-between font-label-md text-label-md'}>
            {'\n'}
            <span className={'flex items-center gap-2'}>
              {'\n'}
              <span className={'w-3 h-3 rounded-full bg-primary-container'}></span>
              {'\n'}
              <span className={'text-white font-medium'}>{'VIP Fanzone'}</span>
              {'\n'}
            </span>
            {'\n'}
            <span className={'font-bold text-white'}>
              {'35% '}
              <span className={'text-outline font-normal text-body-sm'}>{'(1.70 Tỷ)'}</span>
            </span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center justify-between font-label-md text-label-md'}>
            {'\n'}
            <span className={'flex items-center gap-2'}>
              {'\n'}
              <span className={'w-3 h-3 rounded-full bg-tertiary'}></span>
              {'\n'}
              <span className={'text-white font-medium'}>{'General Admission'}</span>
              {'\n'}
            </span>
            {'\n'}
            <span className={'font-bold text-white'}>
              {'20% '}
              <span className={'text-outline font-normal text-body-sm'}>{'(0.97 Tỷ)'}</span>
            </span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
