import { getJson } from './api.js';

export async function fetchStaffEvent(signal) {
  const event = await getJson('/api/staff/event', { signal });
  if (!Number.isSafeInteger(event?.id) || !Array.isArray(event.shows)) {
    throw new Error('Không đọc được lịch sự kiện được phân công.');
  }
  return event;
}

export function fetchStaffProgress(showId, signal) {
  const query = showId ? '?showId=' + encodeURIComponent(showId) : '';
  return getJson('/api/staff/event/check-in-progress' + query, { signal });
}
