import { getJson, postJson, putJson } from './api.js';

export const PAYOUT_STATUS_META = {
  NONE: {
    code: null,
    label: 'Chưa lập phiếu',
    badgeClass: 'border-[#D5CFC2] bg-[#F0EEE8] text-[#414A52]',
    dotClass: 'bg-[#68727C]',
  },
  PENDING: {
    code: 'PENDING',
    label: 'Chờ thanh toán',
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-900',
    dotClass: 'bg-amber-500',
  },
  PROCESSING: {
    code: 'PROCESSING',
    label: 'Đang xử lý',
    badgeClass: 'border-sky-300 bg-sky-50 text-sky-900',
    dotClass: 'bg-sky-600',
  },
  COMPLETED: {
    code: 'COMPLETED',
    label: 'Đã thanh toán',
    badgeClass: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    dotClass: 'bg-emerald-600',
  },
  REJECTED: {
    code: 'REJECTED',
    label: 'Cần kiểm tra lại',
    badgeClass: 'border-red-300 bg-red-50 text-red-900',
    dotClass: 'bg-red-600',
  },
};

export function getPayoutStatusMeta(status) {
  if (!status) return PAYOUT_STATUS_META.NONE;
  return PAYOUT_STATUS_META[status] || PAYOUT_STATUS_META.NONE;
}

export const EVENT_STATUS_META = {
  DRAFT: {
    code: 'DRAFT',
    label: 'Bản nháp',
    fullLabel: 'Bản nháp (DRAFT)',
    badgeClass: 'border-[#D5CFC2] bg-[#F0EEE8] text-[#414A52]',
    dotClass: 'bg-[#68727C]',
    salesStatus: 'Chưa mở bán (Đang soạn thảo)',
  },
  PENDING_REVIEW: {
    code: 'PENDING_REVIEW',
    label: 'Chờ duyệt',
    fullLabel: 'Chờ duyệt (PENDING_REVIEW)',
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-900',
    dotClass: 'bg-amber-500',
    salesStatus: 'Đang chờ Admin phê duyệt mở bán',
  },
  PUBLISHED: {
    code: 'PUBLISHED',
    label: 'Đang mở bán',
    fullLabel: 'Đang mở bán (PUBLISHED)',
    badgeClass: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    dotClass: 'bg-emerald-600',
    salesStatus: 'Đang mở bán vé công khai',
  },
  REJECTED: {
    code: 'REJECTED',
    label: 'Bị từ chối',
    fullLabel: 'Bị từ chối (REJECTED)',
    badgeClass: 'border-rose-300 bg-rose-50 text-rose-900',
    dotClass: 'bg-rose-600',
    salesStatus: 'Không được duyệt mở bán',
  },
  CANCELLED: {
    code: 'CANCELLED',
    label: 'Đã hủy',
    fullLabel: 'Đã hủy (CANCELLED)',
    badgeClass: 'border-red-300 bg-red-50 text-red-900',
    dotClass: 'bg-red-600',
    salesStatus: 'Đã ngừng mở bán (Sự kiện đã hủy)',
  },
  COMPLETED: {
    code: 'COMPLETED',
    label: 'Đã kết thúc',
    fullLabel: 'Đã kết thúc (COMPLETED)',
    badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
    dotClass: 'bg-slate-600',
    salesStatus: 'Đã kết thúc mở bán',
  },
};

export const EVENT_STATUS_FILTERS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
  { value: 'PUBLISHED', label: 'Đang mở bán' },
  { value: 'REJECTED', label: 'Bị từ chối' },
  { value: 'CANCELLED', label: 'Đã hủy' },
  { value: 'COMPLETED', label: 'Đã kết thúc' },
];

const vietnamDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function checkInClosed(event, now = Date.now()) {
  const end = Date.parse(event?.endedAt || event?.endDate);
  return event?.status !== 'PUBLISHED' || event.canAccessPaymentInfo === true ||
    event.canCheckIn === false || event.showCount === 0 || (Number.isFinite(end) && now >= end);
}

export function checkInDayStarted(startDate, now = Date.now()) {
  const start = Date.parse(startDate);
  return Number.isFinite(start) && vietnamDay.format(now) >= vietnamDay.format(start);
}

export function canCancelEventStatus(status) {
  return Boolean(status) && status !== 'COMPLETED' && status !== 'CANCELLED';
}

