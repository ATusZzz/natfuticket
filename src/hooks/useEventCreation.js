import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  creationStepsForDraft,
  makeEventDraft,
  makeShow,
  makeTicket,
  effectiveOrderLimit,
  ticketPalette,
  firstInvalidCreationStep,
  validateCreationStep,
} from '../data/eventCreation.js';
import { normalizeEventDraftRecord, readEventDraft, writeEventDraft } from '../services/eventDrafts.js';
import { createEvent, canSyncDraftToServer } from '../services/eventCreation.js';
import { ApiError, getJson } from '../services/api.js';
import useAuthSession from './useAuthSession.js';

export default function useEventCreation() {
  const { user } = useAuthSession();
  const ownerId = String(user?.accountId ?? 'anonymous');
  const [orderLimit, setOrderLimit] = useState(null);
  const [draft, setDraft] = useState(makeEventDraft);
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pendingImages, setPendingImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');
  const [savedAt, setSavedAt] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [eventStatus, setEventStatus] = useState('DRAFT'); // DRAFT | PENDING_REVIEW
  const [focusVersion, setFocusVersion] = useState(0);
  const formRef = useRef(null);
  const mounted = useRef(false);
  const savingRef = useRef(false);
  const revision = useRef(0);
  const serverDraftId = useRef(null);
  const stepId = searchParams.get('step');
  const creationSteps = creationStepsForDraft(draft);
  const requestedStep = creationSteps.findIndex(({ id }) => id === stepId);
  const allowedStep = eventStatus === 'PENDING_REVIEW' ? creationSteps.length - 1 : firstInvalidCreationStep(draft, orderLimit);
  const step = Math.min(Math.max(requestedStep, 0), allowedStep);
  const uploading = pendingImages.length > 0;
  const setImageUploading = useCallback((id, busy) => {
    if (!mounted.current) return;
    setPendingImages((ids) =>
      busy
        ? ids.includes(id)
          ? ids
          : [...ids, id]
        : ids.includes(id)
          ? ids.filter((key) => key !== id)
          : ids,
    );
  }, []);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    const abort = new AbortController();
    Promise.all([
      readEventDraft(),
      getJson('/api/platform-config', { signal: abort.signal })
        .then(({ maxTicketsPerOrder }) => Number.isSafeInteger(maxTicketsPerOrder) && maxTicketsPerOrder > 0
          ? maxTicketsPerOrder : null)
        .catch(() => null),
    ])
      .then(([storedRecord, limit]) => {
        if (cancelled) return;
        setOrderLimit(limit);
        const record = normalizeEventDraftRecord(storedRecord);
        if (record) {
          setDraft(record.draft);
          setSavedAt(record.savedAt);
          setCompleted(Boolean(record.completed));
          serverDraftId.current = record.serverEventId ?? null;
          if (record.eventStatus) setEventStatus(record.eventStatus);
          setStatus(record.migrationNotice || 'Đã khôi phục bản nháp trên trình duyệt này.');
        } else if (limit) setDraft(makeEventDraft(limit));
      })
      .catch(() => {
        if (!cancelled) setStatus('Không thể đọc bản nháp đã lưu. Bạn vẫn có thể nhập thông tin sự kiện.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      abort.abort();
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (loading || stepId === creationSteps[step].id) return;
    const next = new URLSearchParams(searchParams);
    next.set('step', creationSteps[step].id);
    setSearchParams(next, { replace: true });
  }, [loading, searchParams, setSearchParams, step, stepId, creationSteps]);

  useEffect(() => {
    if (loading) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    formRef.current?.querySelector('[data-step-heading]')?.focus({ preventScroll: true });
  }, [loading, step]);

  useEffect(() => {
    if (focusVersion) {
      const invalidField =
        formRef.current?.querySelector('label[for="cover"][data-validation-focus]') ??
        formRef.current?.querySelector('[data-validation-focus]') ??
        formRef.current?.querySelector('[aria-invalid="true"]');
      invalidField?.focus();
    }
  }, [focusVersion]);

  function changeDraft(updater) {
    if (eventStatus === 'PENDING_REVIEW' || savingRef.current) return;
    setDraft(updater);
    revision.current += 1;
    setDirty(true);
    setCompleted(false);
    setErrors({});
    setStatus('');
  }
  const updateInfo = (field, value) => changeDraft((current) => ({
    ...current,
    [field]: value,
    ...(field === 'seatingMap' && current.seatingMap?.url !== value?.url
      ? { shows: current.shows.map((show) => ({ ...show, tickets: show.tickets.map((ticket) => ({ ...ticket, zones: [] })) })) }
      : {}),
  }));
  const updateVenue = (field, value) =>
    changeDraft((current) => ({ ...current, venue: { ...current.venue, [field]: value } }));
  const updateShow = (id, field, value) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.map((show) => (show.id === id ? { ...show, [field]: value } : show)),
    }));
  const updateTicket = (showId, ticketId, field, value) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.map((show) =>
        show.id === showId
          ? {
              ...show,
              tickets: show.tickets.map((ticket) =>
                ticket.id === ticketId ? { ...ticket, [field]: value } : ticket,
              ),
            }
          : show,
      ),
    }));
  const addShow = () => changeDraft((current) => ({
    ...current,
    shows: [...current.shows, makeShow(orderLimit ?? undefined, current.shows[0]?.tickets)],
  }));
  const removeShow = (id) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.length > 1 ? current.shows.filter((show) => show.id !== id) : current.shows,
    }));
  const addTicket = (showId) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.map((show) =>
        show.id === showId ? { ...show, tickets: [...show.tickets, { ...makeTicket(orderLimit ?? undefined), colorCode: ticketPalette[show.tickets.length % ticketPalette.length] }] } : show,
      ),
    }));
  const removeTicket = (showId, ticketId) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.map((show) =>
        show.id === showId && show.tickets.length > 1
          ? { ...show, tickets: show.tickets.filter((ticket) => ticket.id !== ticketId) }
          : show,
      ),
    }));
  const updateZones = (showId, zonesByTicket) => changeDraft((current) => ({
    ...current,
    shows: current.shows.map((show) => show.id === showId
      ? { ...show, tickets: show.tickets.map((ticket) => ({ ...ticket, zones: zonesByTicket[ticket.id] || [] })) }
      : show),
  }));

  function goToStep(target) {
    if (uploading || savingRef.current) return;
    const invalid = eventStatus === 'PENDING_REVIEW' ? creationSteps.length - 1 : firstInvalidCreationStep(draft, orderLimit);
    if (invalid < target) {
      setErrors(validateCreationStep(draft, invalid, orderLimit));
      setFocusVersion((value) => value + 1);
      setStatus('Vui lòng kiểm tra các thông tin được đánh dấu.');
      target = invalid;
    } else {
      setErrors({});
      setStatus('');
    }
    const next = new URLSearchParams(searchParams);
    next.set('step', creationSteps[target].id);
    setSearchParams(next);
  }

  async function saveDraft(complete = completed && !dirty) {
    if (eventStatus === 'PENDING_REVIEW' || savingRef.current || loading || uploading) return;
    if (orderLimit && draft.shows.some((show) => show.tickets.some(
      (ticket) => Number(ticket.maxPerOrder) > effectiveOrderLimit(ticket.totalQuantity, orderLimit),
    ))) {
      goToStep(1);
      setStatus('Vui lòng sửa số vé tối đa mỗi đơn trước khi lưu.');
      return;
    }
    if (complete) {
      const invalid = firstInvalidCreationStep(draft, orderLimit);
      if (invalid < creationSteps.length - 1) {
        goToStep(creationSteps.length - 1);
        return;
      }
    }
    savingRef.current = true;
    setSaving(true);
    setStatus('');
    const savedRevision = revision.current,
      timestamp = Date.now();
    const saveLocal = (serverEventId, done = complete) =>
      writeEventDraft({
        version: 2,
        ownerId,
        draft,
        savedAt: timestamp,
        completed: done,
        eventStatus: complete ? eventStatus : 'DRAFT',
        serverEventId,
      });
    try {
      // 1) Luôn lưu cục bộ trước để không mất nội dung khi mất mạng.
      await saveLocal(serverDraftId.current);

      // 2) UC[21] luồng thay thế bước 5: lưu Event = DRAFT trên máy chủ.
      //    Đã có eventId thì cập nhật (PUT) để không sinh sự kiện trùng.
      const syncable = complete || canSyncDraftToServer(draft);
      let serverMessage = '';
      let serverError = '';
      if (syncable) {
        try {
          const result = await createEvent(draft, 'DRAFT', serverDraftId.current);
          const isNew = serverDraftId.current !== result.eventId;
          serverDraftId.current = result.eventId;
          serverMessage = result.message;
          if (isNew) await saveLocal(result.eventId).catch(() => {});
        } catch (error) {
          serverError =
            error instanceof ApiError ? error.message : 'Không thể kết nối máy chủ. Vui lòng thử lại sau.';
          if (complete) await saveLocal(serverDraftId.current, false).catch(() => {});
        }
      }

      if (!mounted.current) return;
      setSavedAt(timestamp);
      if (revision.current === savedRevision) {
        setDirty(false);
        setCompleted(Boolean(complete && !serverError));
      }
      if (serverError) {
        setStatus(
          complete
            ? `Đã lưu bản nháp trên trình duyệt nhưng chưa lưu được lên máy chủ: ${serverError}`
            : 'Đã lưu bản nháp trên trình duyệt này.',
        );
      } else if (syncable) {
        setStatus(serverMessage || 'Đã lưu bản nháp thành công.');
      } else {
        setStatus('Đã lưu bản nháp trên trình duyệt này.');
      }
    } catch {
      if (mounted.current)
        setStatus('Không thể lưu bản nháp. Vui lòng thử lại hoặc kiểm tra dung lượng trình duyệt.');
    } finally {
      savingRef.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  async function submitForReview() {
    // Main Flow bước 5-6 [21]: Gửi kiểm duyệt → status = PENDING_REVIEW
    if (eventStatus !== 'DRAFT' || savingRef.current || loading || uploading) return;
    const invalid = firstInvalidCreationStep(draft, orderLimit);
    if (invalid < creationSteps.length - 1) {
      goToStep(invalid);
      return;
    }
    savingRef.current = true;
    setSaving(true);
    setStatus('');
    const savedRevision = revision.current, timestamp = Date.now();
    try {
      // UC[21] bước 6: máy chủ kiểm tra dữ liệu và cập nhật Event = PENDING_REVIEW.
      const result = await createEvent(draft, 'PENDING_REVIEW', serverDraftId.current);
      if (result.status !== 'PENDING_REVIEW')
        throw new ApiError('Máy chủ chưa xác nhận trạng thái chờ kiểm duyệt. Vui lòng thử lại.');
      serverDraftId.current = null;
      // Sự kiện đã nằm trên máy chủ: xóa bản nháp cục bộ để không gửi trùng.
      await writeEventDraft(null).catch(() => {});
      if (!mounted.current) return;
      // Only show the approval-success panel after the server has persisted the event.
      setEventStatus('PENDING_REVIEW');
      setSavedAt(timestamp);
      if (revision.current === savedRevision) { setDirty(false); setCompleted(true); }
    } catch (error) {
      if (mounted.current) {
        setEventStatus('DRAFT');
        setStatus(error instanceof ApiError ? error.message : 'Không thể gửi kiểm duyệt. Vui lòng thử lại.');
      }
    } finally {
      savingRef.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function submitStep(event) {
    event.preventDefault();
    if (uploading || savingRef.current) return;
    if (eventStatus === 'PENDING_REVIEW') {
      if (step < creationSteps.length - 1) goToStep(step + 1);
      return;
    }
    if (step === creationSteps.length - 1) {
      saveDraft(true);
      return;
    }
    const nextErrors = validateCreationStep(draft, step, orderLimit);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setFocusVersion((value) => value + 1);
      setStatus('Vui lòng kiểm tra các thông tin được đánh dấu.');
    } else goToStep(step + 1);
  }

  return {
    orderLimit,
    draft,
    creationSteps,
    step,
    allowedStep,
    loading,
    saving,
    uploading,
    setImageUploading,
    dirty,
    completed,
    eventStatus,
    savedAt,
    errors,
    status,
    formRef,
    updateInfo,
    updateVenue,
    updateShow,
    updateTicket,
    updateZones,
    addShow,
    removeShow,
    addTicket,
    removeTicket,
    goToStep,
    saveDraft,
    submitStep,
    submitForReview,
  };
}
