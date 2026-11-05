import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function TopEventsTable() {
  return (
    <div
      className={
        'bg-[#141b2b] border border-[#222f43] p-space-md lg:p-space-lg rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] space-y-space-md'
      }
    >
      {'\n'}
      <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm'}>
        {'\n'}
        <div>
          {'\n'}
          <div className={'flex items-center gap-2'}>
            {'\n'}
            <Icon className={'material-symbols-outlined text-secondary text-[24px]'}>
              {'workspace_premium'}
            </Icon>
            {'\n'}
            <h2 className={'font-headline-sm text-headline-sm text-on-surface font-bold'}>
              {'Top Sự Kiện Có Doanh Thu Cao Nhất Nền Tảng'}
            </h2>
            {'\n'}
          </div>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'Bảng mẫu minh họa; chưa có dữ liệu doanh thu hoặc giao dịch để đối chiếu.'}
          </p>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex items-center gap-2'}>
          {'\n'}
          <div className={'relative'}>
            {'\n'}
            <Icon className={'material-symbols-outlined absolute left-2.5 top-2.5 text-outline text-[18px]'}>
              {'search'}
            </Icon>
            {'\n'}
            <input
              className={
                'pl-8 pr-3 py-1.5 bg-[#0c1322] border border-[#222f43] text-on-surface placeholder:text-outline font-body-sm text-body-sm rounded-lg outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all w-48 sm:w-64'
              }
              placeholder={'Tìm tên sự kiện, đối tác...'}
              type={'text'}
              disabled
              aria-label="Tìm sự kiện trong dữ liệu minh họa"
            />
            {'\n'}
          </div>
          {'\n'}
          <Button
            className={
              'p-2 bg-[#1a2438] hover:bg-[#222f48] border border-[#222f43] text-on-surface rounded-lg transition-colors'
            }
            type="button"
            disabled
            title="Bộ lọc cần dữ liệu Backend"
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[20px]'}>{'filter_list'}</Icon>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'overflow-x-auto'}>
        {'\n'}
        <table className={'w-full text-left border-collapse'}>
          <thead>
            <tr className={'bg-[#0c1322] border-y border-[#222f43] text-outline font-label-md text-label-md'}>
              <th className={'py-3 px-4 font-bold rounded-l-lg'}>{'Hạng'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Tên Sự Kiện'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Ban Tổ Chức'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Ngày Diễn Ra'}</th>

              <th className={'py-3 px-4 font-bold text-right'}>{'Vé Bán Ra'}</th>

              <th className={'py-3 px-4 font-bold text-center'}>{'Tỷ Lệ Lấp Đầy'}</th>

              <th className={'py-3 px-4 font-bold text-right'}>{'Tổng Doanh Thu (GMV)'}</th>

              <th className={'py-3 px-4 font-bold text-right rounded-r-lg text-primary'}>
                {'Hoa Hồng NATFU Ticket'}
              </th>
            </tr>
          </thead>

          <tbody className={'font-body-md text-body-md divide-y divide-[#222f43]/60'}>
            <tr className={'hover:bg-[#1a2438]/80 transition-colors group'}>
              <td className={'py-4 px-4 whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-headline-sm font-bold shadow-sm'
                  }
                >
                  {'\n                  🥇 1\n                '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-4'}>
                {'\n'}
                <div className={'flex items-center gap-space-sm min-w-[240px]'}>
                  {'\n'}
                  <img
                    className={'w-12 h-12 rounded-lg object-cover shadow-sm shrink-0 ring-1 ring-[#222f43]'}
                    data-alt={
                      'Poster live concert am nhac song dong anh trai vuot ngan chong gai voi anh den san khau hien dai hoanh trang'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuCcumwmDeFYCM44utmYGcR7qlzFuyFUwgUdTqsphXAVD8Mrt3l3s5pg0K6KFowqOuGi5XWU3eDE2olYUYF4ruZFesdlKU_aqh0VH6URG_ibyx1SO1N99YQHSxywLeFRuar7hcfBs1SAYM2VRgGLA-kuwP7BGUAgbhOOnSneGsEq4yFq8WJpJibbKynpT9VrGpv5SQUxuAu3AQWoo4DRuXE5Ufh2un9v1yAmNdt5HReCMKgFrF96O5bX'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p
                      className={
                        'font-label-lg text-label-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors'
                      }
                    >
                      {'Live Concert Anh Trai Vượt Ngàn Chông Gai 2025'}
                    </p>
                    {'\n'}
                    <span
                      className={
                        'inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-secondary-container/40 border border-secondary/20 text-secondary'
                      }
                    >
                      {'Mega Concert'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={'py-4 px-4 whitespace-nowrap font-label-md text-label-md text-on-surface-variant'}
              >
                {'SpaceSpeakers'}
              </td>

              <td className={'py-4 px-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface'}>
                {'15/04/2025'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap font-label-lg text-label-lg font-bold text-right text-on-surface'
                }
              >
                {'12.500 '}
                <span className={'font-normal text-outline text-body-sm'}>{'vé'}</span>
              </td>

              <td className={'py-4 px-4 whitespace-nowrap text-center'}>
                {'\n'}
                <div className={'inline-flex flex-col items-center'}>
                  {'\n'}
                  <span className={'font-label-sm text-label-sm font-bold text-secondary'}>
                    {'100% Sold Out'}
                  </span>
                  {'\n'}
                  <div
                    className={
                      'w-16 h-1.5 bg-[#0c1322] rounded-full overflow-hidden mt-1 ring-1 ring-[#222f43]'
                    }
                  >
                    {'\n'}
                    <div className={'h-full bg-secondary rounded-full w-full'}></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-extrabold text-on-surface'
                }
              >
                {'8.800.000.000₫'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-extrabold text-primary'
                }
              >
                {'440.000.000₫'}
              </td>
            </tr>

            <tr className={'hover:bg-[#1a2438]/80 transition-colors group'}>
              <td className={'py-4 px-4 whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-400/15 border border-slate-400/30 text-slate-300 font-headline-sm font-bold shadow-sm'
                  }
                >
                  {'\n                  🥈 2\n                '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-4'}>
                {'\n'}
                <div className={'flex items-center gap-space-sm min-w-[240px]'}>
                  {'\n'}
                  <img
                    className={'w-12 h-12 rounded-lg object-cover shadow-sm shrink-0 ring-1 ring-[#222f43]'}
                    data-alt={
                      'San van dong bong da day ap khan gia trong tran chung ket cup quoc gia Viet Nam anh den ruc ro'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuAtABW1HIDZohAx57Lgvai1Qc2HzrcLe9Ze-muQGJgqzhkEjV7L70SQhrRr3hVgchdTp7htV4wDVAtWDblwItxKLkvm4FtbiEUzQnaTFZtO2MgikjetXwEUmlyFtOAzp9L0ZZjAzPDawp0qGfckkRnOf5GIKYqIfBhHjkrAfshgoINyTY8P0TV1rUtbf-0-x5gxikR_hsG1jpIJJtXQQ-5jF6WWA4cDSWDcSTXj7nr_aaD9HEJLUadP'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p
                      className={
                        'font-label-lg text-label-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors'
                      }
                    >
                      {'Chung Kết Cúp Quốc Gia: Hà Nội FC vs Viettel'}
                    </p>
                    {'\n'}
                    <span
                      className={
                        'inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-primary/10 border border-primary/20 text-primary'
                      }
                    >
                      {'Thể Thao & Bóng Đá'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={'py-4 px-4 whitespace-nowrap font-label-md text-label-md text-on-surface-variant'}
              >
                {'VPF'}
              </td>

              <td className={'py-4 px-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface'}>
                {'20/04/2025'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap font-label-lg text-label-lg font-bold text-right text-on-surface'
                }
              >
                {'22.000 '}
                <span className={'font-normal text-outline text-body-sm'}>{'vé'}</span>
              </td>

              <td className={'py-4 px-4 whitespace-nowrap text-center'}>
                {'\n'}
                <div className={'inline-flex flex-col items-center'}>
                  {'\n'}
                  <span className={'font-label-sm text-label-sm font-bold text-primary'}>
                    {'98% Lấp đầy'}
                  </span>
                  {'\n'}
                  <div
                    className={
                      'w-16 h-1.5 bg-[#0c1322] rounded-full overflow-hidden mt-1 ring-1 ring-[#222f43]'
                    }
                  >
                    {'\n'}
                    <div className={'h-full bg-primary rounded-full'} style={{ width: '98%' }}></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-on-surface'
                }
              >
                {'4.400.000.000₫'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-primary'
                }
              >
                {'220.000.000₫'}
              </td>
            </tr>

            <tr className={'hover:bg-[#1a2438]/80 transition-colors group'}>
              <td className={'py-4 px-4 whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center justify-center w-8 h-8 rounded-full bg-amber-700/20 border border-amber-600/30 text-amber-400 font-headline-sm font-bold shadow-sm'
                  }
                >
                  {'\n                  🥉 3\n                '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-4'}>
                {'\n'}
                <div className={'flex items-center gap-space-sm min-w-[240px]'}>
                  {'\n'}
                  <img
                    className={'w-12 h-12 rounded-lg object-cover shadow-sm shrink-0 ring-1 ring-[#222f43]'}
                    data-alt={
                      'Monsoon Music Festival le hoi am nhac ngoai troi tai Hoang Thanh Thang Long Ha Noi day sac mau am nhac'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuAzfhb80mwgWQBdrBvoLqT7Q-WOp9GT5XW_7OrbS4O-3I6sN96T5JSCkQdzTxwj3QxhNK8mqFb9el3YSMDReTjI-mOL2Me1jpy0whjNdGFrHp8JkKBFvqyI8XdaEVH-vwFOSP1TiDdUNECKPdzPGEa-GfA-aZ37fHvrgoTj7Z1MvPQF24kqvRJK3qd4aLqzkId6DEvj6wwWfOb-jzyCBopQkqTs28KKGETdSrWw-g8ucDxgqCEM9950'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p
                      className={
                        'font-label-lg text-label-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors'
                      }
                    >
                      {'Monsoon Music Festival 2025'}
                    </p>
                    {'\n'}
                    <span
                      className={
                        'inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-tertiary/10 border border-tertiary/20 text-tertiary'
                      }
                    >
                      {'Lễ Hội Âm Nhạc'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={'py-4 px-4 whitespace-nowrap font-label-md text-label-md text-on-surface-variant'}
              >
                {'Thanh Việt Production'}
              </td>

              <td className={'py-4 px-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface'}>
                {'18/10/2025'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap font-label-lg text-label-lg font-bold text-right text-on-surface'
                }
              >
                {'9.000 '}
                <span className={'font-normal text-outline text-body-sm'}>{'vé'}</span>
              </td>

              <td className={'py-4 px-4 whitespace-nowrap text-center'}>
                {'\n'}
                <div className={'inline-flex flex-col items-center'}>
                  {'\n'}
                  <span className={'font-label-sm text-label-sm font-bold text-on-surface'}>
                    {'90% Lấp đầy'}
                  </span>
                  {'\n'}
                  <div
                    className={
                      'w-16 h-1.5 bg-[#0c1322] rounded-full overflow-hidden mt-1 ring-1 ring-[#222f43]'
                    }
                  >
                    {'\n'}
                    <div className={'h-full bg-tertiary rounded-full'} style={{ width: '90%' }}></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-on-surface'
                }
              >
                {'3.600.000.000₫'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-primary'
                }
              >
                {'180.000.000₫'}
              </td>
            </tr>

            <tr className={'hover:bg-[#1a2438]/80 transition-colors group'}>
              <td className={'py-4 px-4 whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#1a2438] border border-[#222f43] text-outline font-label-md font-bold'
                  }
                >
                  {'\n                  4\n                '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-4'}>
                {'\n'}
                <div className={'flex items-center gap-space-sm min-w-[240px]'}>
                  {'\n'}
                  <img
                    className={'w-12 h-12 rounded-lg object-cover shadow-sm shrink-0 ring-1 ring-[#222f43]'}
                    data-alt={
                      'Trien lam nghe thuat anh sang Van Gogh da giac quan voi khong gian nghe thuat am vang nhac co dien tinh te'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuBrPQBHapNcqNuVyWn52CtCvuKxyaxeGvhMZttPUU-OagN5ST8eX_l4VMaruCFrOpVq-SwXt3JiuGl7XB2YlHqweCsfrjNHDcvcG89fSzutSreirKjJbDHJ08MXP_mG7k1_GyexjYzlfVAtOqWMGuE1vfw0DDra9UwPx3p4UdgH1gbV6ZuhjuHj4hRXBMiKqNwcSmbPYCf_AtGlqWFYJQVYKBxbNB9UrV9Q4IcPPri0yGMdTOFGm7h3'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p
                      className={
                        'font-label-lg text-label-lg font-bold text-on-surface truncate group-hover:text-primary transition-colors'
                      }
                    >
                      {'Triển Lãm Nghệ Thuật Ánh Sáng Van Gogh'}
                    </p>
                    {'\n'}
                    <span
                      className={
                        'inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#1e293b] text-outline-variant text-outline'
                      }
                    >
                      {'Triển Lãm & Art'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={'py-4 px-4 whitespace-nowrap font-label-md text-label-md text-on-surface-variant'}
              >
                {'Gigamall'}
              </td>

              <td className={'py-4 px-4 whitespace-nowrap font-body-sm text-body-sm text-on-surface'}>
                {'25/04/2025'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap font-label-lg text-label-lg font-bold text-right text-on-surface'
                }
              >
                {'7.500 '}
                <span className={'font-normal text-outline text-body-sm'}>{'vé'}</span>
              </td>

              <td className={'py-4 px-4 whitespace-nowrap text-center'}>
                {'\n'}
                <div className={'inline-flex flex-col items-center'}>
                  {'\n'}
                  <span className={'font-label-sm text-label-sm font-bold text-on-surface'}>
                    {'85% Lấp đầy'}
                  </span>
                  {'\n'}
                  <div
                    className={
                      'w-16 h-1.5 bg-[#0c1322] rounded-full overflow-hidden mt-1 ring-1 ring-[#222f43]'
                    }
                  >
                    {'\n'}
                    <div className={'h-full bg-outline rounded-full'} style={{ width: '85%' }}></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-on-surface'
                }
              >
                {'2.250.000.000₫'}
              </td>

              <td
                className={
                  'py-4 px-4 whitespace-nowrap text-right font-headline-sm text-headline-sm font-bold text-primary'
                }
              >
                {'112.500.000₫'}
              </td>
            </tr>
          </tbody>
        </table>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pt-space-sm'}>
        {'\n'}
        <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
          {'\n          Hiển thị '}
          <strong>{'4'}</strong>
          {' trong tổng số '}
          <strong>{'10'}</strong>
          {' sự kiện hàng đầu kỳ báo cáo này\n        '}
        </p>
        {'\n'}
        <div className={'flex items-center gap-1'}>
          {'\n'}
          <Button
            className={
              'px-3 py-1.5 rounded-lg bg-[#0c1322] border border-[#222f43] hover:bg-[#1a2438] text-on-surface font-label-sm text-label-sm disabled:opacity-40 transition-colors'
            }
            disabled={true}
          >
            {'Trước'}
          </Button>
          {'\n'}
          <Button
            className={
              'px-3 py-1.5 rounded-lg bg-primary text-on-primary font-label-sm text-label-sm font-bold shadow-[0_0_12px_rgba(173,198,255,0.4)]'
            }
          >
            {'1'}
          </Button>
          {'\n'}
          <Button
            className={
              'px-3 py-1.5 rounded-lg bg-[#0c1322] border border-[#222f43] hover:bg-[#1a2438] text-on-surface font-label-sm text-label-sm transition-colors'
            }
          >
            {'2'}
          </Button>
          {'\n'}
          <Button
            className={
              'px-3 py-1.5 rounded-lg bg-[#0c1322] border border-[#222f43] hover:bg-[#1a2438] text-on-surface font-label-sm text-label-sm transition-colors'
            }
          >
            {'Tiếp theo'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
