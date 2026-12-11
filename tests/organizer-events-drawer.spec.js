import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const route = '/tong-quan-btc';

const mockOrganizerEvents = [
  {
    eventId: 101,
    slug: 'le-hoi-am-nhac-mua-he-2026',
    title: 'Lễ Hội Âm Nhạc Mùa Hè 2026',
    bannerUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=960&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=960&q=80',
    status: 'PUBLISHED',
    categoryName: 'Nhạc sống',
    venueName: 'SECC Quận 7',
    city: 'TP. Hồ Chí Minh',
    startTime: '2026-08-15T19:30:00',
    endTime: '2026-08-15T23:00:00',
    totalTickets: 3000,
    soldTickets: 2450,
    revenue: 3675000000,
    showCount: 2,
  },
  {
    eventId: 102,
    slug: 'chay-bo-binh-minh-5k',
    title: 'Chạy bộ Bình Minh 5K',
    bannerUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=960&q=80',
    thumbnailUrl:
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=960&q=80',
    status: 'PENDING_REVIEW',
    categoryName: 'Thể thao',
    venueName: 'Hồ Bán Nguyệt',
    city: 'TP. Hồ Chí Minh',
    startTime: '2026-09-05T05:30:00',
    endTime: '2026-09-05T09:30:00',
    totalTickets: 800,
    soldTickets: 0,
    revenue: 0,
    showCount: 1,
  },
];

test.beforeEach(async ({ page }) => {
  // POST cần CSRF; mock đủ handshake để test không phụ thuộc BE đang chạy.
  await page.route('**/api/auth/csrf', (routeHandler) =>
    routeHandler.fulfill({
      status: 204,
      headers: { 'set-cookie': 'XSRF-TOKEN=organizer-test; Path=/' },
    }),
  );
  await page.route('**/api/auth/me', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        accountId: 2,
        userId: 2,
        email: 'organizer@example.test',
        role: 'ORGANIZER',
        fullName: 'Test Organizer',
        phone: null,
        avatarUrl: null,
      },
    }),
  );
  await page.route('**/api/organizer/events**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: mockOrganizerEvents,
    }),
  );
});

