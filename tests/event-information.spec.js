import { test, expect } from '@playwright/test';
import { detailFixture } from './fixtures/eventDetail.js';

test.beforeEach(async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-11-11T12:00:00+07:00') });
  await context.route('**/api/auth/me', (route) => route.fulfill({ status: 401, json: {} }));
  await context.route('**/api/events/*', (route) => route.fulfill({ json: detailFixture() }));
});

test('details keep the 16:9 cover when a wide banner exists', async ({ page }) => {
  const event = detailFixture();
  event.images.push({ id: 3, type: 'BANNER', url: 'https://res.cloudinary.com/demo/image/upload/banner.jpg' });
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.route('https://res.cloudinary.com/**', (route) => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"/>',
  }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  const cover = page.getByRole('img', { name: 'Hình ảnh sự kiện NATFU Live Concert' });
  await expect(cover).toHaveAttribute('src', event.thumbnailUrl);
  await expect(cover).toHaveCSS('object-fit', 'contain');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const box = await cover.boundingBox();
    expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
  }
});

for (const role of ['ADMIN', 'ORGANIZER', 'STAFF']) {
  test(`${role} cannot buy tickets and has no My Tickets links`, async ({ page }) => {
    // Kiểm tra: tài khoản ngoài CUSTOMER bị khóa mua vé và ẩn mục Vé của tôi.
    await page.route('**/api/auth/me', (route) =>
      route.fulfill({ json: { accountId: 1, userId: 1, email: 'staff@example.invalid', role } }),
    );
    await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');

    const buy = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
    await expect(buy).toBeDisabled();
    await expect(buy).toHaveAccessibleDescription(
      'Vui lòng đăng nhập bằng tài khoản Người dùng để mua vé.',
    );
    await expect(page.getByText('Vui lòng đăng nhập bằng tài khoản Người dùng để mua vé.')).toBeVisible();

    const header = page.locator('[data-customer-header]');
    await expect(header.locator('nav a[href="/ve-cua-toi"]')).toHaveCount(0);
    const account = header.getByRole('button', { name: 'Tài khoản', exact: true });
    await account.focus();
    await account.press('ArrowUp');
    await expect(page.getByRole('menuitem', { name: 'Đăng xuất' })).toBeFocused();
    await expect(page.getByRole('menuitem', { name: 'Vé của tôi', exact: true })).toHaveCount(0);
  });
}

