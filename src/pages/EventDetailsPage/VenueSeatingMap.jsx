import Icon from '../../components/common/Icon.jsx';
import EventSection from './EventSection.jsx';

export default function VenueSeatingMap({ map }) {
  if (!map) return null;
  return (
    <EventSection id="event-seating-map" title="Sơ đồ">
      <div className="space-y-4">
        <p className="text-sm text-on-surface-variant">{map.description}</p>
        {map.image ? (
          <img
            src={map.image}
            alt={map.caption}
            className="w-full h-auto rounded-xl border border-[#334155]"
          />
        ) : (
          <>
            <div
              className={
                'relative w-full rounded-2xl bg-[#070e1d] border border-[#334155] p-6 overflow-hidden flex flex-col items-center justify-center text-center'
              }
            >
              {'\n'}
              {'\n'}
              <div
                className={
                  'w-full max-w-md py-3 rounded-lg bg-[#2e3545] border border-[#424754] text-white font-label-lg text-label-lg font-black tracking-widest uppercase mb-4 shadow-lg shadow-black/50'
                }
              >
                {'\n              ★ SÂN KHẤU CHÍNH (MAIN STAGE) ★\n            '}
              </div>
              {'\n'}
              {'\n'}
              <div
                className={
                  'w-20 h-24 bg-gradient-to-b from-[#ff5733] to-[#d63f1f] rounded-b-xl flex items-center justify-center text-white font-label-sm text-label-sm font-bold shadow-lg shadow-[#ff5733]/40 border-x border-b border-[#ff856a]'
                }
              >
                {'\n              RUNWAY\n            '}
              </div>
              {'\n'}
              {'\n'}
              <div className={'w-full max-w-2xl grid grid-cols-2 md:grid-cols-4 gap-3 mt-4'}>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'p-4 rounded-xl bg-[#ff5733]/15 border border-[#ff5733]/60 text-white hover:bg-[#ff5733]/25 transition-all'
                  }
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-secondary-container text-[22px]'}>
                    {'stars'}
                  </Icon>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-secondary-fixed'}>
                    {'FANZONE A'}
                  </p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm text-on-surface-variant'}>{'Sát Runway Trái'}</p>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'p-4 rounded-xl bg-tertiary/15 border border-tertiary/60 text-white hover:bg-tertiary/25 transition-all'
                  }
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-tertiary text-[22px]'}>
                    {'workspace_premium'}
                  </Icon>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-tertiary'}>{'VVIP DIAMOND'}</p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm text-on-surface-variant'}>{'Ghế Đệm Trực Diện'}</p>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'p-4 rounded-xl bg-[#ff5733]/15 border border-[#ff5733]/60 text-white hover:bg-[#ff5733]/25 transition-all'
                  }
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-secondary-container text-[22px]'}>
                    {'stars'}
                  </Icon>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-secondary-fixed'}>
                    {'FANZONE B'}
                  </p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm text-on-surface-variant'}>{'Sát Runway Phải'}</p>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div
                  className={
                    'p-4 rounded-xl bg-[#191f2f] border border-[#334155] text-on-surface-variant flex flex-col justify-center'
                  }
                >
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[20px] text-outline'}>{'equalizer'}</Icon>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-white'}>{'KHU KỸ THUẬT'}</p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm'}>{'FOH / Âm thanh'}</p>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <div className={'w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-3 mt-3'}>
                {'\n'}
                <div
                  className={
                    'p-3.5 rounded-xl bg-primary/10 border border-primary/40 text-white hover:bg-primary/20 transition-all'
                  }
                >
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-primary'}>
                    {'GA STANDING KHU TÂY'}
                  </p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
                    {'800.000đ • Tầm nhìn thoáng đãng'}
                  </p>
                  {'\n'}
                </div>
                {'\n'}
                <div
                  className={
                    'p-3.5 rounded-xl bg-primary/10 border border-primary/40 text-white hover:bg-primary/20 transition-all'
                  }
                >
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-primary'}>
                    {'GA STANDING KHU ĐÔNG'}
                  </p>
                  {'\n'}
                  <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
                    {'800.000đ • Gần cổng soát vé B'}
                  </p>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <div
                className={
                  'w-full max-w-2xl mt-4 pt-3 border-t border-[#334155] flex justify-around text-on-surface-variant font-label-sm text-label-sm'
                }
              >
                {'\n'}
                <span className={'flex items-center gap-1.5'}>
                  <span className={'w-3 h-3 rounded-full bg-secondary-container'}></span>
                  {' Fanzone VIP'}
                </span>
                {'\n'}
                <span className={'flex items-center gap-1.5'}>
                  <span className={'w-3 h-3 rounded-full bg-tertiary'}></span>
                  {' VVIP Diamond'}
                </span>
                {'\n'}
                <span className={'flex items-center gap-1.5'}>
                  <span className={'w-3 h-3 rounded-full bg-primary'}></span>
                  {' GA Standing'}
                </span>
                {'\n'}
              </div>
              {'\n'}
            </div>
            {'\n'}
          </>
        )}
        <p className="text-xs text-on-surface-variant text-center">{map.caption}</p>
      </div>
    </EventSection>
  );
}
