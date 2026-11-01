import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import EventCard from '../../components/common/EventCard.jsx';
import { replaceClasses } from '../../utils/classes.js';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import BannerDrawer from './BannerDrawer.jsx';
import BannerToast from './BannerToast.jsx';
import PlacementSlotsTable from './PlacementSlotsTable.jsx';
import useBanners from '../../hooks/useBanners.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/quan_ly_banner.css?inline';

export default function BannerManagementPage() {
  const controller = useBanners();
  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        {'\n'}
        <Header variant="quan_ly_banner" />
        {'\n'}
        <Sidebar variant="quan_ly_banner" />
        {'\n'}
        <main className={'w-full pt-16 lg:pl-64 bg-background min-h-screen'}>
          {'\n'}
          <div className={'flex flex-col w-full'}>
            {'\n'}
            <div className={'p-margin-sm lg:p-margin space-y-space-lg'}>
              {'\n'}
              {'\n'}
              <div className={'flex flex-col xl:flex-row xl:items-center justify-between gap-space-md'}>
                {'\n'}
                <div>
                  {'\n'}
                  <div className={'flex items-center gap-space-xs mb-1'}>
                    {'\n'}
                    <span
                      className={
                        'px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-label-sm uppercase font-bold tracking-wider'
                      }
                    >
                      {'Hệ Thống Phân Phối Banner'}
                    </span>
                    {'\n'}
                    <span className={'w-1.5 h-1.5 rounded-full bg-outline-variant'}></span>
                    {'\n'}
                    <span className={'font-label-sm text-on-surface-variant font-medium'}>
                      {'Bản xem trước giao diện'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <h1 className={'font-headline-lg text-on-surface tracking-tight font-extrabold'}>
                    {'Quản Lý Banner Quảng Cáo & Khuyến Mãi'}
                  </h1>
                  {'\n'}
                  <p className={'font-body-md text-on-surface-variant mt-0.5'}>
                    {
                      'Quản lý các vị trí banner trong giao diện demo. Dữ liệu minh họa, chưa được lưu hoặc phân phối từ máy chủ.'
                    }
                  </p>
                  {'\n'}
                </div>
                {'\n'}
                <div className={'flex flex-wrap items-center gap-space-sm'}>
                  {'\n'}
                  <Button
                    className={
                      'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low border border-[#222F43] text-on-surface hover:bg-surface-container-high transition-colors font-label-lg font-semibold shadow-sm'
                    }
                    type={'button'}
                    disabled
                    title={'Báo cáo cần dữ liệu Backend'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px] text-primary'}>
                      {'analytics'}
                    </Icon>
                    {'\n'}
                    <span>{'Báo cáo CTR chi tiết'}</span>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-lg font-bold shadow-lg shadow-primary/20 hover:bg-primary-fixed-dim hover:text-[#001a42] transition-all duration-200'
                    }
                    id={'btn-open-drawer'}
                    type={'button'}
                    onClick={() => controller.openDrawer(false)}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'add_circle'}</Icon>
                    {'\n'}
                    <span>{'+ Thêm Banner Mới'}</span>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-sm leading-6 text-amber-100" role="note">
                Các banner và chỉ số bên dưới chỉ minh họa bố cục quản lý. Chỉnh sửa trong drawer chưa
                được lưu; xuất bản, xem trước và xóa cần Backend.
              </p>
              {'\n'}
              {'\n'}
              <div className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md'}>
                {'\n'}
                <div
                  className={
                    'p-space-md rounded-xl bg-surface-container-low border border-[#222F43] shadow-md flex items-center justify-between'
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    <p className={'font-label-md text-on-surface-variant'}>{'Tổng Lượt Hiển Thị (30N)'}</p>
                    {'\n'}
                    <p className={'font-headline-md text-on-surface font-extrabold mt-1'}>{'1.842.500'}</p>
                    {'\n'}
                    <span
                      className={'inline-flex items-center gap-1 font-label-sm text-primary font-bold mt-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px]'}>{'trending_up'}</Icon>
                      {' +14.6% so kỳ trước\n'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center'
                    }
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[26px]'}>{'visibility'}</Icon>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
                <div
                  className={
                    'p-space-md rounded-xl bg-surface-container-low border border-[#222F43] shadow-md flex items-center justify-between'
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    <p className={'font-label-md text-on-surface-variant'}>{'Tổng Lượt Click Điều Hướng'}</p>
                    {'\n'}
                    <p className={'font-headline-md text-on-surface font-extrabold mt-1'}>{'214.930'}</p>
                    {'\n'}
                    <span
                      className={'inline-flex items-center gap-1 font-label-sm text-tertiary font-bold mt-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px]'}>{'ads_click'}</Icon>
                      {' CTR trung bình 11.6%\n'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'w-12 h-12 rounded-xl bg-[#52140a]/40 border border-[#8b1a00]/30 text-secondary flex items-center justify-center'
                    }
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[26px]'}>{'touch_app'}</Icon>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
                <div
                  className={
                    'p-space-md rounded-xl bg-surface-container-low border border-[#222F43] shadow-md flex items-center justify-between'
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    <p className={'font-label-md text-on-surface-variant'}>{'Vị Trí Đang Kích Hoạt'}</p>
                    {'\n'}
                    <p className={'font-headline-md text-on-surface font-extrabold mt-1'}>
                      {'9 / 12 Vị Trí'}
                    </p>
                    {'\n'}
                    <span
                      className={
                        'inline-flex items-center gap-1 font-label-sm text-on-surface-variant font-medium mt-1'
                      }
                    >
                      {'\n75% lưu lượng được khai thác\n'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'w-12 h-12 rounded-xl bg-tertiary-container/40 border border-tertiary/20 text-tertiary flex items-center justify-center'
                    }
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[26px]'}>{'view_carousel'}</Icon>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
                <div
                  className={
                    'p-space-md rounded-xl bg-surface-container-low border border-[#222F43] shadow-md flex items-center justify-between'
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    <p className={'font-label-md text-on-surface-variant'}>{'Chiến Dịch Lên Lịch Sắp Tới'}</p>
                    {'\n'}
                    <p className={'font-headline-md text-on-surface font-extrabold mt-1'}>
                      {'03 Chiến Dịch'}
                    </p>
                    {'\n'}
                    <span
                      className={'inline-flex items-center gap-1 font-label-sm text-secondary font-bold mt-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px]'}>{'schedule'}</Icon>
                      {' Sắp chạy lúc 20:00\n'}
                    </span>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'w-12 h-12 rounded-xl bg-error-container/40 border border-error/30 text-error flex items-center justify-center'
                    }
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[26px]'}>{'pending_actions'}</Icon>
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
                  'p-space-md rounded-xl bg-surface-container-low border border-[#222F43] shadow-md flex flex-col md:flex-row md:items-center justify-between gap-space-md'
                }
              >
                {'\n'}
                {'\n'}
                <div
                  className={'flex items-center gap-2 overflow-x-auto pb-1 md:pb-0'}
                  id={'filter-container'}
                >
                  {'\n'}
                  <Button
                    data-filter={'all'}
                    onClick={() => controller.setBannerFilter('all')}
                    className={
                      controller.bannerFilter === null
                        ? 'filter-chip active shrink-0 px-4 py-1.5 rounded-full font-label-md bg-primary text-on-primary font-bold shadow-sm transition-all'
                        : controller.bannerFilter === 'all'
                          ? replaceClasses(
                              'filter-chip active shrink-0 px-4 py-1.5 rounded-full font-label-md bg-primary text-on-primary font-bold shadow-sm transition-all',
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                            )
                          : replaceClasses(
                              'filter-chip active shrink-0 px-4 py-1.5 rounded-full font-label-md bg-primary text-on-primary font-bold shadow-sm transition-all',
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                            )
                    }
                  >
                    {'\nTất cả vị trí (8)\n'}
                  </Button>
                  {'\n'}
                  <Button
                    data-filter={'hero'}
                    onClick={() => controller.setBannerFilter('hero')}
                    className={
                      controller.bannerFilter === null
                        ? 'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all'
                        : controller.bannerFilter === 'hero'
                          ? replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                            )
                          : replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                            )
                    }
                  >
                    {'\nHero Banner Trang Chủ (1920x600)\n'}
                  </Button>
                  {'\n'}
                  <Button
                    data-filter={'category'}
                    onClick={() => controller.setBannerFilter('category')}
                    className={
                      controller.bannerFilter === null
                        ? 'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all'
                        : controller.bannerFilter === 'category'
                          ? replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                            )
                          : replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                            )
                    }
                  >
                    {'\nBanner Nổi Bật Danh Mục\n'}
                  </Button>
                  {'\n'}
                  <Button
                    data-filter={'popup'}
                    onClick={() => controller.setBannerFilter('popup')}
                    className={
                      controller.bannerFilter === null
                        ? 'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all'
                        : controller.bannerFilter === 'popup'
                          ? replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                            )
                          : replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                            )
                    }
                  >
                    {'\nPopup Khuyến Mãi\n'}
                  </Button>
                  {'\n'}
                  <Button
                    data-filter={'sidebar'}
                    onClick={() => controller.setBannerFilter('sidebar')}
                    className={
                      controller.bannerFilter === null
                        ? 'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all'
                        : controller.bannerFilter === 'sidebar'
                          ? replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                            )
                          : replaceClasses(
                              'filter-chip shrink-0 px-4 py-1.5 rounded-full font-label-md bg-surface-variant/70 border border-[#222F43] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium transition-all',
                              ['bg-primary', 'text-on-primary', 'font-bold', 'active'],
                              ['bg-surface-variant/70', 'text-on-surface-variant', 'font-medium'],
                            )
                    }
                  >
                    {'\nBanner Sidebar\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
                {'\n'}
                <div className={'flex items-center gap-space-sm shrink-0'}>
                  {'\n'}
                  <div className={'relative w-full sm:w-64'}>
                    {'\n'}
                    <Icon
                      className={
                        'material-symbols-outlined absolute left-3 top-2.5 text-[20px] text-on-surface-variant'
                      }
                    >
                      {'search'}
                    </Icon>
                    {'\n'}
                    <input
                      className={
                        'w-full h-10 pl-9 pr-3 rounded-lg bg-surface-container-lowest border border-[#222F43] text-on-surface placeholder:text-outline text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary'
                      }
                      placeholder={'Tìm kiếm chiến dịch...'}
                      type={'text'}
                    />
                    {'\n'}
                  </div>
                  {'\n'}
                  <Button
                    className={
                      'p-2.5 rounded-lg bg-surface-variant/70 border border-[#222F43] hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors'
                    }
                    title={'Lọc sắp xếp'}
                    type={'button'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'sort'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <div className={'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-space-lg'}>
                {'\n'}
                {'\n'}
                <EventCard
                  className={
                    'banner-card group rounded-2xl bg-surface-container-low border border-[#222F43] shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-primary/50'
                  }
                  data-category={'hero'}
                  style={
                    controller.bannerFilter === null
                      ? {}
                      : {
                          ...{},
                          display:
                            controller.bannerFilter === 'all' || controller.bannerFilter === 'hero'
                              ? 'flex'
                              : 'none',
                        }
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    {'\n'}
                    <div
                      data-visual-tone="dark"
                      className={
                        'relative aspect-video w-full bg-surface-container-lowest overflow-hidden border-b border-[#222F43]'
                      }
                    >
                      {'\n'}
                      <img
                        alt={'Anh Trai Vượt Ngàn Chông Gai Banner'}
                        className={
                          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                        }
                        data-alt={
                          'Concert stage photography of Anh Trai Vuot Ngan Chong Gai 2025 mega music show in Ho Chi Minh City, spectacular laser lighting in royal tech blue and fiery coral orange colors, cheering audience silhouette, modern cinematic promotional concert poster style with crisp graphic overlays and professional stage depth.'
                        }
                        src={
                          'https://lh3.googleusercontent.com/aida-public/AB6AXuBjXbRjzI2Gm-Ul9hoiCCP0TzS6QomnNHyhYCGFYONyl9W7AoNeVOIRhgjD0H_3Q2hcM7bpOMJKpVU0uxezTdJqedAZCTrcs0-sFHfbrLDLGTEiWaM9vc4pcBjiEJ_EEPynm-__KuVCeJvg0r3z8d_8DoO5YdU2sTKfiVRIyY3LRZA21Fbh3ibvo4noBrASWASY4PIfJfQ3REDcrZKRMqze2P7HhiPUMK1LQqmmpORwNM_78p_fWazh'
                        }
                      />
                      {'\n'}
                      <div
                        className={
                          'absolute inset-0 bg-gradient-to-t from-[#070e1d] via-[#070e1d]/40 to-transparent'
                        }
                      ></div>
                      {'\n'}
                      {'\n'}
                      <div className={'absolute top-3 left-3 flex items-center gap-2'}>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-[#070e1d]/80 border border-primary/30 backdrop-blur-md text-primary font-label-sm font-extrabold uppercase shadow-sm'
                          }
                        >
                          {'\nHero Slider #1\n'}
                        </span>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-secondary-container/90 border border-secondary/30 text-secondary font-label-sm font-bold shadow-sm'
                          }
                        >
                          {'\nƯu Tiên Cao Nhất\n'}
                        </span>
                        {'\n'}
                      </div>
                      {'\n'}
                      {'\n'}
                      <div
                        className={
                          'absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#070e1d]/80 border border-white/10 backdrop-blur-md text-on-surface font-label-sm'
                        }
                      >
                        {'\n1920 × 600 px\n'}
                      </div>
                      {'\n'}
                      {'\n'}
                      <div className={'absolute bottom-3 left-3 right-3 text-white'}>
                        {'\n'}
                        <p className={'font-label-sm uppercase tracking-wider text-secondary font-bold'}>
                          {'Chiến dịch trọng điểm quý 2'}
                        </p>
                        {'\n'}
                        <h3
                          className={
                            'font-headline-sm font-extrabold text-on-surface line-clamp-1 drop-shadow-sm'
                          }
                        >
                          {'Live Mega Tour - Anh Trai Vượt Ngàn Chông Gai 2025'}
                        </h3>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div className={'p-space-md space-y-space-md'}>
                      {'\n'}
                      {'\n'}
                      <div
                        className={
                          'space-y-1.5 bg-surface-container-lowest/80 border border-[#222F43] p-space-sm rounded-xl'
                        }
                      >
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                            {'link'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>{'URL Đích:'}</span>
                          {'\n'}
                          <code
                            className={
                              'px-2 py-0.5 rounded bg-surface-variant/80 text-primary font-mono text-label-sm truncate max-w-[260px]'
                            }
                          >
                            {'/su-kien/anh-trai-vuot-ngan-chong-gai'}
                          </code>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                            {'date_range'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>
                            {'Lịch chạy:'}
                          </span>
                          {'\n'}
                          <span>{'01/04/2025 - 16/04/2025 (Còn 11 ngày)'}</span>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      {'\n'}
                      <div className={'grid grid-cols-3 gap-2 py-1'}>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt xem'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-on-surface mt-0.5'}>{'145.200'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt click'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-primary mt-0.5'}>{'18.640'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Tỷ lệ CTR'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-extrabold text-tertiary mt-0.5'}>{'12.8%'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      {'\n'}
                      <div className={'flex items-center justify-between pt-1'}>
                        {'\n'}
                        <div className={'flex items-center gap-2'}>
                          {'\n'}
                          <span className={'relative flex h-3 w-3'}>
                            {'\n'}
                            <span
                              className={
                                'animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75'
                              }
                            ></span>
                            {'\n'}
                            <span className={'relative inline-flex rounded-full h-3 w-3 bg-primary'}></span>
                            {'\n'}
                          </span>
                          {'\n'}
                          <span className={'font-label-lg font-bold text-on-surface'}>
                            {'Đang Hoạt Động'}
                          </span>
                          {'\n'}
                          <span className={'font-body-sm text-on-surface-variant'}>
                            {'(Tự động xoay sau 5s)'}
                          </span>
                          {'\n'}
                        </div>
                        {'\n'}
                        {'\n'}
                        <label className={'relative inline-flex items-center cursor-pointer'}>
                          {'\n'}
                          <input defaultChecked={true} className={'sr-only peer'} type={'checkbox'} disabled aria-label="Trạng thái banner minh họa" />
                          {'\n'}
                          <div
                            className={
                              "w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#002e6a] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-[#002e6a] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                            }
                          ></div>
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
                      'p-space-md pt-0 flex items-center justify-between gap-2 border-t border-[#222F43]/60 mt-3 pt-3'
                    }
                  >
                    {'\n'}
                    <div className={'flex items-center gap-2'}>
                      {'\n'}
                      <Button
                        className={
                          'btn-edit-action inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        onClick={() =>
                          controller.openDrawer(true, 'Live Mega Tour - Anh Trai Vượt Ngàn Chông Gai 2025')
                        }
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'edit'}</Icon>
                        {'\n'}
                        <span>{'Chỉnh Sửa'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                      <Button
                        className={
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        disabled
                        title={'Xem trước cần dữ liệu banner đã lưu'}
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'open_in_new'}</Icon>
                        {'\n'}
                        <span>{'Xem Trước'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                    </div>
                    {'\n'}
                    <Button
                      className={
                        'p-1.5 rounded-lg text-error hover:bg-error-container/30 hover:text-error transition-colors'
                      }
                      title={'Xóa banner'}
                      type={'button'}
                      disabled
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[20px]'}>{'delete'}</Icon>
                      {'\n'}
                    </Button>
                    {'\n'}
                  </div>
                  {'\n'}
                </EventCard>
                {'\n'}
                {'\n'}
                <EventCard
                  className={
                    'banner-card group rounded-2xl bg-surface-container-low border border-[#222F43] shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-primary/50'
                  }
                  data-category={'hero'}
                  style={
                    controller.bannerFilter === null
                      ? {}
                      : {
                          ...{},
                          display:
                            controller.bannerFilter === 'all' || controller.bannerFilter === 'hero'
                              ? 'flex'
                              : 'none',
                        }
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    {'\n'}
                    <div
                      data-visual-tone="dark"
                      className={
                        'relative aspect-video w-full bg-surface-container-lowest overflow-hidden border-b border-[#222F43]'
                      }
                    >
                      {'\n'}
                      <img
                        alt={'Hà Anh Tuấn Sketch A Rose Banner'}
                        className={
                          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                        }
                        data-alt={
                          'Artistic concert promotional banner for Ha Anh Tuan Sketch A Rose Live Tour in Dalat Vietnam, emotional acoustic music vibe, soft ambient rose pink and deep evening indigo blue twilight hues, elegant typography layout with silhouette of the singer and acoustic stage setup.'
                        }
                        src={
                          'https://lh3.googleusercontent.com/aida-public/AB6AXuDBuvdPvorAlZ1OjdMT_WjxWM-vWTBWlPP0fM281GjXXhrTzXYj3olKv-bDZH7cX0RLizdZoddYBGaqXfQECp9sgS97og24nYNfX6bH-TZLUvV5kYHwSmpOD-1K0PXr4wIMQjPiThJprR4DQLpmSnTzTlGilLR0clgixKTs7aMWqcZC9IE3LFGNUugz2TYQPZ5WJaQTOnVTT_Wjr1znbi84vNwBK1xAHSpPCV20pAsrVikmYw5uM53P'
                        }
                      />
                      {'\n'}
                      <div
                        className={
                          'absolute inset-0 bg-gradient-to-t from-[#070e1d] via-[#070e1d]/40 to-transparent'
                        }
                      ></div>
                      {'\n'}
                      <div className={'absolute top-3 left-3 flex items-center gap-2'}>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-[#070e1d]/80 border border-primary/30 backdrop-blur-md text-primary font-label-sm font-extrabold uppercase shadow-sm'
                          }
                        >
                          {'\nHero Slider #2\n'}
                        </span>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-surface-variant/90 border border-white/10 text-on-surface-variant font-label-sm font-bold shadow-sm'
                          }
                        >
                          {'\nThứ Tự: #2\n'}
                        </span>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div
                        className={
                          'absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#070e1d]/80 border border-white/10 backdrop-blur-md text-on-surface font-label-sm'
                        }
                      >
                        {'\n1920 × 600 px\n'}
                      </div>
                      {'\n'}
                      <div className={'absolute bottom-3 left-3 right-3 text-white'}>
                        {'\n'}
                        <p className={'font-label-sm uppercase tracking-wider text-secondary font-bold'}>
                          {'Cháy vé trong 12 phút mở bán'}
                        </p>
                        {'\n'}
                        <h3
                          className={
                            'font-headline-sm font-extrabold text-on-surface line-clamp-1 drop-shadow-sm'
                          }
                        >
                          {'Hà Anh Tuấn - Sketch A Rose Tour 2025'}
                        </h3>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div className={'p-space-md space-y-space-md'}>
                      {'\n'}
                      <div
                        className={
                          'space-y-1.5 bg-surface-container-lowest/80 border border-[#222F43] p-space-sm rounded-xl'
                        }
                      >
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                            {'link'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>{'URL Đích:'}</span>
                          {'\n'}
                          <code
                            className={
                              'px-2 py-0.5 rounded bg-surface-variant/80 text-primary font-mono text-label-sm truncate max-w-[260px]'
                            }
                          >
                            {'/su-kien/ha-anh-tuan-sketch-a-rose'}
                          </code>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                            {'date_range'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>
                            {'Lịch chạy:'}
                          </span>
                          {'\n'}
                          <span>{'20/03/2025 - 28/04/2025 (Còn 23 ngày)'}</span>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'grid grid-cols-3 gap-2 py-1'}>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt xem'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-on-surface mt-0.5'}>{'98.400'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt click'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-primary mt-0.5'}>{'10.036'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Tỷ lệ CTR'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-extrabold text-tertiary mt-0.5'}>{'10.2%'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'flex items-center justify-between pt-1'}>
                        {'\n'}
                        <div className={'flex items-center gap-2'}>
                          {'\n'}
                          <span className={'w-3 h-3 rounded-full bg-primary'}></span>
                          {'\n'}
                          <span className={'font-label-lg font-bold text-on-surface'}>
                            {'Đang Hoạt Động'}
                          </span>
                          {'\n'}
                          <span className={'font-body-sm text-on-surface-variant'}>
                            {'(Xoay vòng bình thường)'}
                          </span>
                          {'\n'}
                        </div>
                        {'\n'}
                        <label className={'relative inline-flex items-center cursor-pointer'}>
                          {'\n'}
                          <input defaultChecked={true} className={'sr-only peer'} type={'checkbox'} disabled aria-label="Trạng thái banner minh họa" />
                          {'\n'}
                          <div
                            className={
                              "w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#002e6a] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-[#002e6a] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                            }
                          ></div>
                          {'\n'}
                        </label>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'p-space-md pt-0 flex items-center justify-between gap-2 border-t border-[#222F43]/60 mt-3 pt-3'
                    }
                  >
                    {'\n'}
                    <div className={'flex items-center gap-2'}>
                      {'\n'}
                      <Button
                        className={
                          'btn-edit-action inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        onClick={() => controller.openDrawer(true, 'Hà Anh Tuấn - Sketch A Rose Tour 2025')}
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'edit'}</Icon>
                        {'\n'}
                        <span>{'Chỉnh Sửa'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                      <Button
                        className={
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        disabled
                        title={'Xem trước cần dữ liệu banner đã lưu'}
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'open_in_new'}</Icon>
                        {'\n'}
                        <span>{'Xem Trước'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                    </div>
                    {'\n'}
                    <Button
                      className={
                        'p-1.5 rounded-lg text-error hover:bg-error-container/30 hover:text-error transition-colors'
                      }
                      title={'Xóa banner'}
                      type={'button'}
                      disabled
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[20px]'}>{'delete'}</Icon>
                      {'\n'}
                    </Button>
                    {'\n'}
                  </div>
                  {'\n'}
                </EventCard>
                {'\n'}
                {'\n'}
                <EventCard
                  className={
                    'banner-card group rounded-2xl bg-surface-container-low border border-[#222F43] shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-primary/50'
                  }
                  data-category={'category'}
                  style={
                    controller.bannerFilter === null
                      ? {}
                      : {
                          ...{},
                          display:
                            controller.bannerFilter === 'all' || controller.bannerFilter === 'category'
                              ? 'flex'
                              : 'none',
                        }
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    {'\n'}
                    <div
                      data-visual-tone="dark"
                      className={
                        'relative aspect-video w-full bg-surface-container-lowest overflow-hidden border-b border-[#222F43]'
                      }
                    >
                      {'\n'}
                      <img
                        alt={'V-League 2025 Banner'}
                        className={
                          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                        }
                        data-alt={
                          'Dynamic sports promotional banner for Vietnam national football championship V-League 2025, action shot of professional football player striking a match ball under modern stadium floodlights, green turf, vibrant energetic graphics in primary blue and gold accents, crisp ticket booking call-to-action typography.'
                        }
                        src={
                          'https://lh3.googleusercontent.com/aida-public/AB6AXuDp-KSj7Usb6EK_0vsRv3X0MLoM0Hyh8d6ZvPA3HlrnRKoLcxiB5CL0ZRRiB1xnXakCbfYERN_PCBhI_N4u0CU-mSVzCKiNCHqFHrPbk8H7XBx9cp1axpoahuJnnycYb-Jz4JiIPAWJFPhKvi4LDXjMSZzm0fYWAfLopbHsWutJPqSTVD4S9HLnuQdaRKF40xeBJSE2jA_wR_67ZzaNVrv6flUwJ4RwfC-gJvO6QB2zJp0hcQp9oyKi'
                        }
                      />
                      {'\n'}
                      <div
                        className={
                          'absolute inset-0 bg-gradient-to-t from-[#070e1d] via-[#070e1d]/40 to-transparent'
                        }
                      ></div>
                      {'\n'}
                      <div className={'absolute top-3 left-3 flex items-center gap-2'}>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-[#070e1d]/80 border border-tertiary/30 backdrop-blur-md text-tertiary font-label-sm font-extrabold uppercase shadow-sm'
                          }
                        >
                          {'\nDanh Mục Thể Thao\n'}
                        </span>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-tertiary-container/90 border border-tertiary/20 text-on-tertiary-container font-label-sm font-bold shadow-sm'
                          }
                        >
                          {'\nSlot Header\n'}
                        </span>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div
                        className={
                          'absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#070e1d]/80 border border-white/10 backdrop-blur-md text-on-surface font-label-sm'
                        }
                      >
                        {'\n1200 × 400 px\n'}
                      </div>
                      {'\n'}
                      <div className={'absolute bottom-3 left-3 right-3 text-white'}>
                        {'\n'}
                        <p className={'font-label-sm uppercase tracking-wider text-primary font-bold'}>
                          {'Vòng đấu tranh cúp vô địch'}
                        </p>
                        {'\n'}
                        <h3
                          className={
                            'font-headline-sm font-extrabold text-on-surface line-clamp-1 drop-shadow-sm'
                          }
                        >
                          {'Giải Bóng Đá Chuyên Nghiệp V-League 2025'}
                        </h3>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div className={'p-space-md space-y-space-md'}>
                      {'\n'}
                      <div
                        className={
                          'space-y-1.5 bg-surface-container-lowest/80 border border-[#222F43] p-space-sm rounded-xl'
                        }
                      >
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                            {'link'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>{'URL Đích:'}</span>
                          {'\n'}
                          <code
                            className={
                              'px-2 py-0.5 rounded bg-surface-variant/80 text-primary font-mono text-label-sm truncate max-w-[260px]'
                            }
                          >
                            {'/the-thao/v-league-mua-giai-2025'}
                          </code>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                            {'date_range'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>
                            {'Lịch chạy:'}
                          </span>
                          {'\n'}
                          <span>{'15/02/2025 - 30/06/2025 (Dài hạn)'}</span>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'grid grid-cols-3 gap-2 py-1'}>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt xem'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-on-surface mt-0.5'}>{'62.800'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt click'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-primary mt-0.5'}>{'5.210'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Tỷ lệ CTR'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-extrabold text-tertiary mt-0.5'}>{'8.3%'}</p>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'flex items-center justify-between pt-1'}>
                        {'\n'}
                        <div className={'flex items-center gap-2'}>
                          {'\n'}
                          <span className={'w-3 h-3 rounded-full bg-primary'}></span>
                          {'\n'}
                          <span className={'font-label-lg font-bold text-on-surface'}>
                            {'Đang Hoạt Động'}
                          </span>
                          {'\n'}
                          <span className={'font-body-sm text-on-surface-variant'}>
                            {'(Cố định trang chủ danh mục)'}
                          </span>
                          {'\n'}
                        </div>
                        {'\n'}
                        <label className={'relative inline-flex items-center cursor-pointer'}>
                          {'\n'}
                          <input defaultChecked={true} className={'sr-only peer'} type={'checkbox'} disabled aria-label="Trạng thái banner minh họa" />
                          {'\n'}
                          <div
                            className={
                              "w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#002e6a] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-[#002e6a] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"
                            }
                          ></div>
                          {'\n'}
                        </label>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'p-space-md pt-0 flex items-center justify-between gap-2 border-t border-[#222F43]/60 mt-3 pt-3'
                    }
                  >
                    {'\n'}
                    <div className={'flex items-center gap-2'}>
                      {'\n'}
                      <Button
                        className={
                          'btn-edit-action inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        onClick={() =>
                          controller.openDrawer(true, 'Giải Bóng Đá Chuyên Nghiệp V-League 2025')
                        }
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'edit'}</Icon>
                        {'\n'}
                        <span>{'Chỉnh Sửa'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                      <Button
                        className={
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        disabled
                        title={'Xem trước cần dữ liệu banner đã lưu'}
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'open_in_new'}</Icon>
                        {'\n'}
                        <span>{'Xem Trước'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                    </div>
                    {'\n'}
                    <Button
                      className={
                        'p-1.5 rounded-lg text-error hover:bg-error-container/30 hover:text-error transition-colors'
                      }
                      title={'Xóa banner'}
                      type={'button'}
                      disabled
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[20px]'}>{'delete'}</Icon>
                      {'\n'}
                    </Button>
                    {'\n'}
                  </div>
                  {'\n'}
                </EventCard>
                {'\n'}
                {'\n'}
                <EventCard
                  className={
                    'banner-card group rounded-2xl bg-surface-container-low border border-[#222F43] shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300 hover:border-primary/50'
                  }
                  data-category={'popup'}
                  style={
                    controller.bannerFilter === null
                      ? {}
                      : {
                          ...{},
                          display:
                            controller.bannerFilter === 'all' || controller.bannerFilter === 'popup'
                              ? 'flex'
                              : 'none',
                        }
                  }
                >
                  {'\n'}
                  <div>
                    {'\n'}
                    {'\n'}
                    <div
                      data-visual-tone="dark"
                      className={
                        'relative aspect-video w-full bg-surface-container-lowest overflow-hidden border-b border-[#222F43]'
                      }
                    >
                      {'\n'}
                      <img
                        alt={'Popup Flash Sale Banner'}
                        className={
                          'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                        }
                        data-alt={
                          'Vibrant 3D promotional popup artwork for Flash Sale Golden Hour, glowing neon typography Giảm 15% vé sớm, floating digital ticket vouchers with sparkles and confetti in bright energetic orange and neon blue, high urgency modern marketing banner design.'
                        }
                        src={
                          'https://lh3.googleusercontent.com/aida-public/AB6AXuB_1kMC647h6RBYPf3GuktkxIj5tbkfNE9Ie3zuXIpI__tjh80ajUqJw8QkVntxrBb71ogiZxvAdNwC23elDOZ9FUSewgPwtwWJ5FalbB_mRoXc5H35BSRyzRWYI15E39b_ljKTvsrgTQypTgl5R9lATm2w2SDZg6iQ4Ck61y8E7G7CB2rUd02ZOiGz7526UDNY9CBAMglP3FJOM_IVh_4VnTEg1eBw-g4gsZd7mvIJw5rXvGx_RbwR'
                        }
                      />
                      {'\n'}
                      <div
                        className={
                          'absolute inset-0 bg-gradient-to-t from-[#070e1d] via-[#070e1d]/40 to-transparent'
                        }
                      ></div>
                      {'\n'}
                      <div className={'absolute top-3 left-3 flex items-center gap-2'}>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-[#52140a]/90 border border-secondary/30 text-secondary font-label-sm font-extrabold uppercase shadow-sm'
                          }
                        >
                          {'\nPopup Modal Khuyến Mãi\n'}
                        </span>
                        {'\n'}
                        <span
                          className={
                            'px-2.5 py-1 rounded-full bg-[#070e1d]/80 border border-secondary/30 backdrop-blur-md text-secondary font-label-sm font-bold shadow-sm'
                          }
                        >
                          {'\nFlash Sale\n'}
                        </span>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div
                        className={
                          'absolute top-3 right-3 px-2 py-0.5 rounded-md bg-[#070e1d]/80 border border-white/10 backdrop-blur-md text-on-surface font-label-sm'
                        }
                      >
                        {'\n800 × 800 px (Vuông)\n'}
                      </div>
                      {'\n'}
                      <div className={'absolute bottom-3 left-3 right-3 text-white'}>
                        {'\n'}
                        <p className={'font-label-sm uppercase tracking-wider text-secondary font-bold'}>
                          {'Giờ vàng săn deal số lượng giới hạn'}
                        </p>
                        {'\n'}
                        <h3
                          className={
                            'font-headline-sm font-extrabold text-on-surface line-clamp-1 drop-shadow-sm'
                          }
                        >
                          {'Popup Flash Sale - Giảm 15% Vé Sớm Toàn Sàn'}
                        </h3>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                    {'\n'}
                    <div className={'p-space-md space-y-space-md'}>
                      {'\n'}
                      <div
                        className={
                          'space-y-1.5 bg-surface-container-lowest/80 border border-[#222F43] p-space-sm rounded-xl'
                        }
                      >
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                            {'link'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>{'URL Đích:'}</span>
                          {'\n'}
                          <code
                            className={
                              'px-2 py-0.5 rounded bg-surface-variant/80 text-primary font-mono text-label-sm truncate max-w-[260px]'
                            }
                          >
                            {'/khuyen-mai/flash-sale-gio-vang'}
                          </code>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div className={'flex items-center gap-2 text-on-surface-variant font-body-sm'}>
                          {'\n'}
                          <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                            {'alarm'}
                          </Icon>
                          {'\n'}
                          <span className={'font-label-md text-on-surface font-semibold'}>
                            {'Lịch hẹn giờ:'}
                          </span>
                          {'\n'}
                          <span className={'text-secondary font-semibold'}>
                            {'Bắt đầu 20:00 tối nay (05/04/2025)'}
                          </span>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'grid grid-cols-3 gap-2 py-1'}>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt xem'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-on-surface-variant mt-0.5'}>
                            {'--'}
                          </p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Lượt click'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-bold text-on-surface-variant mt-0.5'}>
                            {'--'}
                          </p>
                          {'\n'}
                        </div>
                        {'\n'}
                        <div
                          className={
                            'p-2.5 rounded-lg bg-surface-variant/60 border border-[#222F43]/60 text-center'
                          }
                        >
                          {'\n'}
                          <p className={'font-label-sm text-on-surface-variant'}>{'Tỷ lệ CTR'}</p>
                          {'\n'}
                          <p className={'font-headline-sm font-extrabold text-tertiary mt-0.5'}>
                            {'Dự kiến 18%'}
                          </p>
                          {'\n'}
                        </div>
                        {'\n'}
                      </div>
                      {'\n'}
                      <div className={'flex items-center justify-between pt-1'}>
                        {'\n'}
                        <div className={'flex items-center gap-2'}>
                          {'\n'}
                          <span className={'w-3 h-3 rounded-full bg-secondary'}></span>
                          {'\n'}
                          <span className={'font-label-lg font-bold text-secondary'}>
                            {'Đã Lên Lịch Hẹn Giờ'}
                          </span>
                          {'\n'}
                          <span className={'font-body-sm text-on-surface-variant'}>{'(Còn 2h 45m)'}</span>
                          {'\n'}
                        </div>
                        {'\n'}
                        <label className={'relative inline-flex items-center cursor-pointer'}>
                          {'\n'}
                          <input defaultChecked={true} className={'sr-only peer'} type={'checkbox'} disabled aria-label="Trạng thái banner minh họa" />
                          {'\n'}
                          <div
                            className={
                              "w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-[#3d0600] after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-[#3d0600] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"
                            }
                          ></div>
                          {'\n'}
                        </label>
                        {'\n'}
                      </div>
                      {'\n'}
                    </div>
                    {'\n'}
                  </div>
                  {'\n'}
                  <div
                    className={
                      'p-space-md pt-0 flex items-center justify-between gap-2 border-t border-[#222F43]/60 mt-3 pt-3'
                    }
                  >
                    {'\n'}
                    <div className={'flex items-center gap-2'}>
                      {'\n'}
                      <Button
                        className={
                          'btn-edit-action inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        onClick={() =>
                          controller.openDrawer(true, 'Popup Flash Sale - Giảm 15% Vé Sớm Toàn Sàn')
                        }
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'edit'}</Icon>
                        {'\n'}
                        <span>{'Chỉnh Sửa'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                      <Button
                        className={
                          'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-variant hover:bg-surface-container-high text-on-surface font-label-md font-semibold transition-colors'
                        }
                        type={'button'}
                        disabled
                        title={'Xem trước cần dữ liệu banner đã lưu'}
                      >
                        {'\n'}
                        <Icon className={'material-symbols-outlined text-[18px]'}>{'open_in_new'}</Icon>
                        {'\n'}
                        <span>{'Xem Trước'}</span>
                        {'\n'}
                      </Button>
                      {'\n'}
                    </div>
                    {'\n'}
                    <Button
                      className={
                        'p-1.5 rounded-lg text-error hover:bg-error-container/30 hover:text-error transition-colors'
                      }
                      title={'Xóa banner'}
                      type={'button'}
                      disabled
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[20px]'}>{'delete'}</Icon>
                      {'\n'}
                    </Button>
                    {'\n'}
                  </div>
                  {'\n'}
                </EventCard>
                {'\n'}
              </div>
              {'\n'}
              {'\n'}
              <PlacementSlotsTable />
              {'\n'}
            </div>
            {'\n'}
            {'\n'}
            <div
              id={'drawer-backdrop'}
              onClick={controller.closeDrawer}
              className={replaceClasses(
                'fixed inset-0 z-50 bg-black/70 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300',
                ['opacity-0', 'pointer-events-none'],
                controller.drawerOpen
                  ? ['opacity-100', 'pointer-events-auto']
                  : ['opacity-0', 'pointer-events-none'],
              )}
            ></div>
            {'\n'}
            <BannerDrawer />
            {'\n'}
            {'\n'}
            <BannerToast />
            {'\n'}
            {'\n'}
            {'\n'}
          </div>
          {'\n'}
        </main>
        {'\n'}
      </PageControllerContext.Provider>
    </PageShell>
  );
}
