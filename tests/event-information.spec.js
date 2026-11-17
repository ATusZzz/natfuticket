import { test, expect } from '@playwright/test';
import { detailFixture } from './fixtures/eventDetail.js';

test.beforeEach(async ({ page, context }) => {
  await page.clock.install({ time: new Date('2026-11-11T12:00:00+07:00') });
  await context.route('**/api/auth/me', (route) => route.fulfill({ status: 401, json: {} }));
  await context.route('**/api/events/*', (route) => route.fulfill({ json: detailFixture() }));
});

test('details load directly by slug and show each performance with its own venue and tickets', async ({ page }) => {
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
  const currentUrl = page.url();
  await page.getByRole('button', { name: 'Mua vé ngay', exact: true }).click();
  await expect(page).toHaveURL(currentUrl);
  expect(requests.length).toBeGreaterThan(0);
  expect(requests.every((request) => !request.headers().authorization && !request.headers().cookie)).toBe(true);
});

test('details survive F5 and opening the URL in another tab without card state', async ({ page, context }) => {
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
  const event = detailFixture();
  event.endDate = '2026-11-11T04:59:00Z';
  await page.route('**/api/events/*', (route) => route.fulfill({ json: event }));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  const buy = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  await expect(buy).toBeDisabled();
  await expect(buy).toHaveCSS('background-color', 'rgb(137, 145, 153)');
});

test('an ongoing event can be bought until its end time, then disables automatically', async ({ page }) => {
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
