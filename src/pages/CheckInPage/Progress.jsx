import { useEffect, useState } from 'react';
import { fetchStaffProgress } from '../../services/staffEvents.js';

export default function Progress({ showId, revision, onDenied }) {
  const [eventScope, setEventScope] = useState(false);
  const [state, setState] = useState(null);
  const scope = eventScope ? '' : showId;
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer;
    async function load() {
      try {
        const totals = await fetchStaffProgress(scope, signal);
        if (!signal.aborted) setState({ scope, totals });
      } catch (error) {
        if (signal.aborted) return;
        if ([401, 403, 404].includes(error.status)) return onDenied(error.message);
        setState({ scope, error: error.message });
      }
      if (!signal.aborted) timer = setTimeout(load, 15000);
    }
    load();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [scope, revision, onDenied]);
  const current = state?.scope === scope ? state : null;
  const totals = current?.totals;
  return (
    <section aria-label="Tiến độ check-in" className="rounded-2xl border border-[#E2DED5] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold">Tiến độ check-in</h2>
        {showId ? (
          <div className="flex rounded-xl bg-[#F3F1ED] p-1 text-xs font-semibold">
            {['Suất đã chọn', 'Toàn sự kiện'].map((label, index) => (
              <button
                key={label}
                type="button"
                aria-pressed={eventScope === Boolean(index)}
                onClick={() => setEventScope(Boolean(index))}
                className="rounded-lg px-3 py-2 text-[#59646E] aria-pressed:bg-white aria-pressed:text-[#A93624] aria-pressed:shadow-sm"
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <span className="text-sm text-[#68727C]">Toàn sự kiện</span>
        )}
      </div>
      {totals ? (
        <>
          <div className="mt-4 flex items-center gap-4">
            <div
              className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#F0EEE8]"
              role="progressbar"
              aria-label="Tỷ lệ đã check-in"
              aria-valuenow={totals.percentage}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div className="h-full rounded-full bg-[#C94932]" style={{ width: totals.percentage + '%' }} />
            </div>
            <strong className="text-xl tabular-nums text-[#A93624]">{totals.percentage}%</strong>
          </div>
          <dl className="mt-3 grid grid-cols-3 divide-x divide-[#E2DED5]">
            {[
              ['Vé hợp lệ', totals.validTickets],
              ['Đã check-in', totals.checkedInTickets],
              ['Chưa check-in', totals.remainingTickets],
            ].map(([label, value]) => (
              <div key={label} className="px-2 first:pl-0 last:pr-0 sm:px-6">
                <dt className="text-xs text-[#59646E] sm:text-sm">{label}</dt>
                <dd className="mt-1 text-xl font-bold tabular-nums">{value.toLocaleString('vi-VN')}</dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <p className="mt-3 text-sm text-[#59646E]">{current?.error || 'Đang cập nhật tiến độ…'}</p>
      )}
    </section>
  );
}
