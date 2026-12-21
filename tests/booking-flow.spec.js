import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';
import { detailFixture } from './fixtures/eventDetail.js';
import { mockBookingCaptcha } from './fixtures/turnstile.js';

const customer = {
  accountId: 4,
  userId: 4,
  email: 'buyer@example.invalid',
  role: 'CUSTOMER',
  fullName: 'Nguyễn Phúc',
  phone: '0901234567',
};
function order() {
  return {
    bookingCode: 'NATFU-TEST-1',
    status: 'PENDING',
    cancelReason: null,
    bookingDate: '2026-11-18T05:00:00Z',
    expiresAt: '2026-11-18T05:15:00Z',
    serverTime: '2026-11-18T05:00:00Z',
    eventTitle: 'NATFU Live Concert',
    eventSlug: 'natfu-live-concert',
    showId: 30,
    showName: 'Suất chính',
    startsAt: '2026-11-20T12:00:00Z',
    venueName: 'Sân vận động Mỹ Đình',
    contactName: customer.fullName,
    contactEmail: customer.email,
    contactPhone: customer.phone,
    subtotal: 800000,
    platformFeePercent: 5,
    platformFeeAmount: 40000,
    totalAmount: 840000,
    items: [{ ticketTypeId: 100, name: 'GA Standing', quantity: 1, unitPrice: 800000, subtotal: 800000 }],
  };
}
test.beforeEach(async ({ page }) => {
  await mockBookingCaptcha(page);
  await page.clock.install({ time: new Date('2026-11-18T05:00:00Z') });
  await page.route('**/api/auth/me', (route) => route.fulfill({ json: customer }));
  await page.route('**/api/auth/csrf', (route) =>
    route.fulfill({ status: 204, headers: { 'set-cookie': 'XSRF-TOKEN=test; Path=/' } }),
  );
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: detailFixture() }));
  await page.route('**/api/platform-config', (route) =>
    route.fulfill({ json: { platformFeePercent: 5, maxTicketsPerOrder: 10, ticketHoldMinutes: 15 } }),
  );
});

test('booking waits for CAPTCHA and preserves buyer details when verification expires', async ({ page }) => {
  await mockBookingCaptcha(page, { manual: true, expiresInSeconds: 10 });
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await page.getByRole('button', { name: 'Mua vé ngay', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Xác minh trước khi đặt vé' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/chi-tiet-su-kien/);
  await dialog.getByRole('button', { name: 'Xác minh CAPTCHA' }).click();
  await expect(page).toHaveURL(/thanh-toan\?slug=/);
  const quantity = page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true });
  await quantity.fill('1');
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
  const email = page.getByRole('textbox', { name: 'Email liên hệ' });
  await email.fill('another@example.invalid');
  await page.route('**/api/bookings/by-request/*', (route) => route.fulfill({ status: 404, json: {} }));
  let posts = 0;
  await page.route('**/api/bookings', (route) => {
    expect(route.request().headers()['x-booking-captcha']).toBe('test-booking-grant');
    expect(route.request().postDataJSON().contactEmail).toBe('another@example.invalid');
    posts++;
    return route.fulfill({ json: order() });
  });
  await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: order() }));
  await page.clock.fastForward(11000);
  const submit = page.getByRole('button', { name: 'Thanh toán', exact: true });
  await submit.click();
  await expect(dialog).toBeVisible();
  expect(posts).toBe(0);
  await dialog.getByRole('button', { name: 'Xác minh CAPTCHA' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(email).toHaveValue('another@example.invalid');
  await submit.click();
  await expect(page).toHaveURL(/booking=NATFU-TEST-1/);
  expect(posts).toBe(1);
});

test('direct checkout URL requires CAPTCHA before allowing ticket selection', async ({ page }) => {
  await mockBookingCaptcha(page, { manual: true });
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  const dialog = page.getByRole('dialog', { name: 'Xác minh trước khi đặt vé' });
  const form = page.getByRole('form', { name: 'Chọn vé' });
  await expect(dialog).toBeVisible();
  await expect(form).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Xác minh CAPTCHA' }).click();
  await expect(form).toBeVisible();
});
async function selectTicket(page) {
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  await page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true }).fill('1');
  await expect(page.getByTestId('checkout-total')).toHaveText(/840[.,]000/);
  await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
}

