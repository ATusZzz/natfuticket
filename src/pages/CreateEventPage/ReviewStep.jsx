import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { eventCategories, eventTimestamp, formatEventDate, formatEventMoney } from '../../data/eventCreation.js';
import FormPanel from './FormPanel.jsx';

function Detail({ label, children }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-1 text-sm sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-4">
      <dt className="text-[#68727C]">{label}</dt>
      <dd className="min-w-0 break-words font-medium text-[#20252B]">{children}</dd>
    </div>
  );
}

function dateRange(shows) {
  const starts = shows.map(({ start }) => eventTimestamp(start)).filter(Number.isFinite);
  const ends = shows.map(({ end }) => eventTimestamp(end)).filter(Number.isFinite);
  return {
    start: new Date(Math.min(...starts)).toISOString().slice(0, 16),
    end: new Date(Math.max(...ends)).toISOString().slice(0, 16),
  };
}

const STATUS_CONFIG = {
  DRAFT: {
    label: 'Bản nháp (DRAFT)',
    description: 'Sự kiện đã lưu nhưng chưa gửi kiểm duyệt và chưa được công bố.',
    icon: 'edit_document',
    classes: 'border-[#E7E2D8] bg-[#F6F4EF] text-[#414A52]',
    iconClass: 'text-[#68727C]',
    badgeClass: 'border-[#D1C9BC] bg-[#EEEAE2] text-[#5C6470]',
  },
  PENDING_REVIEW: {
    label: 'Chờ kiểm duyệt (PENDING_REVIEW)',
    description: 'Sự kiện đã được gửi. Admin sẽ xem xét và phê duyệt trong thời gian sớm nhất.',
    icon: 'pending_actions',
    classes: 'border-amber-200 bg-amber-50 text-amber-900',
    iconClass: 'text-amber-600',
    badgeClass: 'border-amber-300 bg-amber-100 text-amber-800',
  },
};