test('details load directly by slug and show each performance with its own venue and tickets', async ({ page }) => {
  // Kiểm tra: đọc trực tiếp theo slug và hiện đúng suất diễn, địa điểm, loại vé.
  const requests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/events/natfu-live-concert') requests.push(request);
  });
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await expect(page.getByTestId('event-information').locator('h2')).toHaveText([
    'Giới thiệu', 'Sơ đồ', 'Lịch diễn và loại vé', 'Ban tổ chức',
  ]);
  const introduction = page.getByRole('region', { name: 'Giới thiệu', exact: true });
  await expect(introduction.getByRole('img')).toHaveCount(1);
  await expect(introduction.getByRole('img')).toHaveAttribute('src', detailFixture().description.url);
  await expect(page.locator('#event-gallery')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Dàn nghệ sĩ');
  await expect(page.locator('main')).not.toContainText('Phí dịch vụ');
  await expect(page.locator('main')).not.toContainText('dữ liệu trình diễn');
  const shows = page.locator('details[data-show-id]');
  await expect(shows).toHaveCount(2);
  await expect(shows.first()).toHaveAttribute('data-show-id', '30');
  await expect(shows.last()).toHaveAttribute('data-show-id', '10');
  await expect(shows.first()).toContainText('19:00 20/11/2026');
  await expect(shows.first()).toContainText('Sân vận động Mỹ Đình');
  await expect(shows.first().locator('[data-ticket-id]')).toHaveCount(2);
  await expect(shows.first()).toContainText('Đang mở bán');
  await expect(shows.first()).toContainText('Hết vé');
  await shows.first().locator('[data-ticket-id="100"] summary').click();
  await expect(shows.first().getByText('20 vé', { exact: true })).toBeVisible();
  await shows.last().locator('summary').first().click();
  await expect(shows.last()).toContainText('Nhà hát Hòa Bình');
  await expect(shows.last().locator('[data-ticket-id]')).toHaveCount(1);
  await expect(shows.last()).toContainText('Miễn phí');
  await expect(shows.last()).toContainText('Chưa mở bán');
  const mapUrl = new URL(await shows.last().getByRole('link', { name: 'Xem đường đi' }).getAttribute('href'));
  expect(mapUrl.searchParams.get('query')).toBe('10.7769,106.6762');
  await expect(page.getByRole('region', { name: 'Ban tổ chức', exact: true })).toContainText('Ban tổ chức NATFU Music');
  await expect(page.locator('main').getByRole('link', { name: /Mua vé|Chọn vé trong demo/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Mua vé ngay', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every((request) => !request.headers().authorization && !request.headers().cookie)).toBe(true);
});

test('details survive F5 and opening the URL in another tab without card state', async ({ page, context }) => {
  // Kiểm tra: tải lại và mở tab mới mà không phụ thuộc dữ liệu card.
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(tab.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await tab.close();
});

test('details use a light layout without horizontal overflow on desktop and mobile', async ({ page }, testInfo) => {
  // Kiểm tra: bố cục chi tiết không tràn ngang trên máy tính và màn hình nhỏ.
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.locator('main img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
    await expect.poll(() => page.locator('main img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    const imageSize = await page.getByRole('img', { name: 'Ảnh giới thiệu sự kiện', exact: true }).evaluate((image) => {
      const box = image.getBoundingClientRect();
      return { actual: box.width / box.height, original: image.naturalWidth / image.naturalHeight };
    });
    expect(imageSize.actual).toBeCloseTo(imageSize.original, 2);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 244, 239)');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath('details-' + width + '.png'), fullPage: true });
  }
  expect(errors).toEqual([]);
});

test('empty schedules, missing images and avatars render without invented data', async ({ page }) => {
  // Kiểm tra: hiển thị dữ liệu thiếu mà không tự tạo thông tin.
  const event = detailFixture();
  event.description = null;
  event.thumbnailUrl = null;
  event.images = [];
  event.shows = [];
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await expect(page.getByText('Lịch diễn chưa được công bố.')).toBeVisible();
  await expect(page.locator('#event-gallery, #event-seating-map, #event-introduction')).toHaveCount(0);
  await expect(page.locator('main img')).toHaveCount(0);

  event.shows = detailFixture().shows;
  event.shows[0].ticketTypes = [];
  event.status = 'COMPLETED';
  await page.reload();
  await expect(page.getByText('Loại vé chưa được công bố.')).toBeVisible();
  await expect(page.getByText('Đã kết thúc', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mua vé ngay', exact: true })).toBeDisabled();
});

test('an expired published event stays readable with a disabled buy button', async ({ page }) => {
  // Kiểm tra: cho xem sự kiện hết hạn nhưng khóa mua vé.
  const event = detailFixture();
  event.endDate = '2026-11-11T04:59:00Z';
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  const buy = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  await expect(buy).toHaveCount(1);
  await expect(buy).toBeDisabled();
  await expect(buy).toHaveCSS('background-color', 'rgb(137, 145, 153)');
  await buy.hover({ force: true });
  await expect(buy).toHaveCSS('background-color', 'rgb(137, 145, 153)');
});

test('an ongoing event can be bought until its end time, then disables automatically', async ({ page }) => {
  // Kiểm tra: cho mua khi đang diễn ra và khóa khi kết thúc.
  const event = detailFixture();
  event.startDate = '2026-11-11T04:00:00Z';
  event.endDate = '2026-11-11T05:01:00Z';
  event.shows = [{
    ...event.shows[0],
    startTime: event.startDate,
    endTime: event.endDate,
    status: 'ONGOING',
  }];
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  const buy = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  await expect(buy).toBeEnabled();
  await page.clock.fastForward(60_000);
  await expect(buy).toBeDisabled();
});

test('404 shows Not found while server or network errors leave the content blank', async ({ page }) => {
  // Kiểm tra: phân biệt sự kiện không tìm thấy với lỗi máy chủ hoặc mạng.
  for (const failure of ['missing', 'server', 'network']) {
    await page.route('**/api/events/*', (route) => failure === 'network'
      ? route.abort('failed')
      : route.fulfill({ status: failure === 'missing' ? 404 : 503, json: { message: 'Lỗi API.' } }));
    await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
    await expect(page.getByText('Đang tải sự kiện…', { exact: true })).toHaveCount(0);
    if (failure === 'missing') {
      await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện' })).toBeVisible();
    } else {
      await expect(page.locator('main')).toBeEmpty();
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Thử lại', exact: true })).toHaveCount(0);
    }
  }
  await page.goto('/chi-tiet-su-kien');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện' })).toBeVisible();
});

test('a late response for a previous slug cannot replace the newly opened event', async ({ page }) => {
  // Kiểm tra: không ghi đè sự kiện mới bằng phản hồi cũ đến muộn.
  const old = detailFixture();
  const newer = { ...old, id: 2, slug: 'su-kien-moi', title: 'Sự kiện mới' };
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route('**/api/events/*', async (route) => {
    if (route.request().url().endsWith('/natfu-live-concert')) {
      await held;
      await route.fulfill({ json: old }).catch(() => {});
    } else {
      await route.fulfill({ json: newer });
    }
  });
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByText('Đang tải sự kiện…', { exact: true })).toBeVisible();
  await page.goto('/chi-tiet-su-kien?slug=su-kien-moi');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sự kiện mới');
  release();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sự kiện mới');
});

const unavailableCases = [
  ['all ticket sales have closed', 'Đã đóng bán', (event) => {
    event.shows.forEach((show) => show.ticketTypes.forEach((ticket) => {
      ticket.saleStartAt = '2026-11-01T00:00:00Z';
      ticket.saleEndAt = '2026-11-10T00:00:00Z';
    }));
  }],
  ['no ticket quantity is available', 'Hết vé', (event) => {
    event.shows.forEach((show) => show.ticketTypes.forEach((ticket) => {
      ticket.remainingQuantity = 0;
    }));
  }],
  ['ticket sales have not opened', 'Chưa mở bán', (event) => {
    event.shows.forEach((show) => show.ticketTypes.forEach((ticket) => {
      ticket.saleStartAt = '2026-11-19T00:00:00Z';
    }));
  }],
  ['shows have no ticket types', 'Hiện chưa có vé để mua', (event) => {
    event.shows.forEach((show) => { show.ticketTypes = []; });
  }],
  ['all shows are cancelled', 'Hiện chưa có vé để mua', (event) => {
    event.shows.forEach((show) => { show.status = 'CANCELLED'; });
  }],
  ['all shows are completed', 'Hiện chưa có vé để mua', (event) => {
    event.shows.forEach((show) => { show.status = 'COMPLETED'; });
  }],
  ['all shows have ended', 'Hiện chưa có vé để mua', (event) => {
    event.shows.forEach((show) => { show.endTime = '2026-11-10T00:00:00Z'; });
  }],
  ['the published event has ended', 'Sự kiện đã kết thúc', (event) => {
    event.endDate = '2026-11-10T00:00:00Z';
  }],
];

for (const [reason, expectedStatus, configure] of unavailableCases) {
  test(`buy button is disabled when ${reason}`, async ({ page }) => {
    // Kiểm tra: khóa nút mua khi loại vé không còn đủ điều kiện.
    const event = detailFixture();
    configure(event);
    await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
    await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
    const button = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
    await expect(button).toBeDisabled();
    await expect(page.locator('#event-booking-status')).toHaveText(expectedStatus);
    await button.evaluate((element) => element.click());
    await expect(page).toHaveURL(/\/chi-tiet-su-kien\?slug=natfu-live-concert$/);
  });
}

test('Test 17/11 cannot be booked after sales close even though ten tickets remain', async ({ page }, testInfo) => {
  // Kiểm tra: khóa mua khi vé đã đóng bán dù vẫn còn số lượng.
  await page.clock.setSystemTime(new Date('2026-11-18T08:00:00Z'));
  const event = detailFixture();
  event.title = 'Test 17/11';
  event.endDate = '2026-11-18T13:35:00Z';
  event.shows = [{ ...event.shows[0], startTime: '2026-11-18T12:00:00Z', endTime: event.endDate,
    ticketTypes: [{ ...event.shows[0].ticketTypes[0], name: 'Vé A', remainingQuantity: 10,
      saleStartAt: '2026-11-17T13:35:00Z', saleEndAt: '2026-11-17T14:35:00Z' }] }];
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('button', { name: 'Mua vé ngay', exact: true })).toBeDisabled();
  await expect(page.locator('#event-booking-status')).toHaveText('Đã đóng bán');
  await page.locator('[data-ticket-id="100"] summary').click();
  await expect(page.getByText('10 vé', { exact: true })).toBeVisible();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('region', { name: 'Test 17/11', exact: true }).screenshot({
      path: testInfo.outputPath('closed-sales-' + width + '.png'),
    });
  }
});

test('buy availability updates at sale opening and closing without reloading', async ({ page }) => {
  // Kiểm tra: cập nhật khả năng mua tại giờ mở và đóng bán.
  const event = detailFixture();
  event.shows = [event.shows[0]];
  event.shows[0].ticketTypes = [{ ...event.shows[0].ticketTypes[0],
    saleStartAt: '2026-11-11T05:00:02Z', saleEndAt: '2026-11-11T05:00:04Z' }];
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  const button = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  await expect(button).toBeDisabled();
  await page.clock.runFor(2000);
  await expect(button).toBeEnabled();
  await expect(page.locator('#event-booking-status')).toHaveCount(0);
  await page.clock.runFor(2000);
  await expect(button).toBeDisabled();
  await expect(page.locator('#event-booking-status')).toHaveText('Đã đóng bán');
});