for (const width of [1440, 390]) {
  test(`seating map aligns ticket zones and preserves quantities at ${width}px`, async ({ page }) => {
    // Kiểm tra: bố cục chọn vé và vùng bấm đúng loại vé theo suất diễn.
    await page.setViewportSize({ width, height: 800 });
    const event = detailFixture();
    const image = event.images.find((item) => item.type === 'SEAT_MAP');
    image.url = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#ffffff"/></svg>');
    const zone = (id, left, right) => ({
      id, mapImageId: image.id,
      shape: { type: 'polygon', points: [{ x: left, y: 20 }, { x: right, y: 20 }, { x: right, y: 75 }, { x: left, y: 75 }] },
    });
    const [ga, vip] = event.shows[0].ticketTypes;
    ga.zones = [zone(1, 10, 45)];
    vip.zones = [zone(2, 55, 90)];
    await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
    await page.goto('/thanh-toan?slug=natfu-live-concert');

    const map = page.getByRole('region', { name: 'Sơ đồ chỗ ngồi' });
    const photo = map.getByRole('img', { name: 'Sơ đồ chỗ ngồi' });
    const region = map.getByRole('button', { name: 'GA Standing' });
    const visual = map.locator('[data-checkout-visual="1"]');
    const unavailableVisual = map.locator('[data-checkout-visual="2"]');
    const quantity = page.getByRole('spinbutton', { name: 'Số lượng GA Standing' });
    await expect(photo).toHaveJSProperty('naturalWidth', 1200);
    await expect(photo).toHaveCSS('filter', 'none');
    await expect(region).toHaveAttribute('fill', 'transparent');
    await expect(region).toHaveAttribute('pointer-events', 'all');
    await expect(visual).toHaveAttribute('fill', '#A93624');
    await expect(region).toHaveCSS('stroke', 'none');
    await expect(visual).toHaveAttribute('fill-opacity', '0');
    const unavailableRegion = map.getByRole('button', { name: 'Fanzone VIP' });
    await expect(unavailableRegion).toBeDisabled();
    await expect(unavailableRegion).toHaveAttribute('tabindex', '-1');
    await expect(unavailableVisual).toHaveAttribute('fill', '#68727C');
    await expect(unavailableVisual).toHaveAttribute('fill-opacity', '0.42');
    await expect(unavailableRegion).toHaveCSS('stroke', 'none');
    const photoBox = await photo.boundingBox();
    const vertex = await region.evaluate((polygon) => {
      const point = polygon.points.getItem(0).matrixTransform(polygon.getScreenCTM());
      return { x: point.x, y: point.y };
    });
    expect(Math.abs(vertex.x - (photoBox.x + photoBox.width * 0.1))).toBeLessThan(1);
    expect(Math.abs(vertex.y - (photoBox.y + photoBox.height * 0.2))).toBeLessThan(1);
    const showsBox = await page.getByRole('region', { name: 'Chọn suất diễn' }).boundingBox();
    const ticketsBox = await page.getByRole('region', { name: 'Chọn loại vé' }).boundingBox();
    const mapBox = await map.boundingBox();
    const information = page.locator('dl[aria-label="Thông tin suất diễn"] > div');
    const timeBox = await information.nth(0).boundingBox();
    const venueBox = await information.nth(1).boundingBox();
    const selectorBox = await page.getByRole('combobox', { name: 'Suất diễn' }).boundingBox();
    const summaryBox = await page.locator('[aria-label="Chi phí dự kiến"] > div').first().boundingBox();
    const buttonBox = await page.getByRole('button', { name: 'Tiếp tục', exact: true }).boundingBox();
    expect(venueBox.y).toBe(timeBox.y);
    expect(venueBox.x).toBeGreaterThan(timeBox.x + timeBox.width);
    expect(timeBox.y).toBeGreaterThan(selectorBox.y + selectorBox.height);
    expect(mapBox.y).toBeGreaterThanOrEqual(showsBox.y + showsBox.height);
    expect(photoBox.y).toBeGreaterThan(showsBox.y + showsBox.height);
    expect(summaryBox.y).toBeGreaterThan(ticketsBox.y + ticketsBox.height);
    expect(buttonBox.y).toBeGreaterThan(summaryBox.y + summaryBox.height);
    if (width === 1440) {
      expect(photoBox.x + photoBox.width).toBeLessThan(ticketsBox.x);
      expect(mapBox.y).toBe(ticketsBox.y);
      expect(mapBox.width / (mapBox.width + ticketsBox.width)).toBeCloseTo(0.65);
      expect(buttonBox.x + buttonBox.width).toBeCloseTo(summaryBox.x + summaryBox.width);
    } else {
      expect(ticketsBox.y).toBeGreaterThan(photoBox.y + photoBox.height);
      expect(buttonBox.width).toBeCloseTo(summaryBox.width);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }

    if (width === 1440) {
      await page.mouse.move(photoBox.x + photoBox.width * 0.1 + 2, photoBox.y + photoBox.height * 0.4);
      const effect = map.locator('.checkout-map-hover');
      await expect(effect).toHaveCSS('opacity', '1');
      await expect(effect.locator('polygon')).toHaveCount(2);
      for (const stroke of await effect.locator('polygon').all()) {
        await expect(stroke).toHaveAttribute('filter', /^url\(#checkout-map-glow-/);
      }
      const screenshot = PNG.sync.read(await photo.screenshot({ animations: 'disabled' }));
      const pixel = (x, y) => {
        const offset = (Math.floor(y) * screenshot.width + Math.floor(x)) * 4;
        return [...screenshot.data.subarray(offset, offset + 3)];
      };
      expect(pixel(screenshot.width * 0.3, screenshot.height * 0.4)).toEqual([255, 255, 255]);
      expect(pixel(screenshot.width * 0.1 + 3, screenshot.height * 0.4)).toEqual([255, 255, 255]);
      const outside = pixel(screenshot.width * 0.03, screenshot.height * 0.4);
      expect(outside[0]).toBeGreaterThanOrEqual(203);
      expect(outside[0]).toBeLessThanOrEqual(205);
      expect(outside[1]).toBe(outside[0]);
      expect(outside[2]).toBe(outside[0]);
      const glow = pixel(screenshot.width * 0.1 - 2, screenshot.height * 0.4);
      expect(glow[0]).toBeGreaterThan(glow[1]);
      await expect(unavailableVisual).toHaveAttribute('fill-opacity', '0.42');
      await unavailableRegion.hover({ force: true });
      await expect(effect).toHaveCSS('opacity', '0');
      await expect(unavailableVisual).toHaveAttribute('fill-opacity', '0.42');
      await unavailableRegion.click({ force: true });
      await expect(unavailableRegion).toHaveAttribute('aria-pressed', 'false');
      await expect(quantity).toHaveValue('0');
      await page.mouse.move(0, 0);
      await expect(visual).toHaveAttribute('fill-opacity', '0');
      await page.getByRole('combobox', { name: 'Suất diễn' }).focus();
      await page.keyboard.press('Tab');
      await expect(region).toBeFocused();
      await expect(visual).toHaveAttribute('fill-opacity', '0.74');
      await region.press('Enter');
    } else {
      await region.click();
      await page.mouse.move(0, 0);
    }
    await expect(region).toHaveAttribute('aria-pressed', 'true');
    await expect(visual).toHaveAttribute('fill-opacity', '0.74');
    await expect(region).toHaveCSS('stroke', 'none');
    await expect(region).toHaveCSS('outline-style', 'none');
    await expect(visual).toHaveAttribute('fill', '#A93624');
    await expect(page.getByRole('article', { name: 'GA Standing' })).toBeFocused();
    if (width === 1440) {
      await region.hover();
      await expect(map.locator('.checkout-map-hover')).toHaveCSS('opacity', '1');
      const selectedScreenshot = PNG.sync.read(await photo.screenshot({ animations: 'disabled' }));
      const offset = (Math.floor(selectedScreenshot.height * 0.4) * selectedScreenshot.width + Math.floor(selectedScreenshot.width * 0.3)) * 4;
      expect([...selectedScreenshot.data.subarray(offset, offset + 3)]).toEqual([255, 255, 255]);
      await page.mouse.move(0, 0);
    }
    await expect(quantity).toHaveValue('0');
    await quantity.fill('1');
    await expect(page.getByTestId('checkout-total')).toHaveText(/840[.,]000/);

    await page.getByRole('combobox', { name: 'Suất diễn' }).selectOption('10');
    await expect(photo).toBeVisible();
    await expect(photo).toHaveCSS('filter', 'none');
    await expect(map.getByRole('button')).toHaveCount(0);
    await page.getByRole('combobox', { name: 'Suất diễn' }).selectOption('30');
    await expect(region).toHaveAttribute('aria-pressed', 'false');
    await expect(visual).toHaveAttribute('fill-opacity', '0');
    await expect(quantity).toHaveValue('0');
  });
}

test('hover moves between adjacent available zones without clearing the spotlight', async ({ page }) => {
  const event = detailFixture();
  const image = event.images.find((item) => item.type === 'SEAT_MAP');
  image.url = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="600"><rect width="1200" height="600" fill="#fff"/></svg>');
  const polygon = (id, left, right) => ({ id, mapImageId: image.id,
    shape: { type: 'polygon', points: [{ x: left, y: 20 }, { x: right, y: 20 }, { x: right, y: 75 }, { x: left, y: 75 }] } });
  event.shows[0].ticketTypes[0].zones = [polygon(1, 10, 50), polygon(2, 50, 90)];
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  const map = page.getByRole('region', { name: 'Sơ đồ chỗ ngồi' });
  const first = map.getByRole('button', { name: 'GA Standing – Khu 1' });
  const second = map.getByRole('button', { name: 'GA Standing – Khu 2' });
  await first.hover();
  const effect = map.locator('.checkout-map-hover');
  await expect(effect).toHaveCSS('opacity', '1');
  await second.hover();
  await expect(effect).toHaveCSS('opacity', '1');
  await expect(map.locator('mask polygon')).toHaveAttribute('points', '50,20 90,20 90,75 50,75');
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('article', { name: 'GA Standing' })).toBeFocused();
});

test('ticket selection stays in one column without a seating map', async ({ page }) => {
  // Kiểm tra: chọn vé bình thường với sự kiện chưa có ảnh sơ đồ.
  const event = detailFixture();
  event.images = event.images.filter((image) => image.type !== 'SEAT_MAP');
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
  await page.goto('/thanh-toan?slug=natfu-live-concert');

  const shows = page.getByRole('region', { name: 'Chọn suất diễn' });
  const tickets = page.getByRole('region', { name: 'Chọn loại vé' });
  await expect(shows).toBeVisible();
  await expect(tickets).toBeVisible();
  await expect(page.getByRole('region', { name: 'Sơ đồ chỗ ngồi' })).toHaveCount(0);
  expect((await tickets.boundingBox()).x).toBe((await shows.boundingBox()).x);
  await page.getByRole('button', { name: 'Tăng số lượng GA Standing' }).click();
  await expect(page.getByTestId('checkout-total')).toHaveText(/840[.,]000/);
});

test('confirmation sends the real selection once, then F5 restores the same booking', async ({ page }) => {
  // Kiểm tra: gửi đúng lựa chọn một lần và phục hồi cùng đơn sau F5.
  const requests = [];
  let saved = null;
  await page.route('**/api/bookings/by-request/*', (route) =>
    route.fulfill(saved ? { json: saved } : { status: 404, json: { message: 'Chưa có đơn' } }),
  );
  await page.route('**/api/bookings', (route) => {
    requests.push(route.request());
    saved = order();
    return route.fulfill({ json: saved });
  });
  await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: order() }));
  await selectTicket(page);
  await page.getByRole('button', { name: 'Thanh toán', exact: true }).click();
  await expect(page).toHaveURL(/booking=NATFU-TEST-1/);
  await expect(page.getByRole('timer')).toContainText('15:00');
  expect(requests).toHaveLength(1);
  expect(requests[0].headers()['idempotency-key']).toMatch(/^[a-f0-9-]{36}$/);
  expect(requests[0].postDataJSON()).toMatchObject({
    showId: 30,
    expectedTotalAmount: 840000,
    items: [{ ticketTypeId: 100, quantity: 1 }],
  });
  await page.reload();
  await expect(page.getByRole('timer')).toBeVisible();
  expect(requests).toHaveLength(1);
});

