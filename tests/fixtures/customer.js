import { detailFixture } from './eventDetail.js';
export const buyer = {
  accountId: 4,
  userId: 4,
  role: 'CUSTOMER',
  email: 'buyer@example.invalid',
  fullName: 'Nguyễn Phúc',
  phone: '0901234567',
};
export const ticket = {
  ticketCode: 'NFT-TEST',
  status: 'VALID',
  eventTitle: 'NATFU Live Concert',
  thumbnailUrl: null,
  showName: 'Suất chính',
  startsAt: '2027-12-20T12:00:00Z',
  venueName: 'Nhà hát NATFU',
  ticketType: 'GA Standing',
  holderName: buyer.fullName,
};
export function screenRole(name) {
  if (['soat_ve', 'giao_dien_mobile'].includes(name)) return 'STAFF';
  if (
    [
      'tong_quan_admin',
      'quan_ly_nguoi_dung',
      'cau_hinh_he_thong',
      'quan_ly_banner',
      'bao_cao_doanh_thu',
    ].includes(name)
  )
    return 'ADMIN';
  return name === 'tong_quan_btc' ? 'ORGANIZER' : 'CUSTOMER';
}
export async function mockCustomer(page, options = {}) {
  const calls = [];
  await page.route('**/api/**', async (route) => {
    const request = route.request(),
      url = new URL(request.url()),
      p = url.pathname;
    calls.push({ path: p, query: url.search, method: request.method() });
    const json = (data) => route.fulfill({ json: data });
    if (p === '/api/auth/me')
      return options.guest
        ? route.fulfill({ status: 401, json: { message: 'Bạn cần đăng nhập.' } })
        : json({ ...buyer, role: options.role || 'CUSTOMER' });
    if (p === '/api/auth/csrf')
      return route.fulfill({ status: 204, headers: { 'set-cookie': 'XSRF-TOKEN=test; Path=/' } });
    if (p === '/api/users/me') return json({ ...buyer, avatarUrl: null, gender: 'OTHER', dateOfBirth: null });
    if (p === '/api/users/tickets') {
      const items = url.searchParams.get('q') || url.searchParams.get('status') === 'USED' ? [] : [ticket];
      return json({
        items,
        total: items.length,
        page: 0,
        size: 4,
        hasMore: false,
        statusCounts: { VALID: 1, USED: 0, CANCELLED: 0, EXPIRED: 0 },
      });
    }
    if (p.endsWith('/NFT-TEST/qr'))
      return options.qrError
        ? route.fulfill({ status: 409, json: { message: 'Vé không còn hiệu lực.' } })
        : json({
            token: 'signed-test-ticket-token',
            expiresAt: new Date(Date.now() + 60000).toISOString(),
            serverTime: new Date().toISOString(),
          });
    if (p.endsWith('/NFT-TEST'))
      return json({
        ticket,
        bookingCode: 'NATFU-TEST',
        holderEmail: buyer.email,
        holderPhone: buyer.phone,
        venueAddress: 'Địa chỉ test',
        unitPrice: 100000,
      });
    if (p === '/api/events/natfu-live-concert') return json(detailFixture());
    if (p === '/api/events') return json({ items: [], page: 0, size: 4, total: 0, hasMore: false });
    if (p === '/api/categories' || p === '/api/banners') return json([]);
    if (p === '/api/platform-config')
      return json({ platformFeePercent: 5, maxTicketsPerOrder: 10, ticketHoldMinutes: 15 });
    if (p === '/api/users/bookings' || p === '/api/users/transactions')
      return json({ items: [], total: 0, page: 0, size: 4, hasMore: false });
    return route.fulfill({ status: 503, json: { message: 'Chưa có dữ liệu trong kịch bản kiểm thử.' } });
  });
  return calls;
}
