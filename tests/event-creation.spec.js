import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import { mockCustomer } from './fixtures/customer.js';

const route = '/tao-su-kien?step=info';
const eventYear = new Date().getUTCFullYear() + 2;
const date = (day, time) => `${eventYear}-05-${day}T${time}`;
const cover = new PNG({ width: 640, height: 360 });
for (let offset = 0; offset < cover.data.length; offset += 4) {
  cover.data[offset] = 27;
  cover.data[offset + 1] = 64;
  cover.data[offset + 2] = 120;
  cover.data[offset + 3] = 255;
}
const image = { name: 'event-cover.png', mimeType: 'image/png', buffer: PNG.sync.write(cover) };
const banner = new PNG({ width: 180, height: 360 });
banner.data.fill(255);
const bannerImage = { name: 'event-banner.png', mimeType: 'image/png', buffer: PNG.sync.write(banner) };
const continueStep = (page) => page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
const showPanel = (page, number) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: `Suất diễn ${number}`, exact: true }) });

const mockCategories = [
  { categoryId: 1, name: 'Âm nhạc', slug: 'music' },
  { categoryId: 2, name: 'Thể thao', slug: 'sports' },
  { categoryId: 3, name: 'Sân khấu & Kịch', slug: 'stage' },
  { categoryId: 4, name: 'Hội thảo & Workshop', slug: 'workshop' },
  { categoryId: 5, name: 'Triển lãm & Nghệ thuật', slug: 'exhibition' },
  { categoryId: 6, name: 'Lễ hội & Ẩm thực', slug: 'festival' },
  { categoryId: 7, name: 'Đêm nhạc Acoustic', slug: 'acoustic' },
];

// The creation routes are available to an authenticated organizer. Keep these
// UI tests independent of a separately running Spring Boot server.
test.beforeEach(async ({ page }) => {
  await page.route('**/api/platform-config', (route) => route.fulfill({ json: { maxTicketsPerOrder: 10 } }));
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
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
});

async function mockEventCreationApis(page) {
  const calls = [];
  let nextEventId = 42;
  let nextImageId = 1;
  await page.route('**/api/auth/csrf', (route) =>
    route.fulfill({
      status: 204,
      headers: { 'set-cookie': 'XSRF-TOKEN=create-event-csrf; Path=/; SameSite=Lax' },
    }),
  );
  await page.route('**/api/categories', (route) => route.fulfill({ status: 200, json: mockCategories }));
  await page.route('**/api/images/upload', (route) => {
    const id = nextImageId++;
    calls.push({ method: 'POST', path: '/api/images/upload' });
    return route.fulfill({
      status: 201,
      json: { imageUrl: `https://res.cloudinary.com/demo/image/upload/mock-${id}.png`, imagePublicId: `mock-${id}` },
    });
  });
  await page.route('**/api/events**', (route) => {
    const request = route.request();
    const method = request.method();
    if (method !== 'POST' && method !== 'PUT') return route.continue();
    const body = request.postDataJSON();
    const path = new URL(request.url()).pathname;
    calls.push({ method, path, body });
    const eventId = method === 'PUT' ? Number(path.split('/').pop()) : nextEventId++;
    const submit = body?.status === 'PENDING_REVIEW';
    return route.fulfill({
      status: method === 'PUT' ? 200 : 201,
      json: {
        eventId,
        slug: `dem-nhac-natfu-${eventId}`,
        status: body?.status || 'DRAFT',
        message: submit
          ? 'Sự kiện đã được gửi kiểm duyệt. Admin sẽ xem xét trong thời gian sớm nhất.'
          : method === 'PUT'
            ? 'Đã cập nhật bản nháp thành công.'
            : 'Đã lưu bản nháp thành công.',
      },
    });
  });
  return calls;
}

async function enterInformation(page, { optionalImages = false } = {}) {
  await page.locator('#cover').setInputFiles(image);
  await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toBeVisible();
  await page.locator('#description').setInputFiles({ ...image, name: 'event-description.png' });
  await expect(page.getByAltText('Xem trước ảnh giới thiệu sự kiện', { exact: true })).toBeVisible();
  if (optionalImages) {
    await page.locator('#banner').setInputFiles(bannerImage);
    await expect(page.getByAltText('Xem trước banner sự kiện')).toBeVisible();
    await page.locator('#seatingMap').setInputFiles({ ...image, name: 'event-map.png' });
    await expect(page.getByAltText('Xem trước ảnh sơ đồ')).toBeVisible();
  }
  await page.locator('#name').fill('Đêm nhạc NATFU');
  await page.locator('#category').selectOption('music');
  await page.locator('[id="venue.name"]').fill('Nhà hát NATFU');
  await page.locator('[id="venue.city"]').fill('TP. Hồ Chí Minh');
  await page.locator('[id="venue.address"]').fill('12 Nguyễn Huệ, Phường Sài Gòn');
  await page.locator('[id="venue.capacity"]').fill('1200');
}

