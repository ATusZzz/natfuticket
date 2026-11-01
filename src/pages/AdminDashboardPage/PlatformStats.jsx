import Icon from '../../components/common/Icon.jsx';

export default function PlatformStats() {
  return (
    <section className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}>
      {'\n'}
      {'\n'}
      <div
        className={
          'bg-[#0c1322] border border-[#222f43] p-4 rounded-xl shadow-sm flex flex-col justify-between group hover:border-primary/40 transition-all'
        }
      >
        {'\n'}
        <div className={'flex items-center justify-between mb-3'}>
          {'\n'}
          <span className={'font-label-sm text-[11px] uppercase font-bold text-slate-400'}>
            {'Tổng Người Dùng'}
          </span>
          {'\n'}
          <div
            className={
              'w-9 h-9 rounded-lg bg-[#141b2b] border border-[#222f43] flex items-center justify-center text-primary'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'person'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div>
          {'\n'}
          <h3
            className={
              'font-headline-lg text-2xl lg:text-3xl text-slate-100 tracking-tight font-extrabold leading-none'
            }
          >
            {'245.890'}
          </h3>
          {'\n'}
          <div
            className={'flex items-center gap-1.5 mt-2.5 text-tertiary font-label-md text-xs font-semibold'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'trending_up'}</Icon>
            {'\n'}
            <span>{'+12.4%'}</span>
            {'\n'}
            <span className={'text-slate-400 font-normal'}>{'so với tháng trước'}</span>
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
          'bg-[#0c1322] border border-[#222f43] p-4 rounded-xl shadow-sm flex flex-col justify-between group hover:border-primary/40 transition-all'
        }
      >
        {'\n'}
        <div className={'flex items-center justify-between mb-3'}>
          {'\n'}
          <span className={'font-label-sm text-[11px] uppercase font-bold text-slate-400'}>
            {'Sự Kiện Hoạt Động'}
          </span>
          {'\n'}
          <div
            className={
              'w-9 h-9 rounded-lg bg-[#141b2b] border border-[#222f43] flex items-center justify-center text-primary'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'confirmation_number'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div>
          {'\n'}
          <h3
            className={
              'font-headline-lg text-2xl lg:text-3xl text-slate-100 tracking-tight font-extrabold leading-none'
            }
          >
            {'142'}
          </h3>
          {'\n'}
          <div className={'flex items-center gap-1.5 mt-2.5 text-slate-400 font-label-md text-xs'}>
            {'\n'}
            <span className={'inline-block w-2 h-2 rounded-full bg-primary shadow-[0_0_6px_#adc6ff]'}></span>
            {'\n'}
            <span className={'font-semibold text-slate-200'}>{'Toàn quốc'}</span>
            {'\n'}
            <span>{'(HN, TP.HCM, ĐN)'}</span>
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
          'bg-[#0c1322] border border-[#222f43] p-4 rounded-xl shadow-sm flex flex-col justify-between group hover:border-primary/40 transition-all'
        }
      >
        {'\n'}
        <div className={'flex items-center justify-between mb-3'}>
          {'\n'}
          <span className={'font-label-sm text-[11px] uppercase font-bold text-slate-400'}>
            {'Tổng GMV Bán Vé'}
          </span>
          {'\n'}
          <div
            className={
              'w-9 h-9 rounded-lg bg-primary/10 border border-primary/25 flex items-center justify-center text-primary'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'payments'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div>
          {'\n'}
          <h3
            className={
              'font-headline-lg text-2xl lg:text-3xl text-primary tracking-tight font-extrabold leading-none'
            }
          >
            {'38.650B '}
            <span className={'text-base text-slate-400 font-normal'}>{'₫'}</span>
          </h3>
          {'\n'}
          <div
            className={'flex items-center gap-1.5 mt-2.5 text-primary font-label-md text-xs font-semibold'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'show_chart'}</Icon>
            {'\n'}
            <span>{'+18.7%'}</span>
            {'\n'}
            <span className={'text-slate-400 font-normal'}>{'doanh số tích lũy'}</span>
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
          'bg-[#0c1322] border border-secondary/30 p-4 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-secondary/60 transition-all'
        }
      >
        {'\n'}
        <div
          className={
            'absolute -top-10 -right-10 w-24 h-24 bg-secondary/15 rounded-full blur-xl pointer-events-none'
          }
        ></div>
        {'\n'}
        <div className={'flex items-center justify-between mb-3 relative z-10'}>
          {'\n'}
          <span className={'font-label-sm text-[11px] uppercase font-bold text-secondary'}>
            {'Cần Phê Duyệt'}
          </span>
          {'\n'}
          <div
            className={
              'w-9 h-9 rounded-lg bg-secondary/15 border border-secondary/30 flex items-center justify-center text-secondary'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'pending_actions'}</Icon>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'relative z-10'}>
          {'\n'}
          <div className={'flex items-baseline gap-2'}>
            {'\n'}
            <h3
              className={
                'font-headline-lg text-2xl lg:text-3xl text-secondary tracking-tight font-extrabold leading-none'
              }
            >
              {'05'}
            </h3>
            {'\n'}
            <span className={'font-label-md text-xs font-semibold text-secondary'}>{'sự kiện chờ xét'}</span>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={'flex items-center gap-1.5 mt-2.5 text-secondary font-label-md text-xs font-semibold'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[17px]'}>{'priority_high'}</Icon>
            {'\n'}
            <span>{'Ưu tiên xử lý trong ngày'}</span>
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
