import Icon from '../../components/common/Icon.jsx';

export default function WeeklyRevenueChart() {
  return (
    <div
      className={
        'lg:col-span-8 bg-[#141b2b] border border-[#222f43] p-space-md lg:p-space-lg rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] flex flex-col justify-between'
      }
    >
      {'\n'}
      <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md'}>
        {'\n'}
        <div>
          {'\n'}
          <h2 className={'font-headline-sm text-headline-sm text-on-surface font-bold'}>
            {'Tăng Trưởng Doanh Thu Theo Tuần'}
          </h2>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'So sánh đa trục: Doanh số bán vé GMV (cột xanh) và Hoa hồng thực nhận (đường viền cam)'}
          </p>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-md'}>
          {'\n'}
          <div className={'flex items-center gap-2'}>
            {'\n'}
            <span className={'w-3 h-3 rounded-full bg-primary shadow-[0_0_8px_rgba(173,198,255,0.6)]'}></span>
            {'\n'}
            <span className={'font-label-sm text-label-sm text-on-surface-variant'}>{'GMV Vé'}</span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center gap-2'}>
            {'\n'}
            <span
              className={'w-3 h-3 rounded-full bg-secondary shadow-[0_0_8px_rgba(255,180,163,0.6)]'}
            ></span>
            {'\n'}
            <span className={'font-label-sm text-label-sm text-on-surface-variant'}>{'Hoa hồng (5%)'}</span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'w-full relative mt-space-sm'}>
        {'\n'}
        <svg className={'w-full h-64 overflow-visible'} preserveAspectRatio={'none'} viewBox={'0 0 700 240'}>
          {'\n'}
          <defs>
            {'\n'}
            <linearGradient id={'barGlow'} x1={'0'} x2={'0'} y1={'0'} y2={'1'}>
              {'\n'}
              <stop offset={'0%'} stopColor={'#adc6ff'} stopOpacity={'0.9'}></stop>
              {'\n'}
              <stop offset={'100%'} stopColor={'#19488a'} stopOpacity={'0.6'}></stop>
              {'\n'}
            </linearGradient>
            {'\n'}
            <linearGradient id={'barGlowPeak'} x1={'0'} x2={'0'} y1={'0'} y2={'1'}>
              {'\n'}
              <stop offset={'0%'} stopColor={'#d8e2ff'} stopOpacity={'1'}></stop>
              {'\n'}
              <stop offset={'100%'} stopColor={'#2262c6'} stopOpacity={'0.8'}></stop>
              {'\n'}
            </linearGradient>
            {'\n'}
          </defs>
          {'\n'}
          {'\n'}
          <line stroke={'#222f43'} strokeDasharray={'3 3'} x1={'40'} x2={'690'} y1={'20'} y2={'20'}></line>
          {'\n'}
          <line stroke={'#222f43'} strokeDasharray={'3 3'} x1={'40'} x2={'690'} y1={'75'} y2={'75'}></line>
          {'\n'}
          <line stroke={'#222f43'} strokeDasharray={'3 3'} x1={'40'} x2={'690'} y1={'130'} y2={'130'}></line>
          {'\n'}
          <line stroke={'#222f43'} strokeDasharray={'3 3'} x1={'40'} x2={'690'} y1={'185'} y2={'185'}></line>
          {'\n'}
          <line stroke={'#323f54'} x1={'40'} x2={'690'} y1={'210'} y2={'210'}></line>
          {'\n'}
          {'\n'}
          <text className={'font-label-sm text-[11px] fill-[#8c909f]'} textAnchor={'end'} x={'32'} y={'24'}>
            {'12T'}
          </text>
          {'\n'}
          <text className={'font-label-sm text-[11px] fill-[#8c909f]'} textAnchor={'end'} x={'32'} y={'79'}>
            {'9T'}
          </text>
          {'\n'}
          <text className={'font-label-sm text-[11px] fill-[#8c909f]'} textAnchor={'end'} x={'32'} y={'134'}>
            {'6T'}
          </text>
          {'\n'}
          <text className={'font-label-sm text-[11px] fill-[#8c909f]'} textAnchor={'end'} x={'32'} y={'189'}>
            {'3T'}
          </text>
          {'\n'}
          {'\n'}
          {'\n'}
          <rect fill={'url(#barGlow)'} height={'95'} rx={'6'} width={'48'} x={'110'} y={'115'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'url(#barGlow)'} height={'135'} rx={'6'} width={'48'} x={'255'} y={'75'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'url(#barGlowPeak)'} height={'190'} rx={'6'} width={'48'} x={'400'} y={'20'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'url(#barGlow)'} height={'172'} rx={'6'} width={'48'} x={'545'} y={'38'}></rect>
          {'\n'}
          {'\n'}
          {'\n'}
          <path
            d={'M 134 150 L 279 110 L 424 30 L 569 52'}
            fill={'none'}
            stroke={'#ffb4a3'}
            strokeLinecap={'round'}
            strokeLinejoin={'round'}
            strokeWidth={'3.5'}
          ></path>
          {'\n'}
          {'\n'}
          <circle
            cx={'134'}
            cy={'150'}
            fill={'#070e1d'}
            r={'5'}
            stroke={'#ffb4a3'}
            strokeWidth={'3'}
          ></circle>
          {'\n'}
          <circle
            cx={'279'}
            cy={'110'}
            fill={'#070e1d'}
            r={'5'}
            stroke={'#ffb4a3'}
            strokeWidth={'3'}
          ></circle>
          {'\n'}
          <circle
            cx={'424'}
            cy={'30'}
            fill={'#070e1d'}
            r={'6'}
            stroke={'#ffb4a3'}
            strokeWidth={'3.5'}
          ></circle>
          {'\n'}
          <circle cx={'569'} cy={'52'} fill={'#070e1d'} r={'5'} stroke={'#ffb4a3'} strokeWidth={'3'}></circle>
          {'\n'}
          {'\n'}
          <text
            className={'font-label-sm text-[11px] font-bold fill-[#adc6ff]'}
            textAnchor={'middle'}
            x={'424'}
            y={'13'}
          >
            {'12.400 Tỷ'}
          </text>
          {'\n'}
          <text
            className={'font-label-sm text-[10px] font-bold fill-[#ffb4a3]'}
            textAnchor={'middle'}
            x={'424'}
            y={'-3'}
          >
            {'620 Triệu'}
          </text>
          {'\n'}
          {'\n'}
          <text
            className={'font-label-md text-[12px] fill-[#c2c6d6]'}
            textAnchor={'middle'}
            x={'134'}
            y={'230'}
          >
            {'Tuần 1 (01-07)'}
          </text>
          {'\n'}
          <text
            className={'font-label-md text-[12px] fill-[#c2c6d6]'}
            textAnchor={'middle'}
            x={'279'}
            y={'230'}
          >
            {'Tuần 2 (08-14)'}
          </text>
          {'\n'}
          <text
            className={'font-label-md text-[12px] fill-[#adc6ff] font-semibold'}
            textAnchor={'middle'}
            x={'424'}
            y={'230'}
          >
            {'Tuần 3 (15-21)'}
          </text>
          {'\n'}
          <text
            className={'font-label-md text-[12px] fill-[#c2c6d6]'}
            textAnchor={'middle'}
            x={'569'}
            y={'230'}
          >
            {'Tuần 4 (22-28)'}
          </text>
          {'\n'}
        </svg>
        {'\n'}
      </div>
      {'\n'}
      <div
        className={
          'mt-space-md p-space-sm bg-[#0c1322] border border-[#222f43] rounded-lg flex items-center justify-between'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-2'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-primary text-[20px]'}>{'info'}</Icon>
          {'\n'}
          <span className={'font-body-sm text-body-sm text-on-surface'}>
            {'Đỉnh điểm tăng trưởng diễn ra ở '}
            <strong>{'Tuần 3'}</strong>
            {' nhờ đợt mở bán vé Concert SpaceSpeakers và Chung Kết Cúp Quốc Gia.'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        <span
          className={
            'font-label-sm text-label-sm text-tertiary font-bold tracking-tight hover:underline cursor-pointer'
          }
        >
          {'Chi tiết nhật ký →'}
        </span>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
