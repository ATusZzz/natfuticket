import WeeklyRevenueChart from './WeeklyRevenueChart.jsx';

export default function CustomerSegments() {
  return (
    <div className={'grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-stretch'}>
      {'\n'}
      {'\n'}
      <WeeklyRevenueChart />
      {'\n'}
      {'\n'}
      <div
        className={
          'lg:col-span-4 bg-[#141b2b] border border-[#222f43] p-space-md lg:p-space-lg rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] flex flex-col justify-between'
        }
      >
        {'\n'}
        <div>
          {'\n'}
          <div className={'flex items-center justify-between mb-space-xs'}>
            {'\n'}
            <h2 className={'font-headline-sm text-headline-sm text-on-surface font-bold'}>
              {'Người Mua Vé Mới vs Cũ'}
            </h2>
            {'\n'}
            <span
              className={
                'px-2 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm text-label-sm font-bold'
              }
            >
              {'68% Quay lại'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'Phân tích hành vi & mức độ trung thành của tệp khán giả'}
          </p>
          {'\n'}
          {'\n'}
          <div className={'mt-space-lg flex items-center justify-center relative'}>
            {'\n'}
            <svg className={'w-44 h-44 -rotate-90 transform'} viewBox={'0 0 100 100'}>
              {'\n'}
              {'\n'}
              <circle
                cx={'50'}
                cy={'50'}
                fill={'transparent'}
                r={'40'}
                stroke={'#1f2a3d'}
                strokeWidth={'12'}
              ></circle>
              {'\n'}
              {'\n'}
              <circle
                cx={'50'}
                cy={'50'}
                fill={'transparent'}
                r={'40'}
                stroke={'#adc6ff'}
                strokeDasharray={'251.2'}
                strokeDashoffset={'80.3'}
                strokeLinecap={'round'}
                strokeWidth={'12'}
              ></circle>
              {'\n'}
              {'\n'}
              <circle
                cx={'50'}
                cy={'50'}
                fill={'transparent'}
                r={'40'}
                stroke={'#ffb4a3'}
                strokeDasharray={'251.2'}
                strokeDashoffset={'170.8'}
                strokeLinecap={'round'}
                strokeWidth={'12'}
              ></circle>
              {'\n'}
            </svg>
            {'\n'}
            <div className={'absolute flex flex-col items-center justify-center text-center'}>
              {'\n'}
              <span
                className={'font-headline-lg text-headline-lg text-on-surface font-extrabold leading-none'}
              >
                {'68'}
                <span className={'text-headline-sm text-primary'}>{'%'}</span>
              </span>
              {'\n'}
              <span className={'font-label-sm text-label-sm text-outline mt-1 font-semibold uppercase'}>
                {'Retention'}
              </span>
              {'\n'}
            </div>
            {'\n'}
          </div>
          {'\n'}
          {'\n'}
          <div className={'mt-space-lg space-y-space-sm'}>
            {'\n'}
            <div
              className={
                'flex items-center justify-between p-space-xs px-3 bg-[#0c1322] border border-[#222f43] rounded-lg'
              }
            >
              {'\n'}
              <div className={'flex items-center gap-2'}>
                {'\n'}
                <span
                  className={'w-3 h-3 rounded-full bg-primary shadow-[0_0_6px_rgba(173,198,255,0.8)]'}
                ></span>
                {'\n'}
                <span className={'font-label-md text-label-md text-on-surface font-semibold'}>
                  {'Khách Hàng Quay Lại'}
                </span>
                {'\n'}
              </div>
              {'\n'}
              <div className={'text-right'}>
                {'\n'}
                <span className={'font-label-md text-label-md text-on-surface font-bold'}>{'62.480 vé'}</span>
                {'\n'}
                <span className={'font-label-sm text-label-sm text-on-surface-variant ml-1'}>{'(68%)'}</span>
                {'\n'}
              </div>
              {'\n'}
            </div>
            {'\n'}
            <div
              className={
                'flex items-center justify-between p-space-xs px-3 bg-[#0c1322] border border-[#222f43] rounded-lg'
              }
            >
              {'\n'}
              <div className={'flex items-center gap-2'}>
                {'\n'}
                <span
                  className={'w-3 h-3 rounded-full bg-secondary shadow-[0_0_6px_rgba(255,180,163,0.8)]'}
                ></span>
                {'\n'}
                <span className={'font-label-md text-label-md text-on-surface font-semibold'}>
                  {'Khách Hàng Mới'}
                </span>
                {'\n'}
              </div>
              {'\n'}
              <div className={'text-right'}>
                {'\n'}
                <span className={'font-label-md text-label-md text-on-surface font-bold'}>{'29.400 vé'}</span>
                {'\n'}
                <span className={'font-label-sm text-label-sm text-on-surface-variant ml-1'}>{'(32%)'}</span>
                {'\n'}
              </div>
              {'\n'}
            </div>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'pt-space-md border-t border-[#222f43] mt-space-md flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant'
          }
        >
          {'\n'}
          <span>{'Tổng số lượt giao dịch:'}</span>
          {'\n'}
          <span className={'font-headline-sm text-headline-sm text-on-surface font-bold'}>{'91.880'}</span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