async function enterShow(panel, day = '20') {
  await panel.getByLabel(/^Bắt đầu suất diễn/).fill(date(day, '19:00'));
  await panel.getByLabel(/^Kết thúc suất diễn/).fill(date(day, '22:00'));
  const ticket = panel.getByRole('group', { name: 'Loại vé 1', exact: true });
  await ticket.getByLabel(/^Tên loại vé/).fill('Vé thường');
  await ticket.getByLabel(/^Giá vé/).fill('250000');
  await ticket.getByLabel(/^Tổng số vé/).fill('100');
  await ticket.getByLabel(/^Số vé tối đa/).fill('8');
  await ticket.getByLabel(/^Mở bán lúc/).fill(date('01', '10:00'));
  await ticket.getByLabel(/^Đóng bán lúc/).fill(date('19', '18:00'));
}

async function assertNoOverflow(page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const width of [1440, 390]) {
  test(`image upload frames use the requested ratios at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(route);
    const coverFrame = page.locator('label[for="cover"]');
    const bannerFrame = page.locator('label[for="banner"]');
    const coverBox = await coverFrame.boundingBox();
    const bannerBox = await bannerFrame.boundingBox();
    expect(coverBox.width / coverBox.height).toBeCloseTo(16 / 9, 2);
    expect(bannerBox.width / bannerBox.height).toBeCloseTo(33 / 10, 2);
    expect(bannerBox.x).toBeCloseTo(coverBox.x, 1);
    expect(bannerBox.width).toBeCloseTo(coverBox.width, 1);
    expect(bannerBox.y).toBeGreaterThan(coverBox.y + coverBox.height);
    await page.locator('#banner').setInputFiles(bannerImage);
    await expect(page.getByAltText('Xem trước banner sự kiện')).toBeVisible();
    await assertNoOverflow(page);
  });

  test(`introduction preview follows the uploaded image at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(route);
    const frame = page.locator('label[for="description"]');
    let box = await frame.boundingBox();
    expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
    await page.locator('#description').setInputFiles(bannerImage);
    await expect(page.getByAltText('Xem trước ảnh giới thiệu sự kiện')).toBeVisible();
    box = await frame.boundingBox();
    expect((box.width - 2) / (box.height - 2)).toBeCloseTo(0.5, 2);
    await page.locator('#description').setInputFiles(image);
    await expect(page.getByAltText('Xem trước ảnh giới thiệu sự kiện')).toHaveJSProperty('naturalWidth', 640);
    box = await frame.boundingBox();
    expect((box.width - 2) / (box.height - 2)).toBeCloseTo(16 / 9, 2);
    await page.getByRole('button', { name: 'Xóa ảnh giới thiệu sự kiện' }).click();
    box = await frame.boundingBox();
    expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
    await assertNoOverflow(page);
  });
}

