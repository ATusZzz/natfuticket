import { categories } from './categories.js';

export const creationSteps = [
  { id: 'info', title: 'Thông tin sự kiện', shortTitle: 'Thông tin' },
  { id: 'tickets', title: 'Suất diễn & loại vé', shortTitle: 'Suất diễn & vé' },
  { id: 'review', title: 'Kiểm tra bản nháp', shortTitle: 'Kiểm tra' },
];

const creationStepsWithMap = [creationSteps[0], creationSteps[1], { id: 'map', title: 'Sơ đồ khu vực', shortTitle: 'Sơ đồ' }, creationSteps[2]];
export const creationStepsForDraft = (draft) => draft.seatingMap ? creationStepsWithMap : creationSteps;

export const eventCategories = categories.filter(({ id }) => id !== 'all');

export const ticketPalette = ['#A93624', '#2459B4', '#087455', '#7041AC', '#A75B00', '#216D64', '#9B3C48', '#795E18'];

export const makeTicket = (limit = 8) => ({
  id: crypto.randomUUID(),
  name: '',
  description: '',
  price: '',
  totalQuantity: '',
  maxPerOrder: String(Math.min(8, limit)),
  saleStart: '',
  saleEnd: '',
  colorCode: ticketPalette[0],
  zones: [],
});

export const makeShow = (limit, sourceTickets = []) => ({
  id: crypto.randomUUID(),
  name: '',
  start: '',
  end: '',
  // Only commercial settings are shared. Each show owns its schedule and map.
  tickets: sourceTickets.length
    ? sourceTickets.map(({ name, description, price, totalQuantity, maxPerOrder, colorCode }) => ({
        ...makeTicket(limit),
        name,
        description,
        price,
        totalQuantity,
        maxPerOrder,
        colorCode,
      }))
    : [makeTicket(limit)],
});

export const makeEventDraft = (limit) => ({
  name: '',
  category: '',
  description: null,
  cover: null,
  banner: null,
  seatingMap: null,
  venue: { name: '', city: '', address: '', capacity: '' },
  shows: [makeShow(limit)],
});

// Form values without an explicit offset represent Vietnam local time (UTC+7).
export function eventTimestamp(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) || value.startsWith('0000')) return NaN;
  // Date.parse alone rolls dates such as 31 April over to the next month.
  const wallTime = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(wallTime) || new Date(wallTime).toISOString().slice(0, 16) !== value) return NaN;
  return wallTime - 7 * 60 * 60 * 1000;
}

export const formatEventDate = (value) =>
  new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(eventTimestamp(value)));

export const formatEventMoney = (value) => `${Number(value).toLocaleString('vi-VN')}đ`;

const integerInRange = (value, min, max) =>
  /^\d+$/.test(String(value).trim()) &&
  Number.isSafeInteger(Number(value)) &&
  Number(value) >= min &&
  Number(value) <= max;

export function effectiveOrderLimit(totalQuantity, limit) {
  if (limit === null) return null;
  return integerInRange(totalQuantity, 1, 1000000)
    ? Math.min(Number(totalQuantity), limit ?? Infinity)
    : limit;
}

export function orderLimitError({ maxPerOrder, totalQuantity }, limit) {
  const max = effectiveOrderLimit(totalQuantity, limit);
  if (max === null) return 'Chưa tải được giới hạn vé. Hãy lưu nháp và tải lại trang.';
  if (!max || integerInRange(maxPerOrder, 1, max)) return '';
  if (Number(maxPerOrder) > max) {
    if (integerInRange(totalQuantity, 1, 1000000) && Number(totalQuantity) <= limit) {
      return Number(maxPerOrder) > limit && Number(totalQuantity) < limit
        ? `Chỉ được phép đặt tối đa ${max} vé mỗi đơn do tổng số vé phát hành là ${max} vé.`
        : `Số vé tối đa mỗi đơn không được vượt quá tổng số vé phát hành (${max} vé).`;
    }
    return `Số vé tối đa mỗi đơn không được vượt quá ${limit} vé theo quy định của hệ thống.`;
  }
  if (max === 1) return 'Vui lòng nhập 1 vé.';
  return `Vui lòng nhập số lượng từ 1 đến ${max} vé.`;
}

