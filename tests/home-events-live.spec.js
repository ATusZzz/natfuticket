import { test, expect } from '@playwright/test';
import { connectLiveApi, readLiveJson } from './fixtures/liveApi.js';

test('Home and discovery render the live event API on desktop and mobile', async ({ page }, testInfo) => {
  // Kiểm tra: hiển thị trang chủ và bộ lọc từ API sự kiện thật.
  test.skip(process.env.NATFU_LIVE_HOME !== '1', 'Chỉ chạy khi BE và DB test đã sẵn sàng.');
  await connectLiveApi(page);
  const readEvents = (query) => readLiveJson(page, '/api/events?' + query);
  const featuredData = await readEvents('featured=true&upcoming=true&page=0&size=4');
  const upcomingData = await readEvents('upcoming=true&page=0&size=4');
  expect(upcomingData.items.length, 'DB test cần có suất diễn sắp tới để kiểm tra card').toBeGreaterThan(0);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/home');
  const featured = page.getByRole('region', { name: 'Sự kiện nổi bật', exact: true });
  const upcoming = page.getByRole('region', { name: 'Sự kiện sắp tới', exact: true });
  await expect(featured.locator('article')).toHaveCount(featuredData.items.length);
  await expect(upcoming.locator('article')).toHaveCount(upcomingData.items.length);

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await upcoming.scrollIntoViewIfNeeded();
    await expect.poll(() => upcoming.locator('img').evaluateAll((images) =>
      images.every((image) => image.complete && image.naturalWidth > 0),
    )).toBe(true);
    const cardBox = await upcoming.locator('article').first().boundingBox();
    const priceBox = await upcoming.locator('article').first().locator('span.font-bold').boundingBox();
    expect(priceBox.y + priceBox.height).toBeLessThanOrEqual(cardBox.y + cardBox.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await upcoming.screenshot({ path: testInfo.outputPath(`upcoming-${width}.png`) });
  }

  await upcoming.getByRole('link', { name: /Xem tất cả/ }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?upcoming=true$/);
  const results = await readEvents('upcoming=true&page=0&size=8');
  await expect(page.getByTestId('event-result')).toHaveCount(results.items.length);
  await expect(page.getByText(`${results.total} sự kiện phù hợp`, { exact: true })).toBeVisible();
  if (results.hasMore) {
    const next = await readEvents('upcoming=true&page=1&size=8');
    await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
    await expect(page.getByTestId('event-result')).toHaveCount(results.items.length + next.items.length);
  }
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('combobox', { name: 'Loại vé' }).selectOption('free');
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?price=free$/);
  const free = await readEvents('ticketType=free&page=0&size=8');
  await expect(page.getByTestId('event-result')).toHaveCount(free.items.length);
  expect(errors).toEqual([]);
});