test('sự kiện không có sơ đồ chỉ được xem sau khi gửi kiểm duyệt', async ({ page }) => {
  const calls = await mockEventCreationApis(page);
  await page.goto(route);
  await enterInformation(page);
  await continueStep(page);
  await enterShow(showPanel(page, 1));
  await continueStep(page);
  await expect(page).toHaveURL(/step=review$/);
  await page.getByRole('button', { name: 'Gửi kiểm duyệt', exact: true }).click();
  await expect(page.getByText('Đã gửi kiểm duyệt thành công')).toBeVisible();
  const writesAfterSubmit = calls.filter((call) => call.path.startsWith('/api/events')).length;
  await page.getByRole('button', { name: 'Xem lại thông tin sự kiện' }).click();
  await expect(page.locator('#name')).toBeDisabled();
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(showPanel(page, 1).getByLabel(/^Tên loại vé/)).toBeDisabled();
  await expect(page.getByRole('button', { name: /Sơ đồ khu vực/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  await expect(page).toHaveURL(/step=review$/);
  expect(calls.filter((call) => call.path.startsWith('/api/events'))).toHaveLength(writesAfterSubmit);
});

test('numeric fields show thousands separators while retaining raw values for validation', async ({ page }) => {
  await mockEventCreationApis(page);
  await page.goto(route);
  await page.locator('[id="venue.capacity"]').fill('1200000');
  await expect(page.locator('[id="venue.capacity"]')).toHaveValue('1.200.000');

  await enterInformation(page);
  await continueStep(page);
  const ticket = showPanel(page, 1).getByRole('group', { name: 'Loại vé 1', exact: true });
  await ticket.getByLabel(/^Giá vé/).fill('2500000');
  await ticket.getByLabel(/^Tổng số vé/).fill('12000');
  await ticket.getByLabel(/^Số vé tối đa/).fill('1000');

  await expect(ticket.getByLabel(/^Giá vé/)).toHaveValue('2.500.000');
  await expect(ticket.getByLabel(/^Tổng số vé/)).toHaveValue('12.000');
  await expect(ticket.getByLabel(/^Số vé tối đa/)).toHaveValue('1.000');
});

test('giới hạn vé theo cấu hình admin khi tạo sự kiện', async ({ page }) => {
  await mockEventCreationApis(page);
  await page.route('**/api/platform-config', (route) => route.fulfill({ json: { maxTicketsPerOrder: 4 } }));
  await page.goto(route);
  await enterInformation(page);
  await continueStep(page);
  const input = page.getByLabel(/^Số vé tối đa/);
  await expect(input).toHaveValue('4');
  await enterShow(showPanel(page, 1));
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(page.getByText('Vui lòng sửa số vé tối đa mỗi đơn trước khi lưu.')).toBeVisible();
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await continueStep(page);
  await expect(input).toBeFocused();
  await expect(page.getByText('Số vé tối đa mỗi đơn không được vượt quá 4 vé theo quy định của hệ thống.', { exact: true })).toBeVisible();
  await expect(page.getByText('Tối đa 4 vé mỗi đơn.', { exact: true })).toBeVisible();
  const total = page.getByLabel(/^Tổng số vé/);
  await total.fill('3');
  await expect(page.getByText('Tối đa 3 vé mỗi đơn.', { exact: true })).toBeVisible();
  await expect(page.getByText('Chỉ được phép đặt tối đa 3 vé mỗi đơn do tổng số vé phát hành là 3 vé.', { exact: true })).toBeVisible();
  await input.fill('4');
  await expect(page.getByText('Số vé tối đa mỗi đơn không được vượt quá tổng số vé phát hành (3 vé).', { exact: true })).toBeVisible();
  await expect(input).toHaveAttribute('max', '3');
  await total.fill('1');
  await input.fill('0');
  await expect(page.getByText('Vui lòng nhập 1 vé.', { exact: true })).toBeVisible();
  await total.fill('3');
  await input.fill('0');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await input.fill('3');
  await expect(input).toHaveAttribute('aria-invalid', 'false');
  await total.fill('100');
  await expect(page.getByText('Tối đa 4 vé mỗi đơn.', { exact: true })).toBeVisible();
  await input.fill('4');
  await continueStep(page);
  await expect(page).toHaveURL(/step=review/);
});

test('venue capacity error appears beside ticket quantity and clears after correction', async ({ page }) => {
  await mockEventCreationApis(page);
  await page.goto(route);
  await enterInformation(page);
  await page.locator('[id="venue.capacity"]').fill('10');
  await continueStep(page);
  const panel = showPanel(page, 1);
  await enterShow(panel);
  const ticket = panel.getByRole('group', { name: 'Loại vé 1', exact: true });
  const quantity = ticket.getByLabel(/^Tổng số vé/);
  await quantity.fill('11');
  await continueStep(page);
  await expect(quantity).toHaveAttribute('aria-invalid', 'true');
  await expect(quantity).toBeFocused();
  await expect(
    ticket.getByText('Tổng số vé của suất diễn là 11, vượt sức chứa 10 người. Vui lòng giảm số lượng vé.'),
  ).toBeVisible();
  await quantity.fill('10');
  await continueStep(page);
  await expect(page).toHaveURL(/step=review/);
});

async function captureStep(page, step, width) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: `docs/verification/customization/create-${step}-${width}.png`,
    fullPage: true,
  });
}

