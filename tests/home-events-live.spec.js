import { test, expect } from '@playwright/test';

test('Home and discovery render the live event API on desktop and mobile', async ({ page }, testInfo) => {
  test.skip(process.env.NATFU_LIVE_HOME !== '1', 'Chỉ chạy khi BE và DB test đã sẵn sàng.');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/home');
  const featured = page.getByRole('region', { name: 'Sự kiện nổi bật', exact: true });
  const upcoming = page.getByRole('region', { name: 'Sự kiện sắp tới', exact: true });
  await expect(featured.locator('article')).toHaveCount(4);
  await expect(upcoming.locator('article')).toHaveCount(4);

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await upcoming.scrollIntoViewIfNeeded();
    await expect.poll(() => upcoming.locator('img').evaluateAll((images) =>
      images.every((image) => image.complete && image.naturalWidth > 0),
    )).toBe(true);
    const cardBox = await upcoming.locator('article').first().boundingBox();
    const priceBox = await upcoming.locator('article').first().getByText('Miễn phí', { exact: true }).boundingBox();
    expect(priceBox.y + priceBox.height).toBeLessThanOrEqual(cardBox.y + cardBox.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await upcoming.screenshot({ path: testInfo.outputPath(`upcoming-${width}.png`) });
  }

  await upcoming.getByRole('link', { name: /Xem tất cả/ }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?upcoming=true$/);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await expect(page.getByText('14 sự kiện phù hợp', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(14);
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('combobox', { name: 'Loại vé' }).selectOption('free');
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?price=free$/);
  await expect(page.getByTestId('event-result')).toHaveCount(6);
  expect(errors).toEqual([]);
});
