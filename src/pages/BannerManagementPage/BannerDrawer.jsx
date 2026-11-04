import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { replaceClasses } from '../../utils/classes.js';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function BannerDrawer() {
  const controller = usePageController();
  return (
    <div
      id={'banner-drawer'}
      className={replaceClasses(
        'fixed top-0 right-0 bottom-0 z-50 w-full max-w-2xl bg-surface-container-low border-l border-[#222F43] shadow-2xl translate-x-full transition-transform duration-300 ease-in-out flex flex-col justify-between overflow-hidden',
        ['translate-x-full'],
        controller.drawerOpen ? ['translate-x-0'] : ['translate-x-full'],
      )}
    >
      {'\n'}
      {'\n'}
      <div
        className={
          'px-space-lg py-space-md bg-surface-container-low border-b border-[#222F43] flex items-center justify-between shadow-sm'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-space-xs'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-primary text-[28px]'}>
            {'add_photo_alternate'}
          </Icon>
          {'\n'}
          <div>
            {'\n'}
            <h2 className={'font-headline-sm font-extrabold text-on-surface'} id={'drawer-title'}>
              {controller.drawerTitle}
            </h2>
            {'\n'}
            <p className={'font-body-sm text-on-surface-variant'}>
              {'Thiết lập tài nguyên quảng cáo và lịch phân phối tự động.'}
            </p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <Button
          aria-label={'Đóng bảng'}
          className={
            'p-2 rounded-full hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors'
          }
          id={'btn-close-drawer'}
          type={'button'}
          onClick={controller.closeDrawer}
        >
          {'\n'}
          <Icon className={'material-symbols-outlined text-[24px]'}>{'close'}</Icon>
          {'\n'}
        </Button>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'flex-1 overflow-y-auto p-space-lg space-y-space-lg'}>
        {'\n'}
        {'\n'}
        <div className={'space-y-space-xs'}>
          {'\n'}
          <label className={'font-label-lg font-bold text-on-surface flex items-center justify-between'}>
            {'\n'}
            <span>
              {'Tệp Hình Ảnh Banner '}
              <span className={'text-error'}>{'*'}</span>
            </span>
            {'\n'}
            <span className={'font-label-sm text-on-surface-variant font-normal'}>
              {'Tỉ lệ khuyến nghị 1920×600 (Khung 16:9)'}
            </span>
            {'\n'}
          </label>
          {'\n'}
          <div
            className={
              'p-space-lg rounded-2xl bg-surface-container-lowest border-2 border-dashed border-[#222F43] hover:border-primary/50 hover:bg-surface-variant/40 transition-colors flex flex-col items-center justify-center text-center cursor-pointer group'
            }
            id={'drop-zone'}
            onClick={() => controller.fileInputRef.current?.click()}
          >
            {'\n'}
            <div
              className={
                'w-16 h-16 rounded-full bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform'
              }
            >
              {'\n'}
              <Icon className={'material-symbols-outlined text-[32px]'}>{'cloud_upload'}</Icon>
              {'\n'}
            </div>
            {'\n'}
            <p className={'font-label-lg text-on-surface font-semibold'}>
              {'Kéo và thả hình ảnh vào đây, hoặc '}
              <span className={'text-primary underline'}>{'chọn tệp từ máy tính'}</span>
            </p>
            {'\n'}
            <p className={'font-body-sm text-on-surface-variant mt-1'}>
              {'Định dạng hỗ trợ: JPG, PNG, WebP sắc nét cao. Dung lượng tối đa: 5MB.'}
            </p>
            {'\n'}
            <input
              accept={'image/png, image/jpeg, image/webp'}
              className={'hidden'}
              id={'file-input'}
              type={'file'}
              ref={controller.fileInputRef}
              onChange={controller.uploadFile}
            />
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'space-y-space-xs'}>
          {'\n'}
          <label className={'font-label-lg font-bold text-on-surface'} htmlFor={'campaign-name'}>
            {'\nTên Chiến Dịch / Tiêu Đề Banner '}
            <span className={'text-error'}>{'*'}</span>
            {'\n'}
          </label>
          {'\n'}
          <input
            className={
              'w-full h-11 px-4 rounded-xl bg-surface-container-lowest border border-[#222F43] text-on-surface placeholder:text-outline font-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'
            }
            id={'campaign-name'}
            placeholder={'Ví dụ: Mega Concert Anh Trai Vượt Ngàn Chông Gai 2025'}
            type={'text'}
            value={controller.campaignName}
            onChange={(event) => controller.setCampaignName(event.target.value)}
          />
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'space-y-space-xs'}>
          {'\n'}
          <label className={'font-label-lg font-bold text-on-surface'} htmlFor={'slot-select'}>
            {'\nVị Trí Phân Bổ Hiển Thị (Slot) '}
            <span className={'text-error'}>{'*'}</span>
            {'\n'}
          </label>
          {'\n'}
          <select
            className={
              'w-full h-11 px-4 rounded-xl bg-surface-container-lowest border border-[#222F43] text-on-surface font-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'
            }
            id={'slot-select'}
          >
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'hero_1'}>
              {'Hero Slider Trang Chủ (1920x600) - Vị trí #1'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'hero_2'}>
              {'Hero Slider Trang Chủ (1920x600) - Vị trí #2'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'hero_3'}>
              {'Hero Slider Trang Chủ (1920x600) - Vị trí #3'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'cat_music'}>
              {'Banner Danh Mục Âm Nhạc (1200x400)'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'cat_sports'}>
              {'Banner Danh Mục Thể Thao (1200x400)'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'popup_flash'}>
              {'Popup Modal Flash Sale (800x800)'}
            </option>
            {'\n'}
            <option className={'bg-surface-container-low text-on-surface'} value={'sidebar'}>
              {'Banner Sidebar Cạnh Phải Trang Đặt Vé'}
            </option>
            {'\n'}
          </select>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'space-y-space-xs'}>
          {'\n'}
          <label className={'font-label-lg font-bold text-on-surface'} htmlFor={'target-url'}>
            {'\nĐường Dẫn Liên Kết Đích (Target CTA URL) '}
            <span className={'text-error'}>{'*'}</span>
            {'\n'}
          </label>
          {'\n'}
          <div className={'relative'}>
            {'\n'}
            <span
              className={
                'absolute left-3 top-3 max-w-[120px] truncate text-on-surface-variant font-label-md font-mono select-none'
              }
              title={window.location.origin}
            >
              {window.location.origin}
            </span>
            {'\n'}
            <input
              className={
                'w-full h-11 pl-36 pr-4 rounded-xl bg-surface-container-lowest border border-[#222F43] text-on-surface font-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary'
              }
              id={'target-url'}
              placeholder={'/su-kien/ten-su-kien-chi-tiet'}
              type={'text'}
              defaultValue={'/su-kien/anh-trai-vuot-ngan-chong-gai'}
            />
            {'\n'}
          </div>
          {'\n'}
          <p className={'font-body-sm text-on-surface-variant'}>
            {'Hỗ trợ gắn thêm tham số UTM tracking tự động: '}
            <code className={'text-primary font-mono text-label-sm'}>
              {'?utm_source=hero_banner&utm_campaign=atvncg'}
            </code>
          </p>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'grid grid-cols-1 sm:grid-cols-2 gap-space-md'}>
          {'\n'}
          <div className={'space-y-space-xs'}>
            {'\n'}
            <label className={'font-label-lg font-bold text-on-surface'} htmlFor={'start-date'}>
              {'\nNgày Giờ Bắt Đầu '}
              <span className={'text-error'}>{'*'}</span>
              {'\n'}
            </label>
            {'\n'}
            <input
              className={
                'w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-[#222F43] text-on-surface font-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]'
              }
              id={'start-date'}
              type={'datetime-local'}
              defaultValue={'2025-04-01T08:00'}
            />
            {'\n'}
          </div>
          {'\n'}
          <div className={'space-y-space-xs'}>
            {'\n'}
            <label className={'font-label-lg font-bold text-on-surface'} htmlFor={'end-date'}>
              {'\nNgày Giờ Kết Thúc '}
              <span className={'text-error'}>{'*'}</span>
              {'\n'}
            </label>
            {'\n'}
            <input
              className={
                'w-full h-11 px-3 rounded-xl bg-surface-container-lowest border border-[#222F43] text-on-surface font-body-md focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary [color-scheme:dark]'
              }
              id={'end-date'}
              type={'datetime-local'}
              defaultValue={'2025-04-16T23:59'}
            />
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div
          className={
            'p-space-md rounded-xl bg-surface-container-lowest border border-[#222F43] space-y-space-sm'
          }
        >
          {'\n'}
          <p className={'font-label-lg font-bold text-on-surface'}>{'Tùy Chọn Phân Phối Nâng Cao'}</p>
          {'\n'}
          <div className={'space-y-2'}>
            {'\n'}
            <label className={'flex items-center gap-3 cursor-pointer'}>
              {'\n'}
              <input
                defaultChecked={true}
                className={
                  'w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container-low border-[#222F43]'
                }
                type={'checkbox'}
              />
              {'\n'}
              <span className={'font-body-md text-on-surface'}>
                {'Mở liên kết trong tab mới (Target: _blank)'}
              </span>
              {'\n'}
            </label>
            {'\n'}
            <label className={'flex items-center gap-3 cursor-pointer'}>
              {'\n'}
              <input
                defaultChecked={true}
                className={
                  'w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container-low border-[#222F43]'
                }
                type={'checkbox'}
              />
              {'\n'}
              <span className={'font-body-md text-on-surface'}>
                {'Bật bộ đếm phân tích lượt Click & Chuyển đổi Real-time'}
              </span>
              {'\n'}
            </label>
            {'\n'}
            <label className={'flex items-center gap-3 cursor-pointer'}>
              {'\n'}
              <input
                className={
                  'w-4 h-4 rounded text-primary focus:ring-primary bg-surface-container-low border-[#222F43]'
                }
                type={'checkbox'}
              />
              {'\n'}
              <span className={'font-body-md text-on-surface'}>
                {'Chỉ hiển thị cho người dùng ứng dụng di động (Mobile App First)'}
              </span>
              {'\n'}
            </label>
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
          'p-space-md bg-surface-container-low border-t border-[#222F43] shadow-md flex items-center justify-between gap-space-sm'
        }
      >
        {'\n'}
        <Button
          className={
            'px-5 py-2.5 rounded-xl bg-surface-variant border border-[#222F43] text-on-surface hover:bg-surface-container-high transition-colors font-label-lg font-semibold'
          }
          id={'btn-save-draft'}
          type={'button'}
          onClick={controller.saveDraft}
        >
          {'\nLưu Bản Nháp\n'}
        </Button>
        {'\n'}
        <div className={'flex items-center gap-space-sm'}>
          {'\n'}
          <Button
            className={
              'px-4 py-2.5 rounded-xl text-on-surface-variant hover:text-on-surface font-label-lg font-semibold transition-colors'
            }
            id={'btn-cancel-drawer'}
            type={'button'}
            onClick={controller.closeDrawer}
          >
            {'\nHủy Bỏ\n'}
          </Button>
          {'\n'}
          <Button
            className={
              'px-6 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-fixed-dim hover:text-[#001a42] transition-all font-label-lg font-bold shadow-md hover:shadow-lg shadow-primary/20'
            }
            id={'btn-publish-banner'}
            type={'button'}
            onClick={controller.publishBanner}
          >
            {'\nLưu & Xuất Bản Ngay\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