export default function ReviewStep({ draft, goToStep, completed, eventStatus, saving, onSaveDraft, onSubmitForReview }) {
  const edit = (step) => (
    <Button type="button" className="creation-link shrink-0" onClick={() => goToStep(step)}>
      Chỉnh sửa
    </Button>
  );
  const category = eventCategories.find(({ id }) => id === draft.category)?.label;
  const range = dateRange(draft.shows);
  const statusCfg = STATUS_CONFIG[eventStatus] ?? STATUS_CONFIG.DRAFT;

  return (
    <div className="space-y-5" data-event-review>
      {/* ── Status banner ── */}
      <div className={`flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${statusCfg.classes}`}>
        <Icon
          className={`material-symbols-outlined mt-0.5 shrink-0 text-[24px] ${statusCfg.iconClass}`}
          style={eventStatus === 'PENDING_REVIEW' ? { fontVariationSettings: "'FILL' 1" } : undefined}
          aria-hidden="true"
        >
          {statusCfg.icon}
        </Icon>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold">{completed ? statusCfg.label : 'Kiểm tra trước khi lưu'}</p>
            {completed && (
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusCfg.badgeClass}`}>
                {eventStatus}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm leading-6">
            {completed
              ? statusCfg.description
              : 'Xem lại thông tin bên dưới. Bản nháp lưu trên trình duyệt; chưa gửi lên máy chủ.'}
          </p>
        </div>
      </div>

      {/* ── Thông tin sự kiện ── */}
      <FormPanel title="Sự kiện" action={edit(0)}>
        <div className="grid gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(220px,0.9fr)]">
          <div className="min-w-0 space-y-4">
            <div>
              <p className="break-words text-xl font-extrabold text-[#20252B]">{draft.name}</p>
              <p className="mt-1 text-sm font-semibold text-[#A93624]">{category}</p>
            </div>
            <dl className="space-y-3">
              <Detail label="Thời gian sự kiện">
                {formatEventDate(range.start)} – {formatEventDate(range.end)}
              </Detail>
              <Detail label="Địa điểm">{draft.venue.name}</Detail>
              <Detail label="Địa chỉ">{draft.venue.address}, {draft.venue.city}</Detail>
              {draft.venue.capacity && (
                <Detail label="Sức chứa">{Number(draft.venue.capacity).toLocaleString('vi-VN')} người</Detail>
              )}
            </dl>
          </div>
          <div className="min-w-0">
            <img
              src={draft.cover.url}
              alt="Ảnh bìa sự kiện"
              className="aspect-video w-full rounded-2xl object-cover"
            />
            {draft.logo && (
              <img
                src={draft.logo.url}
                alt="Logo sự kiện"
                className="mt-3 h-16 w-16 rounded-xl border border-[#E7E2D8] bg-white object-contain p-1"
              />
            )}
          </div>
        </div>
        {draft.description && (
          <div>
            <h3 className="mb-3 text-sm font-bold text-[#20252B]">Mô tả</h3>
            <img
              src={draft.description.url}
              alt="Ảnh giới thiệu sự kiện"
              className="max-h-[640px] w-full rounded-xl border border-[#E7E2D8] bg-[#FCFBF9] object-contain"
            />
          </div>
        )}
        {draft.seatingMap && (
          <div>
            <h3 className="mb-3 text-sm font-bold text-[#20252B]">Sơ đồ chỗ ngồi</h3>
            <img src={draft.seatingMap.url} alt="Ảnh sơ đồ" className="max-h-[520px] w-full rounded-xl border border-[#E7E2D8] bg-[#FCFBF9] object-contain" />
          </div>
        )}
      </FormPanel>

      {/* ── Suất diễn & loại vé ── */}
      <FormPanel title="Suất diễn & loại vé" action={edit(1)}>
        {draft.shows.map((show, index) => (
          <section key={show.id} className="space-y-4 border-t border-[#EEEAE2] pt-5 first:border-0 first:pt-0">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-[#20252B]">Suất diễn {index + 1}</h3>
              <span className="rounded-full bg-[#F2F0EB] px-2.5 py-1 text-xs font-semibold text-[#59645D]">UTC+7</span>
            </div>
            <dl className="space-y-3">
              <Detail label="Bắt đầu">{formatEventDate(show.start)}</Detail>
              <Detail label="Kết thúc">{formatEventDate(show.end)}</Detail>
            </dl>
            <div className="grid gap-3 sm:grid-cols-2">
              {show.tickets.map((ticket) => (
                <article key={ticket.id} className="min-w-0 rounded-2xl border border-[#E7E2D8] bg-[#FCFBF9] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h4 className="break-words text-sm font-bold text-[#20252B]">{ticket.name}</h4>
                    <p className="shrink-0 font-bold text-[#A93624]">
                      {Number(ticket.price) === 0 ? 'Miễn phí' : formatEventMoney(ticket.price)}
                    </p>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-[#68727C]">
                    {Number(ticket.totalQuantity).toLocaleString('vi-VN')} vé · tối đa {ticket.maxPerOrder} vé / đơn
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#68727C]">
                    Mở bán {formatEventDate(ticket.saleStart)}
                    <br />
                    Đóng bán {formatEventDate(ticket.saleEnd)}
                  </p>
                  {ticket.description && (
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-5 text-[#4F5B60]">{ticket.description}</p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ))}
      </FormPanel>

      {/* ── Action buttons — Main Flow bước 5 [21] ── */}
      {eventStatus !== 'PENDING_REVIEW' && (
        <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-sm">
          <div className="border-b border-[#E7E2D8] px-5 py-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#A93624]">Bước tiếp theo</p>
            <h3 className="mt-0.5 text-base font-extrabold text-[#20252B]">Chọn hành động</h3>
          </div>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            {/* Lưu nháp — Alternate Flow [21]: Event = DRAFT */}
            <button
              type="button"
              disabled={saving}
              onClick={onSaveDraft}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-[#E7E2D8] bg-[#F6F4EF] p-4 text-left transition hover:border-[#C94932]/30 hover:bg-[#FAE8E1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C94932] disabled:opacity-60"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E2D8] bg-white text-[#68727C] group-hover:border-[#C94932]/20 group-hover:text-[#C94932]">
                <Icon className="material-symbols-outlined text-[22px]" aria-hidden="true">save</Icon>
              </span>
              <div>
                <p className="font-bold text-[#20252B]">Lưu nháp</p>
                <p className="mt-0.5 text-xs leading-5 text-[#68727C]">
                  Lưu ở trạng thái <strong>DRAFT</strong>. Bạn có thể tiếp tục chỉnh sửa sau.
                </p>
              </div>
            </button>

            {/* Gửi kiểm duyệt — Main Flow bước 5–6 [21]: Event = PENDING_REVIEW */}
            <button
              type="button"
              disabled={saving}
              onClick={onSubmitForReview}
              className="group flex flex-col items-start gap-3 rounded-2xl border border-[#C94932]/30 bg-[#FAE8E1] p-4 text-left transition hover:bg-[#C94932] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C94932] disabled:opacity-60"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C94932]/30 bg-white text-[#C94932] group-hover:border-white/30 group-hover:bg-white/20 group-hover:text-white">
                <Icon className="material-symbols-outlined text-[22px]" aria-hidden="true">send</Icon>
              </span>
              <div>
                <p className="font-bold text-[#20252B] group-hover:text-white">Gửi kiểm duyệt</p>
                <p className="mt-0.5 text-xs leading-5 text-[#68727C] group-hover:text-white/80">
                  Chuyển sang <strong className="group-hover:text-white">PENDING_REVIEW</strong>. Admin sẽ xem xét sự kiện của bạn.
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-start gap-2.5 border-t border-[#E7E2D8] bg-[#F6F4EF] px-5 py-3.5">
            <Icon className="material-symbols-outlined mt-0.5 shrink-0 text-[16px] text-[#68727C]" aria-hidden="true">info</Icon>
            <p className="text-xs leading-5 text-[#68727C]">
              Demo Frontend: dữ liệu lưu trên trình duyệt. Trong phiên bản thực tế, "Gửi kiểm duyệt" sẽ gửi API call đến Backend.
            </p>
          </div>
        </div>
      )}

      {/* Khi đã PENDING_REVIEW */}
      {eventStatus === 'PENDING_REVIEW' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-center gap-3">
            <Icon className="material-symbols-outlined text-[26px] text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
              task_alt
            </Icon>
            <div>
              <p className="font-bold text-emerald-900">Đã gửi kiểm duyệt thành công</p>
              <p className="mt-0.5 text-sm leading-6 text-emerald-800">
                Sự kiện đang ở trạng thái <strong>PENDING_REVIEW</strong>. Admin sẽ phê duyệt trong thời gian sớm nhất.
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => goToStep(0)}
            className="mt-4 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
          >
            Xem lại thông tin sự kiện
          </Button>
        </div>
      )}
    </div>
  );
}
