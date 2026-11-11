import { ApiError, getJson } from './api.js';

export async function fetchEventDetail(slug, signal) {
  const event = await getJson('/api/events/' + encodeURIComponent(slug), {
    signal,
    credentials: 'omit',
  });

  if (!event || event.slug !== slug || !event.category || !event.organizer ||
      (event.description != null && (event.description.type !== 'INTRODUCTION' || typeof event.description.url !== 'string' || !event.description.url)) ||
      !Array.isArray(event.images) || !Array.isArray(event.shows) ||
      event.shows.some((show) => !show.venue || !Array.isArray(show.ticketTypes))) {
    throw new ApiError('Dữ liệu chi tiết sự kiện không hợp lệ.');
  }

  return event;
}