export function validateCreationStep(draft, step, limit) {
  const errors = {};
  const requireText = (key, value, message) => {
    if (!value.trim()) errors[key] = message;
  };

  if (step === 0) {
    requireText('name', draft.name, 'Vui lòng nhập tên sự kiện.');
    if (!eventCategories.some(({ id }) => id === draft.category)) errors.category = 'Vui lòng chọn danh mục.';
    if (!draft.cover) errors.cover = 'Vui lòng tải ảnh bìa sự kiện.';
    if (!draft.description) errors.description = 'Vui lòng tải ảnh giới thiệu sự kiện.';
    requireText('venue.name', draft.venue.name, 'Vui lòng nhập tên địa điểm.');
    requireText('venue.city', draft.venue.city, 'Vui lòng nhập tỉnh/thành phố.');
    requireText('venue.address', draft.venue.address, 'Vui lòng nhập địa chỉ tổ chức.');
    if (
      draft.venue.capacity.trim() &&
      !integerInRange(draft.venue.capacity, 1, 10000000)
    )
      errors['venue.capacity'] = 'Sức chứa phải là số nguyên.';
  }

  if (step === 1) {
    if (!draft.shows.length) errors.shows = 'Sự kiện cần ít nhất một suất diễn.';
    draft.shows.forEach((show) => {
      const key = `shows.${show.id}`;
      const start = eventTimestamp(show.start);
      const end = eventTimestamp(show.end);
      if (!Number.isFinite(start) || start <= Date.now())
        errors[`${key}.start`] = 'Chọn thời gian bắt đầu trong tương lai.';
      if (!Number.isFinite(end) || end <= start)
        errors[`${key}.end`] = 'Thời gian kết thúc phải sau thời gian bắt đầu.';
      if (!show.tickets.length) errors[`${key}.tickets`] = 'Suất diễn cần ít nhất một loại vé.';

      const venueCapacity = draft.venue.capacity ? Number(draft.venue.capacity) : Infinity;
      const totalTickets = show.tickets.reduce((sum, t) => sum + (Number(t.totalQuantity) || 0), 0);

      const names = show.tickets.map((ticket) => ticket.name.trim().toLocaleLowerCase('vi-VN'));
      show.tickets.forEach((ticket, index) => {
        const ticketKey = `${key}.tickets.${ticket.id}`;
        const saleStart = eventTimestamp(ticket.saleStart);
        const saleEnd = eventTimestamp(ticket.saleEnd);
        requireText(`${ticketKey}.name`, ticket.name, 'Vui lòng nhập tên loại vé.');
        if (names[index] && names.indexOf(names[index]) !== index)
          errors[`${ticketKey}.name`] = 'Tên loại vé bị trùng trong suất diễn này.';
        if (!integerInRange(ticket.price, 0, 1000000000))
          errors[`${ticketKey}.price`] = 'Nhập giá vé nguyên từ 0 đến 1.000.000.000đ.';
        if (!integerInRange(ticket.totalQuantity, 1, 1000000))
          errors[`${ticketKey}.totalQuantity`] = 'Số lượng phải là số nguyên.';
        const limitError = orderLimitError(ticket, limit);
        if (limitError) errors[`${ticketKey}.maxPerOrder`] = limitError;
        if (!Number.isFinite(saleStart))
          errors[`${ticketKey}.saleStart`] = 'Vui lòng chọn thời gian mở bán.';
        if (!Number.isFinite(saleEnd) || saleEnd <= saleStart || saleEnd > start)
          errors[`${ticketKey}.saleEnd`] = 'Đóng bán phải sau mở bán và không muộn hơn giờ bắt đầu suất diễn.';
      });
      if (show.tickets.length && Number.isFinite(venueCapacity) && venueCapacity > 0 && totalTickets > venueCapacity) {
        const quantityKey = `${key}.tickets.${show.tickets[0].id}.totalQuantity`;
        if (!errors[quantityKey]) {
          errors[quantityKey] = `Tổng số vé của suất diễn là ${totalTickets.toLocaleString('vi-VN')}, vượt sức chứa ${venueCapacity.toLocaleString('vi-VN')} người. Vui lòng giảm số lượng vé.`;
        }
      }
    });
  }
  return errors;
}

export const firstInvalidCreationStep = (draft, limit) => {
  for (let index = 0; index < 2; index++)
    if (Object.keys(validateCreationStep(draft, index, limit)).length) return index;
  return creationStepsForDraft(draft).length - 1;
};
export const EVENT_AUTHOR_ROLES = ['CUSTOMER', 'ORGANIZER'];