test('creation links open the dedicated page and invalid wizard steps are guarded', async ({ page }) => {
  await page.goto('/');
  await page.locator('header nav').getByRole('link', { name: 'Tạo sự kiện', exact: true }).click();
  await expect(page).toHaveURL(/\/tao-su-kien\?step=info$/);
  await expect(page.locator('#name')).toHaveValue('');
  await expect(page.locator('header nav a[aria-current="page"]')).toHaveText('Tạo sự kiện');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 244, 239)');
  await expect(page.getByRole('button', { name: 'Bước 3: Kiểm tra bản nháp', exact: true })).toBeDisabled();
  for (const step of ['review', 'tickets', 'settings', 'unknown']) {
    await page.goto(`/tao-su-kien?step=${step}`);
    await expect(page).toHaveURL(/step=info$/);
    await expect(page.locator('#name')).toBeVisible();
  }
  for (const source of ['/tong-quan-btc', '/soat-ve']) {
    await page.goto(source);
    const links = page.getByRole('link', { name: /Tạo sự kiện/i });
    await expect(links.first()).toBeAttached();
    expect(await links.count()).toBeGreaterThan(0);
    for (const link of await links.all()) await expect(link).toHaveAttribute('href', route);
  }
  await page.goto('/tong-quan-btc');
  await page
    .getByRole('link', { name: /Tạo sự kiện/i })
    .last()
    .click();
  await expect(page.locator('#name')).toBeVisible();
  await page.goto('/tao-su-kien');
  await expect(page).toHaveURL(/\/tao-su-kien\?step=info$/);
});