test('booking hides the backend CSRF message and keeps the buyer form available', async ({ page }) => {
  // Kiểm tra: ẩn lỗi CSRF và cho phép khách gửi lại yêu cầu đặt vé.
  const message = 'CSRF token thiếu hoặc không hợp lệ';
  await page.route('**/api/bookings/by-request/*', (route) =>
    route.fulfill({ status: 404, json: { message: 'Chưa có đơn' } }),
  );
  await page.route('**/api/bookings', (route) => route.fulfill({ status: 403, json: { message } }));
  await selectTicket(page);
  const submit = page.getByRole('button', { name: 'Thanh toán', exact: true });
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  await expect(page.getByRole('alert')).not.toContainText(message);
  await expect(submit).toBeEnabled();
});

test('lost response recovers the original request without another POST', async ({ page }) => {
  // Kiểm tra: khôi phục đơn khi mất phản hồi mà không POST lại.
  let saved = false;
  let posts = 0;
  await page.route('**/api/bookings/by-request/*', (route) =>
    route.fulfill(saved ? { json: order() } : { status: 404, json: {} }),
  );
  await page.route('**/api/bookings', (route) => {
    saved = true;
    posts++;
    return route.abort('failed');
  });
  await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: order() }));
  await selectTicket(page);
  await page.getByRole('button', { name: 'Thanh toán', exact: true }).click();
  await page.getByRole('button', { name: 'Kiểm tra lại đơn', exact: true }).click();
  await expect(page).toHaveURL(/booking=NATFU-TEST-1/);
  expect(posts).toBe(1);
});