test('ticket quantities show progress, sold-out labels and show filters', async ({ page }) => {
  await page.route('**/api/organizer/events/101/ticket-quantity', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        shows: [
          {
            showId: 1,
            showName: 'Suất Sài Gòn',
            venueName: 'Nhà hát',
            startTime: '2027-12-16T10:00:00Z',
            ticketTypes: [
              {
                ticketTypeId: 1,
                ticketTypeName: 'VIP',
                totalQuantity: 10,
                soldQuantity: 10,
                heldQuantity: 0,
                availableQuantity: 0,
              },
            ],
          },
          {
            showId: 2,
            showName: 'Suất Hà Nội',
            venueName: 'Sân vận động',
            startTime: '2027-12-18T10:00:00Z',
            ticketTypes: [
              {
                ticketTypeId: 2,
                ticketTypeName: 'GA',
                totalQuantity: 10,
                soldQuantity: 0,
                heldQuantity: 2,
                availableQuantity: 8,
              },
            ],
          },
        ],
      },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  const managementBox = await page.getByTestId('event-management-drawer').boundingBox();
  await page.getByTestId('track-ticket-quantity-btn').click();
  const dialog = page.getByRole('dialog', { name: mockOrganizerEvents[0].title }).last();
  await expect(dialog.getByText('Hết vé')).toBeVisible();
  await expect(dialog.getByText('50%')).toBeVisible();
  await expect(dialog.getByRole('progressbar', { name: 'Tổng tiến độ bán vé' })).toHaveAttribute(
    'aria-valuenow',
    '50',
  );
  const originalBox = await dialog.boundingBox();
  expect(originalBox.x).toBe(managementBox.x);
  expect(originalBox.y).toBe(managementBox.y);
  expect(originalBox.width).toBe(managementBox.width);
  expect(originalBox.height).toBe(managementBox.height);
  await dialog.getByRole('button', { name: 'Suất Hà Nội' }).click();
  const filteredBox = await dialog.boundingBox();
  expect(filteredBox.height).toBe(originalBox.height);
  expect(filteredBox.y).toBe(originalBox.y);
  expect(filteredBox.width).toBe(originalBox.width);
  await expect(dialog.getByRole('rowheader', { name: 'GA' })).toBeVisible();
  await expect(dialog.getByRole('rowheader', { name: 'VIP' })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Tất cả (2 suất)' }).click();
  await dialog.getByText('Suất Sài Gòn', { exact: true }).last().click();
  await expect(dialog.getByRole('rowheader', { name: 'VIP' })).toBeHidden();
});

test('ticket sales status filters shows and displays separate sale times', async ({ page }) => {
  await page.route('**/api/organizer/events/101/ticket-sales-status', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        shows: [
          {
            showId: 1,
            showName: 'Suất A',
            venueName: 'Nhà hát',
            ticketTypes: [
              {
                ticketTypeId: 1,
                ticketTypeName: 'VIP',
                status: 'OPEN',
                saleStartAt: '2027-12-01T10:00:00Z',
                saleEndAt: '2027-12-10T10:00:00Z',
                totalQuantity: 10,
                soldQuantity: 4,
                remainingQuantity: 6,
                soldPercentage: 40,
              },
            ],
          },
          {
            showId: 2,
            showName: 'Suất B',
            venueName: 'Sân vận động',
            ticketTypes: [
              {
                ticketTypeId: 2,
                ticketTypeName: 'GA',
                status: 'NOT_OPEN',
                saleStartAt: '2027-12-02T10:00:00Z',
                saleEndAt: '2027-12-11T10:00:00Z',
                totalQuantity: 20,
                soldQuantity: 0,
                remainingQuantity: 20,
                soldPercentage: 0,
              },
            ],
          },
        ],
      },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByTestId('monitor-ticket-sales-status-btn').click();
  const dialog = page.getByRole('dialog').last();
  await expect(dialog.getByText('Mở bán:', { exact: false })).toHaveCount(2);
  await expect(dialog.getByText('Kết thúc:', { exact: false })).toHaveCount(2);
  await expect(dialog.getByText('Còn lại 6 vé')).toBeVisible();
  await dialog.getByRole('button', { name: 'Suất B' }).click();
  await expect(dialog.getByRole('heading', { name: 'Suất B' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'Suất A' })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Tất cả (2 suất)' }).click();
  await expect(dialog.getByRole('heading', { name: 'Suất A' })).toBeVisible();
});

test('event revenue filters shows while percentages use the event total', async ({ page }) => {
  await page.route('**/api/organizer/events/101/revenue', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        totalRevenue: 400000,
        platformFeePercent: 5,
        platformFee: 20000,
        netRevenue: 380000,
        shows: [
          {
            showId: 1,
            showName: 'Suất A',
            venueName: 'Nhà hát',
            ticketTypes: [{ ticketTypeId: 1, ticketTypeName: 'VIP', revenue: 100000 }],
          },
          {
            showId: 2,
            showName: 'Suất B',
            venueName: 'Sân vận động',
            ticketTypes: [{ ticketTypeId: 2, ticketTypeName: 'GA', revenue: 300000 }],
          },
        ],
      },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByTestId('view-event-revenue-btn').click();
  const dialog = page.getByRole('dialog').last();
  await expect(dialog.getByRole('row', { name: /VIP/ })).toContainText('25%');
  await expect(dialog.getByRole('row', { name: /GA/ })).toContainText('75%');
  await dialog.getByRole('button', { name: 'Suất B' }).click();
  await expect(dialog.getByRole('row', { name: /VIP/ })).toHaveCount(0);
  await expect(dialog.getByRole('row', { name: /GA/ })).toContainText('75%');
  await expect(dialog.getByLabel('Tổng hợp doanh thu')).toContainText('400.000');
  await dialog.getByRole('button', { name: 'Tất cả (2 suất)' }).click();
  await expect(dialog.getByRole('row', { name: /VIP/ })).toBeVisible();
});

test('event statistics show dated area chart, donut breakdown and KPI percentages', async ({ page }) => {
  await page.setViewportSize({ width: 1217, height: 783 });
  await page.route('**/api/organizer/events/101/statistics**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        issuedTickets: 2450,
        soldTickets: 350,
        checkedInTickets: 120,
        checkInPercentage: 34,
        dailySales: [
          { day: '2027-11-25', ticketsSold: 50 },
          { day: '2027-12-03', ticketsSold: 300 },
        ],
        ticketBreakdown: [
          { showId: 1, showName: 'Sài Gòn', ticketTypeId: 1, ticketTypeName: 'VIP', soldQuantity: 300 },
          { showId: 1, showName: 'Sài Gòn', ticketTypeId: 2, ticketTypeName: 'GA', soldQuantity: 50 },
          { showId: 1, showName: 'Sài Gòn', ticketTypeId: 3, ticketTypeName: 'VVIP', soldQuantity: 0 },
        ],
      },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByTestId('view-event-statistics-btn').click();
  const dialog = page.getByRole('dialog').last();
  await expect(dialog.getByText('14,3%', { exact: true })).toBeVisible();
  await expect(dialog.getByText('120 - 34%', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('progressbar', { name: 'Tỷ lệ check-in' })).toHaveAttribute(
    'aria-valuenow',
    '34',
  );
  await expect(dialog.getByRole('img', { name: 'Biểu đồ vé bán theo ngày' })).toBeVisible();
  await expect(dialog.getByText('25/11', { exact: true })).toBeVisible();
  await expect(dialog.getByText('03/12', { exact: true })).toBeVisible();
  await expect(dialog.getByRole('img', { name: 'Cơ cấu 350 vé đã bán' })).toBeVisible();
  await expect(dialog.getByText('VIP (Sài Gòn): 300 (85,7%)')).toBeVisible();
  await expect(dialog.getByText('VVIP (Sài Gòn): 0')).toBeVisible();
  const content = dialog.locator('.overflow-y-auto');
  expect(await content.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true);
});

test('organizer bookings group ticket lines, filter, export and show issued tickets and refunds', async ({
  page,
}) => {
  const calls = [];
  const rows = [
    {
      bookingId: 11,
      bookingCode: 'NATFU1234567890ABCDEF',
      contactName: 'Nguyễn An',
      contactEmail: 'an@example.test',
      contactPhone: '0901234567',
      bookingDate: '2026-12-02T11:02:00Z',
      status: 'CONFIRMED',
      totalAmount: 94500,
      ticketLines: [
        { ticketTypeId: 1, name: 'VIP', quantity: 2, showName: 'Suất A' },
        { ticketTypeId: 2, name: 'GA', quantity: 1, showName: 'Suất A' },
      ],
    },
    {
      bookingId: 12,
      bookingCode: 'NATFU234567890ABCDEFA',
      contactName: 'Trần Bình',
      contactEmail: 'binh@example.test',
      contactPhone: '0901234568',
      bookingDate: '2026-12-02T10:00:00Z',
      status: 'REFUNDED',
      totalAmount: 100000,
      ticketLines: [{ ticketTypeId: 2, name: 'GA', quantity: 1 }],
    },
  ];
  await page.route('**/api/organizer/events/101/ticket-quantity', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        shows: [
          {
            showId: 1,
            showName: 'Suất A',
            ticketTypes: [
              { ticketTypeId: 1, ticketTypeName: 'VIP' },
              { ticketTypeId: 2, ticketTypeName: 'GA' },
            ],
          },
        ],
      },
    }),
  );
  await page.route('**/api/organizer/events/101/bookings**', (routeHandler) => {
    const url = new URL(routeHandler.request().url());
    if (url.pathname.endsWith('/11'))
      return routeHandler.fulfill({
        status: 200,
        json: {
          paymentMethod: 'SEPAY',
          tickets: [
            {
              ticketCode: 'TICKET-1',
              ticketTypeName: 'VIP',
              status: 'USED',
              checkInTime: '2026-12-02T12:00:00Z',
            },
          ],
          refunds: [
            { refundCode: 'RF-1', amount: 94500, status: 'SUCCEEDED', completedAt: '2026-12-02T13:00:00Z' },
          ],
        },
      });
    const query = url.searchParams;
    calls.push(query.toString());
    const filtered = rows.filter(
      (row) =>
        (!query.get('status') || row.status === query.get('status')) &&
        (!query.get('ticketTypeId') ||
          row.ticketLines.some((line) => String(line.ticketTypeId) === query.get('ticketTypeId'))) &&
        (!query.get('keyword') || row.contactName.toLowerCase().includes(query.get('keyword').toLowerCase())),
    );
    return routeHandler.fulfill({
      status: 200,
      json: {
        items: filtered,
        totalElements: filtered.length,
        totalPages: filtered.length ? 1 : 0,
        page: 0,
        size: 10,
      },
    });
  });
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByRole('button', { name: 'Xem danh sách đơn đặt vé' }).click();
  const dialog = page.getByRole('dialog').last();
  await expect(dialog.getByRole('button', { name: 'Tất cả (2)' })).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Tất cả (2)' })).toHaveCSS('color', 'rgb(255, 255, 255)');
  const row = dialog.getByRole('row', { name: /Nguyễn An/ });
  await expect(row).toContainText('VIP × 2');
  await expect(row).toContainText('GA × 1');
  await expect(row.getByTitle('NATFU1234567890ABCDEF')).toBeVisible();
  await row.getByRole('button', { name: /Xem chi tiết đơn/ }).click();
  const detail = page.getByRole('dialog', { name: 'Chi tiết đơn đặt vé' });
  await expect(detail.getByText('TICKET-1')).toBeVisible();
  await expect(detail.getByText('Mã hoàn: RF-1')).toBeVisible();
  await expect(detail.getByText('Vé đã phát hành (1)')).toBeVisible();
  await expect(detail.getByText('Suất diễn: Suất A')).toBeVisible();
  await expect(detail.getByText('Thanh toán: Chuyển khoản (SePay)')).toBeVisible();
  await expect(detail.getByText('Đã check-in:', { exact: false })).toBeVisible();
  await expect(detail.getByText('Hoàn thành:', { exact: false })).toBeVisible();
  await detail.getByRole('button', { name: 'Đóng' }).click();
  await dialog.getByLabel('Lọc loại vé').selectOption('1');
  await expect(dialog.getByRole('row', { name: /Trần Bình/ })).toHaveCount(0);
  await expect(dialog.getByRole('button', { name: 'Tất cả (1)' })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Xuất Excel' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('don-dat-ve.xls');
  const excelContent = await readFile(await download.path(), 'utf8');
  expect(excelContent).toContain('Nguyễn An');
  expect(excelContent).toContain('VIP × 2, GA × 1');
  expect(excelContent).not.toContain('Trần Bình');
  expect(calls.some((call) => call.includes('ticketTypeId=1'))).toBe(true);
});

test('organizer bookings keep long ticket names and large totals within their columns', async ({ page }) => {
  const items = [100000000, 1234567890000].map((amount, index) => ({
    bookingId: index + 1,
    bookingCode: `NATFU1234567890ABCDE${index}`,
    contactName: `Khách ${index}`,
    contactEmail: 'guest@example.test',
    contactPhone: '0901234567',
    bookingDate: '2026-12-02T11:02:00Z',
    status: 'CONFIRMED',
    totalAmount: amount,
    ticketLines: [{ ticketTypeId: 1, name: 'VIP', quantity: 1 }],
  }));
  await page.route('**/api/organizer/events/101/ticket-quantity', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        shows: [
          {
            showId: 1,
            showName: 'Suất diễn có tên rất dài để kiểm tra bố cục',
            ticketTypes: [{ ticketTypeId: 1, ticketTypeName: 'Loại vé có tên rất dài' }],
          },
        ],
      },
    }),
  );
  await page.route('**/api/organizer/events/101/bookings**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: { items, totalElements: items.length, totalPages: 1, page: 0, size: 10 },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByRole('button', { name: 'Xem danh sách đơn đặt vé' }).click();
  const dialog = page.getByRole('dialog').last();
  await expect(dialog.getByText('100.000.000đ')).toBeVisible();
  const filter = dialog.getByLabel('Lọc loại vé');
  await expect(filter.locator('option')).toHaveCount(2);
  const filterWidth = await filter.evaluate((element) => element.getBoundingClientRect().width);
  expect(filterWidth).toBeGreaterThanOrEqual(305);
  expect(filterWidth).toBeLessThanOrEqual(310);
  for (const amount of ['100.000.000đ', '1.234.567.890.000đ']) {
    const cell = dialog.getByRole('cell', { name: amount, exact: true });
    expect(await cell.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
});

test('ticket colors match between booking pills and statistics legend', async ({ page }) => {
  await page.route('**/api/organizer/events/101/bookings**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        items: [
          {
            bookingId: 1,
            bookingCode: 'NATFU-1',
            contactName: 'An',
            contactPhone: '0900000000',
            contactEmail: 'an@example.test',
            status: 'CONFIRMED',
            totalAmount: 1000,
            ticketLines: [{ ticketTypeId: 5, name: 'VIP', quantity: 1 }],
          },
        ],
        totalElements: 1,
        totalPages: 1,
      },
    }),
  );
  await page.route('**/api/organizer/events/101/ticket-quantity', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        shows: [{ showId: 1, showName: 'Suất A', ticketTypes: [{ ticketTypeId: 5, ticketTypeName: 'VIP' }] }],
      },
    }),
  );
  await page.route('**/api/organizer/events/101/statistics**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        issuedTickets: 1,
        soldTickets: 1,
        checkedInTickets: 0,
        checkInPercentage: 0,
        dailySales: [],
        ticketBreakdown: [
          { showId: 1, showName: 'Suất A', ticketTypeId: 5, ticketTypeName: 'VIP', soldQuantity: 1 },
        ],
      },
    }),
  );
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  await page.getByRole('button', { name: 'Xem danh sách đơn đặt vé' }).click();
  const bookingDialog = page.getByRole('dialog').last();
  const pill = bookingDialog.locator('[data-ticket-color-id="5"]');
  await expect(pill).toBeVisible();
  const pillColor = await pill.evaluate((element) => getComputedStyle(element).color);
  await bookingDialog.getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.getByTestId('view-event-statistics-btn').click();
  const dot = page.getByRole('dialog').last().locator('[data-ticket-color-id="5"]');
  await expect(dot).toBeVisible();
  expect(await dot.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(pillColor);
});