for (const role of ['ADMIN', 'STAFF']) {
  test(`${role} cannot open event creation or the draft editor`, async ({ page }) => {
    // Kiểm tra: ẩn link và chặn truy cập trực tiếp vào màn tạo hoặc sửa sự kiện.
    const calls = await mockCustomer(page, { role });
    await page.goto('/');
    await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
    await expect(page.getByRole('menuitem', { name: 'Thông tin cá nhân' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Tạo sự kiện', exact: true })).toHaveCount(0);
    if (role === 'ADMIN') {
      const header = page.locator('[data-customer-header]');
      const [search, discovery, account] = await Promise.all([
        header.getByRole('form', { name: 'Tìm kiếm trên Header' }).boundingBox(),
        header.getByRole('link', { name: 'Khám phá', exact: true }).boundingBox(),
        header.getByRole('button', { name: 'Tài khoản', exact: true }).boundingBox(),
      ]);
      const gapCenter = (search.x + search.width + account.x) / 2;
      expect(Math.abs(discovery.x + discovery.width / 2 - gapCenter)).toBeLessThanOrEqual(2);
    }
    for (const url of [route, '/tao-su-kien?step=review', '/tao_su_kien']) {
      await page.goto(url);
      await expect(page).toHaveURL(/\/home$/);
      await expect(page.getByRole('heading', { name: 'Tạo sự kiện', exact: true })).toHaveCount(0);
    }
    expect(calls.some((call) => /^\/api\/events(?:\/|$)/.test(call.path) && call.method !== 'GET')).toBe(false);
  });
}

test('CUSTOMER can open event creation from the header', async ({ page }) => {
  // Kiểm tra: CUSTOMER vẫn được truy cập giao diện tạo sự kiện.
  await mockCustomer(page);
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Điều hướng chính' })
    .getByRole('link', { name: 'Tạo sự kiện', exact: true }).click();
  await expect(page).toHaveURL(/\/tao-su-kien\?step=info$/);
  await expect(page.locator('#name')).toBeVisible();
});

test('event and venue details require supported information and valid images', async ({ page }) => {
  await page.goto(route);
  await continueStep(page);
  await expect(page.getByText('Vui lòng tải ảnh bìa sự kiện.', { exact: true })).toBeVisible();
  // Kiểm tra focus trường ảnh lỗi và xác thực ảnh theo giới hạn 10 MB.
  await expect(page.locator('label[for="cover"]')).toBeFocused();
  await page.locator('#cover').setInputFiles({ name: 'bad.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg/>') });
  await expect(page.getByText('Chọn ảnh PNG, JPG hoặc WEBP không quá 10 MB.', { exact: true })).toBeVisible();
  await page.locator('#cover').setInputFiles({ ...image, buffer: Buffer.alloc(10 * 1024 * 1024 + 1) });
  await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toHaveCount(0);
  await page.locator('#cover').setInputFiles({ ...image, buffer: Buffer.concat([image.buffer, Buffer.alloc(4 * 1024 * 1024)]) });
  await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toBeVisible();
  await page.locator('#cover').setInputFiles({ ...image, buffer: Buffer.from('not an image') });
  await expect(
    page.getByText('Không đọc được ảnh này. Vui lòng chọn ảnh khác.', { exact: true }),
  ).toBeVisible();

  await enterInformation(page);
  await page.locator('[id="venue.capacity"]').fill('0');
  await continueStep(page);
  await expect(page.getByText('Sức chứa phải là số nguyên.', { exact: true })).toBeVisible();
  await expect(page.locator('[id="venue.capacity"]')).toBeFocused();
  await page.locator('[id="venue.capacity"]').fill('1200');
  await expect(page.locator('#onlineUrl')).toHaveCount(0);
  await expect(page.locator('#supportEmail')).toHaveCount(0);
  await expect(page.getByText('Phương thức thanh toán', { exact: true })).toHaveCount(0);
  await continueStep(page);
  await expect(page).toHaveURL(/step=tickets$/);
});

test('show and ticket type fields validate dates, quantities and duplicate names', async ({ page }) => {
  await page.goto(route);
  await enterInformation(page);
  await continueStep(page);
  const panel = showPanel(page, 1);
  await enterShow(panel);
  const ticket = panel.getByRole('group', { name: 'Loại vé 1', exact: true });

  await panel.getByLabel(/^Bắt đầu suất diễn/).fill('2000-05-20T19:00');
  await panel.getByLabel(/^Kết thúc suất diễn/).fill(date('20', '18:00'));
  await ticket.getByLabel(/^Đóng bán lúc/).fill(date('21', '10:00'));
  await ticket.getByLabel(/^Giá vé/).fill('-1');
  await ticket.getByLabel(/^Tổng số vé/).fill('2.5');
  await continueStep(page);
  await expect(page.getByText('Chọn thời gian bắt đầu trong tương lai.', { exact: true })).toBeVisible();
  await expect(page.getByText('Số lượng phải là số nguyên.', { exact: true })).toBeVisible();

  await panel.getByLabel(/^Bắt đầu suất diễn/).fill(date('20', '19:00'));
  await panel.getByLabel(/^Kết thúc suất diễn/).fill(date('20', '18:00'));
  await ticket.getByLabel(/^Giá vé/).fill('250000');
  await ticket.getByLabel(/^Tổng số vé/).fill('5');
  await continueStep(page);
  await expect(
    page.getByText('Thời gian kết thúc phải sau thời gian bắt đầu.', { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText('Đóng bán phải sau mở bán và không muộn hơn giờ bắt đầu suất diễn.', { exact: true }),
  ).toBeVisible();

  await enterShow(panel);
  await ticket.getByLabel(/^Tổng số vé/).fill('5');
  await continueStep(page);
  await expect(page.getByText('Số vé tối đa mỗi đơn không được vượt quá tổng số vé phát hành (5 vé).', { exact: true })).toBeVisible();
  await ticket.getByLabel(/^Số vé tối đa/).fill('5');

  await panel.getByRole('button', { name: '+ Thêm loại vé', exact: true }).click();
  const secondTicket = panel.getByRole('group', { name: 'Loại vé 2', exact: true });
  await secondTicket.getByLabel(/^Tên loại vé/).fill('VÉ THƯỜNG');
  await secondTicket.getByLabel(/^Giá vé/).fill('0');
  await secondTicket.getByLabel(/^Tổng số vé/).fill('10');
  await continueStep(page);
  await expect(page.getByText('Tên loại vé bị trùng trong suất diễn này.', { exact: true })).toBeVisible();
  await secondTicket.getByRole('button', { name: 'Xóa loại vé 2', exact: true }).click();
  await expect(panel.getByRole('group', { name: /Loại vé/ })).toHaveCount(1);
  await expect(panel.getByLabel(/^Tên loại vé/)).toHaveValue('Vé thường');

  await page.getByRole('button', { name: '+ Thêm suất diễn', exact: true }).click();
  await expect(showPanel(page, 2)).toBeVisible();
  await enterShow(showPanel(page, 2), '21');
  await page.getByRole('button', { name: 'Xóa suất diễn 2', exact: true }).click();
  await expect(showPanel(page, 2)).toHaveCount(0);
  await expect(panel.getByLabel(/^Bắt đầu suất diễn/)).toHaveValue(`20/05/${eventYear} 19:00`);
  await expect(panel.getByRole('button', { name: 'Xóa loại vé 1', exact: true })).toHaveCount(0);
  await continueStep(page);
  await expect(page).toHaveURL(/step=review$/);
});

for (const width of [1440, 390]) {
  test(`event review, edits and local draft persistence work at ${width}px`, async ({ page }) => {
    const apiCalls = await mockEventCreationApis(page);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(route);
    await expect(page.locator('#name')).toBeVisible();
    await captureStep(page, 'info', width);
    await enterInformation(page, { optionalImages: true });
    await continueStep(page);
    await expect(page).toHaveURL(/step=tickets$/);
    const firstPanel = showPanel(page, 1);
    await expect(firstPanel).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await enterShow(firstPanel);
    await firstPanel.getByRole('button', { name: '+ Thêm loại vé', exact: true }).click();
    const freeTicket = firstPanel.getByRole('group', { name: 'Loại vé 2', exact: true });
    await freeTicket.getByLabel(/^Tên loại vé/).fill('Vé mời');
    await freeTicket.getByLabel(/^Giá vé/).fill('0');
    await freeTicket.getByLabel(/^Tổng số vé/).fill('20');
    await freeTicket.getByLabel(/^Số vé tối đa/).fill('8');
    await freeTicket.getByLabel(/^Mở bán lúc/).fill(date('01', '10:00'));
    await freeTicket.getByLabel(/^Đóng bán lúc/).fill(date('19', '18:00'));
    await page.getByRole('button', { name: '+ Thêm suất diễn', exact: true }).click();
    const secondPanel = showPanel(page, 2);
    const copy = secondPanel.getByRole('group', { name: 'Loại vé 2', exact: true });
    await expect(copy.getByLabel(/^Tên loại vé/)).toHaveValue('Vé mời');
    await expect(copy.getByLabel(/^Giá vé/)).toHaveValue('0');
    await expect(copy.getByLabel(/^Tổng số vé/)).toHaveValue('20');
    await expect(copy.getByLabel(/^Mở bán lúc/)).toHaveValue('');
    await expect(copy.getByLabel(/^Đóng bán lúc/)).toHaveValue('');
    await expect(secondPanel.getByLabel(/^Bắt đầu suất diễn/)).toHaveValue('');
    await copy.getByLabel(/^Tên loại vé/).fill('Vé khách mời');
    await expect(freeTicket.getByLabel(/^Tên loại vé/)).toHaveValue('Vé mời');
    await copy.getByLabel(/^Mở bán lúc/).fill(`01/05/${eventYear} 10:00`);
    await copy.getByLabel(/^Đóng bán lúc/).fill(`20/05/${eventYear} 19:00`);
    await enterShow(secondPanel, '21');
    await assertNoOverflow(page);
    await captureStep(page, 'tickets', width);
    await continueStep(page);
    await expect(page).toHaveURL(/step=map$/);
    await continueStep(page);
    await expect(page).toHaveURL(/step=review$/);

    const review = page.locator('[data-event-review]');
    await expect(review).toContainText('Đêm nhạc NATFU');
    await expect(review).toContainText('250.000đ');
    await expect(review).toContainText('Miễn phí');
    await expect(review).toContainText('Suất diễn 2');
    await expect(review).toContainText('Nhà hát NATFU');
    await expect(review).toContainText('1.200 người');
    await expect(review).not.toContainText('VNPay');
    await expect(review).not.toContainText('Riêng tư');
    await expect(review.getByAltText('Ảnh giới thiệu sự kiện')).toBeVisible();
    await expect(review.getByAltText('Banner sự kiện')).toBeVisible();
    await expect(review.getByAltText('Ảnh sơ đồ')).toBeVisible();
    await expect(review.locator('[data-review-map-overlay]')).toHaveCount(0);
    await assertNoOverflow(page);
    await captureStep(page, 'review', width);

    await page.goBack();
    await expect(page).toHaveURL(/step=map$/);
    await page.goBack();
    await expect(page).toHaveURL(/step=tickets$/);
    await expect(showPanel(page, 2).getByLabel(/^Bắt đầu suất diễn/)).toHaveValue(`21/05/${eventYear} 19:00`);
    await continueStep(page);
    await expect(page).toHaveURL(/step=map$/);
    await continueStep(page);
    await expect(page).toHaveURL(/step=review$/);
    await review.getByRole('button', { name: 'Chỉnh sửa', exact: true }).first().click();
    await expect(page.locator('#name')).toHaveValue('Đêm nhạc NATFU');
    await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toBeVisible();
    await page.locator('#name').fill('Đêm nhạc NATFU — Bản cập nhật');
    await page.getByRole('button', { name: 'Bước 4: Kiểm tra bản nháp', exact: true }).click();
    await expect(review).toContainText('Đêm nhạc NATFU — Bản cập nhật');
    await page.getByRole('button', { name: /Lưu nháp/, exact: false }).click();
    await expect(page.getByText('Đã lưu bản nháp thành công.', { exact: true })).toBeVisible();
    await expect(review.getByText('Bản nháp (DRAFT)', { exact: true })).toBeVisible();
    expect(apiCalls.filter((call) => call.path === '/api/events')).toHaveLength(1);
    expect(apiCalls.find((call) => call.path === '/api/events').body.status).toBe('DRAFT');
    expect(apiCalls.find((call) => call.path === '/api/events').body.bannerUrl).toMatch(/^https:\/\/res\.cloudinary\.com\/demo\/image\/upload\/mock-\d+\.png$/);
    expect(apiCalls.find((call) => call.path === '/api/events').body).not.toHaveProperty('logoUrl');
    await page.reload();
    await expect(review).toContainText('Đêm nhạc NATFU — Bản cập nhật');
    await expect(review.getByText('Bản nháp (DRAFT)', { exact: true })).toBeVisible();
    await expect(review.getByAltText('Ảnh giới thiệu sự kiện')).toBeVisible();
    await expect(review.getByAltText('Banner sự kiện')).toBeVisible();
    await expect(review.getByAltText('Ảnh sơ đồ')).toBeVisible();
    await assertNoOverflow(page);
    expect(errors).toEqual([]);
  });
}

test('partial drafts save and restore without passing validation', async ({ page }) => {
  await page.goto(route);
  await page.locator('#name').fill('Sự kiện đang soạn');
  await page.locator('#cover').setInputFiles(image);
  await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(page.getByText('Đã lưu bản nháp trên trình duyệt này.', { exact: true })).toBeVisible();
  await page.locator('#name').fill('Thay đổi chưa lưu');
  await expect(page.locator('[data-draft-save-status]')).toHaveText('Có thay đổi chưa lưu');
  await page.reload();
  await expect(page.locator('#name')).toHaveValue('Sự kiện đang soạn');
  await expect(page.getByAltText('Xem trước ảnh bìa', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bước 3: Kiểm tra bản nháp', exact: true })).toBeDisabled();
  await expect(page.getByAltText('Xem trước ảnh giới thiệu sự kiện', { exact: true })).toHaveCount(0);
});

test('old drafts restore other information while leaving the new banner empty', async ({ page }) => {
  await page.goto(route);
  await page.locator('#name').fill('Sự kiện đã lưu');
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(page.getByText('Đã lưu bản nháp trên trình duyệt này.', { exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('natfu-ticket-event-drafts', 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('drafts', 'readwrite');
      const store = transaction.objectStore('drafts');
      const request = store.get('current');
      request.onsuccess = () => {
        const record = request.result;
        record.draft.logo = { name: 'old-logo.png', url: 'https://example.test/old-logo.png' };
        delete record.draft.banner;
        store.put(record, 'current');
      };
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error);
    });
    database.close();
  });
  await page.reload();
  await expect(page.locator('#name')).toHaveValue('Sự kiện đã lưu');
  await expect(page.locator('#banner')).toHaveCount(1);
  await expect(page.getByAltText('Xem trước banner sự kiện')).toHaveCount(0);
  await expect(page.locator('#logo')).toHaveCount(0);
});

test('unauthenticated users are redirected to login when opening event creation', async ({ page }) => {
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 401,
      json: { message: 'Bạn cần đăng nhập.' },
    }),
  );
  await page.goto(route);
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test('a draft storage failure preserves entered data and does not report saved', async ({ page }) => {
  await page.addInitScript(() => {
    const open = indexedDB.open.bind(indexedDB);
    let calls = 0;
    indexedDB.open = (...args) => {
      if (++calls > 1) throw new Error('Storage unavailable');
      return open(...args);
    };
  });
  await page.goto(route);
  await page.locator('#name').fill('Không được mất nội dung này');
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(
    page.getByText('Không thể lưu bản nháp. Vui lòng thử lại hoặc kiểm tra dung lượng trình duyệt.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('#name')).toHaveValue('Không được mất nội dung này');
  await expect(page.locator('[data-draft-save-status]')).toHaveText('Có thay đổi chưa lưu');
  await expect(page.getByRole('button', { name: 'Lưu bản nháp', exact: true })).toBeEnabled();
});

test('saving and changing steps wait for a selected replacement image to finish loading', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const readImage = FileReader.prototype.readAsDataURL;
    FileReader.prototype.readAsDataURL = function (file) {
      if (file.name === 'slow-cover.png') window.finishSelectedImage = () => readImage.call(this, file);
      else readImage.call(this, file);
    };
  });
  await page.goto(route);
  await enterInformation(page);
  await page.locator('#cover').setInputFiles({ ...image, name: 'slow-cover.png' });
  await expect(page.getByRole('button', { name: 'Đang đọc ảnh…', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Lưu bản nháp', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Bước 2: Suất diễn & loại vé', exact: true })).toBeDisabled();
  await page.evaluate(() => window.finishSelectedImage());
  await expect(page.getByText('slow-cover.png', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(page.getByText('Đã lưu bản nháp trên trình duyệt này.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('slow-cover.png', { exact: true })).toBeVisible();
  await continueStep(page);
  await expect(page).toHaveURL(/step=tickets$/);
});

test('nhập ngày giờ, đồng bộ bộ chọn và giữ đúng giờ Việt Nam khi gửi', async ({ page }) => {
  const calls = await mockEventCreationApis(page);
  await page.goto(route);
  await enterInformation(page);
  await continueStep(page);
  const panel = showPanel(page, 1);
  await enterShow(panel);
  const start = panel.getByLabel(/^Bắt đầu suất diễn/);
  const calendar = panel.locator('input[type="datetime-local"]').first();
  for (const invalid of ['31/04/' + eventYear + ' 19:00', '20/05/' + eventYear + ' 24:00']) {
    await start.fill(invalid);
    await start.blur();
    await expect(panel.getByText('Nhập ngày giờ hợp lệ theo dạng dd/mm/yyyy HH:mm.')).toBeVisible();
    await expect(calendar).toHaveValue('');
  }
  await start.clear();
  await start.pressSequentially('2005' + eventYear + '1930');
  await expect(start).toHaveValue('20/05/' + eventYear + ' 19:30');
  await expect(calendar).toHaveValue(date('20', '19:30'));
  await panel.getByRole('button', { name: 'Chọn ngày giờ: Bắt đầu suất diễn' }).click();
  await page.keyboard.press('Escape');
  await calendar.fill(date('20', '19:15'));
  await expect(start).toHaveValue('20/05/' + eventYear + ' 19:15');
  await panel.getByLabel(/^Kết thúc suất diễn/).fill('20/05/' + eventYear + ' 22:30');
  await continueStep(page);
  const range = page.getByText('Thời gian sự kiện', { exact: true }).locator('..');
  await expect(range).toContainText('19:15');
  await expect(range).toContainText('22:30');
  await page.getByRole('button', { name: 'Gửi kiểm duyệt', exact: true }).click();
  await expect(page.getByText('Đã gửi kiểm duyệt thành công')).toBeVisible();
  expect(calls.find((call) => call.path === '/api/events').body.shows[0]).toMatchObject({
    startTime: date('20', '12:15') + ':00.000Z',
    endTime: date('20', '15:30') + ':00.000Z',
  });
});

test('suất thứ ba vẫn lấy hạng vé từ suất đầu, không lấy từ suất vừa sửa', async ({ page }) => {
  await mockEventCreationApis(page);
  await page.goto(route);
  await enterInformation(page);
  await continueStep(page);
  const first = showPanel(page, 1);
  await enterShow(first);
  await first.getByLabel(/^Mô tả loại vé/).fill('Khu A');
  await first.getByRole('button', { name: 'Màu #2459B4' }).click();
  const add = page.getByRole('button', { name: '+ Thêm suất diễn', exact: true });
  await add.click();
  await showPanel(page, 2).getByLabel(/^Tên loại vé/).fill('Vé riêng');
  await add.click();
  const third = showPanel(page, 3);
  await expect(third.getByLabel(/^Tên loại vé/)).toHaveValue('Vé thường');
  await expect(third.getByLabel(/^Mô tả loại vé/)).toHaveValue('Khu A');
  await expect(third.getByRole('button', { name: 'Màu #2459B4' })).toHaveAttribute('aria-pressed', 'true');
  await expect(third.getByLabel(/^Số vé tối đa/)).toHaveValue('8');
  await expect(third.getByLabel(/^Kết thúc suất diễn/)).toHaveValue('');
  const start = third.getByLabel(/^Bắt đầu suất diễn/);
  await start.fill('23/05/' + eventYear + ' 08:00');
  await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
  await expect(page.getByText('Đã lưu bản nháp thành công.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(start).toHaveValue('23/05/' + eventYear + ' 08:00');
  await expect(third.getByLabel(/^Tên loại vé/)).toHaveValue('Vé thường');
  await expect(showPanel(page, 2).getByLabel(/^Tên loại vé/)).toHaveValue('Vé riêng');
});