test('details and checkout choose the first show with bookable tickets instead of a closed show', async ({
  page,
}) => {
  // Kiểm tra: chọn suất đầu còn vé đang bán.
  const event = detailFixture();
  event.shows[0].ticketTypes.forEach((ticket) => {
    ticket.saleEndAt = '2026-11-17T00:00:00Z';
  });
  event.shows[1].ticketTypes[0].saleStartAt = '2026-11-17T00:00:00Z';
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  const button = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  await expect(button).toBeEnabled();
  await expect(page.getByTestId('event-hero-facts')).toContainText('Nhà hát Hòa Bình');
  await button.click();
  await expect(page).toHaveURL(/\/thanh-toan\?slug=natfu-live-concert$/);
  await expect(page.getByRole('combobox', { name: 'Suất diễn', exact: true })).toHaveValue('10');
  await expect(page.getByRole('spinbutton', { name: 'Số lượng Vé mời', exact: true })).toBeEnabled();
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Suất diễn', exact: true })).toHaveValue('10');
});

for (const scenario of [
  { status: 'Hết vé', changes: { remainingQuantity: 0, saleStartAt: '2026-11-01T00:00:00Z' } },
  { status: 'Chưa mở bán', changes: { saleStartAt: '2026-11-19T00:00:00Z' } },
  { status: 'Đã đóng bán', changes: { saleStartAt: '2026-11-01T00:00:00Z', saleEndAt: '2026-11-17T00:00:00Z' } },
]) {
  test('event detail explains why buying is disabled: ' + scenario.status, async ({ page }) => {
    // Kiểm tra: trang chi tiết giải thích vì sao nút Mua vé ngay bị khóa.
    const event = detailFixture();
    event.shows.forEach((show) => show.ticketTypes.forEach((ticket) => Object.assign(ticket, scenario.changes)));
    await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
    await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
    await expect(page.getByRole('button', { name: 'Mua vé ngay', exact: true })).toBeDisabled();
    await expect(page.locator('#event-booking-status')).toHaveText(scenario.status);
  });
}

test('opening checkout directly cannot select tickets after all sales have closed', async ({ page }) => {
  // Kiểm tra: không chọn vé khi tất cả loại vé đã đóng bán.
  const event = detailFixture();
  event.shows.forEach((show) =>
    show.ticketTypes.forEach((ticket) => {
      ticket.saleEndAt = '2026-11-17T00:00:00Z';
    }),
  );
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: event }));
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  const shows = page.getByRole('combobox', { name: 'Suất diễn', exact: true });
  for (const show of event.shows) {
    await shows.selectOption(String(show.id));
    for (const ticket of show.ticketTypes) {
      await expect(
        page.getByRole('spinbutton', { name: 'Số lượng ' + ticket.name, exact: true }),
      ).toBeDisabled();
    }
    await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
  }
});

