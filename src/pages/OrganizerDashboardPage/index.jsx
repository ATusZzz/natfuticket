import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLink from '../../components/common/AppLink.jsx';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useAuthSession from '../../hooks/useAuthSession.js';
import { demoOrganizer, getDraftForOrganizer } from '../../services/mockOrganizerService.js';
import { isEventDraftRecord } from '../../services/eventDrafts.js';
import {
  EVENT_STATUS_FILTERS,
  EVENT_STATUS_META,
  canCancelEventStatus,
  checkInClosed,
  cancelOrganizerEvent,
  fetchOrganizerEvents,
} from '../../services/organizerEvents.js';
import { formatVND } from '../../utils/classes.js';
import { formatEventDate } from '../../utils/eventSearch.js';
import TicketQuantityModal from './TicketQuantityModal.jsx';
import TicketSalesStatusModal from './TicketSalesStatusModal.jsx';
import EventRevenueModal from './EventRevenueModal.jsx';
import EventStatisticsModal from './EventStatisticsModal.jsx';
import EventBookingsModal from './EventBookingsModal.jsx';
import CreateStaffModal from './CreateStaffModal.jsx';
import StaffAccountsModal from './StaffAccountsModal.jsx';
import CheckInProgressModal from './CheckInProgressModal.jsx';
import EventPaymentInfoModal from './EventPaymentInfoModal.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/tong_quan_btc.css?inline';

function formatOrganizerEventDateTime(event) {
  if (!event?.startDate) {
    return 'Chưa thiết lập lịch diễn';
  }
  const raw = String(event.startDate);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return event.timeLabel ? `${formatEventDate(raw)} · ${event.timeLabel}` : formatEventDate(raw);
  }
  const parsedStart = new Date(raw);
  if (Number.isNaN(parsedStart.getTime())) {
    return raw;
  }
  const dateFmt = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  if (event.endDate) {
    const parsedEnd = new Date(event.endDate);
    if (!Number.isNaN(parsedEnd.getTime())) {
      return `${dateFmt.format(parsedStart)} – ${dateFmt.format(parsedEnd)}`;
    }
  }
  return dateFmt.format(parsedStart);
}

function formatTableEventStart(event) {
  if (!event?.startDate) {
    return { primary: 'Chưa đặt lịch', secondary: '' };
  }
  const raw = String(event.startDate);
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return { primary: formatEventDate(raw), secondary: event.timeLabel || '' };
  }
  const parsedStart = new Date(raw);
  if (Number.isNaN(parsedStart.getTime())) {
    return { primary: raw, secondary: '' };
  }
  const dayStr = new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsedStart);
  const timeStr = new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsedStart);
  return { primary: dayStr, secondary: timeStr };
}

