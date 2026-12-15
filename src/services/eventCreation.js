import { ApiError, fetchApi, getCsrfToken, getJson, postJson, putJson } from './api.js';
import { eventTimestamp, ticketPalette } from '../data/eventCreation.js';

const toInstant = (value) => new Date(eventTimestamp(value)).toISOString();
const toNumber = (value) => (String(value ?? '').trim() === '' ? NaN : Number(value));

/** BE cần tối thiểu tên, danh mục và địa điểm để tạo Event DRAFT (các cột DB là NOT NULL). */
export function canSyncDraftToServer(draft) {
  return Boolean(
    draft.name.trim() &&
      draft.category &&
      draft.venue.name.trim() &&
      draft.venue.city.trim() &&
      draft.venue.address.trim(),
  );
}

const validTicket = (ticket) => {
  const price = toNumber(ticket.price);
  const quantity = toNumber(ticket.totalQuantity);
  const maxPerOrder = toNumber(ticket.maxPerOrder);
  const saleStart = eventTimestamp(ticket.saleStart);
  const saleEnd = eventTimestamp(ticket.saleEnd);
  return (
    ticket.name.trim() !== '' &&
    price >= 0 &&
    quantity >= 1 &&
    maxPerOrder >= 1 &&
    maxPerOrder <= quantity &&
    Number.isFinite(saleStart) &&
    Number.isFinite(saleEnd) &&
    saleEnd > saleStart
  );
};

/**
 * Bản nháp dở dang vẫn được lưu lên BE, nhưng chỉ gửi phần đã hợp lệ;
 * phần còn lại vẫn nằm trong bản nháp cục bộ để người dùng hoàn thiện.
 */
function completeShows(draft) {
  return draft.shows
    .filter((show) => {
      const start = eventTimestamp(show.start);
      const end = eventTimestamp(show.end);
      return Number.isFinite(start) && Number.isFinite(end) && end > start;
    })
    .map((show) => ({ ...show, tickets: show.tickets.filter(validTicket) }));
}

// Mỗi ảnh (data URL) chỉ tải lên một lần dù bản nháp được đồng bộ nhiều lần.
const uploadedImages = new Map();

async function uploadImage(image, csrfToken) {
  if (!image) return null;
  // Ảnh đã nằm trên máy chủ thì dùng lại, không tải lên lần nữa.
  if (!image.url.startsWith('data:')) return image.url;
  if (uploadedImages.has(image.url)) return uploadedImages.get(image.url);
  const blob = await (await fetch(image.url)).blob();
  const form = new FormData();
  form.append('file', blob, image.name || 'image');
  let response;
  try {
    response = await fetchApi('/api/images/upload', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-XSRF-TOKEN': csrfToken },
      body: form,
      signal: AbortSignal.timeout(60000),
    });
  } catch {
    throw new ApiError('Không thể tải ảnh lên. Vui lòng thử lại sau.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(data?.message || 'Không thể tải ảnh lên.', response.status);
  uploadedImages.set(image.url, data.imageUrl);
  return data.imageUrl;
}

export async function fetchCategories() {
  const data = await getJson('/api/categories');
  if (!Array.isArray(data)) throw new ApiError('Chưa nhận được danh mục sự kiện.');
  return data;
}

/**
 * UC[21]/[22]: gửi sự kiện (kèm suất diễn và loại vé) lên máy chủ.
 * status: 'DRAFT' | 'PENDING_REVIEW'
 */
export async function createEvent(draft, status, eventId = null) {
  const categories = await fetchCategories();
  // Danh mục FE dùng slug làm id (music, sports…) trùng với slug trong DB.
  const category = categories.find(({ slug }) => slug === draft.category);
  if (!category) throw new ApiError('Danh mục không hợp lệ. Vui lòng chọn lại danh mục.');

  // Lấy token một lần: các upload song song không được ghi đè cookie CSRF của nhau.
  const csrfToken = await getCsrfToken();
  const [thumbnailUrl, descriptionUrl, bannerUrl, seatingMapUrl] = await Promise.all([
    uploadImage(draft.cover, csrfToken),
    uploadImage(draft.description, csrfToken),
    uploadImage(draft.banner, csrfToken),
    uploadImage(draft.seatingMap, csrfToken),
  ]);

  const capacityValue = toNumber(draft.venue.capacity);
  const body = {
    title: draft.name.trim(),
    categoryId: category.categoryId,
    description: descriptionUrl,
    thumbnailUrl,
    bannerUrl,
    seatingMapUrl,
    status,
    venue: {
      name: draft.venue.name.trim(),
      address: draft.venue.address.trim(),
      city: draft.venue.city.trim(),
      capacity: Number.isInteger(capacityValue) && capacityValue >= 1 ? capacityValue : null,
    },
    shows: (status === 'DRAFT' ? completeShows(draft) : draft.shows).map((show, index) => ({
      showName: show.name?.trim() || `Suất diễn ${index + 1}`,
      startTime: toInstant(show.start),
      endTime: toInstant(show.end),
      ticketTypes: show.tickets.map((ticket) => ({
        name: ticket.name.trim(),
        description: ticket.description.trim() || null,
        price: Number(ticket.price),
        totalQuantity: Number(ticket.totalQuantity),
        maxPerOrder: Number(ticket.maxPerOrder),
        saleStartAt: toInstant(ticket.saleStart),
        saleEndAt: toInstant(ticket.saleEnd),
        colorCode: ticket.colorCode || ticketPalette[0],
        zones: draft.seatingMap ? (ticket.zones || []) : [],
      })),
    })),
  };

  const data = eventId
    ? await putJson(`/api/events/${eventId}`, body)
    : await postJson('/api/events', body);
  if (!Number.isSafeInteger(data?.eventId) || typeof data?.status !== 'string')
    throw new ApiError('Chưa nhận được kết quả tạo sự kiện. Vui lòng thử lại.');
  return data;
}

