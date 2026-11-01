import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';

export default function VenueDirections() {
  return (
    <section className={'p-6 bg-[#141b2b] border border-[#334155] rounded-2xl shadow-xl space-y-4'}>
      {'\n'}
      <div className={'flex items-center gap-2 border-b border-[#334155]/60 pb-3'}>
        {'\n'}
        <Icon className={'material-symbols-outlined text-primary text-[24px]'}>{'location_on'}</Icon>
        {'\n'}
        <h2 className={'font-headline-lg text-headline-lg text-white'}>{'Địa Điểm & Hướng Dẫn Di Chuyển'}</h2>
        {'\n'}
      </div>
      {'\n'}
      <p className={'font-body-md text-body-md text-on-surface-variant'}>
        {
          '\n            Sân vận động Quốc gia Mỹ Đình nằm tại trung tâm thể thao phía Tây thủ đô, giao thông thông thoáng với nhiều bãi đỗ xe lớn.\n          '
        }
      </p>
      {'\n'}
      {'\n'}
      <div
        className={
          'w-full h-80 bg-cover bg-center rounded-xl border border-[#334155] relative flex items-end p-4 overflow-hidden'
        }
        data-location={'My Dinh National Stadium, Hanoi, Vietnam'}
        style={{
          backgroundImage:
            "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDcHcLwkZ0UApQSA5KIjeBS_9vvTMbjzpcixcO8y50qNy9WZkt3wC4ZR8GtpMMJx2xYt8I7f2IQxK7admTTV0mxm5IM6j80s8tXE4-i19rt8s4-EP2K28RNcayZxQhe_cKSoUKzTrCkEX9lFOAQfs4Ne_ebBh_RXyW0Bj03hGRcEvgCmyWKnxdrpEcAsO1pqeL-aEGreOcsVKDRrdXgPk-tdqYqZFdvEeQC_GOUgVl_BkYQcP-emcuA')",
        }}
      >
        {'\n'}
        <div
          className={
            'absolute inset-0 bg-gradient-to-t from-[#0c1322]/90 via-transparent to-transparent pointer-events-none'
          }
        ></div>
        {'\n'}
        <div
          className={
            'relative z-10 bg-[#141b2b]/95 border border-[#334155] backdrop-blur-md p-3.5 rounded-xl shadow-xl max-w-md'
          }
        >
          {'\n'}
          <p className={'font-label-lg text-label-lg font-bold text-white'}>
            {'Sân vận động Quốc gia Mỹ Đình'}
          </p>
          {'\n'}
          <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
            {'Đường Lê Đức Thọ, Phường Mỹ Đình 1, Quận Nam Từ Liêm, TP. Hà Nội'}
          </p>
          {'\n'}
          <AppLink
            className={
              'inline-flex items-center gap-1 text-primary font-label-sm text-label-sm font-bold mt-1.5 hover:underline'
            }
            href={'https://maps.google.com'}
            target={'_blank'}
          >
            {'\n                Mở trong Google Maps '}
            <Icon className={'material-symbols-outlined text-[14px]'}>{'open_in_new'}</Icon>
            {'\n'}
          </AppLink>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      <div className={'grid grid-cols-1 md:grid-cols-2 gap-3 pt-2'}>
        {'\n'}
        <div className={'p-3.5 rounded-xl bg-[#0c1322] border border-[#334155] flex items-start gap-3'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-primary text-[22px]'}>{'directions_car'}</Icon>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-md text-label-md font-bold text-white'}>{'Bãi đỗ ô tô & xe máy'}</p>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
              {'Bãi xe Quảng trường Cột cờ và Cổng B đường Tân Mỹ (Sức chứa hơn 10.000 phương tiện).'}
            </p>
            {'\n'}
          </div>
          {'\n'}
        </div>
        {'\n'}
        <div className={'p-3.5 rounded-xl bg-[#0c1322] border border-[#334155] flex items-start gap-3'}>
          {'\n'}
          <Icon className={'material-symbols-outlined text-primary text-[22px]'}>{'directions_bus'}</Icon>
          {'\n'}
          <div>
            {'\n'}
            <p className={'font-label-md text-label-md font-bold text-white'}>{'Phương tiện công cộng'}</p>
            {'\n'}
            <p className={'font-body-sm text-body-sm text-on-surface-variant'}>
              {'Các tuyến xe buýt dừng tại cửa SVĐ: Tuyến số 26, 50, 104, VinBus E01 & E03.'}
            </p>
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