test('my bookings filters real records and cancels after confirmation without a reason field', async ({
  page,
}) => {
  // Kiểm tra: lọc đơn và hủy sau khi người mua xác nhận.
  let current = order();
  const filters = [];
  await page.route('**/api/users/bookings?**', (route) => {
    const status = new URL(route.request().url()).searchParams.get('status');
    filters.push(status);
    return route.fulfill({
      json: { items: !status || status === current.status ? [current] : [], total: 1, hasMore: false },
    });
  });
  await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: current }));
  await page.route('**/api/bookings/NATFU-TEST-1/cancel', (route) => {
    current = { ...current, status: 'CANCELLED', cancelReason: 'USER_CANCELLED' };
    return route.fulfill({ json: current });
  });
  await page.goto('/ve-cua-toi?tab=bookings');
  const filtersGroup = page.getByRole('group', { name: 'Trạng thái đơn' });
  await filtersGroup.getByRole('button', { name: 'Chờ thanh toán', exact: true }).click();
  await page.getByRole('button', { name: 'Xem chi tiết' }).click();
  await expect(page.getByRole('dialog', { name: 'Chi tiết đơn đặt vé', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hủy đơn', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Lý do hủy' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xác nhận hủy', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('Bạn đã hủy đơn');
  await page.getByRole('button', { name: 'Đóng chi tiết đơn', exact: true }).click();
  await filtersGroup.getByRole('button', { name: 'Đã hủy', exact: true }).click();
  await expect(page.getByRole('article')).toContainText('Đã hủy');
  expect(filters).toContain('CANCELLED');
  await page.reload();
  await expect(filtersGroup.getByRole('button', { name: 'Đã hủy', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

for (const loggedIn of [true, false]) {
  test(`mobile account menu shows ${loggedIn ? 'My tickets for customer' : 'only login for guest'}`, async ({
    page,
  }) => {
    // Kiểm tra: hiển thị menu tài khoản đúng khi đăng nhập hoặc là khách.
    if (!loggedIn) await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401, json: {} }));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
    await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
    if (loggedIn) {
      await expect(page.getByRole('menuitem', { name: 'Vé của tôi', exact: true })).toBeVisible();
    } else {
      await expect(page.getByRole('menuitem')).toHaveCount(1);
      await expect(page.getByRole('menuitem', { name: 'Vé của tôi', exact: true })).toHaveCount(0);
      await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

test('checkout fits mobile and a sold-out ticket cannot be selected', async ({ page }, testInfo) => {
  // Kiểm tra: hiển thị checkout trên màn hình nhỏ và chặn vé hết.
  await page.setViewportSize({ width: 390, height: 844 });
  await selectTicket(page);
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toHaveCSS(
    'color',
    'rgb(255, 255, 255)',
  );
  await page.screenshot({ path: testInfo.outputPath('booking-mobile.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'Quay lại chọn vé', exact: true }).click();
  await expect(page.getByRole('spinbutton', { name: 'Số lượng Fanzone VIP', exact: true })).toBeDisabled();
});

test('login returns a guest to the event checkout they selected', async ({ page }) => {
  // Kiểm tra: trả người dùng về checkout sau đăng nhập.
  let loggedIn = false;
  await page.route('**/api/auth/me', (route) =>
    route.fulfill(loggedIn ? { json: customer } : { status: 401, json: {} }),
  );
  await page.route('**/api/auth/login', (route) => {
    loggedIn = true;
    return route.fulfill({ json: { message: 'Đăng nhập thành công' } });
  });
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await page.locator('#login-email').fill(customer.email);
  await page.locator('#login-password').fill('Demo@123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/thanh-toan\?slug=natfu-live-concert$/);
  await expect(page.getByRole('combobox', { name: 'Suất diễn' })).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`wide checkout form and ticket cards work at ${width}px`, async ({ page }, testInfo) => {
    // Kiểm tra: bố cục checkout và thẻ vé theo kích thước màn hình.
    await page.setViewportSize({ width, height: 1000 });
    let posts = 0;
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/bookings' && request.method() === 'POST') posts++;
    });
    await page.goto('/thanh-toan?slug=natfu-live-concert');
    const form = page.getByRole('form', { name: 'Chọn vé', exact: true });
    await expect(form).toBeVisible();
    await expect(page.locator('main form')).toHaveCount(1);
    await expect(page.getByRole('complementary', { name: 'Tóm tắt đơn hàng' })).toHaveCount(0);
    const show = page.locator('dl[aria-label="Thông tin suất diễn"]');
    await expect(show).toContainText('19:00 20/11/2026');
    await expect(show).toContainText('Sân vận động Mỹ Đình');
    await expect(show).toContainText('Địa chỉ của suất diễn, Hà Nội');
    const ga = page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: 'GA Standing', exact: true }) });
    const vip = page
      .getByRole('article')
      .filter({ has: page.getByRole('heading', { name: 'Fanzone VIP', exact: true }) });
    const count = page.getByRole('region', { name: 'Chọn loại vé' }).getByRole('status');
    await expect(count).toHaveText('Đã chọn 0/10 vé');
    await expect(ga).toContainText('Tối đa: 0/4');
    await expect(async () => {
      const [title, stock, price, limit, quantityBox] = await Promise.all([
        ga.getByRole('heading').boundingBox(),
        ga.getByText(/^Còn \d+ vé$/).boundingBox(),
        ga.getByText(/800[.,]000/).boundingBox(),
        ga.getByText('Tối đa: 0/4').boundingBox(),
        ga.getByRole('spinbutton').boundingBox(),
      ]);
      expect(stock.y).toBe(title.y);
      expect(stock.x).toBeGreaterThan(title.x + title.width);
      expect(limit.y).toBe(title.y);
      expect(limit.x).toBeGreaterThan(stock.x + stock.width);
      expect(Math.abs(price.y + price.height / 2 - quantityBox.y - quantityBox.height / 2)).toBeLessThan(2);
      expect(price.x).toBe(title.x);
    }).toPass({ timeout: 5000 });
    await expect(vip).toHaveCSS('background-color', 'rgb(240, 241, 242)');
    await expect(vip.getByText('Hết vé', { exact: true })).toBeVisible();
    await expect(vip.getByRole('button', { name: /Giảm số lượng/ })).toBeDisabled();
    await expect(vip.getByRole('button', { name: /Tăng số lượng/ })).toBeDisabled();
    await expect(vip.getByRole('spinbutton')).toBeDisabled();
    await expect(page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true })).toHaveValue(
      '0',
    );
    await expect(page.getByRole('button', { name: 'Giảm số lượng GA Standing', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Tăng số lượng GA Standing', exact: true }).click();
    await expect(count).toHaveText('Đã chọn 1/10 vé');
    await expect(ga).toContainText('Tối đa: 1/4');
    await expect(page.getByTestId('checkout-total')).toHaveText(/840[.,]000/);
    await page.getByRole('button', { name: 'Giảm số lượng GA Standing', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
    await page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true }).fill('2');
    await expect(page.getByTestId('checkout-total')).toHaveText(/1[.,]680[.,]000/);
    const [a, b] = await Promise.all([ga.boundingBox(), vip.boundingBox()]);
    expect(b.x).toBe(a.x);
    expect(b.y).toBeGreaterThan(a.y);
    expect(a.width).toBeGreaterThan(a.height);
    await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: testInfo.outputPath('ticket-selection-' + width + '.png'),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await expect(page.getByRole('form', { name: 'Thông tin người mua', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    const buyerForm = page.getByRole('form', { name: 'Thông tin người mua', exact: true });
    await expect(buyerForm.getByRole('link', { name: 'NATFU Live Concert', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'NATFU Live Concert', exact: true })).toHaveCount(1);
    const fields = await Promise.all(
      ['Họ và tên', 'Email liên hệ', 'Số điện thoại'].map((name) =>
        buyerForm.getByRole('textbox', { name, exact: true }).boundingBox(),
      ),
    );
    const formBox = await buyerForm.boundingBox();
    for (const field of fields)
      expect(Math.abs(field.x + field.width / 2 - formBox.x - formBox.width / 2)).toBeLessThan(2);
    expect(fields[1].y).toBeGreaterThan(fields[0].y + fields[0].height);
    expect(fields[2].y).toBeGreaterThan(fields[1].y + fields[1].height);
    const information = buyerForm.locator('dl[aria-label="Thông tin suất diễn"]');
    const rows = await information.locator(':scope > div').all();
    const firstInfo = await rows[0].boundingBox();
    const secondInfo = await rows[1].boundingBox();
    expect(secondInfo.y).toBeGreaterThan(firstInfo.y + firstInfo.height);
    expect(fields[0].y).toBeGreaterThan(secondInfo.y + secondInfo.height);

    await expect(page.getByTestId('checkout-total')).toHaveText(/1[.,]680[.,]000/);
    expect(posts).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: testInfo.outputPath('buyer-information-' + width + '.png'),
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Quay lại chọn vé', exact: true }).click();
    await page.getByRole('combobox', { name: 'Suất diễn', exact: true }).selectOption('10');
    await expect(show).toContainText('Nhà hát Hòa Bình');
    await expect(show).toContainText('240 Đường 3 Tháng 2, Hồ Chí Minh');
    await expect(show).toContainText('20:00 21/11/2026');
    await expect(page.getByRole('spinbutton', { name: 'Số lượng Vé mời', exact: true })).toHaveValue('0');
  });
}

test('ticket controls enforce per-type, total-order and available-stock limits', async ({ page }) => {
  // Kiểm tra: giới hạn số lượng theo loại vé, đơn và tồn kho.
  const fixture = detailFixture();
  fixture.shows[0].ticketTypes[1].remainingQuantity = 2;
  fixture.shows[0].ticketTypes[1].maxPerOrder = 3;
  await page.route('**/api/events/natfu-live-concert', (route) => route.fulfill({ json: fixture }));
  await page.route('**/api/platform-config', (route) =>
    route.fulfill({ json: { platformFeePercent: 5, maxTicketsPerOrder: 5, ticketHoldMinutes: 15 } }),
  );
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  const ga = page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true });
  const vip = page.getByRole('spinbutton', { name: 'Số lượng Fanzone VIP', exact: true });
  await ga.fill('99');
  await expect(ga).toHaveValue('4');
  await expect(page.getByRole('button', { name: 'Tăng số lượng GA Standing', exact: true })).toBeDisabled();
  await vip.fill('99');
  await expect(vip).toHaveValue('1');
  await expect(page.getByRole('status')).toHaveText('Đã chọn 5/5 vé');
  await expect(page.getByText('Đã đạt giới hạn số vé của đơn.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tăng số lượng Fanzone VIP', exact: true })).toBeDisabled();
  await ga.fill('0');
  await vip.fill('99');
  await expect(vip).toHaveValue('2');
  await ga.fill('-3');
  await expect(ga).toHaveValue('0');
  await vip.fill('0');
  await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
});

for (const width of [1440, 390]) {
  test(`booking cards open a compact accessible detail dialog at ${width}px`, async ({ page }, testInfo) => {
    // Kiểm tra: mở chi tiết đơn trong popup theo kích thước màn hình.
    await page.setViewportSize({ width, height: 900 });
    const current = { ...order(), thumbnailUrl: detailFixture().thumbnailUrl };
    const second = { ...current, bookingCode: 'NATFU-OLD-2', status: 'CANCELLED', cancelReason: 'HOLD_EXPIRED' };
    await page.route('**/api/users/bookings?**', (route) =>
      route.fulfill({ json: { items: [current, second], total: 2, hasMore: false } }),
    );
    await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: current }));
    await page.route('**/api/bookings/NATFU-OLD-2', (route) => route.fulfill({ json: second }));
    const copiedCodes = [];
    await page.exposeFunction('recordCopiedBookingCode', (code) => copiedCodes.push(code));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (code) => window.recordCopiedBookingCode(code) },
      });
    });
    await page.goto('/ve-cua-toi?tab=bookings');
    const card = page.getByRole('article', { name: 'Đơn NATFU-TEST-1', exact: true });
    await expect(card).toContainText('Chờ thanh toán');
    await expect(card.getByRole('link', { name: 'Thanh toán ngay', exact: true })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('booking-cards-' + width + '.png'), fullPage: true });
    const opener = card.getByRole('button', { name: 'Xem chi tiết', exact: true });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Chi tiết đơn đặt vé', exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(current.contactEmail);
    await expect(dialog.getByRole('region', { name: 'Sự kiện đã đặt', exact: true })).toContainText(
      current.venueName,
    );
    await expect(dialog.getByRole('region', { name: 'Thông tin người mua', exact: true })).toContainText(
      current.contactPhone,
    );
    await expect(dialog.getByRole('region', { name: 'Vé và tổng tiền', exact: true })).toContainText(
      '840.000',
    );
    await expect(page.locator('article')).toHaveCount(2);
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await expect(page.getByRole('button', { name: 'Đóng chi tiết đơn', exact: true })).toBeFocused();
    const box = await dialog.boundingBox();
    const eventInfo = await dialog.getByRole('region', { name: 'Sự kiện đã đặt', exact: true }).boundingBox();
    const buyerInfo = await dialog.getByRole('region', { name: 'Thông tin người mua', exact: true }).boundingBox();
    if (width === 1440) {
      expect(eventInfo.y).toBe(buyerInfo.y);
      expect(eventInfo.x + eventInfo.width).toBeLessThan(buyerInfo.x);
    } else {
      expect(eventInfo.y + eventInfo.height).toBeLessThan(buyerInfo.y);
    }
    expect(box.width).toBeLessThanOrEqual(Math.min(736, width - 30));
    expect(box.height).toBeLessThanOrEqual(870);
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(2);
    expect(Math.abs(box.y + box.height / 2 - 450)).toBeLessThan(2);
    expect(await dialog.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(Math.ceil(box.width));
    await page.screenshot({ path: testInfo.outputPath('booking-dialog-' + width + '.png') });
    await dialog.getByRole('button', { name: 'Sao chép mã đơn NATFU-TEST-1', exact: true }).click();
    await expect(dialog.getByText('Đã sao chép mã đơn.')).toBeVisible();
    expect(copiedCodes).toEqual([current.bookingCode]);
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(page).toHaveURL((url) => !url.searchParams.has('booking'));
    await opener.click();
    await expect(dialog).toBeVisible();
    await page.reload();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(current.contactEmail);
    await page.mouse.click(2, 2);
    await expect(dialog).toHaveCount(0);
    const expiredCard = page.getByRole('article', { name: 'Đơn NATFU-OLD-2', exact: true });
    await expiredCard.getByRole('button', { name: 'Xem chi tiết' }).click();
    await expect(dialog.getByText('Hết hạn giữ vé', { exact: true })).toHaveCount(1);
    await expect(dialog.getByText('Hết thời gian giữ vé', { exact: true })).toHaveCount(0);
    await dialog.getByRole('button', { name: 'Đóng', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

for (const width of [1440, 390]) {
  test(`booking list paginates four orders and hides navigation when empty at ${width}px`, async ({
    page,
  }, testInfo) => {
    // Kiểm tra: phân trang bốn đơn và ẩn điều hướng khi rỗng.
    await page.setViewportSize({ width, height: 900 });
    const records = Array.from({ length: 9 }, (_, index) => ({
      ...order(),
      bookingCode: 'NATFU-PAGE-' + (index + 1),
      status: 'CONFIRMED',
    }));
    const requests = [];
    await page.route('**/api/users/bookings?**', (route) => {
      const params = new URL(route.request().url()).searchParams;
      const size = Number(params.get('size'));
      const pageIndex = Number(params.get('page'));
      const rows = params.get('status') === 'PENDING' ? [] : records;
      requests.push({ size, page: pageIndex, status: params.get('status') });
      return route.fulfill({
        json: {
          items: rows.slice(pageIndex * size, (pageIndex + 1) * size),
          total: rows.length,
          hasMore: (pageIndex + 1) * size < rows.length,
        },
      });
    });
    await page.goto('/ve-cua-toi?tab=bookings');
    await expect(page.getByRole('article')).toHaveCount(4);
    expect(requests[0]).toMatchObject({ size: 4, page: 0 });
    const sidebarBox = await page
      .getByRole('navigation', { name: 'Điều hướng tài khoản', exact: true })
      .boundingBox();
    const headerBox = await page.getByRole('heading', { name: 'Đơn đặt vé', exact: true }).boundingBox();
    if (width >= 1024) expect(sidebarBox.y).toBeCloseTo(headerBox.y, 0);
    else expect(sidebarBox.y + sidebarBox.height).toBeLessThan(headerBox.y);
    const navigation = page.getByRole('navigation', { name: 'Phân trang đơn đặt vé', exact: true });
    await expect(navigation.getByRole('button', { name: 'Trang trước', exact: true })).toBeDisabled();
    const firstPageNav = await navigation.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    await navigation.getByRole('button', { name: 'Trang 2', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Đơn NATFU-PAGE-5', exact: true })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(4);
    await expect(navigation.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
    await navigation.getByRole('button', { name: 'Trang sau', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Đơn NATFU-PAGE-9', exact: true })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(navigation.getByRole('button', { name: 'Trang sau', exact: true })).toBeDisabled();
    const lastPageNav = await navigation.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    expect(Math.abs(firstPageNav - lastPageNav)).toBeLessThanOrEqual(1);
    await expect(navigation).toHaveCSS('position', 'static');
    await page.reload();
    await expect(page.getByRole('article', { name: 'Đơn NATFU-PAGE-9', exact: true })).toBeVisible();
    const filter = page.getByRole('group', { name: 'Trạng thái đơn', exact: true });
    await filter.getByRole('button', { name: 'Chờ thanh toán', exact: true }).click();
    await expect(page.getByText('Chưa có đơn đặt vé phù hợp.', { exact: true })).toBeVisible();
    await expect(navigation).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Trang trước', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Trang sau', exact: true })).toHaveCount(0);
    await expect(filter.getByRole('button', { name: 'Chờ thanh toán', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(
      page
        .getByRole('navigation', { name: 'Điều hướng tài khoản', exact: true })
        .getByRole('button', { name: 'Đăng xuất', exact: true }),
    ).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(requests.every((request) => request.size === 4)).toBe(true);
    expect(requests.at(-1)).toMatchObject({ page: 0, status: 'PENDING' });
    await page.screenshot({ path: testInfo.outputPath('empty-bookings-' + width + '.png'), fullPage: true });
    await filter.getByRole('button', { name: 'Đã xác nhận', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(4);
    await expect(navigation).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('four-bookings-' + width + '.png'), fullPage: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    const accountMenu = page.getByRole('navigation', { name: 'Điều hướng tài khoản', exact: true });
    const originalMenuBox = await accountMenu.boundingBox();
    for (const [tab, heading] of [
      ['Vé của tôi', 'Vé của tôi'],
      ['Lịch sử giao dịch', 'Lịch sử giao dịch'],
      ['Đơn đặt vé', 'Đơn đặt vé'],
    ]) {
      await accountMenu.getByRole('button', { name: tab, exact: true }).click();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      const menuBox = await accountMenu.boundingBox();
      expect(menuBox.y).toBeCloseTo(originalMenuBox.y, 0);
      expect(menuBox.x).toBeCloseTo(originalMenuBox.x, 0);
      expect(menuBox.height).toBeCloseTo(originalMenuBox.height, 0);
    }
  });
}

for (const width of [1440, 390]) {
  test(`pending booking has readable sections and cancellation at ${width}px`, async ({ page }, testInfo) => {
    // Kiểm tra: thông tin đơn chờ và thao tác hủy theo kích thước màn hình.
    await page.setViewportSize({ width, height: 900 });
    let current = order();
    await page.route('**/api/bookings/NATFU-TEST-1', (route) => route.fulfill({ json: current }));
    await page.route('**/api/bookings/NATFU-TEST-1/cancel', (route) => {
      current = { ...current, status: 'CANCELLED', cancelReason: 'USER_CANCELLED' };
      return route.fulfill({ json: current });
    });
    await page.goto('/thanh-toan?booking=NATFU-TEST-1');
    await expect(page.getByRole('heading', { name: 'Chờ thanh toán', exact: true })).toBeVisible();
    await expect(page.getByRole('timer')).toHaveText('15:00');
    const event = page.getByRole('region', { name: 'Sự kiện đã đặt', exact: true });
    const buyer = page.getByRole('region', { name: 'Thông tin người mua', exact: true });
    const summary = page.getByRole('region', { name: 'Vé và tổng tiền', exact: true });
    await expect(event).toContainText(current.eventTitle);
    await expect(buyer).toContainText(current.contactEmail);
    await expect(summary).toContainText('840.000');
    const eventBox = await event.boundingBox();
    const buyerBox = await buyer.boundingBox();
    const summaryBox = await summary.boundingBox();
    expect(buyerBox.y).toBeGreaterThan(eventBox.y + eventBox.height);
    expect(summaryBox.y).toBeGreaterThan(buyerBox.y + buyerBox.height);
    expect(summaryBox.x).toBeCloseTo(eventBox.x, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath('pending-booking-' + width + '.png'), fullPage: true });
    await page.getByRole('button', { name: 'Hủy đơn', exact: true }).click();
    await page.getByRole('button', { name: 'Quay lại', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Xác nhận hủy', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Hủy đơn', exact: true }).click();
    await page.getByRole('button', { name: 'Xác nhận hủy', exact: true }).click();
    await expect(page.getByRole('timer')).toHaveCount(0);
    await expect(page.getByText('Bạn đã hủy đơn', { exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Đơn đặt vé', exact: true })).toBeVisible();
  });
}
