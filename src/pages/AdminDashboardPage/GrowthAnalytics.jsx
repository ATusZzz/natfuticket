import RevenueGrowthChart from './RevenueGrowthChart.jsx';

export default function GrowthAnalytics() {
  return (
    <section className={'grid grid-cols-1 lg:grid-cols-12 gap-6'}>
      {'\n'}
      {'\n'}
      <RevenueGrowthChart />
      {'\n'}
      {'\n'}
      <div
        className={
          'lg:col-span-4 bg-[#0c1322] border border-[#222f43] p-4 lg:p-6 rounded-xl shadow-sm flex flex-col justify-between'
        }
      >
        {'\n'}
        <div>
          {'\n'}
          <h2 className={'font-headline-sm text-base lg:text-lg text-slate-100 font-bold'}>
            {'Phân Bố Thể Loại'}
          </h2>
          {'\n'}
          <p className={'font-body-sm text-xs text-slate-400'}>{'Tỷ trọng cơ cấu 142 sự kiện'}</p>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex items-center justify-center py-2 relative'}>
          {'\n'}
          <svg className={'w-44 h-44 -rotate-90'} viewBox={'0 0 36 36'}>
            {'\n'}
            {'\n'}
            <path
              className={'text-[#141b2b]'}
              d={'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831'}
              fill={'none'}
              stroke={'currentColor'}
              strokeWidth={'4.5'}
            ></path>
            {'\n'}
            {'\n'}
            <path
              className={'text-primary'}
              d={'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831'}
              fill={'none'}
              stroke={'currentColor'}
              strokeDasharray={'42, 100'}
              strokeLinecap={'round'}
              strokeWidth={'4.5'}
            ></path>
            {'\n'}
            {'\n'}
            <path
              className={'text-secondary'}
              d={'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831'}
              fill={'none'}
              stroke={'currentColor'}
              strokeDasharray={'28, 100'}
              strokeDashoffset={'-42'}
              strokeLinecap={'round'}
              strokeWidth={'4.5'}
            ></path>
            {'\n'}
            {'\n'}
            <path
              className={'text-tertiary'}
              d={'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831'}
              fill={'none'}
              stroke={'currentColor'}
              strokeDasharray={'15, 100'}
              strokeDashoffset={'-70'}
              strokeLinecap={'round'}
              strokeWidth={'4.5'}
            ></path>
            {'\n'}
            {'\n'}
            <path
              className={'text-slate-600'}
              d={'M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831'}
              fill={'none'}
              stroke={'currentColor'}
              strokeDasharray={'15, 100'}
              strokeDashoffset={'-85'}
              strokeLinecap={'round'}
              strokeWidth={'4.5'}
            ></path>
            {'\n'}
          </svg>
          {'\n'}
          <div className={'absolute inset-0 flex flex-col items-center justify-center text-center'}>
            {'\n'}
            <span className={'font-headline-lg text-2xl font-extrabold text-slate-100 leading-none'}>
              {'142'}
            </span>
            {'\n'}
            <span className={'font-label-sm text-[10px] text-slate-400 font-bold uppercase mt-1'}>
              {'Sự kiện'}
            </span>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'grid grid-cols-2 gap-2 font-body-sm text-xs pt-2'}>
          {'\n'}
          <div
            className={
              'flex items-center justify-between p-2 rounded-lg bg-[#141b2b] border border-[#222f43]'
            }
          >
            {'\n'}
            <div className={'flex items-center gap-1.5'}>
              {'\n'}
              <span className={'w-2.5 h-2.5 rounded-full bg-primary'}></span>
              {'\n'}
              <span className={'text-slate-300'}>{'Âm nhạc'}</span>
              {'\n'}
            </div>
            {'\n'}
            <strong className={'font-semibold text-primary'}>{'42%'}</strong>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'flex items-center justify-between p-2 rounded-lg bg-[#141b2b] border border-[#222f43]'
            }
          >
            {'\n'}
            <div className={'flex items-center gap-1.5'}>
              {'\n'}
              <span className={'w-2.5 h-2.5 rounded-full bg-secondary'}></span>
              {'\n'}
              <span className={'text-slate-300'}>{'Thể thao'}</span>
              {'\n'}
            </div>
            {'\n'}
            <strong className={'font-semibold text-secondary'}>{'28%'}</strong>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'flex items-center justify-between p-2 rounded-lg bg-[#141b2b] border border-[#222f43]'
            }
          >
            {'\n'}
            <div className={'flex items-center gap-1.5'}>
              {'\n'}
              <span className={'w-2.5 h-2.5 rounded-full bg-tertiary'}></span>
              {'\n'}
              <span className={'text-slate-300'}>{'Sân khấu'}</span>
              {'\n'}
            </div>
            {'\n'}
            <strong className={'font-semibold text-tertiary'}>{'15%'}</strong>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={
              'flex items-center justify-between p-2 rounded-lg bg-[#141b2b] border border-[#222f43]'
            }
          >
            {'\n'}
            <div className={'flex items-center gap-1.5'}>
              {'\n'}
              <span className={'w-2.5 h-2.5 rounded-full bg-slate-500'}></span>
              {'\n'}
              <span className={'text-slate-300'}>{'Hội thảo'}</span>
              {'\n'}
            </div>
            {'\n'}
            <strong className={'font-semibold text-slate-300'}>{'15%'}</strong>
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
