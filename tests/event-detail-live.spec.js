import { test, expect } from '@playwright/test';
import { connectLiveApi, readLiveJson } from './fixtures/liveApi.js';

test('live event details support direct links, refresh and mobile layout', async ({ page }, testInfo) => {
  // Kiểm tra: đọc chi tiết sự kiện qua BE thật, tải lại và hiển thị trên màn hình nhỏ.
  test.skip(process.env.NATFU_LIVE_DETAILS !== '1', 'Chỉ chạy khi BE và DB test đã sẵn sàng.');
  await connectLiveApi(page);
  const event = await readLiveJson(page, '/api/events/natfu-live-concert');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/chi-tiet-su-kien?slug=natfu-live-concert');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await expect(page.locator('details[data-show-id]')).toHaveCount(event.shows.length);
  for (const show of event.shows)
    await expect(page.locator(`[data-show-id="${show.id}"] [data-ticket-id]`)).toHaveCount(show.ticketTypes.length);

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.locator('main img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
    await expect.poll(() => page.locator('main img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole('button', { name: 'Mua vé ngay' })).toHaveCSS('color', 'rgb(255, 255, 255)');
    await page.screenshot({ path: testInfo.outputPath('live-details-' + width + '.png'), fullPage: true });
  }
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('NATFU Live Concert');
  await page.goto('/chi-tiet-su-kien?slug=workshop-backend-orm');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Workshop Backend & ORM');
  await page.locator('[data-show-id="22"] summary').click();
  await expect(page.getByText('Loại vé chưa được công bố.')).toBeVisible();
  await page.goto('/chi-tiet-su-kien?slug=concert-da-ket-thuc');
  await expect(page.getByText('Đã kết thúc', { exact: true }).first()).toBeVisible();
  await page.goto('/chi-tiet-su-kien?slug=su-kien-dang-soan');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('showcase event renders every supported section including its Cloudinary seating map', async ({ page }, testInfo) => {
  // Kiểm tra: hiển thị đủ nội dung sự kiện mẫu và ảnh sơ đồ từ Cloudinary.
  test.skip(process.env.NATFU_LIVE_DETAILS !== '1', 'Chỉ chạy khi BE và DB test đã sẵn sàng.');
  await connectLiveApi(page);
  const event = await readLiveJson(page, '/api/events/sac-mau-am-nhac-2026');
  await page.goto('/chi-tiet-su-kien?slug=sac-mau-am-nhac-2026');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sắc Màu Âm Nhạc 2026');
  await expect(page.getByTestId('event-information').locator('h2')).toHaveText([
    'Giới thiệu', 'Sơ đồ', 'Lịch diễn và loại vé', 'Ban tổ chức',
  ]);
  await expect(page.getByRole('region', { name: 'Giới thiệu', exact: true }).getByRole('img')).toHaveCount(1);
  await expect(page.locator('#event-gallery')).toHaveCount(0);
  await expect(page.locator('details[data-show-id]')).toHaveCount(event.shows.length);
  for (const show of event.shows)
    await expect(page.locator(`[data-show-id="${show.id}"] [data-ticket-id]`)).toHaveCount(show.ticketTypes.length);
  await expect(page.getByRole('region', { name: 'Sơ đồ', exact: true }).locator('img')).toHaveAttribute('src', /res\.cloudinary\.com\/demo/);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.locator('main img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
    await expect.poll(() => page.locator('main img').evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: testInfo.outputPath('showcase-' + width + '.png'), fullPage: true });
  }
  const buy = page.getByRole('button', { name: 'Mua vé ngay', exact: true });
  if (await buy.count()) {
    await buy.click();
    await expect(page).toHaveURL(/\/(dang-nhap|thanh-toan)(\?|$)/);
  } else {
    await expect(page.getByRole('button', { name: /Đã đóng bán|Đã kết thúc|Hết vé/ }).first()).toBeDisabled();
  }
});
