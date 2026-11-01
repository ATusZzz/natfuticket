import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function PlacementSlotsTable() {
  return (
    <div
      className={
        'p-space-lg rounded-2xl bg-surface-container-low border border-[#222F43] shadow-md space-y-space-md'
      }
    >
      {'\n'}
      <div className={'flex flex-col sm:flex-row sm:items-center justify-between gap-2'}>
        {'\n'}
        <div>
          {'\n'}
          <h2 className={'font-headline-sm text-on-surface font-bold'}>
            {'Danh Sách Phân Phối Vị Trí Slot Toàn Sàn'}
          </h2>
          {'\n'}
          <p className={'font-body-sm text-on-surface-variant'}>
            {'Kiểm tra tỷ lệ lấp đầy hiển thị và độ ưu tiên phân luồng.'}
          </p>
          {'\n'}
        </div>
        {'\n'}
        <span
          className={
            'font-label-sm text-primary font-bold px-3 py-1 rounded-full bg-primary/10 border border-primary/20 self-start sm:self-auto'
          }
        >
          {'\nHoạt Động Ổn Định\n'}
        </span>
        {'\n'}
      </div>
      {'\n'}
      <div className={'overflow-x-auto'}>
        {'\n'}
        <table className={'w-full text-left'}>
          <thead>
            <tr
              className={
                'bg-surface-variant/80 border-b border-[#222F43] text-on-surface-variant font-label-md'
              }
            >
              <th className={'py-3 px-4 rounded-l-lg font-bold'}>{'Tên Vị Trí Slot'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Kích Thước Đề Xuất'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Số Banner Đang Gán'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Cơ Chế Hiển Thị'}</th>

              <th className={'py-3 px-4 font-bold'}>{'Trạng Thái Slot'}</th>

              <th className={'py-3 px-4 rounded-r-lg text-right font-bold'}>{'Thao Tác'}</th>
            </tr>
          </thead>

          <tbody className={'divide-y divide-[#222F43]/80 font-body-md text-on-surface'}>
            <tr className={'hover:bg-surface-container-high/40 transition-colors'}>
              <td className={'py-3.5 px-4 font-semibold flex items-center gap-2'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-primary text-[18px]'}>
                  {'view_carousel'}
                </Icon>
                {'\n'}
                <span>{'Hero Slider Trang Chủ (Carousel)'}</span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant font-mono text-body-sm'}>
                {'1920 × 600 px'}
              </td>

              <td className={'py-3.5 px-4'}>
                <span className={'font-bold text-primary'}>{'2'}</span>
                {' / 5 banner'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant'}>{'Tự động lướt vòng (5 giây)'}</td>

              <td className={'py-3.5 px-4'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span className={'w-1.5 h-1.5 rounded-full bg-primary'}></span>
                  {' Đang phục vụ\n'}
                </span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-right'}>
                {'\n'}
                <Button
                  className={'text-primary hover:text-primary-fixed font-label-md font-semibold'}
                  type={'button'}
                >
                  {'Cấu hình slot'}
                </Button>
                {'\n'}
              </td>
            </tr>

            <tr className={'hover:bg-surface-container-high/40 transition-colors'}>
              <td className={'py-3.5 px-4 font-semibold flex items-center gap-2'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-tertiary text-[18px]'}>{'category'}</Icon>
                {'\n'}
                <span>{'Header Danh Mục (Âm Nhạc, Kịch, Thể Thao)'}</span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant font-mono text-body-sm'}>
                {'1200 × 400 px'}
              </td>

              <td className={'py-3.5 px-4'}>
                <span className={'font-bold text-on-surface'}>{'3'}</span>
                {' / 6 banner'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant'}>{'Gán cố định theo Tag'}</td>

              <td className={'py-3.5 px-4'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span className={'w-1.5 h-1.5 rounded-full bg-primary'}></span>
                  {' Đang phục vụ\n'}
                </span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-right'}>
                {'\n'}
                <Button
                  className={'text-primary hover:text-primary-fixed font-label-md font-semibold'}
                  type={'button'}
                >
                  {'Cấu hình slot'}
                </Button>
                {'\n'}
              </td>
            </tr>

            <tr className={'hover:bg-surface-container-high/40 transition-colors'}>
              <td className={'py-3.5 px-4 font-semibold flex items-center gap-2'}>
                {'\n'}
                <Icon className={'material-symbols-outlined text-secondary text-[18px]'}>
                  {'featured_video'}
                </Icon>
                {'\n'}
                <span>{'Popup Flash Sale Vào Trang (Entrance Modal)'}</span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant font-mono text-body-sm'}>
                {'800 × 800 px'}
              </td>

              <td className={'py-3.5 px-4'}>
                <span className={'font-bold text-secondary'}>{'1'}</span>
                {' / 1 banner'}
              </td>

              <td className={'py-3.5 px-4 text-on-surface-variant'}>{'Kích hoạt 1 lần / Phiên truy cập'}</td>

              <td className={'py-3.5 px-4'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#52140a]/60 border border-secondary/30 text-secondary font-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span className={'w-1.5 h-1.5 rounded-full bg-secondary'}></span>
                  {' Đã lên lịch hẹn\n'}
                </span>
                {'\n'}
              </td>

              <td className={'py-3.5 px-4 text-right'}>
                {'\n'}
                <Button
                  className={'text-primary hover:text-primary-fixed font-label-md font-semibold'}
                  type={'button'}
                >
                  {'Cấu hình slot'}
                </Button>
                {'\n'}
              </td>
            </tr>
          </tbody>
        </table>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
