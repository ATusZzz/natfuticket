import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  creationSteps,
  makeEventDraft,
  makeShow,
  makeTicket,
  firstInvalidCreationStep,
  validateCreationStep,
} from '../data/eventCreation.js';
import { normalizeEventDraftRecord, readEventDraft, writeEventDraft } from '../services/eventDrafts.js';
import { demoOrganizer } from '../services/mockOrganizerService.js';

export default function useEventCreation() {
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
  const stepId = searchParams.get('step');
  const requestedStep = creationSteps.findIndex(({ id }) => id === stepId);
  const allowedStep = firstInvalidCreationStep(draft);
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
    readEventDraft()
      .then((storedRecord) => {
        if (cancelled) return;
        const record = normalizeEventDraftRecord(storedRecord);
        if (record) {
          setDraft(record.draft);
          setSavedAt(record.savedAt);
          setCompleted(Boolean(record.completed));
          if (record.eventStatus) setEventStatus(record.eventStatus);
          setStatus(record.migrationNotice || 'Đã khôi phục bản nháp trên trình duyệt này.');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('Không thể đọc bản nháp đã lưu. Bạn vẫn có thể nhập thông tin sự kiện.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (loading || stepId === creationSteps[step].id) return;
    const next = new URLSearchParams(searchParams);
    next.set('step', creationSteps[step].id);
    setSearchParams(next, { replace: true });
  }, [loading, searchParams, setSearchParams, step, stepId]);

  useEffect(() => {
    if (loading) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    formRef.current?.querySelector('[data-step-heading]')?.focus({ preventScroll: true });
  }, [loading, step]);

  useEffect(() => {
    if (focusVersion) {
      const invalidField =
        formRef.current?.querySelector('[data-validation-focus]') ??
        formRef.current?.querySelector('[aria-invalid="true"]');
      invalidField?.focus();
    }
  }, [focusVersion]);

  function changeDraft(updater) {
    setDraft(updater);
    revision.current += 1;
    setDirty(true);
    setCompleted(false);
    setErrors({});
    setStatus('');
  }
  const updateInfo = (field, value) => changeDraft((current) => ({ ...current, [field]: value }));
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
  const addShow = () => changeDraft((current) => ({ ...current, shows: [...current.shows, makeShow()] }));
  const removeShow = (id) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.length > 1 ? current.shows.filter((show) => show.id !== id) : current.shows,
    }));
  const addTicket = (showId) =>
    changeDraft((current) => ({
      ...current,
      shows: current.shows.map((show) =>
        show.id === showId ? { ...show, tickets: [...show.tickets, makeTicket()] } : show,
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

  function goToStep(target) {
    if (uploading || savingRef.current) return;
    const invalid = firstInvalidCreationStep(draft);
    if (invalid < target) {
      setErrors(validateCreationStep(draft, invalid));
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
    if (savingRef.current || loading || uploading) return;
    if (complete) {
      const invalid = firstInvalidCreationStep(draft);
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
    try {
      await writeEventDraft({
        version: 2,
        ownerId: demoOrganizer.id,
        draft,
        savedAt: timestamp,
        completed: complete,
        eventStatus: complete ? eventStatus : 'DRAFT',
      });
      if (!mounted.current) return;
      setSavedAt(timestamp);
      if (revision.current === savedRevision) {
        setDirty(false);
        setCompleted(complete);
      }
      setStatus(
        complete
          ? 'Đã lưu bản nháp hoàn chỉnh. Sự kiện chưa được công bố.'
          : 'Đã lưu bản nháp trên trình duyệt này.',
      );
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
    if (savingRef.current || loading || uploading) return;
    const invalid = firstInvalidCreationStep(draft);
    if (invalid < creationSteps.length - 1) {
      goToStep(invalid);
      return;
    }
    setEventStatus('PENDING_REVIEW');
    savingRef.current = true;
    setSaving(true);
    setStatus('');
    const savedRevision = revision.current, timestamp = Date.now();
    try {
      await writeEventDraft({
        version: 2,
        ownerId: demoOrganizer.id,
        draft,
        savedAt: timestamp,
        completed: true,
        eventStatus: 'PENDING_REVIEW',
      });
      if (!mounted.current) return;
      setSavedAt(timestamp);
      if (revision.current === savedRevision) { setDirty(false); setCompleted(true); }
      setStatus('Sự kiện đã được gửi kiểm duyệt. Admin sẽ xem xét và phê duyệt trong thời gian sớm nhất.');
    } catch {
      if (mounted.current) {
        setEventStatus('DRAFT');
        setStatus('Không thể gửi kiểm duyệt. Vui lòng thử lại.');
      }
    } finally {
      savingRef.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function submitStep(event) {
    event.preventDefault();
    if (uploading || savingRef.current) return;
    if (step === creationSteps.length - 1) {
      saveDraft(true);
      return;
    }
    const nextErrors = validateCreationStep(draft, step);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      setFocusVersion((value) => value + 1);
      setStatus('Vui lòng kiểm tra các thông tin được đánh dấu.');
    } else goToStep(step + 1);
  }

  return {
    draft,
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
