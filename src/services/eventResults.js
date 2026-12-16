import { ApiError, getJson } from './api.js';
import { todayInVietnam } from '../utils/eventDates.js';

const vietnamTime = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export async function fetchEventResults(query, page, signal, size = 8) {
  const params = new URLSearchParams(query);
  params.set('bookable', 'true');
  params.set('page', String(page));
  params.set('size', String(size));

  const response = await getJson('/api/events?' + params, { signal, credentials: 'omit' });
  if (
    !Array.isArray(response?.items) ||
    response.page !== page ||
    !Number.isInteger(response.total) ||
    typeof response.hasMore !== 'boolean'
  ) {
    throw new ApiError('Máy chủ trả về danh sách sự kiện không hợp lệ.');
  }

  return {
    total: response.total,
    hasMore: response.hasMore,
    events: response.items.map((item) => {
      const startsAt = new Date(item.startsAt);
      return {
        id: item.id,
        slug: item.slug,
        title: item.title,
        image: item.thumbnailUrl,
        categories: [item.categorySlug],
        categoryName: item.categoryName,
        date: todayInVietnam(startsAt),
        time: vietnamTime.format(startsAt),
        startsAt: item.startsAt,
        venue: item.venueName,
        city: item.city,
        price: item.priceFrom,
      };
    }),
  };
}