test('management panel fits desktop and places actions below event details', async ({ page }) => {
  await page.setViewportSize({ width: 1217, height: 783 });
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  const drawer = page.getByTestId('event-management-drawer');
  await expect(drawer).toBeVisible();
  const details = await drawer.getByTestId('drawer-event-venue').boundingBox();
  const actions = await drawer.getByText('Xem trang sự kiện').boundingBox();
  expect(actions.y).toBeGreaterThan(details.y + details.height);
  const content = drawer.locator('.overflow-y-auto');
  expect(await content.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true);
});

test('event detail panels match management panel bounds', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  const panel = page.getByTestId('event-management-drawer');
  const bounds = await panel.boundingBox();
  const triggers = [
    () => panel.getByTestId('track-ticket-quantity-btn'),
    () => panel.getByTestId('monitor-ticket-sales-status-btn'),
    () => panel.getByTestId('view-event-revenue-btn'),
    () => panel.getByTestId('view-event-statistics-btn'),
    () => panel.getByRole('button', { name: 'Xem danh sách đơn đặt vé' }),
    () => panel.getByRole('button', { name: 'Xem tiến độ' }),
    () => panel.getByRole('button', { name: 'Quản lý tài khoản nhân viên' }),
  ];
  for (const trigger of triggers) {
    await trigger().click();
    const detail = page.getByRole('dialog').last();
    await expect(detail).toBeVisible();
    const detailBounds = await detail.boundingBox();
    for (const property of ['x', 'y', 'width', 'height']) {
      expect(detailBounds[property]).toBe(bounds[property]);
    }
    await detail.getByRole('button', { name: /Đóng/ }).first().click();
  }
});

