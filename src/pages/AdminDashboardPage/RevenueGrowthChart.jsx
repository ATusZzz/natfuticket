export default function RevenueGrowthChart() {
  return (
    <div
      className={
        'lg:col-span-8 bg-[#0c1322] border border-[#222f43] p-4 lg:p-6 rounded-xl shadow-sm flex flex-col justify-between'
      }
    >
      {'\n'}
      <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4'}>
        {'\n'}
        <div>
          {'\n'}
          <h2 className={'font-headline-sm text-base lg:text-lg text-slate-100 font-bold'}>
            {'Xu Hướng Tăng Trưởng Doanh Thu'}
          </h2>
          {'\n'}
          <p className={'font-body-sm text-xs text-slate-400'}>
            {'Đối sánh doanh số thực tế giữa năm tài chính 2024 và 2025 (Tỷ VNĐ)'}
          </p>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-4 self-start sm:self-auto'}>
          {'\n'}
          <div className={'flex items-center gap-1.5 font-label-sm text-xs'}>
            {'\n'}
            <span className={'w-3 h-3 rounded-sm bg-primary'}></span>
            {'\n'}
            <span className={'text-slate-200 font-semibold'}>{'Năm 2025'}</span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'flex items-center gap-1.5 font-label-sm text-xs'}>
            {'\n'}
            <span className={'w-3 h-3 rounded-sm bg-[#222f43]'}></span>
            {'\n'}
            <span className={'text-slate-400'}>{'Năm 2024'}</span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'w-full h-64 relative flex items-end'}>
        {'\n'}
        <svg
          className={'w-full h-full overflow-visible'}
          preserveAspectRatio={'none'}
          viewBox={'0 0 640 220'}
        >
          {'\n'}
          <defs>
            {'\n'}
            <linearGradient id={'primaryGlow'} x1={'0'} x2={'0'} y1={'0'} y2={'1'}>
              {'\n'}
              <stop offset={'0%'} stopColor={'#adc6ff'} stopOpacity={'0.3'}></stop>
              {'\n'}
              <stop offset={'100%'} stopColor={'#adc6ff'} stopOpacity={'0.0'}></stop>
              {'\n'}
            </linearGradient>
            {'\n'}
          </defs>
          {'\n'}
          {'\n'}
          <line
            stroke={'#1a2438'}
            strokeDasharray={'4 4'}
            strokeWidth={'1'}
            x1={'0'}
            x2={'640'}
            y1={'20'}
            y2={'20'}
          ></line>
          {'\n'}
          <line
            stroke={'#1a2438'}
            strokeDasharray={'4 4'}
            strokeWidth={'1'}
            x1={'0'}
            x2={'640'}
            y1={'70'}
            y2={'70'}
          ></line>
          {'\n'}
          <line
            stroke={'#1a2438'}
            strokeDasharray={'4 4'}
            strokeWidth={'1'}
            x1={'0'}
            x2={'640'}
            y1={'120'}
            y2={'120'}
          ></line>
          {'\n'}
          <line
            stroke={'#1a2438'}
            strokeDasharray={'4 4'}
            strokeWidth={'1'}
            x1={'0'}
            x2={'640'}
            y1={'170'}
            y2={'170'}
          ></line>
          {'\n'}
          <line stroke={'#222f43'} strokeWidth={'1.5'} x1={'0'} x2={'640'} y1={'205'} y2={'205'}></line>
          {'\n'}
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'65'} rx={'3'} width={'16'} x={'25'} y={'140'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'100'} rx={'3'} width={'16'} x={'44'} y={'105'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'55'} rx={'3'} width={'16'} x={'105'} y={'150'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'85'} rx={'3'} width={'16'} x={'124'} y={'120'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'75'} rx={'3'} width={'16'} x={'185'} y={'130'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'125'} rx={'3'} width={'16'} x={'204'} y={'80'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'80'} rx={'3'} width={'16'} x={'265'} y={'125'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'135'} rx={'3'} width={'16'} x={'284'} y={'70'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'90'} rx={'3'} width={'16'} x={'345'} y={'115'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'150'} rx={'3'} width={'16'} x={'364'} y={'55'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'105'} rx={'3'} width={'16'} x={'425'} y={'100'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'170'} rx={'3'} width={'16'} x={'444'} y={'35'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'115'} rx={'3'} width={'16'} x={'505'} y={'90'}></rect>
          {'\n'}
          <rect fill={'#ffb4a3'} height={'180'} rx={'3'} width={'16'} x={'524'} y={'25'}></rect>
          {'\n'}
          {'\n'}
          <rect fill={'#1e293b'} height={'120'} rx={'3'} width={'16'} x={'585'} y={'85'}></rect>
          {'\n'}
          <rect fill={'#4d8eff'} height={'175'} rx={'3'} width={'16'} x={'604'} y={'30'}></rect>
          {'\n'}
          {'\n'}
          <path
            d={'M 52 105 Q 132 120 212 80 T 372 55 T 532 25 L 612 30'}
            fill={'none'}
            stroke={'#ffb4a3'}
            strokeLinecap={'round'}
            strokeWidth={'2.5'}
          ></path>
          {'\n'}
          <circle
            cx={'532'}
            cy={'25'}
            fill={'#0c1322'}
            r={'4.5'}
            stroke={'#ffb4a3'}
            strokeWidth={'3'}
          ></circle>
          {'\n'}
        </svg>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'grid grid-cols-8 text-center text-slate-400 font-label-sm text-xs pt-2'}>
        {'\n'}
        <span>{'T1'}</span>
        {'\n'}
        <span>{'T2'}</span>
        {'\n'}
        <span>{'T3'}</span>
        {'\n'}
        <span>{'T4'}</span>
        {'\n'}
        <span>{'T5'}</span>
        {'\n'}
        <span>{'T6'}</span>
        {'\n'}
        <span className={'text-secondary font-bold'}>{'T7 (Hiện tại)'}</span>
        {'\n'}
        <span>{'T8 (Dự kiến)'}</span>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
