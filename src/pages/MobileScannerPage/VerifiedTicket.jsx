import Button from '../../components/common/Button.jsx';

export default function VerifiedTicket() {
  return (
    <section
      className={
        'bg-gradient-to-b from-emerald-950/60 to-obsidian-850 border-2 border-neonEmerald/80 rounded-2xl p-3.5 shadow-glow-emerald relative overflow-hidden'
      }
      data-purpose={'scanned-ticket-result'}
    >
      {'\n'}
      {'\n'}
      <div className={'flex items-center justify-between pb-3 border-b border-emerald-500/30'}>
        {'\n'}
        <div className={'flex items-center gap-2.5'}>
          {'\n'}
          <div
            className={
              'w-8 h-8 rounded-full bg-neonEmerald flex items-center justify-center text-obsidian-950 font-black shadow-glow-emerald'
            }
          >
            {'\n'}
            <svg className={'w-5 h-5 stroke-current stroke-[3]'} fill={'none'} viewBox={'0 0 24 24'}>
              {'\n'}
              <path d={'M5 13l4 4L19 7'} strokeLinecap={'round'} strokeLinejoin={'round'}></path>
              {'\n'}
            </svg>
            {'\n'}
          </div>
          {'\n'}
          <div>
            {'\n'}
            <p className={'text-xs font-black uppercase tracking-wide text-emerald-400'}>
              {'VÉ HỢP LỆ - ĐƯỢC VÀO'}
            </p>
            {'\n'}
            <p className={'text-[10px] text-emerald-300/80'}>{'Xác thực mã QR mã hoá cấp 3 thành công'}</p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <span
          className={
            'font-mono text-xs font-black text-neonEmerald bg-emerald-500/20 border border-emerald-400/50 px-2 py-0.5 rounded-md'
          }
        >
          {'\n            CỔNG A3\n          '}
        </span>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'mt-3 flex items-center gap-3'}>
        {'\n'}
        {'\n'}
        <div className={'relative shrink-0'}>
          {'\n'}
          <img
            alt={'Avatar Nguyễn Thị Mai Anh'}
            className={
              'w-13 h-13 w-14 h-14 rounded-xl object-cover border-2 border-emerald-400/60 p-0.5 bg-slate-800'
            }
            src={
              'https://lh3.googleusercontent.com/aida-public/AB6AXuAOWIjI694mChvFbIxiqkiX6COUZ3fAhjOY9cUnM0sXSfhqdpW35pTfXVhciMVDvlP2luAz7r014V0T2kDPDHyFGHjZFSBzP67pWamUu0vHIQEFZV8_6BywxA1vELFwUvnswRwwbC9jYB660gqXC6nLcAH-HIoy7RwmORETdkeSWs1GSQ6b9vQ5eAOGFphdDOreeQ1vEXRv9hIhGoxPwnmDR-5HtsPxnbOra_EXUQtdI9kqFmzXj3En'
            }
          />
          {'\n'}
          <span
            className={
              'absolute -bottom-1 -right-1 bg-neonEmerald text-obsidian-950 text-[9px] font-black px-1 rounded-sm'
            }
          >
            {'VIP'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex-1 min-w-0'}>
          {'\n'}
          <p className={'text-[10px] uppercase font-bold text-slate-400 tracking-wider'}>
            {'Họ và Tên Khách Hàng'}
          </p>
          {'\n'}
          <h2 className={'text-base font-extrabold text-white uppercase tracking-tight truncate font-sans'}>
            {'\n              NGUYỄN THỊ MAI ANH\n            '}
          </h2>
          {'\n'}
          <div className={'flex items-center gap-2 mt-0.5 text-[11px] font-mono text-slate-300'}>
            {'\n'}
            <span>
              {'SĐT: '}
              <strong>{'098****321'}</strong>
            </span>
            {'\n'}
            <span className={'text-slate-600'}>{'•'}</span>
            {'\n'}
            <span>
              {'CCCD: '}
              <strong>{'001198******'}</strong>
            </span>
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
          'grid grid-cols-2 gap-2 mt-3 bg-obsidian-900/90 rounded-xl p-2.5 border border-emerald-500/20 text-xs'
        }
      >
        {'\n'}
        {'\n'}
        <div className={'border-r border-slate-800 pr-1'}>
          {'\n'}
          <span className={'text-[10px] uppercase text-slate-400 font-semibold block'}>{'Hạng Vé'}</span>
          {'\n'}
          <span
            className={
              'inline-block mt-0.5 font-black text-amber-400 font-mono text-[11px] bg-amber-400/10 border border-amber-400/30 px-2 py-0.5 rounded'
            }
          >
            {'\n              VIP FANZONE\n            '}
          </span>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'pl-1'}>
          {'\n'}
          <span className={'text-[10px] uppercase text-slate-400 font-semibold block'}>
            {'Vị Trí Chỗ Ngồi'}
          </span>
          {'\n'}
          <span className={'font-bold text-white text-xs mt-0.5 block truncate'}>
            {'\n              Khán đài A1 · Hàng E · '}
            <span className={'text-emerald-400'}>{'G-12'}</span>
            {'\n'}
          </span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'mt-2.5 flex items-center justify-between bg-slate-900/60 rounded-lg px-2.5 py-1.5 border border-slate-800 text-[11px]'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-1.5'}>
          {'\n'}
          <svg
            className={'w-4 h-4 text-emerald-400 shrink-0'}
            fill={'none'}
            stroke={'currentColor'}
            viewBox={'0 0 24 24'}
          >
            {'\n'}
            <path
              d={'M5 13l4 4L19 7'}
              strokeLinecap={'round'}
              strokeLinejoin={'round'}
              strokeWidth={'2'}
            ></path>
            {'\n'}
          </svg>
          {'\n'}
          <span className={'text-slate-300'}>
            {'Quà tặng: '}
            <strong>{'Vòng Tay + Lightstick'}</strong>
          </span>
          {'\n'}
        </div>
        {'\n'}
        <span
          className={
            'text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30'
          }
        >
          {'\n            ĐÃ PHÁT\n          '}
        </span>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400 px-1'}>
        {'\n'}
        <span>
          {'Mã vé: '}
          <strong className={'text-slate-300'}>{'#VV-AT-998812'}</strong>
        </span>
        {'\n'}
        <span>{'18:24:15 · 15/04/2025'}</span>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <Button
        className={
          'w-full mt-3 py-3.5 bg-gradient-to-r from-neonEmerald to-emerald-500 hover:from-emerald-400 hover:to-neonEmerald text-obsidian-950 font-black text-sm uppercase tracking-wider rounded-xl shadow-glow-emerald active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer'
        }
        type={'button'}
      >
        {'\n'}
        <svg className={'w-5 h-5 fill-current'} viewBox={'0 0 20 20'}>
          {'\n'}
          <path
            clipRule={'evenodd'}
            d={
              'M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z'
            }
            fillRule={'evenodd'}
          ></path>
          {'\n'}
        </svg>
        {'\n'}
        <span>{'XÁC NHẬN CHO VÀO CỔNG (ENTER)'}</span>
        {'\n'}
      </Button>
      {'\n'}
    </section>
  );
}