test('organizer event drawer opens immediately on clicking Quản lý, switches events quickly, traps focus, and restores focus on close (button, ESC, backdrop)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);

  const drawer = page.locator('#event-management-panel');
  await expect(drawer).toHaveCount(0);

  const firstManageBtn = page.getByRole('button', { name: 'Quản lý' }).nth(0);
  const secondManageBtn = page.getByRole('button', { name: 'Quản lý' }).nth(1);

  // 1. Click "Quản lý" on the first event -> drawer opens immediately from the right edge
  await firstManageBtn.click();
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute('role', 'dialog');
  await expect(drawer).toHaveAttribute('aria-modal', 'true');
  await expect(drawer).toHaveAttribute('aria-labelledby', 'selected-event-management-title');

  // Verify floating panel is centered on the viewport
  const box = await drawer.boundingBox();
  expect(box).not.toBeNull();
  expect(box.x).toBeGreaterThan(100);
  expect(box.x + box.width).toBeLessThan(1340);

  // Displays event name, status, time, venue, and all management functions
  await expect(drawer.locator('#selected-event-management-title')).toContainText(
    'Lễ Hội Âm Nhạc Mùa Hè 2026',
  );
  await expect(drawer.locator('[data-drawer-event-status="PUBLISHED"]')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-time')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-venue')).toContainText('SECC Quận 7');
  await expect(drawer).toContainText('Theo dõi số lượng vé');
  await expect(drawer).toContainText('Trạng thái bán vé');
  await expect(drawer).toContainText('Doanh thu sự kiện');
  await expect(drawer).toContainText('Thống kê sự kiện');
  await expect(drawer).toContainText('Quản lý đơn đặt vé');
  await expect(drawer).toContainText('Tiến độ soát vé');
  await expect(drawer).toContainText('Quản lý nhân sự soát vé');
  await expect(drawer.getByTestId('panel-cancel-event-btn')).toBeVisible();

  // Focus moves into the drawer (close button) and is trapped inside on Tab / Shift+Tab
  const closeBtn = page.locator('#btn-close-event-drawer');
  await expect(closeBtn).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  const focusedInsideAfterShiftTab = await page.evaluate(() => {
    const panel = document.getElementById('event-management-panel');
    return Boolean(panel && panel.contains(document.activeElement));
  });
  expect(focusedInsideAfterShiftTab).toBe(true);

  await page.keyboard.press('Tab');
  await expect(closeBtn).toBeFocused();

  // 2. Close via Close button -> focus returns to the first "Quản lý" button
  await closeBtn.click();
  await expect(drawer).toHaveCount(0);
  await expect(firstManageBtn).toBeFocused();

  // 3. Open the second event after closing -> displays the second event's data
  await secondManageBtn.click();
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('#selected-event-management-title')).toContainText('Chạy bộ Bình Minh 5K');
  await expect(drawer.locator('[data-drawer-event-status="PENDING_REVIEW"]')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-venue')).toContainText('Hồ Bán Nguyệt');

  // 4. Close via ESC -> focus returns to the second "Quản lý" button
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(secondManageBtn).toBeFocused();

  // 5. Open again and close via backdrop click -> focus returns to the "Quản lý" button
  await firstManageBtn.click();
  await expect(drawer).toBeVisible();
  await page.getByTestId('drawer-backdrop').click({ position: { x: 40, y: 120 } });
  await expect(drawer).toHaveCount(0);
  await expect(firstManageBtn).toBeFocused();
});