export function normalizeOrganizerEvent(item, index = 0) {
  const status = EVENT_STATUS_META[item?.status] ? item.status : 'PUBLISHED';
  const resolvedId = item?.id ?? item?.eventId ?? item?.slug ?? `event-${index + 1}`;
  const canCancel =
    typeof item?.canCancel === 'boolean' ? item.canCancel : canCancelEventStatus(status);
  const canAccessPaymentInfo = item?.canAccessPaymentInfo === true;
  return {
    id: resolvedId,
    slug: item?.slug || String(resolvedId),
    title: item?.title || 'Sự kiện chưa đặt tên',
    thumbnailUrl: item?.thumbnailUrl || item?.bannerUrl || '',
    startDate: item?.startDate || item?.startTime || item?.date || null,
    endDate: item?.endDate || item?.endTime || null,
    endedAt: item?.endedAt || null,
    timeLabel: item?.time || '',
    status,
    canCancel,
    canCheckIn: item?.canCheckIn,
    canAccessPaymentInfo,
    hasPaymentInfo: Boolean(item?.hasPaymentInfo),
    payoutStatus: item?.payoutStatus || null,
    categoryName: item?.categoryName || item?.categoryLabel || 'Sự kiện',
    venueName: item?.venueName || item?.venue || 'Chưa cập nhật địa điểm',
    city: item?.city || '',
    totalTickets: Number(item?.totalTickets ?? 0),
    soldTickets: Number(item?.soldTickets ?? 0),
    revenue: Number(item?.revenue ?? 0),
    showCount: Number(item?.showCount ?? 1),
    createdAt: item?.createdAt || null,
    updatedAt: item?.updatedAt || null,
  };
}

export async function fetchOrganizerEvents({ status = 'ALL', signal } = {}) {
  const params = new URLSearchParams();
  if (status && status !== 'ALL') {
    params.set('status', status);
  }
  const query = params.toString();
  const path = query ? `/api/organizer/events?${query}` : '/api/organizer/events';
  const rows = await getJson(path, { signal, credentials: 'include' });
  if (!Array.isArray(rows)) return [];
  return rows.map(normalizeOrganizerEvent);
}

export async function cancelOrganizerEvent(eventId, { reason }) {
  return postJson(`/api/organizer/events/${encodeURIComponent(eventId)}/cancel`, {
    reason: reason.trim(),
  });
}

export async function fetchTicketQuantities(event, { signal } = {}) {
  const data = await getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/ticket-quantity`, { signal });
  if (!data || !Array.isArray(data.shows)) throw new Error('Dữ liệu số lượng vé không hợp lệ.');
  return data;
}

export async function fetchTicketSalesStatuses(event, { signal } = {}) {
  const data = await getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/ticket-sales-status`, { signal });
  if (!data || !Array.isArray(data.shows)) throw new Error('Dữ liệu tình trạng bán vé không hợp lệ.');
  return data;
}

export async function fetchEventRevenue(event, { signal } = {}) {
  const data = await getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/revenue`, { signal });
  if (!data || !Array.isArray(data.shows)) throw new Error('Dữ liệu doanh thu không hợp lệ.');
  return data;
}
export async function fetchEventStatistics(event, { from, to, signal } = {}) {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const data = await getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/statistics?${params}`, { signal });
  if (!data || !Array.isArray(data.dailySales) || !Array.isArray(data.ticketBreakdown)) throw new Error('Dữ liệu thống kê không hợp lệ.');
  return data;
}
export async function fetchEventBookings(event, { keyword = '', status = '', ticketTypeId = '', page = 0, signal } = {}) {
  const p = new URLSearchParams({ keyword, page: String(page), size: '10' });
  if (status) p.set('status', status); if (ticketTypeId) p.set('ticketTypeId', ticketTypeId);
  return getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/bookings?${p}`, { signal });
}
export async function fetchEventBookingDetail(event, bookingId, { signal } = {}) {
  return getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/bookings/${encodeURIComponent(bookingId)}`, { signal });
}
export async function createEventStaff(event, data) { return postJson(`/api/organizer/events/${encodeURIComponent(event.id)}/staff`, data); }
export async function fetchEventStaff(event, { signal } = {}) { return getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/staff`, { signal }); }
export async function deactivateEventStaff(event, accountId) { return postJson(`/api/organizer/events/${encodeURIComponent(event.id)}/staff/${encodeURIComponent(accountId)}/deactivate`, {}); }
export async function resetEventStaffPassword(event, accountId, data) { return postJson(`/api/organizer/events/${encodeURIComponent(event.id)}/staff/${encodeURIComponent(accountId)}/reset-password`, data); }
export async function fetchCheckInProgress(event, { signal } = {}) { return getJson(`/api/organizer/events/${encodeURIComponent(event.id)}/check-in-progress`, { signal }); }
export async function checkInTicket(data) { return postJson('/api/check-in', data); }

export async function fetchEventPaymentInfo(eventOrId, { signal } = {}) {
  const eventId = typeof eventOrId === 'object' && eventOrId !== null ? eventOrId.id : eventOrId;
  return getJson(`/api/organizer/events/${encodeURIComponent(eventId)}/payment-info`, { signal });
}

export async function updateEventPaymentInfo(eventOrId, payload) {
  const eventId = typeof eventOrId === 'object' && eventOrId !== null ? eventOrId.id : eventOrId;
  return putJson(`/api/organizer/events/${encodeURIComponent(eventId)}/payment-info`, {
    bankName: String(payload?.bankName ?? '').trim(),
    accountHolderName: String(payload?.accountHolderName ?? '').trim(),
    accountNumber: String(payload?.accountNumber ?? '').trim(),
  });
}

