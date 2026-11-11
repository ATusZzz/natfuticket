export function eventDetailFromItem(item) {
  const endTime = new Date(new Date(item.startsAt).getTime() + 3 * 60 * 60 * 1000).toISOString();
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: {
      id: item.id * 1000,
      url: 'https://res.cloudinary.com/demo/image/upload/c_fill,w_500,h_1000/sample.jpg',
      type: 'INTRODUCTION',
    },
    thumbnailUrl: item.thumbnailUrl,
    startDate: item.startsAt,
    endDate: endTime,
    status: 'PUBLISHED',
    category: { id: 1, slug: item.categorySlug, name: item.categoryName },
    organizer: { id: 2, name: 'Ban tổ chức NATFU Music', avatarUrl: null },
    images: [],
    shows: [{
      id: item.id * 10,
      name: item.title + ' - Suất chính',
      startTime: item.startsAt,
      endTime,
      status: 'SCHEDULED',
      venue: { id: 1, name: item.venueName, address: 'Địa chỉ của suất diễn', city: item.city, latitude: null, longitude: null },
      ticketTypes: item.priceFrom == null ? [] : [{
        id: item.id * 100,
        name: 'Vé tiêu chuẩn',
        description: 'Thông tin hạng vé theo suất diễn.',
        price: item.priceFrom,
        remainingQuantity: 20,
        maxPerOrder: 4,
        saleStartAt: '2026-11-01T00:00:00Z',
        saleEndAt: item.startsAt,
      }],
    }],
  };
}

export function detailFixture() {
  const event = eventDetailFromItem({
    id: 1, slug: 'natfu-live-concert', title: 'NATFU Live Concert',
    thumbnailUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    startsAt: '2026-11-20T12:00:00Z',
    categorySlug: 'music', categoryName: 'Âm nhạc',
    venueName: 'Sân vận động Mỹ Đình', city: 'Hà Nội', priceFrom: 800000,
  });
  event.images = [
    { id: 1, url: 'https://res.cloudinary.com/demo/image/upload/cld-sample-2.jpg', type: 'GALLERY' },
    { id: 2, url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg', type: 'SEAT_MAP' },
  ];
  event.shows[0].id = 30;
  event.shows[0].ticketTypes[0].name = 'GA Standing';
  event.shows[0].ticketTypes.push({
    ...event.shows[0].ticketTypes[0], id: 101, name: 'Fanzone VIP', price: 1800000,
    remainingQuantity: 0, description: 'Ghế gần sân khấu.',
  });
  event.shows.push({
    ...event.shows[0], id: 10, name: 'Suất thứ hai',
    startTime: '2026-11-21T13:00:00Z', endTime: '2026-11-21T16:00:00Z',
    venue: { id: 2, name: 'Nhà hát Hòa Bình', address: '240 Đường 3 Tháng 2', city: 'Hồ Chí Minh', latitude: 10.7769, longitude: 106.6762 },
    ticketTypes: [{ ...event.shows[0].ticketTypes[0], id: 200, name: 'Vé mời', price: 0, saleStartAt: '2026-11-19T00:00:00Z' }],
  });
  return event;
}
