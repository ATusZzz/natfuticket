import Icon from '../../components/common/Icon.jsx';

export default function TicketPass() {
  return (
    <div className={'p-space-lg lg:p-space-xl relative'}>
      {'\n'}
      {'\n'}
      <div className={'absolute inset-0 opacity-[0.06] pointer-events-none overflow-hidden select-none'}>
        {'\n'}
        <svg className={'w-full h-full'} xmlns={'http://www.w3.org/2000/svg'}>
          {'\n'}
          <defs>
            {'\n'}
            <pattern height={'40'} id={'guilloche-net'} patternUnits={'userSpaceOnUse'} width={'40'}>
              {'\n'}
              <circle
                cx={'20'}
                cy={'20'}
                fill={'none'}
                r={'18'}
                stroke={'currentColor'}
                strokeDasharray={'2 2'}
                strokeWidth={'0.8'}
              ></circle>
              {'\n'}
              <path
                d={'M0 20 Q 20 0, 40 20 T 80 20'}
                fill={'none'}
                stroke={'currentColor'}
                strokeWidth={'0.5'}
              ></path>
              {'\n'}
              <path
                d={'M0 20 Q 20 40, 40 20 T 80 20'}
                fill={'none'}
                stroke={'currentColor'}
                strokeWidth={'0.5'}
              ></path>
              {'\n'}
            </pattern>
            {'\n'}
          </defs>
          {'\n'}
          <rect className={'text-primary'} fill={'url(#guilloche-net)'} height={'100%'} width={'100%'}></rect>
          {'\n'}
        </svg>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-sm pb-space-lg relative border-b border-outline-variant/30'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-space-sm'}>
          {'\n'}
          <div
            className={
              'flex items-center gap-1.5 pr-3 bg-surface-container px-3 py-1.5 rounded-lg border border-outline-variant/30 shadow-inner'
            }
          >
            {'\n'}
            <Icon
              className={'material-symbols-outlined text-primary text-[22px]'}
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              {'confirmation_number'}
            </Icon>
            {'\n'}
            <span className={'font-headline-sm text-headline-sm text-primary font-extrabold tracking-tight'}>
              {'NATFU Ticket'}
            </span>
            {'\n'}
          </div>
          {'\n'}
          <div className={'text-outline font-label-sm text-label-sm uppercase'}>{'✕'}</div>
          {'\n'}
          <div className={'font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight'}>
            {'\n              YeaH1 MUSIC\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex flex-wrap items-center gap-space-xs sm:self-auto'}>
          {'\n'}
          <span
            className={
              'px-3.5 py-1 rounded-full bg-secondary-container text-secondary-fixed font-label-md text-label-md font-bold tracking-wider border border-secondary/40 shadow-sm shadow-secondary/20'
            }
          >
            {'\n              VIP FANZONE\n'}
          </span>
          {'\n'}
          <span
            className={
              'font-label-md text-label-md px-2.5 py-1 rounded-md bg-surface-container-high border border-outline-variant/40 text-on-surface-variant font-mono'
            }
          >
            {'\n              #VV-AT-998812\n'}
          </span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'grid grid-cols-1 md:grid-cols-12 gap-space-lg items-center relative py-space-md'}>
        {'\n'}
        <div className={'md:col-span-8 space-y-space-xs'}>
          {'\n'}
          <div
            className={
              'inline-flex items-center gap-1.5 text-secondary font-label-sm text-label-sm uppercase tracking-widest font-extrabold'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[15px]'}>{'local_fire_department'}</Icon>
            {'\n'}
            <span>{'Tour diễn chính thức toàn quốc 2025'}</span>
            {'\n'}
          </div>
          {'\n'}
          <h1
            className={
              'font-headline-lg lg:font-headline-xl text-headline-lg lg:text-headline-xl text-on-surface tracking-tight uppercase font-extrabold leading-tight'
            }
          >
            {'\n              Live Concert: Anh Trai Vượt Ngàn Chông Gai\n'}
          </h1>
          {'\n'}
          <p className={'font-body-md text-body-md text-on-surface-variant pt-1 leading-relaxed'}>
            {
              '\n              Đêm nhạc hội đỉnh cao quy tụ 33 anh tài cùng hệ thống âm thanh, ánh sáng chuẩn sân vận động quốc tế.\n'
            }
          </p>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'md:col-span-4 relative rounded-xl overflow-hidden aspect-[4/3] shadow-lg border border-outline-variant/30 bg-surface-container'
          }
        >
          {'\n'}
          <img
            className={'w-full h-full object-cover transition-transform duration-500 hover:scale-105'}
            data-alt={
              'A spectacular live concert stage at My Dinh National Stadium Hanoi at night with intense volumetric blue and warm amber stage beams, fiery pyrotechnics, massive LED walls, and a crowd of thousands waving illuminated lightsticks under a dark starry sky, ultra cinematic and high energy.'
            }
            src={
              'https://lh3.googleusercontent.com/aida-public/AB6AXuAUTia5a_YRP5FsTnuaVn1--DQ5DeoqppaOY2rZKp9f97K2fHBhYRlQRPO4ilL-V8DFQXT6dlPJQjqJt4-9ZzI78Fyr9dDWwZntSaBv2Clejdq39kpTgiidv5mnI4lea68UaHdzpMHoFXpc35snpE6xfeQRfPao7mvB7tC88GZnC4-PVKtB6JVh0j8viXmoTilgOpSZY-ld3SrYrsBeXnXva88Mi1zTUBevVN2i0w2ZQRWGb6yPZvU-'
            }
          />
          {'\n'}
          <div
            className={
              'absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-surface-container-lowest/20 to-transparent flex items-end p-2.5'
            }
          >
            {'\n'}
            <span
              className={
                'font-label-sm text-label-sm text-on-surface font-semibold flex items-center gap-1 bg-surface-container-lowest/70 backdrop-blur-sm px-2 py-0.5 rounded'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[14px] text-tertiary'}>{'shield'}</Icon>
              {'\n                Vé chính thức bảo mật\n'}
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
          'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 mt-space-md pt-space-md bg-surface-container/70 border border-outline-variant/25 rounded-2xl p-space-md relative'
        }
      >
        {'\n'}
        {'\n'}
        <div className={'sm:col-span-1 lg:col-span-6 flex gap-3 items-start'}>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary shrink-0 shadow-inner'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'calendar_today'}</Icon>
            {'\n'}
          </div>
          {'\n'}
          <div>
            {'\n'}
            <p
              className={
                'font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold'
              }
            >
              {'Thời gian biểu diễn'}
            </p>
            {'\n'}
            <p className={'font-headline-sm text-headline-sm text-on-surface font-bold mt-0.5'}>
              {'Thứ Bảy, 15/04/2025'}
            </p>
            {'\n'}
            <div
              className={'flex items-center gap-2 mt-0.5 text-on-surface-variant font-label-md text-label-md'}
            >
              {'\n'}
              <span className={'text-secondary font-semibold'}>{'Mở cổng: 17:30'}</span>
              {'\n'}
              <span>{'•'}</span>
              {'\n'}
              <span className={'text-on-surface font-semibold'}>{'Bắt đầu: 19:30'}</span>
              {'\n'}
            </div>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'sm:col-span-1 lg:col-span-6 flex gap-3 items-start'}>
          {'\n'}
          <div
            className={
              'w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-secondary shrink-0 shadow-inner'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[22px]'}>{'pin_drop'}</Icon>
            {'\n'}
          </div>
          {'\n'}
          <div>
            {'\n'}
            <p
              className={
                'font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider font-semibold'
              }
            >
              {'Địa điểm tổ chức'}
            </p>
            {'\n'}
            <p className={'font-headline-sm text-headline-sm text-on-surface font-bold mt-0.5'}>
              {'Sân vận động Quốc gia Mỹ Đình'}
            </p>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-on-surface-variant leading-relaxed'}>
              {'Đường Lê Đức Thọ, P. Mỹ Đình 1, Nam Từ Liêm, Hà Nội'}
            </p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'mt-space-md grid grid-cols-2 sm:grid-cols-4 gap-2 text-center'}>
        {'\n'}
        <div className={'bg-surface-container/70 border border-outline-variant/25 p-space-sm rounded-xl'}>
          {'\n'}
          <p className={'font-label-sm text-label-sm text-on-surface-variant uppercase'}>{'Khán đài'}</p>
          {'\n'}
          <p className={'font-headline-md text-headline-md text-primary font-black mt-0.5'}>{'A1'}</p>
          {'\n'}
        </div>
        {'\n'}
        <div className={'bg-surface-container/70 border border-outline-variant/25 p-space-sm rounded-xl'}>
          {'\n'}
          <p className={'font-label-sm text-label-sm text-on-surface-variant uppercase'}>{'Cổng vào'}</p>
          {'\n'}
          <p className={'font-headline-md text-headline-md text-on-surface font-black mt-0.5'}>{'CỬA 3'}</p>
          {'\n'}
        </div>
        {'\n'}
        <div className={'bg-surface-container/70 border border-outline-variant/25 p-space-sm rounded-xl'}>
          {'\n'}
          <p className={'font-label-sm text-label-sm text-on-surface-variant uppercase'}>{'Hàng ghế'}</p>
          {'\n'}
          <p className={'font-headline-md text-headline-md text-on-surface font-black mt-0.5'}>{'HÀNG E'}</p>
          {'\n'}
        </div>
        {'\n'}
        <div
          className={
            'bg-secondary-container/40 border border-secondary/40 p-space-sm rounded-xl shadow-inner'
          }
        >
          {'\n'}
          <p className={'font-label-sm text-label-sm text-secondary-fixed uppercase font-semibold'}>
            {'Số ghế'}
          </p>
          {'\n'}
          <p className={'font-headline-md text-headline-md text-secondary font-black mt-0.5'}>{'GHẾ 12'}</p>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'mt-3 flex flex-col sm:flex-row sm:items-center justify-between bg-surface-container/50 border border-outline-variant/20 px-4 py-2.5 rounded-xl text-on-surface-variant font-label-md text-label-md gap-1'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-2'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[18px] text-primary'}>{'person'}</Icon>
          {'\n'}
          <span>
            {'Khán giả: '}
            <strong className={'text-on-surface font-bold'}>{'NGUYỄN THỊ MAI ANH'}</strong>
          </span>
          {'\n'}
        </div>
        {'\n'}
        <div className={'flex items-center gap-2'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-[18px] text-tertiary'}>{'badge'}</Icon>
          {'\n'}
          <span>
            {'CCCD / Hộ chiếu: '}
            <strong className={'text-on-surface font-mono font-medium'}>{'0012000*****'}</strong>
          </span>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