test('status filter and cancel event workflow work inside the right drawer', async ({ page }) => {
  await page.route('**/api/organizer/events/*/cancel', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        id: 101,
        status: 'CANCELLED',
        message: 'Đã hủy sự kiện thành công.',
      },
    }),
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);

  // Filter by PENDING_REVIEW
  await page.locator('[data-status-filter="PENDING_REVIEW"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody')).toContainText('Chạy bộ Bình Minh 5K');

  // Reset filter to ALL
  await page.locator('[data-status-filter="ALL"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(2);

  // Open drawer for first event and cancel it
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  const drawer = page.locator('#event-management-panel');
  await expect(drawer).toBeVisible();

  await drawer.getByTestId('panel-cancel-event-btn').click();
  const cancelModal = page.locator('#cancel-event-modal');
  await expect(cancelModal).toBeVisible();

  // Require reason before confirming
  await cancelModal.getByRole('button', { name: 'Xác nhận hủy sự kiện' }).click();
  await expect(cancelModal.getByRole('alert')).toContainText('Vui lòng nhập lý do hủy sự kiện.');

  await cancelModal.locator('#cancel-event-reason').fill('Thay đổi lịch trình tổ chức');
  await cancelModal.getByRole('button', { name: 'Xác nhận hủy sự kiện' }).click();

  await expect(cancelModal).toHaveCount(0);
  await expect(page.locator('#organizer-action-feedback')).toContainText('Đã hủy sự kiện thành công.');
  await expect(drawer.locator('[data-drawer-event-status="CANCELLED"]')).toBeVisible();
});
