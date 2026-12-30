import { useState } from 'react';
import PageShell from '../../components/layout/PageShell.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import useEventCreation from '../../hooks/useEventCreation.js';
import { eventCategories, eventTimestamp, formatEventDate } from '../../data/eventCreation.js';
import EventStepper from './EventStepper.jsx';
import EventInfoStep from './EventInfoStep.jsx';
import ScheduleStep from './ScheduleStep.jsx';
import ZoneMapStep from './ZoneMapStep.jsx';
import ReviewStep from './ReviewStep.jsx';
import ReviewMapPreview from './ReviewMapPreview.jsx';
import FormPanel from './FormPanel.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tao_su_kien.css?inline';

function DraftSummary({ draft, savedAt, dirty, completed, step, eventStatus, creationSteps }) {
  const category = eventCategories.find(({ id }) => id === draft.category)?.label;
  const ticketCount = draft.shows.reduce((total, show) => total + show.tickets.length, 0);
  const firstShow = [...draft.shows]
    .filter(({ start }) => Number.isFinite(eventTimestamp(start)))
    .sort((a, b) => a.start.localeCompare(b.start))[0];

  return (
    <aside className="min-w-0 xl:sticky xl:top-24" aria-label="Tóm tắt bản nháp">
      <section className="overflow-hidden rounded-[24px] border border-[#E7E2D8] bg-white shadow-[0_10px_36px_rgba(36,39,44,0.06)]">
        <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-[#5A2036] via-[#B44651] to-[#E69A67]">
          {draft.cover ? (
            <img src={draft.cover.url} alt="Xem trước ảnh bìa sự kiện" className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/85">
              <Icon className="material-symbols-outlined text-[38px]" aria-hidden="true">event</Icon>
              <span className="mt-2 text-xs font-semibold">Ảnh bìa sự kiện</span>
            </div>
          )}
          <span className={`absolute left-3 top-3 rounded-full border border-white/30 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm ${
            eventStatus === 'PENDING_REVIEW' ? 'bg-amber-600/80' : 'bg-black/25'
          }`}>
            {eventStatus === 'PENDING_REVIEW' ? 'Chờ kiểm duyệt' : completed ? 'Bản nháp' : 'Đang soạn'}
          </span>
        </div>
        <div className="space-y-4 p-4 sm:p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#A93624]">Tóm tắt sự kiện</p>
            <h2 className="mt-1 break-words text-lg font-extrabold leading-snug text-[#20252B]">
              {draft.name || 'Tên sự kiện của bạn'}
            </h2>
            <p className="mt-1 text-sm text-[#68727C]">{category || 'Chưa chọn danh mục'}</p>
          </div>
          <dl className="space-y-3 border-t border-[#EEEAE2] pt-4">
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 text-[18px] text-[#A93624]" aria-hidden="true">location_on</Icon>
              <div className="min-w-0">
                <dt className="text-xs text-[#68727C]">Địa điểm</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold text-[#20252B]">
                  {draft.venue.name || 'Chưa nhập địa điểm'}
                </dd>
                {draft.venue.city && <dd className="text-xs text-[#68727C]">{draft.venue.city}</dd>}
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 text-[18px] text-[#A93624]" aria-hidden="true">calendar_month</Icon>
              <div className="min-w-0">
                <dt className="text-xs text-[#68727C]">Suất diễn đầu tiên</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#20252B]">
                  {firstShow ? formatEventDate(firstShow.start) : 'Chưa thiết lập lịch'}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Icon className="mt-0.5 text-[18px] text-[#A93624]" aria-hidden="true">confirmation_number</Icon>
              <div className="min-w-0">
                <dt className="text-xs text-[#68727C]">{eventStatus === 'PENDING_REVIEW' ? 'Quy mô sự kiện' : 'Quy mô bản nháp'}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[#20252B]">
                  {draft.shows.length} suất diễn · {ticketCount} loại vé
                </dd>
              </div>
            </div>
          </dl>
          <div className="rounded-xl bg-[#F6F4EF] p-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#20252B]">
              <span className={`h-2 w-2 rounded-full ${dirty || !savedAt ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              {dirty || !savedAt ? 'Chưa lưu trên thiết bị' : `Đã lưu lúc ${new Date(savedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`}
            </div>
            {completed && (
              <div className={`mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                eventStatus === 'PENDING_REVIEW'
                  ? 'border-amber-300 bg-amber-100 text-amber-800'
                  : 'border-[#D1C9BC] bg-[#EEEAE2] text-[#5C6470]'
              }`}>
                {eventStatus ?? 'DRAFT'}
              </div>
            )}
            <p className="mt-1 text-xs leading-5 text-[#68727C]">
              Bước {step + 1} / {creationSteps.length}
            </p>
          </div>
        </div>
      </section>
    </aside>
  );
}

export default function CreateEventPage() {
  const controller = useEventCreation();
  const [mapPending, setMapPending] = useState(false);
  const {
    draft,
    creationSteps,
    step,
    loading,
    saving,
    uploading,
    dirty,
    completed,
    eventStatus,
    savedAt,
    status,
    formRef,
    goToStep,
    saveDraft,
    submitStep,
    submitForReview,
  } = controller;
  const readOnly = eventStatus === 'PENDING_REVIEW';

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="tao_su_kien" />
      <main className="min-h-screen px-4 pb-12 pt-24 sm:px-6 lg:px-8" data-event-creation>
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <AppLink to="/tong-quan-btc" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#68727C] transition-colors hover:text-[#A93624]">
                <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_back</Icon>
                Bàn làm việc ban tổ chức
              </AppLink>
              <p className="mt-3 text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Dành cho ban tổ chức</p>
              <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-[#20252B] sm:text-4xl">Tạo sự kiện</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#68727C] sm:text-base">
                {readOnly ? 'Xem lại thông tin sự kiện đã gửi kiểm duyệt.' : 'Tạo thông tin sự kiện, lịch diễn và các loại vé trong một bản nháp.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              <p className="max-w-[200px] text-xs leading-5 text-[#68727C] sm:text-right" data-draft-save-status>
                {readOnly ? 'Đã gửi kiểm duyệt' : dirty
                  ? 'Có thay đổi chưa lưu'
                  : savedAt
                    ? `Đã lưu lúc ${new Date(savedAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
                    : 'Bản nháp chỉ lưu trên thiết bị này'}
              </p>
              {!readOnly && <Button
                type="button"
                disabled={loading || saving || uploading || mapPending}
                onClick={() => saveDraft()}
                className="creation-secondary min-h-11 shrink-0"
              >
                <Icon className="mr-2 text-[18px]" aria-hidden="true">save</Icon>
                {saving ? 'Đang lưu…' : 'Lưu bản nháp'}
              </Button>}
            </div>
          </div>

          {loading ? (
            <p role="status" className="rounded-2xl border border-[#E7E2D8] bg-white p-6 text-sm text-[#68727C]">
              Đang mở biểu mẫu…
            </p>
          ) : (
            <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-w-0 space-y-5">
                <EventStepper
                  step={step}
                  allowedStep={controller.allowedStep}
                  goToStep={goToStep}
                  busy={saving || uploading || mapPending}
                  creationSteps={creationSteps}
                />
                <form
                  ref={formRef}
                  noValidate
                  onSubmit={submitStep}
                  className="w-full min-w-0"
                  aria-label="Biểu mẫu tạo sự kiện"
                >
                  <div className="mb-4 flex flex-wrap items-end justify-between gap-2 px-1">
                    <div>
                      <p className="text-xs font-semibold text-[#A93624]">Bước {step + 1} / {creationSteps.length}</p>
                      <h2 data-step-heading tabIndex={-1} className="mt-1 text-xl font-extrabold text-[#20252B] outline-none">
                        {creationSteps[step].title}
                      </h2>
                    </div>
                    {readOnly ? <p className="text-xs font-semibold text-[#68727C]">Chỉ xem · Đã gửi kiểm duyệt</p> : step < 2 && <p className="text-xs text-[#68727C]">Thông tin có dấu * là bắt buộc</p>}
                  </div>

                  {step === 0 && <fieldset disabled={readOnly || saving} className="min-w-0"><EventInfoStep {...controller} /></fieldset>}
                  {step === 1 && <fieldset disabled={readOnly || saving} className="min-w-0"><ScheduleStep {...controller} /></fieldset>}
                  {creationSteps[step].id === 'map' && (readOnly
                    ? <FormPanel title="Sơ đồ khu vực"><ReviewMapPreview image={draft.seatingMap} shows={draft.shows} /></FormPanel>
                    : <ZoneMapStep draft={draft} updateZones={controller.updateZones} pending={mapPending} onPendingChange={setMapPending} />)}
                  {creationSteps[step].id === 'review' && (
                    <ReviewStep
                      draft={draft}
                      goToStep={goToStep}
                      completed={completed}
                      eventStatus={eventStatus}
                      saving={saving}
                      onSaveDraft={() => saveDraft(true)}
                      onSubmitForReview={submitForReview}
                    />
                  )}

                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-4 text-sm ${status ? 'rounded-xl border border-[#E7E2D8] bg-white px-4 py-3 text-[#4F5B60]' : ''}`}
                  >
                    {status}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E7E2D8] pt-5">
                    {step > 0 ? (
                      <Button
                        type="button"
                        className="creation-secondary min-h-11"
                        disabled={saving || uploading || mapPending}
                        onClick={() => goToStep(step - 1)}
                      >
                        <Icon className="mr-1.5 text-[18px]" aria-hidden="true">arrow_back</Icon>
                        Quay lại
                      </Button>
                    ) : (
                      <AppLink to="/tong-quan-btc" className="text-sm font-medium text-[#68727C] hover:text-[#A93624]">
                        Về bàn làm việc
                      </AppLink>
                    )}
                    {/* Bước Review có nút hành động riêng trong ReviewStep */}
                    {step < creationSteps.length - 1 && (
                      <Button
                        type="submit"
                        disabled={saving || uploading || mapPending}
                        className="creation-primary min-h-11 px-5 font-bold"
                      >
                        {uploading ? 'Đang đọc ảnh…' : saving ? 'Đang lưu…' : 'Tiếp tục'}
                        <Icon className="ml-1.5 text-[18px]" aria-hidden="true">arrow_forward</Icon>
                      </Button>
                    )}
                  </div>
                </form>
              </div>

              <DraftSummary
                draft={draft}
                savedAt={savedAt}
                dirty={dirty}
                completed={completed}
                eventStatus={eventStatus}
                creationSteps={creationSteps}
                step={step}
              />
            </div>
          )}
        </div>
      </main>
      <Footer variant="tao_su_kien" />
    </PageShell>
  );
}