export default function OrganizerDashboardPage() {
  const { user } = useAuthSession();
  const [searchParams, setSearchParams] = useSearchParams();
  const organizerDisplayName = user?.fullName?.trim() || user?.email || demoOrganizer.name;
  const organizerOwnerId = user?.id != null ? String(user.id) : demoOrganizer.id;

  const [events, setEvents] = useState([]);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [activeFeatureMessage, setActiveFeatureMessage] = useState('');
  const [ticketQuantityEvent, setTicketQuantityEvent] = useState(null);
  const [ticketSalesStatusEvent, setTicketSalesStatusEvent] = useState(null);
  const [eventRevenueEvent, setEventRevenueEvent] = useState(null);
  const [eventStatisticsEvent, setEventStatisticsEvent] = useState(null);
  const [eventBookingsEvent, setEventBookingsEvent] = useState(null);
  const [staffEvent, setStaffEvent] = useState(null);
  const [staffAccountsEvent, setStaffAccountsEvent] = useState(null);
  const [checkInProgressEvent, setCheckInProgressEvent] = useState(null);
  const [paymentInfoEvent, setPaymentInfoEvent] = useState(null);
  const [deepLinkNotice, setDeepLinkNotice] = useState('');
  const [draftRecord, setDraftRecord] = useState(null);
  const handledDeepLinkRef = useRef('');

  // State cho UC[34] Hủy sự kiện (Cancel Event)
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');
  const reasonInputRef = useRef(null);
  const managementPanelRef = useRef(null);
  const lastActiveEventIdRef = useRef(null);
  const lastTriggerElementRef = useRef(null);

  function getManageButtonElement(eventId) {
    if (eventId == null || typeof document === 'undefined') return null;
    return document.querySelector(`[data-manage-event-btn="${String(eventId)}"]`);
  }

  function openEventDrawer(eventId, triggerElement = null) {
    const resolvedTrigger =
      triggerElement || getManageButtonElement(eventId) || document.activeElement;
    lastTriggerElementRef.current = resolvedTrigger;
    lastActiveEventIdRef.current = eventId;
    setSelectedEventId(eventId);
    setActiveFeatureMessage('');
    setTimeout(() => {
      const closeBtn = document.getElementById('btn-close-event-drawer');
      if (closeBtn && typeof closeBtn.focus === 'function') {
        closeBtn.focus();
      } else {
        managementPanelRef.current?.focus();
      }
    }, 0);
  }

  function closeEventDrawer() {
    const targetEventId = selectedEventId ?? lastActiveEventIdRef.current;
    const returnFocusEl =
      getManageButtonElement(targetEventId) || lastTriggerElementRef.current;
    setSelectedEventId(null);
    setActiveFeatureMessage('');
    setTicketQuantityEvent(null);
    setTicketSalesStatusEvent(null);
    setEventRevenueEvent(null);
    setEventStatisticsEvent(null);
    setEventBookingsEvent(null);
    setStaffEvent(null);
    setStaffAccountsEvent(null);
    setCheckInProgressEvent(null);
    setPaymentInfoEvent(null);
    if (searchParams.has('eventId') || searchParams.has('action')) {
      const next = new URLSearchParams(searchParams);
      next.delete('eventId');
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
    if (returnFocusEl && typeof returnFocusEl.focus === 'function') {
      returnFocusEl.focus();
      setTimeout(() => {
        const latestBtn = getManageButtonElement(targetEventId) || returnFocusEl;
        latestBtn?.focus();
      }, 0);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setLoadError('');

    fetchOrganizerEvents({ status: 'ALL', signal: controller.signal })
      .then((items) => {
        if (cancelled) return;
        setEvents(items);
        setSelectedEventId((prev) => {
          if (prev != null && items.some((item) => String(item.id) === String(prev))) {
            return prev;
          }
          return null;
        });
      })
      .catch((error) => {
        if (cancelled || error?.name === 'AbortError') return;
        setEvents([]);
        setLoadError(error?.message || 'Không thể tải danh sách sự kiện từ máy chủ.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [refreshVersion]);

  // The server decides eligibility. A timer only tells us when to request fresh flags.
  useEffect(() => {
    if (loading || loadError || paymentInfoEvent || cancelSubmitting) return;
    const controller = new AbortController();
    let timer;
    let pending = false;
    const refresh = async () => {
      if (pending || controller.signal.aborted || document.hidden) return;
      pending = true;
      try {
        const items = await fetchOrganizerEvents({ status: 'ALL', signal: controller.signal });
        if (!controller.signal.aborted) {
          setEvents(items);
          setCancelTarget((target) =>
            target && items.some((item) => item.id === target.id && item.canCancel) ? target : null,
          );
        }
      } catch {
        if (!controller.signal.aborted) timer = setTimeout(refresh, 30000);
      } finally {
        pending = false;
      }
    };
    const now = Date.now();
    const ends = events
      .filter((item) => !item.canAccessPaymentInfo && ['PUBLISHED', 'COMPLETED'].includes(item.status))
      .flatMap((item) => [Date.parse(item.endedAt), Date.parse(item.nextCheckInChangeAt)])
      .filter(Number.isFinite);
    if (ends.length) {
      const wait = Math.min(...ends) - now;
      timer = setTimeout(refresh, wait <= 0 ? 30000 : Math.min(wait + 300, 2147483647));
    }
    const onReturn = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener('visibilitychange', onReturn);
    window.addEventListener('pageshow', onReturn);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', onReturn);
      window.removeEventListener('pageshow', onReturn);
    };
  }, [events, loading, loadError, paymentInfoEvent, cancelSubmitting]);

  // Điều hướng trực tiếp từ email nhắc bổ sung thông tin nhận tiền (?eventId={id}&action=payment-info)
  useEffect(() => {
    const rawEventId = searchParams.get('eventId');
    const action = searchParams.get('action');
    if (action !== 'payment-info' || !rawEventId) {
      handledDeepLinkRef.current = '';
      return;
    }
    if (loading) return;

    const key = `${rawEventId}:${action}`;
    if (handledDeepLinkRef.current === key) return;
    handledDeepLinkRef.current = key;

    const clearDeepLinkParams = () => {
      const next = new URLSearchParams(searchParams);
      next.delete('eventId');
      next.delete('action');
      setSearchParams(next, { replace: true });
    };

    if (loadError) {
      clearDeepLinkParams();
      return;
    }

    const matched = events.find((item) => String(item.id) === String(rawEventId));
    if (!matched) {
      setDeepLinkNotice(
        'Không tìm thấy sự kiện yêu cầu hoặc bạn không có quyền truy cập thông tin nhận tiền của sự kiện này.',
      );
      clearDeepLinkParams();
      return;
    }

    if (!matched.canAccessPaymentInfo) {
      setSelectedEventId(matched.id);
      setDeepLinkNotice(
        `Sự kiện "${matched.title}" chưa kết thúc hoặc không đủ điều kiện để truy cập thông tin nhận tiền.`,
      );
      clearDeepLinkParams();
      return;
    }

    setDeepLinkNotice('');
    setSelectedEventId(matched.id);
    setPaymentInfoEvent(matched);
  }, [loading, loadError, events, searchParams, setSearchParams]);

  function closePaymentInfoModal() {
    setPaymentInfoEvent(null);
    if (searchParams.has('eventId') || searchParams.has('action')) {
      const next = new URLSearchParams(searchParams);
      next.delete('eventId');
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  }

  const syncPaymentInfo = useCallback((updated) => {
    if (!updated?.eventId) return;
    setEvents((prev) =>
      prev.map((item) =>
        String(item.id) === String(updated.eventId)
          ? {
              ...item,
              status: updated.eventStatus || item.status,
              endedAt: updated.endedAt || item.endedAt,
              canCancel: false,
              canAccessPaymentInfo: true,
              hasPaymentInfo: Boolean(updated.paymentInfo),
              payoutStatus: updated.payout?.status || null,
            }
          : item,
      ),
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    getDraftForOrganizer(organizerOwnerId)
      .then((record) => {
        if (!cancelled && isEventDraftRecord(record)) setDraftRecord(record);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [organizerOwnerId]);

  const statusCounts = useMemo(() => {
    const counts = { ALL: events.length };
    for (const key of Object.keys(EVENT_STATUS_META)) {
      counts[key] = 0;
    }
    for (const event of events) {
      counts[event.status] = (counts[event.status] || 0) + 1;
    }
    return counts;
  }, [events]);

  const visibleEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi');
    return events.filter((event) => {
      if (statusFilter !== 'ALL' && event.status !== statusFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = `${event.title} ${event.venueName || ''} ${event.city || ''} ${event.status}`.toLocaleLowerCase('vi');
      return haystack.includes(normalizedQuery);
    });
  }, [events, statusFilter, query]);

  const selectedEvent = useMemo(() => {
    if (!events.length || selectedEventId == null) return null;
    return events.find((event) => String(event.id) === String(selectedEventId)) || null;
  }, [events, selectedEventId]);

  useEffect(() => {
    if (!selectedEvent) return undefined;

    function handleKeyDown(event) {
      if (cancelTarget) {
        if (event.key === 'Escape' && !cancelSubmitting) {
          event.preventDefault();
          setCancelTarget(null);
          setCancelReason('');
          setCancelError('');
        }
        return;
      }

      if (
        paymentInfoEvent ||
        ticketQuantityEvent ||
        ticketSalesStatusEvent ||
        eventRevenueEvent ||
        eventStatisticsEvent ||
        eventBookingsEvent ||
        staffEvent ||
        staffAccountsEvent ||
        checkInProgressEvent
      ) {
        return;
      }

      if (event.key === 'Escape') {
        event.preventDefault();
        closeEventDrawer();
        return;
      }

      if (event.key === 'Tab' && managementPanelRef.current) {
        const focusableSelector =
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const focusableNodes = Array.from(
          managementPanelRef.current.querySelectorAll(focusableSelector),
        ).filter((node) => !node.hasAttribute('disabled') && node.offsetParent !== null);

        if (!focusableNodes.length) {
          event.preventDefault();
          managementPanelRef.current.focus();
          return;
        }

        const firstNode = focusableNodes[0];
        const lastNode = focusableNodes[focusableNodes.length - 1];
        const activeElement = document.activeElement;
        const isInsideDrawer = managementPanelRef.current.contains(activeElement);

        if (event.shiftKey) {
          if (!isInsideDrawer || activeElement === firstNode) {
            event.preventDefault();
            lastNode.focus();
          }
        } else if (!isInsideDrawer || activeElement === lastNode) {
          event.preventDefault();
          firstNode.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  });

  const totalSoldTickets = useMemo(
    () => events.reduce((sum, event) => sum + (Number(event.soldTickets) || 0), 0),
    [events],
  );
  const totalRevenue = useMemo(
    () => events.reduce((sum, event) => sum + (Number(event.revenue) || 0), 0),
    [events],
  );

  const visibleDraft =
    draftRecord?.draft &&
    `${draftRecord.draft.name} ${draftRecord.draft.venue}`
      .toLocaleLowerCase('vi')
      .includes(query.trim().toLocaleLowerCase('vi'))
      ? draftRecord
      : null;

  function openCancelModal(event) {
    setActionSuccessMessage('');
    setCancelTarget(event);
    setCancelReason('');
    setCancelError('');
    setTimeout(() => {
      reasonInputRef.current?.focus();
    }, 0);
  }

  function closeCancelModal() {
    if (cancelSubmitting) return;
    setCancelTarget(null);
    setCancelReason('');
    setCancelError('');
  }

  async function handleConfirmCancel(formEvent) {
    formEvent.preventDefault();
    if (!cancelTarget || cancelSubmitting) return;

    const trimmedReason = cancelReason.trim();
    if (!trimmedReason) {
      setCancelError('Vui lòng nhập lý do hủy sự kiện.');
      reasonInputRef.current?.focus();
      return;
    }

    setCancelSubmitting(true);
    setCancelError('');

    try {
      const response = await cancelOrganizerEvent(cancelTarget.id, { reason: trimmedReason });
      const nextStatus = response?.status || 'CANCELLED';
      setEvents((prev) =>
        prev.map((item) =>
          String(item.id) === String(cancelTarget.id)
            ? { ...item, status: nextStatus, canCancel: false, canAccessPaymentInfo: false }
            : item,
        ),
      );
      setSelectedEventId(cancelTarget.id);
      setActionSuccessMessage(
        response?.message ||
          `Đã hủy sự kiện "${cancelTarget.title}" thành công. Hệ thống đã ngừng mở bán vé và hủy các suất diễn chưa diễn ra.`,
      );
      setCancelTarget(null);
      setCancelReason('');
    } catch (error) {
      if (error?.status === 409) {
        setCancelTarget(null);
        setDeepLinkNotice(error.message || 'Trạng thái sự kiện đã thay đổi.');
        setRefreshVersion((version) => version + 1);
        return;
      }
      setCancelError(
        error?.message ||
          'Không thể hủy sự kiện này. Vui lòng kiểm tra trạng thái sự kiện hoặc thử lại.',
      );
    } finally {
      setCancelSubmitting(false);
    }
  }

  const selectedStatusMeta = selectedEvent
    ? EVENT_STATUS_META[selectedEvent.status] || EVENT_STATUS_META.PUBLISHED
    : null;
  const fillRate =
    selectedEvent && selectedEvent.totalTickets > 0
      ? Math.min(100, Math.round((selectedEvent.soldTickets / selectedEvent.totalTickets) * 100))
      : 0;
  const gateClosed = checkInClosed(selectedEvent);
  const checkInAvailable = !gateClosed && selectedEvent.canCheckIn === true;
  const nextOpening = Date.parse(selectedEvent?.nextCheckInChangeAt);

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="tong_quan_btc" />
      <Sidebar variant="tong_quan_btc" />
      <main className="min-h-screen w-full bg-[#070e1d] pt-20 lg:pl-64">
        <div className="mx-auto max-w-7xl space-y-7 px-4 py-7 lg:px-8">
          {/* Hero Header */}
          <section className="flex flex-col justify-between gap-5 rounded-[24px] border border-[#E2DED5] bg-gradient-to-br from-white to-[#F0EEE8] p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div className="min-w-0">
              <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                  storefront
                </Icon>
                Khu vực Nhà tổ chức (Organizer)
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-[#20252B] sm:text-3xl">
                Quản lý sự kiện của bạn
              </h1>
              <p className="mt-2 text-sm text-[#68727C]">{organizerDisplayName}</p>
            </div>
            <AppLink
              to="/tao-su-kien?step=info"
              className="vv-cta-text inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#C94932] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
            >
              <Icon className="material-symbols-outlined text-xl" aria-hidden="true">
                add
              </Icon>
              Tạo sự kiện
            </AppLink>
          </section>

          {/* Thông báo kết quả hủy sự kiện (UC[34] Main Flow 7) */}
          {actionSuccessMessage && (
            <div
              id="organizer-action-feedback"
              role="status"
              className="flex items-start justify-between gap-4 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <Icon className="material-symbols-outlined text-xl text-emerald-700" aria-hidden="true">
                  check_circle
                </Icon>
                <div>
                  <p className="font-bold">Thông báo hệ thống</p>
                  <p className="mt-0.5">{actionSuccessMessage}</p>
                </div>
              </div>
              <Button
                type="button"
                onClick={() => setActionSuccessMessage('')}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                Đóng
              </Button>
            </div>
          )}

          {deepLinkNotice && (
            <div
              id="organizer-deeplink-notice"
              data-testid="organizer-deeplink-notice"
              role="alert"
              className="flex items-start justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <Icon className="material-symbols-outlined text-xl text-amber-700" aria-hidden="true">
                  info
                </Icon>
                <p className="font-medium">{deepLinkNotice}</p>
              </div>
              <Button
                type="button"
                onClick={() => setDeepLinkNotice('')}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Đóng
              </Button>
            </div>
          )}

          {loadError && (
            <div
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
            >
              {loadError}
            </div>
          )}

          {/* Thống kê tổng quan */}
          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#94A3B8]">Sự kiện của bạn</p>
                <Icon
                  className="material-symbols-outlined rounded-lg bg-primary/10 p-2 text-xl text-primary"
                  aria-hidden="true"
                >
                  event
                </Icon>
              </div>
              <p className="mt-4 text-2xl font-extrabold text-white">{events.length}</p>
              <p className="mt-1 text-xs text-[#78879c]">
                Đang mở bán: {statusCounts.PUBLISHED || 0} · Bản nháp: {statusCounts.DRAFT || 0}
              </p>
            </article>

            <article className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#94A3B8]">Vé đã bán</p>
                <Icon
                  className="material-symbols-outlined rounded-lg bg-primary/10 p-2 text-xl text-primary"
                  aria-hidden="true"
                >
                  confirmation_number
                </Icon>
              </div>
              <p className="mt-4 text-2xl font-extrabold text-white">
                {totalSoldTickets.toLocaleString('vi-VN')}
              </p>
              <p className="mt-1 text-xs text-[#78879c]">Tổng số vé đã bán trên các sự kiện</p>
            </article>

            <article className="rounded-2xl border border-[#263248] bg-[#141b2b] p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#94A3B8]">Doanh thu</p>
                <Icon
                  className="material-symbols-outlined rounded-lg bg-primary/10 p-2 text-xl text-primary"
                  aria-hidden="true"
                >
                  payments
                </Icon>
              </div>
              <p className="mt-4 text-2xl font-extrabold text-white">{formatVND(totalRevenue)}</p>
              <p className="mt-1 text-xs text-[#78879c]">Tổng doanh thu ghi nhận từ vé đã bán</p>
            </article>
          </div>

          {/* UC[23] Danh sách sự kiện thuộc Organizer + Lọc theo trạng thái */}
          <section
            id="managed-events"
            className="overflow-hidden rounded-2xl border border-[#263248] bg-[#141b2b] shadow-sm"
            aria-label="Danh sách sự kiện của bạn"
          >
            <div className="flex flex-col gap-3 border-b border-[#263248] p-4 lg:flex-row lg:items-center lg:justify-between">
              {/* UC[23] Alternate Flow +2: Lọc danh sách sự kiện theo trạng thái */}
              <div
                role="group"
                aria-label="Lọc sự kiện theo trạng thái"
                className="flex flex-wrap items-center gap-1.5"
              >
                {EVENT_STATUS_FILTERS.map((filter) => {
                  const active = statusFilter === filter.value;
                  const count = statusCounts[filter.value] ?? 0;
                  return (
                    <Button
                      key={filter.value}
                      type="button"
                      data-status-filter={filter.value}
                      aria-pressed={active}
                      onClick={() => setStatusFilter(filter.value)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'vv-cta-text border-[#C94932] bg-[#C94932] text-white'
                          : 'border-[#E2DED5] bg-[#F6F4EF] text-[#414A52] hover:border-[#C94932]/50 hover:text-[#20252B]'
                      }`}
                    >
                      <span>{filter.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-white text-[#68727C]'
                        }`}
                      >
                        {count}
                      </span>
                    </Button>
                  );
                })}
              </div>

              <label className="relative block w-full lg:w-64 shrink-0">
                <span className="sr-only">Tìm sự kiện của tôi</span>
                <Icon
                  className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#8190a5]"
                  aria-hidden="true"
                >
                  search
                </Icon>
                <input
                  id="organizer-event-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tên sự kiện hoặc địa điểm"
                  className="w-full rounded-lg border border-[#334155] bg-[#0c1322] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#718096] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
            </div>

            {loading ? (
              <div className="px-5 py-12 text-center text-sm text-[#68727C]" role="status">
                Đang tải danh sách sự kiện của bạn...
              </div>
            ) : visibleEvents.length ? (
              <div className="w-full overflow-x-auto">
                <table className="w-full table-fixed text-left">
                  <thead className="bg-[#0c1322] text-xs uppercase tracking-wide text-[#94A3B8]">
                    <tr>
                      <th scope="col" className="w-[34%] px-3.5 py-3">
                        Hình ảnh & Sự kiện
                      </th>
                      <th scope="col" className="w-[13%] px-3 py-3">
                        Thời gian
                      </th>
                      <th scope="col" className="w-[14%] px-3 py-3">
                        Trạng thái
                      </th>
                      <th scope="col" className="w-[12%] px-3 py-3">
                        Vé đã bán
                      </th>
                      <th scope="col" className="w-[12%] px-3 py-3">
                        Doanh thu
                      </th>
                      <th scope="col" className="w-[15%] px-3.5 py-3 text-right">
                        Thao tác
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263248] text-sm text-white">
                    {visibleEvents.map((event) => {
                      const statusMeta =
                        EVENT_STATUS_META[event.status] || EVENT_STATUS_META.PUBLISHED;
                      const canCancel =
                        typeof event.canCancel === 'boolean'
                          ? event.canCancel
                          : canCancelEventStatus(event.status);
                      const timeParts = formatTableEventStart(event);

                      return (
                        <tr
                          key={event.id}
                          data-event-row={event.id}
                          onClick={() => openEventDrawer(event.id)}
                          className="cursor-pointer transition-colors hover:bg-[#F6F4EF]"
                        >
                          <td className="px-3.5 py-3.5">
                            <div className="flex items-center gap-3 min-w-0">
                              {event.thumbnailUrl ? (
                                <img
                                  src={event.thumbnailUrl}
                                  alt={`Ảnh sự kiện ${event.title}`}
                                  className="h-12 w-16 shrink-0 rounded-lg border border-[#E2DED5] object-cover bg-[#F0EEE8]"
                                />
                              ) : (
                                <div
                                  aria-label={`Chưa có ảnh cho ${event.title}`}
                                  className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#D5CFC2] bg-[#F0EEE8] text-[#68727C]"
                                >
                                  <Icon className="material-symbols-outlined text-xl" aria-hidden="true">
                                    image
                                  </Icon>
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-bold text-[#20252B]" title={event.title}>
                                  {event.title}
                                </p>
                                <p
                                  className="mt-0.5 truncate text-xs text-[#68727C]"
                                  title={`${event.categoryName} · ${event.venueName || 'Chưa cập nhật địa điểm'}`}
                                >
                                  {event.categoryName} · {event.venueName || 'Chưa cập nhật địa điểm'}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5 text-[#20252B]">
                            <p className="text-xs font-semibold">{timeParts.primary}</p>
                            {timeParts.secondary && (
                              <p className="mt-0.5 text-[11px] text-[#68727C]">{timeParts.secondary}</p>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <span
                              data-event-status={event.status}
                              title={statusMeta.fullLabel}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
                            >
                              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClass}`} />
                              <span className="truncate">{statusMeta.label}</span>
                            </span>
                          </td>
                          <td className="px-3 py-3.5 text-xs text-[#20252B]">
                            <p className="font-semibold">
                              {event.soldTickets.toLocaleString('vi-VN')} vé
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#68727C]">
                              / {event.totalTickets.toLocaleString('vi-VN')}
                            </p>
                          </td>
                          <td className="px-3 py-3.5 text-xs font-semibold text-[#20252B]">
                            <span className="block truncate" title={formatVND(event.revenue)}>
                              {formatVND(event.revenue)}
                            </span>
                          </td>
                          <td
                            className="px-3.5 py-3.5 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <Button
                                type="button"
                                data-manage-event-btn={event.id}
                                aria-controls="event-management-panel"
                                onClick={(e) => openEventDrawer(event.id, e.currentTarget)}
                                className="rounded-lg border border-[#E2DED5] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#20252B] transition-colors hover:border-[#C94932] hover:text-[#C94932]"
                              >
                                Quản lý
                              </Button>

                              {canCancel ? (
                                <Button
                                  type="button"
                                  onClick={() => openCancelModal(event)}
                                  className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
                                >
                                  Hủy
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  disabled
                                  title="Sự kiện này không thể hủy"
                                  className="cursor-not-allowed rounded-lg border border-[#E2DED5] bg-[#F0EEE8] px-2.5 py-1.5 text-xs font-semibold text-[#68727C] opacity-60"
                                >
                                  Hủy
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-5 py-14 text-center" role="status">
                <Icon className="material-symbols-outlined text-4xl text-[#718096]" aria-hidden="true">
                  search_off
                </Icon>
                <p className="mt-3 font-semibold text-white">Không có sự kiện phù hợp</p>
                <p className="mt-1 text-sm text-[#94A3B8]">
                  Thử chọn trạng thái khác hoặc nhập từ khóa tìm kiếm khác.
                </p>
              </div>
            )}
          </section>

          {visibleDraft && (
            <section
              className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-5"
              aria-labelledby="draft-event-title"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                    Bản nháp trên trình duyệt này
                  </p>
                  <h2 id="draft-event-title" className="mt-1 font-bold text-white">
                    {visibleDraft.draft.name || 'Sự kiện chưa đặt tên'}
                  </h2>
                  <p className="mt-1 text-sm text-[#A7B4C8]">
                    Chưa được công bố · Lưu lúc{' '}
                    {new Intl.DateTimeFormat('vi-VN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    }).format(visibleDraft.savedAt)}
                  </p>
                </div>
                <AppLink
                  to="/tao-su-kien?step=review"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-600/30 px-4 py-2.5 text-sm font-semibold text-amber-900 hover:bg-amber-500/10"
                >
                  Mở bản nháp{' '}
                  <Icon className="material-symbols-outlined text-lg" aria-hidden="true">
                    arrow_forward
                  </Icon>
                </AppLink>
              </div>
            </section>
          )}
        </div>

        {/* UC[23] Main Flow 3 & 4: Panel quản lý nổi (Floating Panel) cho sự kiện đang chọn */}
        {selectedEvent && selectedStatusMeta && (
          <>
            <div
              id="event-drawer-backdrop"
              data-testid="drawer-backdrop"
              aria-hidden="true"
              onClick={closeEventDrawer}
              className="fixed inset-0 z-40 bg-[#20252B]/40 backdrop-blur-[2px] transition-opacity"
            />
            <aside
              id="event-management-panel"
              data-testid="event-management-drawer"
              ref={managementPanelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="selected-event-management-title"
              aria-label={`Quản lý sự kiện ${selectedEvent.title}`}
              tabIndex={-1}
              className="fixed bottom-[2vh] left-1/2 z-50 flex h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl focus:outline-none"
            >
              {/* Panel Header */}
              <div className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-3 sm:px-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold uppercase tracking-wider text-[#C94932]">
                      Bảng điều khiển sự kiện
                    </span>
                  </div>
                  <h2
                    id="selected-event-management-title"
                    className="mt-1 text-xl font-bold leading-snug text-[#20252B] sm:text-2xl"
                  >
                    {selectedEvent.title}
                  </h2>
                </div>

                <Button
                  id="btn-close-event-drawer"
                  data-testid="close-event-drawer-btn"
                  type="button"
                  aria-label="Đóng bảng quản lý sự kiện"
                  onClick={closeEventDrawer}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#20252B] transition-colors hover:border-[#C94932] hover:text-[#C94932] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
                >
                  <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                    close
                  </Icon>
                  <span>Đóng</span>
                </Button>
              </div>

              {/* Panel Scrollable Content */}
              <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4 sm:p-5">
                {/* Tóm tắt thông tin sự kiện đang chọn + Các hành động nhanh */}
                <div className="flex flex-col gap-3 rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-4">
                  <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
                    <dl className="min-w-0 flex-1 space-y-1 text-lg leading-6 text-[#414A52]">
                      <div className="flex items-start gap-1.5">
                        <Icon
                          className="material-symbols-outlined mt-0.5 text-lg text-[#C94932]"
                          aria-hidden="true"
                        >
                          schedule
                        </Icon>
                        <div>
                          <dt className="sr-only">Thời gian</dt>
                          <dd data-testid="drawer-event-time" className="font-semibold text-[#20252B]">
                            {formatOrganizerEventDateTime(selectedEvent)}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Icon
                          className="material-symbols-outlined mt-0.5 text-lg text-[#C94932]"
                          aria-hidden="true"
                        >
                          location_on
                        </Icon>
                        <div>
                          <dt className="sr-only">Địa điểm</dt>
                          <dd data-testid="drawer-event-venue" className="text-[#68727C]">
                            {selectedEvent.venueName || 'Chưa cập nhật địa điểm'}
                            {selectedEvent.city ? ` · ${selectedEvent.city}` : ''}
                          </dd>
                        </div>
                      </div>
                    </dl>
                    <span
                      data-drawer-event-status={selectedEvent.status}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-1.5 text-base font-bold ${selectedStatusMeta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${selectedStatusMeta.dotClass}`} />
                      {selectedStatusMeta.label}
                    </span>
                  </div>

                  {/* Hành động nhanh trên sự kiện */}
                  <div className="grid grid-cols-1 gap-2 border-t border-[#E2DED5] pt-3 sm:grid-cols-3">
                    {(selectedEvent.status === 'PUBLISHED' ||
                      selectedEvent.status === 'COMPLETED') && (
                      <AppLink
                        to={`/chi-tiet-su-kien?event=${encodeURIComponent(selectedEvent.slug || selectedEvent.id)}`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#20252B] hover:border-[#C94932]"
                      >
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                          visibility
                        </Icon>
                        Xem trang sự kiện
                      </AppLink>
                    )}

                    {selectedEvent.status === 'DRAFT' && (
                      <AppLink
                        to="/tao-su-kien?step=info"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#C94932]/40 bg-[#FAE8E1] px-4 py-2.5 text-sm font-semibold text-[#A93624] hover:bg-[#C94932] hover:text-white"
                      >
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                          edit_note
                        </Icon>
                        Tiếp tục chỉnh sửa bản nháp
                      </AppLink>
                    )}

                    {checkInAvailable ? (
                      <AppLink
                        to={`/soat-ve?event=${encodeURIComponent(selectedEvent.id)}&eventName=${encodeURIComponent(selectedEvent.title)}`}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C94932] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#A93624]"
                      >
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">qr_code_scanner</Icon>
                        Soát vé
                      </AppLink>
                    ) : (
                      <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E2DED5] bg-[#F0EEE8] px-4 py-2.5 text-center text-sm font-semibold text-[#68727C]">
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">schedule</Icon>
                        {!gateClosed && Number.isFinite(nextOpening)
                          ? 'Mở soát vé từ ' + new Date(nextOpening).toLocaleString('vi-VN', {
                              timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short',
                            })
                          : 'Đã đóng soát vé'}
                      </span>
                    )}

                    {selectedEvent.canAccessPaymentInfo ? (
                      <Button
                        type="button"
                        data-testid="panel-payment-info-btn"
                        onClick={() => setPaymentInfoEvent(selectedEvent)}
                        className="vv-cta-text inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#C94932] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932]"
                      >
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                          account_balance_wallet
                        </Icon>
                        Thông tin nhận tiền
                      </Button>
                    ) : (typeof selectedEvent.canCancel === 'boolean'
                        ? selectedEvent.canCancel
                        : canCancelEventStatus(selectedEvent.status)) ? (
                      <Button
                        type="button"
                        data-testid="panel-cancel-event-btn"
                        onClick={() => openCancelModal(selectedEvent)}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-800 hover:bg-red-100"
                      >
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                          cancel
                        </Icon>
                        Hủy sự kiện
                      </Button>
                    ) : (
                      <span className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#E2DED5] bg-[#F0EEE8] px-4 py-2.5 text-center text-sm font-semibold text-[#68727C]">
                        <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                          block
                        </Icon>
                        Sự kiện ở trạng thái {selectedStatusMeta.label}
                      </span>
                    )}
                  </div>
                </div>

                {selectedEvent.canAccessPaymentInfo && !selectedEvent.hasPaymentInfo &&
                  (!selectedEvent.payoutStatus || selectedEvent.payoutStatus === 'REJECTED') && (
                  <div
                    role="status"
                    data-testid="payment-info-missing-banner"
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <Icon
                        className="material-symbols-outlined mt-0.5 text-xl text-amber-700"
                        aria-hidden="true"
                      >
                        account_balance_wallet
                      </Icon>
                      <p className="leading-5 font-medium">
                        Vui lòng bổ sung thông tin tài khoản ngân hàng để NATFU Ticket thực hiện đối soát và thanh toán doanh thu sự kiện.
                      </p>
                    </div>
                    <Button
                      type="button"
                      data-testid="banner-add-payment-info-btn"
                      onClick={() => setPaymentInfoEvent(selectedEvent)}
                      className="vv-cta-text inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#C94932] px-4 py-2 text-xs font-bold text-white hover:bg-[#A93624]"
                    >
                      Bổ sung ngay
                    </Button>
                  </div>
                )}

                {activeFeatureMessage && (
                  <div
                    role="status"
                    className="rounded-xl border border-[#C94932]/30 bg-[#FAE8E1]/50 px-4 py-3 text-xs font-medium text-[#20252B]"
                  >
                    {activeFeatureMessage}
                  </div>
                )}

                {/* 9 Chức năng quản lý liên quan theo đúng đặc tả UC[23] Main Flow 4 */}
                <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                  {/* 1. Track Ticket Quantity */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Theo dõi số lượng vé
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        confirmation_number
                      </Icon>
                    </div>
                    <div className="flex flex-1 flex-col justify-center py-1">
                      <p className="text-lg font-extrabold text-[#A93624]">
                        {selectedEvent.soldTickets.toLocaleString('vi-VN')} /{' '}
                        {selectedEvent.totalTickets.toLocaleString('vi-VN')} vé
                      </p>
                      <p className="text-lg font-bold leading-6 text-[#276545]">
                        Còn lại:{' '}
                        {Math.max(
                          0,
                          selectedEvent.totalTickets - selectedEvent.soldTickets,
                        ).toLocaleString('vi-VN')}{' '}
                        vé
                      </p>
                    </div>
                    <Button
                      type="button"
                      data-testid="track-ticket-quantity-btn"
                      onClick={() => setTicketQuantityEvent(selectedEvent)}
                      className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]"
                    >
                      Xem chi tiết
                      <Icon className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</Icon>
                    </Button>
                  </article>

                  {/* 2. Monitor Ticket Sales Status */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Trạng thái bán vé
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        sensors
                      </Icon>
                    </div>
                    <div className="flex flex-1 flex-col justify-center py-1">
                      <p className="text-lg font-bold leading-6 text-[#A93624]">
                        {selectedStatusMeta.salesStatus}
                      </p>
                      <p className="text-lg font-bold leading-6 text-[#276545]">
                        Số suất diễn: {selectedEvent.showCount || 0} suất
                      </p>
                    </div>
                    <Button
                      type="button"
                      data-testid="monitor-ticket-sales-status-btn"
                      onClick={() => setTicketSalesStatusEvent(selectedEvent)}
                      className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]"
                    >
                      Xem chi tiết
                      <Icon className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</Icon>
                    </Button>
                  </article>

                  {/* 3. View Event Revenue */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Doanh thu sự kiện
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        payments
                      </Icon>
                    </div>
                    <p className="flex flex-1 items-center py-1 text-lg font-extrabold text-[#A93624]">
                      {formatVND(selectedEvent.revenue)}
                    </p>
                    <Button
                      type="button"
                      data-testid="view-event-revenue-btn"
                      onClick={() => setEventRevenueEvent(selectedEvent)}
                      className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]"
                    >
                      Xem chi tiết
                      <Icon className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</Icon>
                    </Button>
                  </article>

                  {/* 4. View Event Statistics */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Thống kê sự kiện
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        monitoring
                      </Icon>
                    </div>
                    <p className="flex flex-1 items-center py-1 text-lg font-extrabold text-[#A93624]">
                      Tỷ lệ lấp đầy: {fillRate}%
                    </p>
                    <Button type="button" data-testid="view-event-statistics-btn" onClick={() => setEventStatisticsEvent(selectedEvent)} className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]">Xem chi tiết<Icon className="material-symbols-outlined text-sm" aria-hidden="true">arrow_forward</Icon></Button>
                  </article>

                  {/* 5. Manage Event Bookings */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Quản lý đơn đặt vé
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        receipt_long
                      </Icon>
                    </div>
                    <Button
                      type="button"
                      onClick={() => setEventBookingsEvent(selectedEvent)}
                       className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]"
                    >
                      Xem danh sách đơn đặt vé
                    </Button>
                  </article>

                  {/* 6. View Check-in Progress */}
                  <article className="flex flex-col rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Tiến độ soát vé
                      </h3>
                      <Icon
                        className="material-symbols-outlined text-lg text-[#C94932]"
                        aria-hidden="true"
                      >
                        qr_code_scanner
                      </Icon>
                    </div>
                    <Button
                      type="button"
                      onClick={() => setCheckInProgressEvent(selectedEvent)}
                      className="mt-auto inline-flex items-center gap-1 rounded-lg border border-[#E2DED5] bg-white px-3 py-1 text-base font-semibold text-[#C94932] hover:border-[#C94932]"
                    >
                      Xem tiến độ
                      <Icon className="material-symbols-outlined text-sm" aria-hidden="true">
                        arrow_forward
                      </Icon>
                    </Button>
                  </article>

                  {/* 7 & 8. Create Staff Account & Delete Staff Account */}
                  <article className="rounded-xl border border-[#E2DED5] bg-[#F6F4EF] p-3 sm:col-span-2 lg:col-span-3">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <h3 className="text-lg font-bold leading-6 text-[#20252B]">
                        Quản lý nhân sự soát vé
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          onClick={() => setStaffEvent(selectedEvent)}
                          className="rounded-lg border border-[#E2DED5] bg-white px-3.5 py-2 text-base font-semibold text-[#20252B] hover:border-[#C94932]"
                        >
                          + Tạo tài khoản nhân viên
                        </Button>
                        <Button
                          type="button"
                          onClick={() => setStaffAccountsEvent(selectedEvent)}
                          className="rounded-lg border border-[#E2DED5] bg-white px-3.5 py-2 text-base font-semibold text-[#A93624] hover:border-[#A93624]"
                        >
                          Quản lý tài khoản nhân viên
                        </Button>
                      </div>
                    </div>
                  </article>
                </div>
              </div>
            </aside>
          </>
        )}

        {/* UC[34] Hộp thoại xác nhận Hủy sự kiện (Cancel Event Modal) */}
        {cancelTarget && (
          <div
            id="cancel-event-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-event-modal-title"
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-lg rounded-2xl border border-[#E2DED5] bg-white p-6 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700">
                  <Icon className="material-symbols-outlined text-2xl" aria-hidden="true">
                    warning
                  </Icon>
                </div>
                <div>
                  <h2 id="cancel-event-modal-title" className="text-lg font-bold text-[#20252B]">
                    Xác nhận hủy sự kiện
                  </h2>
                  <p className="mt-1 text-sm text-[#68727C]">
                    Sự kiện: <strong className="text-[#20252B]">{cancelTarget.title}</strong>
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900">
                <p className="font-bold">Cảnh báo quan trọng trước khi hủy:</p>
                <ul className="mt-1 list-disc space-y-1 pl-4">
                  <li>
                    Trạng thái sự kiện sẽ chuyển sang <strong>Đã hủy</strong> và ngừng mở bán vé ngay lập tức.
                  </li>
                  <li>
                    Tất cả các suất diễn (Show) chưa diễn ra của sự kiện sẽ được chuyển sang trạng thái <strong>Đã hủy</strong>.
                  </li>
                  <li>
                    Thao tác này không thể hoàn tác sau khi xác nhận.
                  </li>
                </ul>
              </div>

              <form onSubmit={handleConfirmCancel} className="mt-4 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="cancel-event-reason"
                    className="block text-sm font-semibold text-[#20252B]"
                  >
                    Lý do hủy sự kiện <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="cancel-event-reason"
                    ref={reasonInputRef}
                    rows={3}
                    value={cancelReason}
                    onChange={(event) => {
                      setCancelReason(event.target.value);
                      if (cancelError) setCancelError('');
                    }}
                    placeholder="Nhập lý do hủy sự kiện (ví dụ: Thay đổi kế hoạch tổ chức, sự cố địa điểm...)"
                    className="mt-1.5 w-full rounded-xl border border-[#E2DED5] bg-[#F6F4EF] px-3.5 py-2.5 text-sm text-[#20252B] placeholder:text-[#68727C] focus:border-[#C94932] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#C94932]"
                  />
                </div>

                {cancelError && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
                    {cancelError}
                  </p>
                )}

                <div className="flex items-center justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    onClick={closeCancelModal}
                    disabled={cancelSubmitting}
                    className="rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-xs font-semibold text-[#414A52] hover:bg-[#F6F4EF]"
                  >
                    Giữ lại sự kiện
                  </Button>
                  <Button
                    type="submit"
                    disabled={cancelSubmitting}
                    className="vv-cta-text rounded-xl bg-[#C94932] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#A93624] disabled:opacity-60"
                  >
                    {cancelSubmitting ? 'Đang xử lý hủy...' : 'Xác nhận hủy sự kiện'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
        {ticketQuantityEvent && <TicketQuantityModal event={ticketQuantityEvent} onClose={() => setTicketQuantityEvent(null)} />}
        {ticketSalesStatusEvent && <TicketSalesStatusModal event={ticketSalesStatusEvent} onClose={() => setTicketSalesStatusEvent(null)} />}
        {eventRevenueEvent && <EventRevenueModal event={eventRevenueEvent} onClose={() => setEventRevenueEvent(null)} />}
        {eventStatisticsEvent && <EventStatisticsModal event={eventStatisticsEvent} onClose={() => setEventStatisticsEvent(null)} />}
        {eventBookingsEvent && <EventBookingsModal event={eventBookingsEvent} onClose={() => setEventBookingsEvent(null)} />}
        {staffEvent && <CreateStaffModal event={staffEvent} onClose={() => setStaffEvent(null)} onSuccess={(message) => { setStaffEvent(null); setActionSuccessMessage(message); }} />}
        {staffAccountsEvent && <StaffAccountsModal event={staffAccountsEvent} onClose={() => setStaffAccountsEvent(null)} onSuccess={setActionSuccessMessage} />}
        {checkInProgressEvent && <CheckInProgressModal event={checkInProgressEvent} onClose={() => setCheckInProgressEvent(null)} />}
        {paymentInfoEvent && (
          <EventPaymentInfoModal
            event={paymentInfoEvent}
            onClose={closePaymentInfoModal}
            onSync={syncPaymentInfo}
          />
        )}
      </main>
    </PageShell>
  );
}
