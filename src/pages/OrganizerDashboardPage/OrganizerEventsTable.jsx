import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function OrganizerEventsTable() {
  return (
    <div className={'bg-[#141b2b] border border-[#232f45] rounded-xl shadow-lg overflow-hidden'}>
      {'\n'}
      {'\n'}
      <div
        className={
          'p-space-md flex flex-col md:flex-row md:items-center justify-between gap-space-md border-b border-[#232f45]'
        }
      >
        {'\n'}
        <div className={'flex items-center gap-space-sm'}>
          {'\n'}
          <h3 className={'font-headline-sm text-headline-sm text-white font-bold'}>{'Danh Sách Sự Kiện'}</h3>
          {'\n'}
          <span
            className={
              'px-2.5 py-0.5 rounded-full bg-[#1a2438] border border-[#232f45] text-primary font-label-sm text-label-sm font-bold'
            }
          >
            {'3 Đang quản lý'}
          </span>
          {'\n'}
        </div>
        {'\n'}
        {'\n'}
        <div className={'flex flex-wrap items-center gap-space-sm'}>
          {'\n'}
          <div className={'relative w-full sm:w-64'}>
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px] text-outline absolute left-3 top-2.5'}>
              {'search'}
            </Icon>
            {'\n'}
            <input
              className={
                'w-full pl-9 pr-3 py-2 bg-[#0c1322] border border-[#232f45] rounded-lg font-body-sm text-body-sm text-white placeholder:text-outline outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all'
              }
              placeholder={'Tìm kiếm sự kiện, địa điểm...'}
              type={'text'}
            />
            {'\n'}
          </div>
          {'\n'}
          <Button
            className={
              'px-3 py-2 bg-[#1a2438] hover:bg-[#232f45] border border-[#232f45] rounded-lg text-white font-label-md text-label-md flex items-center gap-1.5 transition-colors'
            }
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px] text-primary'}>{'tune'}</Icon>
            {'\n'}
            <span>{'Bộ lọc'}</span>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div className={'w-full overflow-x-auto'}>
        {'\n'}
        <table className={'w-full text-left border-collapse'}>
          <thead>
            <tr
              className={
                'bg-[#0c1322] text-outline font-label-sm text-label-sm uppercase tracking-wider border-b border-[#232f45]'
              }
            >
              <th className={'py-3.5 px-space-md'}>{'Tên Sự Kiện'}</th>

              <th className={'py-3.5 px-space-md'}>{'Ngày Diễn Ra'}</th>

              <th className={'py-3.5 px-space-md'}>{'Địa Điểm'}</th>

              <th className={'py-3.5 px-space-md'}>{'Trạng Thái'}</th>

              <th className={'py-3.5 px-space-md'}>{'Số Vé Đã Bán'}</th>

              <th className={'py-3.5 px-space-md'}>{'Doanh Thu'}</th>

              <th className={'py-3.5 px-space-md text-right'}>{'Thao Tác'}</th>
            </tr>
          </thead>

          <tbody className={'divide-y divide-[#232f45] font-body-md text-body-md text-on-surface'}>
            <tr className={'hover:bg-[#1a2438]/80 transition-colors'}>
              <td className={'py-4 px-space-md'}>
                {'\n'}
                <div className={'flex items-center gap-3'}>
                  {'\n'}
                  <img
                    className={
                      'w-12 h-12 rounded-lg object-cover bg-surface-container shrink-0 shadow-sm border border-[#232f45]'
                    }
                    data-alt={
                      'Concert stage lights with pyrotechnics and massive audience crowd cheering Vietnamese live music festival'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuDxk8kDypfOe_OBaCdTe5n-BK3pWBg3UAw6D-QXNJ-jVK3axbztlwSMYw3RnePtMnMzaod-x-bfiKm4a8qdoBPEfHhPpgNO9_GGA6_ALu7BJP64Rhu11o0-ia0oSr5U7lyjOYC6mpgdqb__puviXl7fNjVoETJaOHb_n8GWH_aLXCYQOJ1qnK35tDLOEVQGUgJgT3fz9BdUVARnyS1YqvVZhcrikcSt1w7x3b_qNgSRKV0GWJdxPjjG'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p className={'font-label-lg text-label-lg font-bold text-white truncate'}>
                      {'Live Concert Anh Trai Vượt Ngàn Chông Gai 2025'}
                    </p>
                    {'\n'}
                    <p
                      className={'font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px] text-primary'}>
                        {'confirmation_number'}
                      </Icon>
                      {'\n'}
                      <span>
                        {'Mã sự kiện: '}
                        <span className={'font-mono text-outline'}>{'#ATVNCG-MD25'}</span>
                      </span>
                      {'\n'}
                    </p>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-label-md text-label-md text-white whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                    {'calendar_today'}
                  </Icon>
                  {'\n'}
                  <span>{'15/04/2025'}</span>
                  {'\n'}
                </div>
                {'\n'}
                <span className={'font-body-sm text-body-sm text-outline'}>{'19:30 - 23:30'}</span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-body-md text-body-md text-on-surface whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                    {'location_on'}
                  </Icon>
                  {'\n'}
                  <span>{'SVĐ Mỹ Đình, Hà Nội'}</span>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-label-sm text-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span
                    className={
                      'w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse'
                    }
                  ></span>
                  {'\n                    Đang Bán\n                  '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap'}>
                {'\n'}
                <div className={'space-y-1'}>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-white'}>
                    {'5.200 '}
                    <span className={'font-normal text-outline'}>{'/ 6.000 vé'}</span>
                  </p>
                  {'\n'}
                  <div
                    className={'w-28 bg-[#070e1d] border border-[#232f45] h-1.5 rounded-full overflow-hidden'}
                  >
                    {'\n'}
                    <div
                      className={'bg-primary-container h-full rounded-full'}
                      style={{ width: '86.6%' }}
                    ></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-space-md whitespace-nowrap font-label-lg text-label-lg font-bold text-secondary'
                }
              >
                {'\n                  3.420.000.000đ\n                '}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap text-right'}>
                {'\n'}
                <div className={'inline-flex items-center gap-1'}>
                  {'\n'}
                  <Button
                    className={'p-2 hover:bg-[#232f45] rounded-lg text-primary transition-colors'}
                    title={'Soát vé & Check-in'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'qr_code_scanner'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'p-2 hover:bg-[#232f45] rounded-lg text-on-surface-variant hover:text-white transition-colors'
                    }
                    title={'Chỉnh sửa'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'edit'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'p-2 hover:bg-[#232f45] rounded-lg text-on-surface-variant hover:text-white transition-colors'
                    }
                    title={'Báo cáo chi tiết'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'monitoring'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </td>
            </tr>

            <tr className={'hover:bg-[#1a2438]/80 transition-colors'}>
              <td className={'py-4 px-space-md'}>
                {'\n'}
                <div className={'flex items-center gap-3'}>
                  {'\n'}
                  <img
                    className={
                      'w-12 h-12 rounded-lg object-cover bg-surface-container shrink-0 shadow-sm border border-[#232f45]'
                    }
                    data-alt={
                      'Cozy intimate indie concert acoustic guitar performance neon ambient stage Saigon theater'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuDc2ZkcdLtjzkxvrriMPP85R4BNzl_yFVoi4AOHoxJJGPpOttTxEO-RgHEobfgWYWHwoKX9w3OoqmDTs8pC6cXU-6pPykNZzLSqlNujVFWg4G0U72idJTLD2WYxdyxCoqzpQITms2KdC6pzIzpBmm1YCmyCZ-CVXouS1oHHTaCP5LA-I5DvOJ6WIyUaC99iLZC3PTzXtDIlMMlkDj82PrTk5hnbqpalp9AtACyXN5sebBabSINXLRId'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p className={'font-label-lg text-label-lg font-bold text-white truncate'}>
                      {'Đêm Nhạc Indie Sài Gòn Lofi: Những Kẻ Mộng Mơ'}
                    </p>
                    {'\n'}
                    <p
                      className={'font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px] text-primary'}>
                        {'confirmation_number'}
                      </Icon>
                      {'\n'}
                      <span>
                        {'Mã sự kiện: '}
                        <span className={'font-mono text-outline'}>{'#INDIE-SGN25'}</span>
                      </span>
                      {'\n'}
                    </p>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-label-md text-label-md text-white whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                    {'calendar_today'}
                  </Icon>
                  {'\n'}
                  <span>{'28/04/2025'}</span>
                  {'\n'}
                </div>
                {'\n'}
                <span className={'font-body-sm text-body-sm text-outline'}>{'20:00 - 22:30'}</span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-body-md text-body-md text-on-surface whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                    {'location_on'}
                  </Icon>
                  {'\n'}
                  <span>{'Nhà Hát Cung Đình, TP.HCM'}</span>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-label-sm text-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span
                    className={
                      'w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399] animate-pulse'
                    }
                  ></span>
                  {'\n                    Đang Bán\n                  '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap'}>
                {'\n'}
                <div className={'space-y-1'}>
                  {'\n'}
                  <p className={'font-label-md text-label-md font-bold text-white'}>
                    {'1.800 '}
                    <span className={'font-normal text-outline'}>{'/ 2.000 vé'}</span>
                  </p>
                  {'\n'}
                  <div
                    className={'w-28 bg-[#070e1d] border border-[#232f45] h-1.5 rounded-full overflow-hidden'}
                  >
                    {'\n'}
                    <div
                      className={'bg-primary-container h-full rounded-full'}
                      style={{ width: '90%' }}
                    ></div>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td
                className={
                  'py-4 px-space-md whitespace-nowrap font-label-lg text-label-lg font-bold text-secondary'
                }
              >
                {'\n                  720.000.000đ\n                '}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap text-right'}>
                {'\n'}
                <div className={'inline-flex items-center gap-1'}>
                  {'\n'}
                  <Button
                    className={'p-2 hover:bg-[#232f45] rounded-lg text-primary transition-colors'}
                    title={'Soát vé & Check-in'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'qr_code_scanner'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'p-2 hover:bg-[#232f45] rounded-lg text-on-surface-variant hover:text-white transition-colors'
                    }
                    title={'Chỉnh sửa'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'edit'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'p-2 hover:bg-[#232f45] rounded-lg text-on-surface-variant hover:text-white transition-colors'
                    }
                    title={'Báo cáo chi tiết'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'monitoring'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </td>
            </tr>

            <tr className={'hover:bg-[#1a2438]/80 transition-colors'}>
              <td className={'py-4 px-space-md'}>
                {'\n'}
                <div className={'flex items-center gap-3'}>
                  {'\n'}
                  <img
                    className={
                      'w-12 h-12 rounded-lg object-cover bg-surface-container shrink-0 shadow-sm opacity-80 border border-[#232f45]'
                    }
                    data-alt={
                      'Futuristic modern conference room presentation AI technology and UI UX design screens presentation in modern glass skyscraper'
                    }
                    src={
                      'https://lh3.googleusercontent.com/aida-public/AB6AXuC7R04B8J60w4-YLfLHQxHua2sJhDhsqZwdzUPN3LUeD46b3IwmyYOKFpDOGMc_AY7za5a90p8ym1Mm5AGNAUxPsWaYMatKvswFsUNnQ03qU6TwmoWR-8rmRVU9FiHNgV5qDeaY8lqqxu-kNnqFLqiKeX4X-QUowOC0rdhdw0Y0BYFVI_tjo6trYODaw82hQqfh0Rlv_imnMpmru9L7jjk0RkCxgrmE_FNlk0dV4AbzigZRUzQbHsUu'
                    }
                  />
                  {'\n'}
                  <div className={'min-w-0'}>
                    {'\n'}
                    <p className={'font-label-lg text-label-lg font-bold text-white truncate'}>
                      {'Workshop AI & Thiết Kế Giao Diện Trải Nghiệm 2025'}
                    </p>
                    {'\n'}
                    <p
                      className={'font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1'}
                    >
                      {'\n'}
                      <Icon className={'material-symbols-outlined text-[14px] text-primary'}>
                        {'confirmation_number'}
                      </Icon>
                      {'\n'}
                      <span>
                        {'Mã sự kiện: '}
                        <span className={'font-mono text-outline'}>{'#AI-DES-2025'}</span>
                      </span>
                      {'\n'}
                    </p>
                    {'\n'}
                  </div>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-label-md text-label-md text-white whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-primary'}>
                    {'calendar_today'}
                  </Icon>
                  {'\n'}
                  <span>{'05/05/2025'}</span>
                  {'\n'}
                </div>
                {'\n'}
                <span className={'font-body-sm text-body-sm text-outline'}>{'08:30 - 17:00'}</span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md font-body-md text-body-md text-on-surface whitespace-nowrap'}>
                {'\n'}
                <div className={'flex items-center gap-1.5'}>
                  {'\n'}
                  <Icon className={'material-symbols-outlined text-[16px] text-secondary'}>
                    {'location_on'}
                  </Icon>
                  {'\n'}
                  <span>{'Tòa nhà Landmark 81, TP.HCM'}</span>
                  {'\n'}
                </div>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap'}>
                {'\n'}
                <span
                  className={
                    'inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#1a2438] border border-[#232f45] text-outline font-label-sm text-label-sm font-bold'
                  }
                >
                  {'\n'}
                  <span className={'w-1.5 h-1.5 rounded-full bg-outline'}></span>
                  {'\n                    Bản Nháp\n                  '}
                </span>
                {'\n'}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap text-outline font-label-md text-label-md'}>
                {'\n                  Chưa công bố vé\n                '}
              </td>

              <td
                className={
                  'py-4 px-space-md whitespace-nowrap font-label-lg text-label-lg font-bold text-outline'
                }
              >
                {'\n                  0đ\n                '}
              </td>

              <td className={'py-4 px-space-md whitespace-nowrap text-right'}>
                {'\n'}
                <div className={'inline-flex items-center gap-1'}>
                  {'\n'}
                  <Button
                    className={
                      'px-3 py-1.5 bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary rounded-lg font-label-md text-label-md font-semibold transition-colors'
                    }
                  >
                    {'\n                      Tiếp tục tạo\n                    '}
                  </Button>
                  {'\n'}
                  <Button
                    className={
                      'p-2 hover:bg-[#232f45] rounded-lg text-on-surface-variant hover:text-white transition-colors'
                    }
                    title={'Tùy chọn'}
                  >
                    {'\n'}
                    <Icon className={'material-symbols-outlined text-[20px]'}>{'more_vert'}</Icon>
                    {'\n'}
                  </Button>
                  {'\n'}
                </div>
                {'\n'}
              </td>
            </tr>
          </tbody>
        </table>
        {'\n'}
      </div>
      {'\n'}
      {'\n'}
      <div
        className={
          'p-space-md bg-[#0c1322] border-t border-[#232f45] flex flex-col sm:flex-row items-center justify-between gap-space-sm font-label-md text-label-md text-outline'
        }
      >
        {'\n'}
        <span>{'Hiển thị 3 trên tổng số 3 sự kiện của SpaceSpeakers Live Group'}</span>
        {'\n'}
        <div className={'flex items-center gap-1'}>
          {'\n'}
          <Button
            className={'p-1.5 rounded-lg hover:bg-[#1a2438] text-outline disabled:opacity-40'}
            disabled={true}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'chevron_left'}</Icon>
            {'\n'}
          </Button>
          {'\n'}
          <span className={'px-3 py-1 rounded-md bg-primary-container text-white font-bold'}>{'1'}</span>
          {'\n'}
          <Button
            className={'p-1.5 rounded-lg hover:bg-[#1a2438] text-outline disabled:opacity-40'}
            disabled={true}
          >
            {'\n'}
            <Icon className={'material-symbols-outlined text-[18px]'}>{'chevron_right'}</Icon>
            {'\n'}
          </Button>
          {'\n'}
        </div>
        {'\n'}
      </div>
      {'\n'}
    </div>
  );
}
