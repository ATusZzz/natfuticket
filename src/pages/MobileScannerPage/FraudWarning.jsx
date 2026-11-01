import Button from '../../components/common/Button.jsx';

export default function FraudWarning() {
  return (
    <section
      className={'bg-dangerRed/10 border border-dangerRed/50 rounded-xl p-3 shadow-glow-red'}
      data-purpose={'duplicate-error-warning'}
    >
      {'\n'}
      <div className={'flex items-start gap-2.5'}>
        {'\n'}
        <div
          className={
            'w-7 h-7 rounded-lg bg-dangerRed/20 border border-dangerRed text-dangerRed flex items-center justify-center shrink-0 mt-0.5'
          }
        >
          {'\n'}
          <svg className={'w-4 h-4'} fill={'none'} stroke={'currentColor'} viewBox={'0 0 24 24'}>
            {'\n'}
            <path
              d={'M6 18L18 6M6 6l12 12'}
              strokeLinecap={'round'}
              strokeLinejoin={'round'}
              strokeWidth={'2.5'}
            ></path>
            {'\n'}
          </svg>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex-1'}>
          {'\n'}
          <div className={'flex items-center justify-between'}>
            {'\n'}
            <span className={'text-xs font-bold text-red-400 uppercase tracking-wide'}>
              {'Cảnh báo gian lận / Trùng vé'}
            </span>
            {'\n'}
            <span
              className={
                'text-[10px] font-mono text-red-300 font-bold bg-dangerRed/20 px-1.5 py-0.2 rounded border border-dangerRed/40'
              }
            >
              {'#ERR-USED'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <p className={'text-[11px] text-slate-300 mt-1 leading-snug'}>
            {'\n              Vé mã '}
            <strong className={'text-white font-mono'}>{'#VV-AT-102941'}</strong>
            {' đã check-in lúc '}
            <strong className={'text-amber-300'}>{'18:10:04'}</strong>
            {' tại '}
            <strong className={'text-white'}>{'Cổng B - Cửa số 1'}</strong>
            {'. Không thể tái sử dụng!\n            '}
          </p>
          {'\n'}
          <div className={'flex items-center gap-2 mt-2'}>
            {'\n'}
            <Button
              className={
                'px-2.5 py-1 bg-dangerRed text-white text-[10px] font-bold rounded-md shadow hover:bg-red-600 active:scale-95'
              }
              type={'button'}
            >
              {'\n                Báo Trưởng Ca\n              '}
            </Button>
            {'\n'}
            <Button
              className={
                'px-2.5 py-1 bg-slate-800 text-slate-300 text-[10px] font-semibold rounded-md border border-slate-700 hover:bg-slate-700'
              }
              type={'button'}
            >
              {'\n                Xem Lịch Sử Quét\n              '}
            </Button>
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
