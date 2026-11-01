import { useEffect, useMemo, useState } from 'react';
import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import { demoOrganizer, getDraftForOrganizer, getEventsForOrganizer } from '../../services/mockOrganizerService.js';
import { isEventDraftRecord } from '../../services/eventDrafts.js';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';
import metadata from './metadata.json';
import css from '../../styles/generated/tong_quan_btc.css?inline';

const stats = [
  { label: 'Sự kiện của bạn', icon: 'event', value: 'event-count' },
  { label: 'Vé đã bán', icon: 'confirmation_number', value: '—' },
  { label: 'Doanh thu', icon: 'payments', value: '—' },
];

export default function OrganizerDashboardPage() {
  const [query, setQuery] = useState('');
  const [draftRecord, setDraftRecord] = useState(null);
  const ownedEvents = getEventsForOrganizer(demoOrganizer.id);
  useEffect(() => {
    let cancelled = false;
    getDraftForOrganizer(demoOrganizer.id)
      .then((record) => {
        if (!cancelled && isEventDraftRecord(record)) setDraftRecord(record);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  const visibleEvents = useMemo(
    () => ownedEvents.filter((event) => `${event.title} ${event.venue}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))),
    [ownedEvents, query],
  );
  const visibleDraft = draftRecord?.draft && `${draftRecord.draft.name} ${draftRecord.draft.venue}`.toLocaleLowerCase('vi').includes(query.trim().toLocaleLowerCase('vi'))
    ? draftRecord
    : null;

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="tong_quan_btc" />
      <Sidebar variant="tong_quan_btc" />
      <main className="min-h-screen w-full bg-[#070e1d] pt-20 lg:pl-64">
        <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 lg:px-8">
          <section className="flex flex-col justify-between gap-5 rounded-[24px] border border-[#E2DED5] bg-gradient-to-br from-white to-[#F0EEE8] p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div className="min-w-0">
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <Icon className="material-symbols-outlined text-base" aria-hidden="true">storefront</Icon>
                Khu vực Ban tổ chức · Demo
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#20252B] sm:text-3xl">Quản lý sự kiện của bạn</h1>
              <p className="mt-2 text-sm text-[#68727C]">{demoOrganizer.name}</p>
            </div>
            <AppLink to="/tao-su-kien?step=info" className="vv-cta-text inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C94932] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]">
              <Icon className="material-symbols-outlined text-xl" aria-hidden="true">add</Icon>
              Tạo sự kiện
            </AppLink>
          </section>

          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-[#94A3B8]">{stat.label}</p>
                  <Icon className="material-symbols-outlined rounded-lg bg-primary/10 p-2 text-xl text-primary" aria-hidden="true">{stat.icon}</Icon>
                </div>
                <p className="mt-4 text-2xl font-extrabold text-white">
                  {stat.value === 'event-count' ? ownedEvents.length : stat.value}
                </p>
                {stat.value !== 'event-count' && <p className="mt-1 text-xs text-[#78879c]">Chưa có dữ liệu vé/booking trong demo</p>}
              </article>
            ))}
          </div>

          <section id="managed-events" className="overflow-hidden rounded-2xl border border-[#263248] bg-[#141b2b]" aria-labelledby="managed-events-title">
            <div className="flex flex-col gap-4 border-b border-[#263248] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="managed-events-title" className="text-lg font-bold text-white">Sự kiện thuộc phạm vi quản lý</h2>
                <p className="mt-1 text-sm text-[#94A3B8]">Danh sách chỉ lấy các sự kiện có quan hệ owner với ban tổ chức demo hiện tại.</p>
              </div>
              <label className="relative block w-full sm:max-w-xs">
                <span className="sr-only">Tìm sự kiện của tôi</span>
                <Icon className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#8190a5]" aria-hidden="true">search</Icon>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tên sự kiện hoặc địa điểm" className="w-full rounded-lg border border-[#334155] bg-[#0c1322] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-[#718096] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
              </label>
            </div>
            {visibleEvents.length ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead className="bg-[#0c1322] text-xs uppercase tracking-wide text-[#94A3B8]">
                    <tr>
                      <th scope="col" className="px-5 py-3">Sự kiện</th>
                      <th scope="col" className="px-5 py-3">Thời gian</th>
                      <th scope="col" className="px-5 py-3">Địa điểm</th>
                      <th scope="col" className="px-5 py-3">Giá từ</th>
                      <th scope="col" className="px-5 py-3 text-right">Xem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263248] text-sm text-white">
                    {visibleEvents.map((event) => (
                      <tr key={event.id} className="transition-colors hover:bg-[#F6F4EF]">
                        <td className="px-5 py-4 font-semibold">{event.title}</td>
                        <td className="px-5 py-4 whitespace-nowrap">{formatEventDate(event.date)} · {event.time}</td>
                        <td className="px-5 py-4 text-[#A7B4C8]">{event.venue}</td>
                        <td className="px-5 py-4 whitespace-nowrap">{event.price === 0 ? 'Miễn phí' : formatVND(event.price)}</td>
                        <td className="px-5 py-4 text-right">
                          <AppLink to={`/chi-tiet-su-kien?event=${encodeURIComponent(event.id)}`} className="font-semibold text-primary hover:text-white">Xem chi tiết</AppLink>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-14 text-center" role="status">
                <Icon className="material-symbols-outlined text-4xl text-[#718096]" aria-hidden="true">search_off</Icon>
                <p className="mt-3 font-semibold text-white">Không có sự kiện phù hợp</p>
                <p className="mt-1 text-sm text-[#94A3B8]">Thử một từ khóa khác trong phạm vi dữ liệu demo.</p>
              </div>
            )}
          </section>

          {visibleDraft && (
            <section className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-5" aria-labelledby="draft-event-title">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-200">Bản nháp trên trình duyệt này</p>
                  <h2 id="draft-event-title" className="mt-1 font-bold text-white">{visibleDraft.draft.name || 'Sự kiện chưa đặt tên'}</h2>
                  <p className="mt-1 text-sm text-[#A7B4C8]">Chưa được công bố · Lưu lúc {new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(visibleDraft.savedAt)}</p>
                </div>
                <AppLink to="/tao-su-kien?step=review" className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300/30 px-4 py-2.5 text-sm font-semibold text-amber-100 hover:bg-amber-300/10">
                  Mở bản nháp <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
                </AppLink>
              </div>
            </section>
          )}

          <section id="revenue" className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5">
              <h2 className="font-bold text-white">Thống kê sự kiện</h2>
              <p className="mt-2 text-sm leading-6 text-[#94A3B8]">Biểu đồ bán vé, booking và lượt check-in sẽ hiển thị khi có dữ liệu giao dịch gắn với sự kiện. Hiện demo chưa tạo hoặc giả lập các giao dịch này.</p>
            </article>
            <article className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5">
              <h2 className="font-bold text-white">Thao tác trình diễn</h2>
              <p className="mt-2 text-sm leading-6 text-[#94A3B8]">Mở màn hình soát vé để xem giao diện thao tác. Trạng thái vé demo không được đồng bộ hoặc xác thực với Backend.</p>
              <AppLink to="/soat-ve" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white">
                Mở giao diện soát vé <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
              </AppLink>
            </article>
          </section>
          <p className="rounded-xl border border-[#334155] bg-[#101827] p-4 text-xs leading-5 text-[#94A3B8]">
            Đây là màn hình trình diễn trực tiếp theo route. Quan hệ owner chỉ lọc dữ liệu mock ở Frontend và không thay thế kiểm tra quyền tại máy chủ.
          </p>
        </div>
      </main>
    </PageShell>
  );
}
