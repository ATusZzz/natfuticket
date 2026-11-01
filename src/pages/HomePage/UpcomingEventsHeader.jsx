import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function UpcomingEventsHeader() {
  return (
    <div className={'max-w-7xl mx-auto px-4 lg:px-8'}>
      {'\n'}
      <div className={'flex items-center justify-between mb-space-lg'}>
        {'\n'}
        <div className={'space-y-space-xs'}>
          {'\n'}
          <div className={'flex items-center gap-space-xs text-primary'}>
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'upcoming'}</Icon>
            {'\n'}
            <span className={'font-label-sm text-label-sm uppercase tracking-wider font-bold'}>
              {'Lịch diễn gần nhất'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <h2 className={'font-headline-lg text-headline-lg font-bold text-white tracking-tight'}>
            {'Sự Kiện Sắp Diễn Ra'}
          </h2>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-space-xs'}>
          {'\n'}
          <Button
            aria-label={'Cuộn trái'}
            className={
              'w-9 h-9 rounded-full bg-[#141B2B] hover:bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-center text-white transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'chevron_left'}</Icon>
            {'\n'}
          </Button>
          {'\n'}
          <Button
            aria-label={'Cuộn phải'}
            className={
              'w-9 h-9 rounded-full bg-[#141B2B] hover:bg-[#1E293B] border border-[#334155] shadow-sm flex items-center justify-center text-white transition-colors'
            }
            type={'button'}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'chevron_right'}</Icon>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter'}>
        {'\n'}
        {'\n'}
        <div
          className={
            'group bg-[#141B2B] border border-[#334155] rounded-xl p-space-md flex flex-col justify-between shadow-lg hover:border-primary/50 transition-all hover:bg-[#192237]'
          }
        >
          {'\n'}
          <div className={'relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-sm bg-[#1E293B]'}>
            {'\n'}
            <div
              className={
                'w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105'
              }
              data-alt={
                'Chillies Vietnamese indie pop band live performance on stage with soft pastel blue and sunset orange stage lights, guitars and drums, dreamy concert atmosphere.'
              }
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuANBssLGNFG1hE2B3bLR6nohT0WLh1qnkXQA68gPuat94hwQ5fJ7dVcaBDgyZtBph6GWCRpz4v_ufgXB_jl_gNBJwvZ3095nkFr6Oco0GBAQHFvShqPqI0k7IoPFzxfuvzKmV9Z5dzO8iXYekaJJyZ5czeQm40mwxrsr8ax35khv7316aZHo51OTzx6nMAqEyoxHmZVDKfNQxVZmuKX_R8-HNeAYgw0gjz6vLGsbFlrdGnbKd1rx2Ev')",
              }}
            ></div>
            {'\n'}
            <div
              className={
                'absolute bottom-2 left-2 px-space-xs py-0.5 rounded-md bg-[#0B0F19]/90 border border-[#334155] text-white font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-sm'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[14px] text-[#FF5E3A]'}>{'alarm'}</Icon>
              {'\n'}
              <span>{'Còn 3 ngày'}</span>
              {'\n'}
            </div>
            {'\n'}
            <Button
              aria-label={'Lưu sự kiện'}
              className={
                'absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B0F19]/80 border border-[#334155] flex items-center justify-center text-[#CBD5E1] hover:text-[#FF5E3A] transition-colors'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[16px]'}>{'bookmark_border'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
          <div className={'space-y-space-xs flex-1'}>
            {'\n'}
            <div className={'flex items-center justify-between text-[#94A3B8] font-label-sm text-label-sm'}>
              {'\n'}
              <span className={'font-semibold text-primary'}>{'Chillies Music & Warner'}</span>
              {'\n'}
              <span>{'Đà Nẵng'}</span>
              {'\n'}
            </div>
            {'\n'}
            <h4
              className={
                'font-headline-sm text-headline-sm font-bold text-white line-clamp-2 group-hover:text-primary transition-colors'
              }
            >
              {'\n              CHILLIES CONCERT TOUR: TRÊN NHỮNG ĐÁM MÂY\n            '}
            </h4>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-[#94A3B8] line-clamp-1'}>
              {'\n              Cung Thể thao Tiên Sơn • 19/04/2025\n            '}
            </p>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={'pt-space-sm mt-space-sm border-t border-[#1E293B] flex items-center justify-between'}
          >
            {'\n'}
            <span className={'font-label-lg text-label-lg font-bold text-[#FF5E3A]'}>{'Từ 450.000đ'}</span>
            {'\n'}
            <Button
              className={
                'w-8 h-8 rounded-full bg-[#1E293B] hover:bg-primary hover:text-white flex items-center justify-center text-primary transition-colors border border-[#334155]'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_forward'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={
            'group bg-[#141B2B] border border-[#334155] rounded-xl p-space-md flex flex-col justify-between shadow-lg hover:border-primary/50 transition-all hover:bg-[#192237]'
          }
        >
          {'\n'}
          <div className={'relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-sm bg-[#1E293B]'}>
            {'\n'}
            <div
              className={
                'w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105'
              }
              data-alt={
                'Stand-up comedy club stage in Saigon Vietnam, microphone on vintage stand with warm brick wall backdrop, joyful neon sign Saigon Teu, intimate comedy lounge lighting.'
              }
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDaeE497TOQXBTJduGAZzp4YnNfodrxtJpuUDfENljFHzBN1oA_qqYQV13NtI6kgoU6DqYhkj4X8E6SeGYaHzG1WMI7tvxmSiNy33BCu79e3gzubfaHceJewou0aW6DuXnbIwgJwvbcHezAt7ojYtmZJT1mEAP5T_sk2PJAesc-XWrLvaELA348fTtwp-82tf3B6iVO9t4S2IheXciuTkRnfDgoqDNyIWIQo8cvkaBdsghI4vRSgdj6')",
              }}
            ></div>
            {'\n'}
            <div
              className={
                'absolute bottom-2 left-2 px-space-xs py-0.5 rounded-md bg-[#0B0F19]/90 border border-[#334155] text-white font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-sm'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[14px] text-[#FF5E3A]'}>{'alarm'}</Icon>
              {'\n'}
              <span>{'Còn 5 ngày'}</span>
              {'\n'}
            </div>
            {'\n'}
            <Button
              aria-label={'Lưu sự kiện'}
              className={
                'absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B0F19]/80 border border-[#334155] flex items-center justify-center text-[#CBD5E1] hover:text-[#FF5E3A] transition-colors'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[16px]'}>{'bookmark_border'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
          <div className={'space-y-space-xs flex-1'}>
            {'\n'}
            <div className={'flex items-center justify-between text-[#94A3B8] font-label-sm text-label-sm'}>
              {'\n'}
              <span className={'font-semibold text-primary'}>{'Sài Gòn Tếu'}</span>
              {'\n'}
              <span>{'TP. HCM'}</span>
              {'\n'}
            </div>
            {'\n'}
            <h4
              className={
                'font-headline-sm text-headline-sm font-bold text-white line-clamp-2 group-hover:text-primary transition-colors'
              }
            >
              {'\n              STAND-UP COMEDY: SÀI GÒN TẾU LIVE SPECIAL\n            '}
            </h4>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-[#94A3B8] line-clamp-1'}>
              {'\n              Nhà hát Thanh Niên • 21/04/2025\n            '}
            </p>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={'pt-space-sm mt-space-sm border-t border-[#1E293B] flex items-center justify-between'}
          >
            {'\n'}
            <span className={'font-label-lg text-label-lg font-bold text-[#FF5E3A]'}>{'Từ 250.000đ'}</span>
            {'\n'}
            <Button
              className={
                'w-8 h-8 rounded-full bg-[#1E293B] hover:bg-primary hover:text-white flex items-center justify-center text-primary transition-colors border border-[#334155]'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_forward'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={
            'group bg-[#141B2B] border border-[#334155] rounded-xl p-space-md flex flex-col justify-between shadow-lg hover:border-primary/50 transition-all hover:bg-[#192237]'
          }
        >
          {'\n'}
          <div className={'relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-sm bg-[#1E293B]'}>
            {'\n'}
            <div
              className={
                'w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105'
              }
              data-alt={
                'Immersive digital art exhibition Van Gogh multi-sensory in Gigamall Saigon, 360-degree floor-to-ceiling projection of Starry Night and Sunflowers, guests walking through light beams.'
              }
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCwQWVzFUKCgPIlyL1ACSHwf6FYJHbbjhrXb6gRdEs2pvzsdDxMucjasZrv1q8_QACiEtnZUEr6fOz2AtTyf1FiIZujSqRIOVPWLImaRmmuYEiYT5S_v4K82tnrak19_afTB_LpdEEwCatJxOf2x-4fAJEDD07ToPqeVX4iMwxsS-gl8ct8dD8dKAkQH5ALI0wZqvpdGsBNEHg2b38AdErE1zemIL90HkssYFdxct-8PQbtChgSWGcE')",
              }}
            ></div>
            {'\n'}
            <div
              className={
                'absolute bottom-2 left-2 px-space-xs py-0.5 rounded-md bg-[#0B0F19]/90 border border-[#334155] text-white font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-sm'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[14px] text-[#FF5E3A]'}>{'alarm'}</Icon>
              {'\n'}
              <span>{'Còn 7 ngày'}</span>
              {'\n'}
            </div>
            {'\n'}
            <Button
              aria-label={'Lưu sự kiện'}
              className={
                'absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B0F19]/80 border border-[#334155] flex items-center justify-center text-[#CBD5E1] hover:text-[#FF5E3A] transition-colors'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[16px]'}>{'bookmark_border'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
          <div className={'space-y-space-xs flex-1'}>
            {'\n'}
            <div className={'flex items-center justify-between text-[#94A3B8] font-label-sm text-label-sm'}>
              {'\n'}
              <span className={'font-semibold text-primary'}>{'Jazzy Paradise & Gigamall'}</span>
              {'\n'}
              <span>{'Thủ Đức'}</span>
              {'\n'}
            </div>
            {'\n'}
            <h4
              className={
                'font-headline-sm text-headline-sm font-bold text-white line-clamp-2 group-hover:text-primary transition-colors'
              }
            >
              {'\n              TRIỂN LÃM ÁNH SÁNG & DIGITAL ART: VAN GOGH\n            '}
            </h4>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-[#94A3B8] line-clamp-1'}>
              {'\n              Gigamall Phạm Văn Đồng • 23/04/2025\n            '}
            </p>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={'pt-space-sm mt-space-sm border-t border-[#1E293B] flex items-center justify-between'}
          >
            {'\n'}
            <span className={'font-label-lg text-label-lg font-bold text-[#FF5E3A]'}>{'Từ 300.000đ'}</span>
            {'\n'}
            <Button
              className={
                'w-8 h-8 rounded-full bg-[#1E293B] hover:bg-primary hover:text-white flex items-center justify-center text-primary transition-colors border border-[#334155]'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_forward'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={
            'group bg-[#141B2B] border border-[#334155] rounded-xl p-space-md flex flex-col justify-between shadow-lg hover:border-primary/50 transition-all hover:bg-[#192237]'
          }
        >
          {'\n'}
          <div className={'relative w-full aspect-[4/3] rounded-lg overflow-hidden mb-space-sm bg-[#1E293B]'}>
            {'\n'}
            <div
              className={
                'w-full h-full bg-cover bg-center transition-transform duration-300 group-hover:scale-105'
              }
              data-alt={
                'Outdoor international book fair in 23-9 park central Ho Chi Minh City, green trees, colorful book stands, young Vietnamese readers browsing novels, warm afternoon sunlight.'
              }
              style={{
                backgroundImage:
                  "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDdxGpCzS1wAyGgUBWrwXpzQ_3pUV_sPjkBVIq-2Vv6qF_TLSwyQZFgfNwv4_TMCl1b79cAbZvFO4brd-NZptHicO6Nw6RffTuF015gYz7V_SAa2DcIulOKxUAvu4HT0ouLqYKQ3dMjsIdUiGKFKzpd8Mhusl_dKqQyYTx0wqR99KUXc1myqkkM75gBHRlWeVfDjM3eviwehdtm2cTyTiXGjjhEtUG1FPmuSjIwwDbdXMJjaDVG1F2Q')",
              }}
            ></div>
            {'\n'}
            <div
              className={
                'absolute bottom-2 left-2 px-space-xs py-0.5 rounded-md bg-[#0B0F19]/90 border border-[#334155] text-white font-label-sm text-label-sm flex items-center gap-1 backdrop-blur-sm'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[14px] text-[#FF5E3A]'}>{'alarm'}</Icon>
              {'\n'}
              <span>{'Còn 10 ngày'}</span>
              {'\n'}
            </div>
            {'\n'}
            <Button
              aria-label={'Lưu sự kiện'}
              className={
                'absolute top-2 right-2 w-7 h-7 rounded-full bg-[#0B0F19]/80 border border-[#334155] flex items-center justify-center text-[#CBD5E1] hover:text-[#FF5E3A] transition-colors'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[16px]'}>{'bookmark_border'}</Icon>
              {'\n'}
            </Button>
            {'\n'}
          </div>
          {'\n'}
          <div className={'space-y-space-xs flex-1'}>
            {'\n'}
            <div className={'flex items-center justify-between text-[#94A3B8] font-label-sm text-label-sm'}>
              {'\n'}
              <span className={'font-semibold text-primary'}>{'Sở TT&TT TP. HCM'}</span>
              {'\n'}
              <span>{'Quận 1'}</span>
              {'\n'}
            </div>
            {'\n'}
            <h4
              className={
                'font-headline-sm text-headline-sm font-bold text-white line-clamp-2 group-hover:text-primary transition-colors'
              }
            >
              {'\n              HỘI CHỢ SÁCH & VĂN HÓA ĐỌC QUỐC TẾ 2025\n            '}
            </h4>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-[#94A3B8] line-clamp-1'}>
              {'\n              Công viên 23/9, Quận 1 • 26/04/2025\n            '}
            </p>
            {'\n'}
          </div>
          {'\n'}
          <div
            className={'pt-space-sm mt-space-sm border-t border-[#1E293B] flex items-center justify-between'}
          >
            {'\n'}
            <span className={'font-label-lg text-label-lg font-bold text-primary'}>{'Vào Cổng Tự Do'}</span>
            {'\n'}
            <Button
              className={
                'w-8 h-8 rounded-full bg-[#1E293B] hover:bg-primary hover:text-white flex items-center justify-center text-primary transition-colors border border-[#334155]'
              }
              type={'button'}
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[18px]'}>{'arrow_forward'}</Icon>
              {'\n'}
            </Button>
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
