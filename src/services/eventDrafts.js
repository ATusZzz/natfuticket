import { makeEventDraft } from '../data/eventCreation.js';

const databaseName = 'natfu-ticket-event-drafts';
const storeName = 'drafts';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function draftTransaction(mode, operation) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));
    transaction.oncomplete = () => {
      database.close();
      resolve(request.result);
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error || request.error);
    };
    transaction.onerror = () => {
      /* The abort handler owns cleanup and rejection. */
    };
  });
}

export const readEventDraft = () => draftTransaction('readonly', (store) => store.get('current'));
export const writeEventDraft = (value) =>
  draftTransaction('readwrite', (store) => store.put(value, 'current'));

const validImage = (image) =>
  image === null ||
  (typeof image?.name === 'string' &&
    typeof image?.url === 'string' &&
    (/^data:image\/(png|jpeg|webp);base64,/.test(image.url) || /^(\/uploads\/|https?:\/\/)/.test(image.url)));

function isCurrentDraft(draft) {
  if (!draft || !['name', 'category'].every((key) => typeof draft[key] === 'string'))
    return false;
  if (typeof draft.description !== 'string' && !validImage(draft.description))
    return false;
  if (
    !draft.venue ||
    !['name', 'city', 'address', 'capacity'].every((key) => typeof draft.venue[key] === 'string')
  )
    return false;
  if (!['cover', 'seatingMap'].every((key) => validImage(draft[key]))) return false;
  if (!validImage(draft.banner ?? null)) return false;
  if (!Array.isArray(draft.shows) || draft.shows.length < 1) return false;
  return draft.shows.every(
    (show) =>
      typeof show.id === 'string' &&
      ['start', 'end'].every((key) => typeof show[key] === 'string') &&
      Array.isArray(show.tickets) &&
      show.tickets.length > 0 &&
      show.tickets.every((ticket) =>
        ['id', 'name', 'description', 'price', 'totalQuantity', 'maxPerOrder', 'saleStart', 'saleEnd'].every(
          (key) => typeof ticket[key] === 'string',
        ),
      ),
  );
}

function isLegacyDraft(draft) {
  if (!draft || !['name', 'category', 'description'].every((key) => typeof draft[key] === 'string'))
    return false;
  if (
    !draft.venue ||
    !['offline', 'online'].includes(draft.locationType) ||
    !draft.organizer ||
    !draft.settings ||
    !Array.isArray(draft.shows) ||
    draft.shows.length < 1
  )
    return false;
  if (!['cover', 'seatingMap'].every((key) => validImage(draft[key]))) return false;
  if (!validImage(draft.banner ?? null)) return false;
  return draft.shows.every(
    (show) =>
      typeof show.id === 'string' &&
      ['start', 'end', 'salesStart', 'salesEnd'].every((key) => typeof show[key] === 'string') &&
      Array.isArray(show.tickets) &&
      show.tickets.length > 0 &&
      show.tickets.every((ticket) =>
        ['id', 'name', 'description', 'price', 'quantity', 'minPerOrder', 'maxPerOrder'].every(
          (key) => typeof ticket[key] === 'string',
        ),
      ),
  );
}

export function isEventDraftRecord(record) {
  return (
    (record?.version === 2 || record?.version === 1) &&
    Number.isFinite(record.savedAt) &&
    typeof record.ownerId === 'string' &&
    (record.version === 2 ? isCurrentDraft(record.draft) : isLegacyDraft(record.draft))
  );
}

export function normalizeEventDraftRecord(record) {
  if (!isEventDraftRecord(record)) return null;
  if (record.version === 2) {
    const draft = {
      ...record.draft,
      description: typeof record.draft.description === 'string' ? null : record.draft.description,
      banner: record.draft.banner ?? null,
    };
    delete draft.logo;
    return { ...record, draft };
  }

  const source = record.draft;
  const onlineLegacy = source.locationType === 'online';
  const defaults = makeEventDraft();
  const migrated = {
    name: source.name,
    category: source.category,
    description: null,
    cover: source.cover,
    banner: source.banner ?? null,
    seatingMap: source.seatingMap,
    venue: {
      name: onlineLegacy ? '' : source.venue,
      city: onlineLegacy ? '' : source.city,
      address: onlineLegacy ? '' : source.address,
      capacity: '',
    },
    shows: source.shows.map((show) => ({
      id: show.id,
      start: show.start,
      end: show.end,
      tickets: show.tickets.map((ticket) => ({
        id: ticket.id,
        name: ticket.name,
        description: ticket.description,
        price: ticket.price,
        totalQuantity: ticket.quantity,
        maxPerOrder: ticket.maxPerOrder,
        saleStart: show.salesStart,
        saleEnd: show.salesEnd,
      })),
    })),
  };

  if (!migrated.shows.length) migrated.shows = defaults.shows;
  return {
    ...record,
    version: 2,
    draft: migrated,
    migrationNotice: onlineLegacy
      ? `Bản nháp cũ có địa chỉ trực tuyến${source.onlineUrl ? ` (${source.onlineUrl})` : ''}. Mô hình hiện tại cần địa điểm tổ chức; vui lòng bổ sung trước khi lưu bản nháp mới.`
      : 'Bản nháp cũ đã được chuyển sang biểu mẫu hiện tại. Thời gian mở bán được giữ theo từng loại vé.',
  };
}
