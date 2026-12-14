const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3S8AAAAASUVORK5CYII=',
  'base64',
);
export { png };
export async function mockAdmin(page, options = {}) {
  const state = {
    writes: [],
    users: [
      {
        id: 1,
        email: 'admin@test.invalid',
        fullName: 'Quản trị viên',
        role: 'ADMIN',
        active: true,
        emailVerified: true,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 2,
        email: 'customer@test.invalid',
        fullName: 'Khách hàng kiểm thử',
        role: 'CUSTOMER',
        active: true,
        emailVerified: true,
        createdAt: '2026-01-02T00:00:00Z',
      },
    ],
    event: {
      id: 3,
      title: 'Sự kiện chờ duyệt',
      slug: 'test-event',
      status: 'PENDING_REVIEW',
      organizerName: 'Ban tổ chức',
      organizerEmail: 'organizer@test.invalid',
      categoryName: 'Âm nhạc',
      startsAt: '2027-01-01T12:00:00Z',
    },
    history: [],
    heroEvents: [
      {eventId:7, title:'Đêm nhạc', imageUrl:'/api/banners/images/test.png', nextShow:'2027-02-01T12:00:00Z'},
      {eventId:8, title:'Sự kiện mới', imageUrl:null, nextShow:'2027-02-02T12:00:00Z'},
    ],
    banners: [],
    settings: {
      version: 0,
      ticketHoldMinutes: 15,
      maxTicketsPerOrder: 10,
      platformFeePercent: 5,
      enableRefunds: true,
      refundDeadlineHours: 48,
      platformName: 'NATFU Ticket',
      supportEmail: 'support@test.invalid',
      supportPhone: '19001234',
      maintenanceMode: false,
    },
    report: {
      from: '2026-11-01',
      to: '2026-11-30',
      timeZone: 'Asia/Ho_Chi_Minh',
      grossAmount: 300000,
      refundedBookingAmount: 100000,
      netSales: 200000,
      recordedPlatformFees: 15000,
      paidOutAmount: 285000,
      successfulPayments: 3,
      ticketsSold: 2,
      daily: [
        { day: '2026-11-02', grossAmount: 300000, refundedBookingAmount: 100000, netSales: 200000 },
      ],
      settlements: [],
    },
  };
  const pageResult = (items) => ({ items, page: 0, size: 10, total: items.length, hasMore: false });
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const json = (data, status = 200) => route.fulfill({ status, json: data });
    if (path === '/api/auth/me')
      return json({
        accountId: 1,
        userId: 1,
        email: 'admin@test.invalid',
        role: options.role || 'ADMIN',
        fullName: 'Quản trị viên',
      });
    if (path === '/api/auth/csrf')
      return route.fulfill({
        status: 204,
        headers: { 'set-cookie': 'XSRF-TOKEN=admin-csrf-test; Path=/; SameSite=Lax' },
      });
    if (path.startsWith('/api/banners/images/'))
      return route.fulfill({ status: 200, contentType: 'image/png', body: png });
    if (request.method() !== 'GET') {
      const data = request.headers()['content-type']?.includes('application/json')
        ? request.postDataJSON()
        : null;
      state.writes.push({ path, method: request.method(), data, headers: request.headers() });
      if (/\/users\/2\/role$/.test(path)) {
        if (options.roleWait) await options.roleWait;
        if (options.roleError)
          return json(
            {
              timestamp: new Date().toISOString(),
              status: 409,
              error: 'Conflict',
              message: 'Không thể thay đổi vai trò tài khoản này.',
              path,
            },
            409,
          );
        state.users[1].role = data.role;
        return json(state.users[1]);
      }
      if (/\/users\/2\/status$/.test(path)) {
        state.users[1].active = data.active;
        return json(state.users[1]);
      }
      if (path === '/api/admin/events/3/review') {
        if (options.eventConflict) {
          state.event.status = 'PUBLISHED';
          return json({ status: 409, message: 'Sự kiện đã được xử lý.', path }, 409);
        }
        state.event.status = data.decision;
        state.history.push({
          actorId: 1,
          decision: data.decision,
          reason: data.reason,
          createdAt: new Date().toISOString(),
        });
        return json(state.event);
      }
      if (path === '/api/admin/settings') {
        state.settings = { ...data, version: state.settings.version + 1 };
        return json(state.settings);
      }
      if (path === '/api/admin/banners/selection/order' && request.method() === 'PUT') {
        state.banners = data.order.map(id => state.banners.find(item => item.id === id));
        return route.fulfill({ status: 204 });
      }
      if (path === '/api/admin/banners/selection' && request.method() === 'POST') {
        const event = state.heroEvents.find(item => item.eventId === data.eventId);
        state.banners.push({...event, id:4, enabled:true, visible:true, targetUrl:'/chi-tiet-su-kien?heroEvent=7&slug=dem-nhac'});
        return route.fulfill({status:204});
      }
      if (path === '/api/admin/banners/selection/4' && request.method() === 'DELETE') {
        state.banners = [];
        return route.fulfill({status:204});
      }
      if (path === '/api/admin/banners/images')
        return json({ imageUrl: '/api/banners/images/test.png' }, 201);
      if (path === '/api/admin/banners') {
        state.banners.push({ ...data, id: 4, version: 0 });
        return json(state.banners[0], 201);
      }
      if (path === '/api/admin/banners/4' && request.method() === 'PUT') {
        state.banners[0] = { ...data, id: 4, version: state.banners[0].version + 1 };
        return json(state.banners[0]);
      }
      if (path === '/api/admin/banners/4' && request.method() === 'DELETE') {
        state.banners = [];
        return route.fulfill({ status: 204 });
      }
    }
    if (path === '/api/admin/users') return json(pageResult(state.users));
    if (path === '/api/admin/events')
      return json(
        pageResult(
          !url.searchParams.get('status') || url.searchParams.get('status') === state.event.status
            ? [state.event]
            : [],
        ),
      );
    if (path === '/api/admin/events/3')
      return json({ event: state.event, shows: [], history: state.history });
    if (path === '/api/admin/settings') return json(state.settings);
    if (path === '/api/admin/banners/events') return json(pageResult(state.heroEvents));
    if (path === '/api/admin/banners/selection') return json(state.banners);
    if (path === '/api/admin/banners') return json(pageResult(state.banners));
    if (path === '/api/banners')
      return options.bannerError
        ? json({ message: 'Unavailable' }, 503)
        : json(state.banners.some(item => item.enabled)
            ? state.banners.filter(item => item.enabled)
            : state.heroEvents.filter(item => item.imageUrl).slice(0, 1).map(item => ({
                id: item.eventId, title: item.title, imageUrl: item.imageUrl,
                targetUrl: '/chi-tiet-su-kien?slug=dem-nhac',
              })));
    if (path === '/api/admin/revenue') return json(state.report);
    if (path === '/api/admin/dashboard')
      return json({
        totalUsers: 2,
        activeUsers: 2,
        pendingEvents: state.event.status === 'PENDING_REVIEW' ? 1 : 0,
        publishedEvents: 1,
        month: state.report,
      });
    if (path === '/api/admin/transactions') return json(pageResult([]));
    if (path === '/api/events')
      return json({ items: [], page: 0, size: 4, total: 0, hasMore: false });
    return json({ status: 404, message: 'Not found', path }, 404);
  });
  return state;
}
