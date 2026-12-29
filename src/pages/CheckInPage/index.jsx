import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import BrandLogo from '../../components/common/BrandLogo.jsx';
import AccountMenu from '../../components/layout/AccountMenu.jsx';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';
import { checkInClosed, checkInOpensAt, fetchOrganizerEvents, fetchTicketSalesStatuses } from '../../services/organizerEvents.js';
import { fetchStaffEvent } from '../../services/staffEvents.js';
import TicketScanner from './TicketScanner.jsx';
import Progress from './Progress.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/soat_ve.css?inline';

const staffMetadata = { ...metadata, htmlClass: '', title: 'Soát vé | NATFU Ticket' };
const dateTime = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});
const closed = { CANCELLED: 'Đã hủy', COMPLETED: 'Đã kết thúc' };
function slotStatus(show, now) {
  if (show?.status === 'CANCELLED') return 'CANCELLED';
  return now >= Date.parse(show?.endTime) ? 'COMPLETED' : show?.status;
}

function slotLabel(show, now) {
  return [show.showName, show.startTime && dateTime.format(new Date(show.startTime)), closed[slotStatus(show, now)]]
    .filter(Boolean)
    .join(' · ');
}

function Gate({ staff, organizerId, organizerTitle }) {
  const [event, setEvent] = useState(null);
  const [showId, setShowId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!event) return;
    const deadlines = [
      Date.parse(event.endedAt), Date.parse(event.endDate),
      ...event.shows.flatMap((show) => [checkInOpensAt(show), Date.parse(show.endTime)]),
    ].filter((time) => time > now);
    const tick = () => setNow(Date.now());
    const timer = deadlines.length
      ? setTimeout(tick, Math.min(2147483647, Math.max(1, Math.min(...deadlines) - Date.now())))
      : null;
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [event, now]);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        let data;
        if (staff) {
          data = await fetchStaffEvent(signal);
        } else {
          if (!organizerId) throw new Error('Hãy mở chức năng Soát vé từ trang quản lý sự kiện.');
          const schedule = await fetchTicketSalesStatuses({ id: organizerId }, { signal });
          // Older API versions only provided shows. Verify the owned event before rendering a scanner.
          const details = schedule.status
            ? schedule
            : (await fetchOrganizerEvents({ signal })).find((item) => String(item.id) === organizerId);
          data = { ...details, id: organizerId, title: details?.title || organizerTitle, shows: schedule.shows };
        }
        if (signal.aborted) return;
        setNow(Date.now());
        setEvent(data);
        setShowId(data.shows.length === 1 ? String(data.shows[0].showId) : '');
      } catch (failure) {
        if (!signal.aborted) setError(failure.message);
      }
    }
    load();
    return () => controller.abort();
  }, [staff, organizerId, organizerTitle, attempt]);

  if (error)
    return (
      <div className="rounded-2xl border border-[#E2DED5] bg-white p-6">
        <p role="alert" className="text-[#A93624]">
          {error}
        </p>
        <button
          type="button"
          className="mt-4 text-sm font-semibold underline"
          onClick={() => {
            setEvent(null);
            setShowId('');
            setError('');
            setAttempt((value) => value + 1);
          }}
        >
          Tải lại
        </button>
      </div>
    );
  if (!event)
    return (
      <p role="status" className="rounded-2xl bg-white p-6">
        Đang tải lịch diễn…
      </p>
    );
  const selected = event.shows.find((s) => String(s.showId) === showId);
  const eventClosed = checkInClosed(event, now);
  const allClosed = event.shows.every((show) => closed[slotStatus(show, now)]);
  if (!staff && (eventClosed || allClosed)) {
    return <Navigate to="/tong-quan-btc" replace />;
  }
  const selectedStatus = slotStatus(selected, now);
  const candidates = selected ? [selected] : event.shows;
  const openings = candidates.filter((show) => now < Date.parse(show.endTime))
    .map(checkInOpensAt).filter(Number.isFinite);
  const opensAt = Math.min(...openings);
  let notice = '';
  if (eventClosed) {
    notice = closed[event.status]
      ? 'Sự kiện ' + closed[event.status].toLowerCase() + '.'
      : event.status === 'PUBLISHED' ? 'Sự kiện đã kết thúc.' : 'Sự kiện chưa được công bố.';
  } else if (!event.shows.length) {
    notice = 'Sự kiện chưa có suất diễn.';
  } else if (closed[selectedStatus]) {
    notice = 'Suất diễn ' + closed[selectedStatus].toLowerCase() + '.';
  } else if (staff && !selected) {
    notice = 'Chọn suất diễn để bắt đầu soát vé.';
  } else if (!openings.length) {
    notice = 'Đã đóng soát vé.';
  } else if (now < opensAt) {
    notice = 'Mở soát vé từ ' + dateTime.format(opensAt) + '.';
  }

  return (
    <>
      <section className="rounded-2xl border border-[#E2DED5] bg-white p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#A93624]">
          {staff ? 'Sự kiện được phân công' : 'Soát vé'}
        </p>
        <h1 className="mt-1 break-words text-2xl font-bold tracking-tight">{event.title}</h1>
        {event.shows.length > 0 && (
          <div className="mt-5 border-t border-[#E2DED5] pt-4">
            {staff && event.shows.length === 1 ? (
              <p className="font-semibold">{slotLabel(selected, now)}</p>
            ) : (
              <>
                <label htmlFor="gate-show" className="mb-2 block text-sm font-semibold">
                  Suất diễn
                </label>
                <select
                  id="gate-show"
                  value={showId}
                  onChange={(e) => setShowId(e.target.value)}
                  disabled={busy}
                  className="w-full truncate rounded-xl border border-[#D6D2C9] py-3 pl-3 pr-9 text-sm focus:border-[#C94932] focus:ring-[#C94932]"
                >
                  <option value="" disabled={staff}>
                    {staff ? 'Chọn suất diễn' : 'Tất cả suất diễn'}
                  </option>
                  {event.shows.map((s) => (
                    <option key={s.showId} value={s.showId}>
                      {slotLabel(s, now)}
                    </option>
                  ))}
                </select>
              </>
            )}
            {selected?.venueName && (
              <p className="mt-2 text-sm text-[#59646E]">
                {[selected.venueName, selected.city].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        )}
        {notice && <p className="mt-3 text-sm font-medium text-[#A93624]">{notice}</p>}
      </section>
      {staff && (
        <Progress key={'progress-' + showId} showId={showId} revision={revision} onDenied={setError} />
      )}
      {!notice && (
        <TicketScanner
          key={showId}
          eventId={event.id}
          showId={showId}
          busy={busy}
          setBusy={setBusy}
          onSuccess={() => setRevision((value) => value + 1)}
          onDenied={setError}
        />
      )}
    </>
  );
}

export default function CheckInPage() {
  const { user } = useAuthSession();
  const [params] = useSearchParams();
  const staff = user.role === 'STAFF';
  const organizerId = staff ? null : params.get('event');
  const organizerTitle = staff ? null : params.get('eventName') || 'Sự kiện đang soát vé';
  return (
    <PageShell metadata={staff ? staffMetadata : metadata} css={css}>
      {staff ? (
        <header className="border-b border-[#E2DED5] bg-white">
          <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between gap-3 px-4 lg:px-8">
            <div className="flex items-center gap-4">
              <BrandLogo className="text-xl font-bold tracking-tight text-[#C94932]" />
              <span className="hidden border-l border-[#E2DED5] pl-4 text-sm font-semibold text-[#414A52] sm:block">
                Soát vé
              </span>
            </div>
            <AccountMenu buttonClassName="!border-[#E2DED5] !text-[#414A52] hover:!bg-[#F0EEE8]" />
          </div>
        </header>
      ) : (
        <>
          <Header variant="soat_ve" />
          <Sidebar variant="soat_ve" />
        </>
      )}
      <main
        className={
          staff ? 'min-h-[calc(100vh-72px)] bg-[#F6F4EF]' : 'min-h-screen bg-[#070e1d] pt-20 lg:pl-64'
        }
      >
        <div className="mx-auto max-w-5xl space-y-4 p-4 font-sans text-[#20252B] lg:p-8">
          <Gate
            key={[user.accountId, organizerId, organizerTitle].join(':')}
            staff={staff}
            organizerId={organizerId}
            organizerTitle={organizerTitle}
          />
        </div>
      </main>
    </PageShell>
  );
}
