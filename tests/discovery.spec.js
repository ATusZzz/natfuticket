import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { categories } from '../src/data/categories.js';

const errors = new WeakMap();
test.beforeEach(async ({ page }) => {
  errors.set(page, []);
  page.on('pageerror', (error) => errors.get(page).push(error.message));
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page), 'React runtime errors').toEqual([]);
});

test('home categories contain plain labels and every category opens matching results', async ({ page }) => {
  for (const category of categories) {
    await page.goto('/');
    const section = page.getByRole('region', { name: 'Danh mục sự kiện' });
    await expect(section.getByRole('link')).toHaveText(categories.map((item) => item.label));
    await expect(section.locator('svg, img, .material-symbols-outlined')).toHaveCount(0);
    await expect(page.getByText('Xem Teaser', { exact: false })).toHaveCount(0);
    await expect(page.getByText('Đang Thịnh Hành', { exact: false })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Xem tất cả/i })).toHaveCount(0);
    await section.locator(`[data-category="${category.id}"]`).click();
    await expect(page).toHaveURL(
      category.id === 'all' ? /\/tim-kiem-su-kien$/ : new RegExp(`category=${category.id}`),
    );
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    const cards = page.getByTestId('event-result');
    await expect(cards.first()).toBeVisible();
    if (category.id !== 'all') {
      for (const card of await cards.all())
        await expect(card).toHaveAttribute('data-categories', new RegExp(`\\b${category.id}\\b`));
    }
  }
});

test('all six customer headers submit accent-insensitive search using Enter or the search button', async ({
  page,
}) => {
  for (const [index, route] of [
    '/',
    '/tim-kiem-su-kien',
    '/chi-tiet-su-kien',
    '/ve-cua-toi',
    '/thanh-toan',
    '/ticket-qr',
  ].entries()) {
    await page.goto(route);
    const search = page.getByRole('form', { name: 'Tìm kiếm trên Header' });
    await expect(search.getByRole('combobox')).toHaveCount(0);
    await expect(search.getByRole('searchbox')).toHaveAttribute('placeholder', 'Bạn tìm gì hôm nay?');
    await search.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' }).fill('ha anh tuan');
    if (index % 2) await search.getByRole('button', { name: 'Tìm kiếm', exact: true }).click();
    else await search.getByRole('searchbox').press('Enter');
    await expect(page).toHaveURL(/\/tim-kiem-su-kien\?q=ha\+anh\+tuan$/);
    await expect(page.getByTestId('event-result')).toHaveCount(1);
    await expect(page.getByTestId('event-result')).toContainText('HÀ ANH TUẤN');
  }
});

test('URL state persists through reload, removing a chip and browser back', async ({ page }) => {
  await page.goto('/tim-kiem-su-kien?category=music&q=concert');
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await page.reload();
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await page.getByRole('button', { name: 'Xóa bộ lọc concert', exact: true }).click();
  await expect(page).toHaveURL(/\?category=music$/);
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await page.goBack();
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await expect(page.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' })).toHaveValue('concert');
});

test('show more displays the remaining events and resets after a filter change', async ({ page }) => {
  await page.goto('/tim-kiem-su-kien');
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await expect(page.getByText('11 sự kiện phù hợp', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(11);
  await expect(page.getByRole('button', { name: 'Xem thêm sự kiện' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('combobox', { name: 'Danh mục', exact: true }).selectOption('music');
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await page.getByRole('button', { name: 'Xóa tất cả bộ lọc' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(8);
});

test('price, city and date filters compose, sort correctly and support an empty state', async ({ page }) => {
  await page.goto('/tim-kiem-su-kien');
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('combobox', { name: 'Khu vực', exact: true }).selectOption('hcm');
  await page.getByRole('combobox', { name: 'Giá vé', exact: true }).selectOption('under-500k');
  await page.getByRole('combobox', { name: 'Sắp xếp', exact: true }).selectOption('price-desc');
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await expect(page.getByTestId('event-result').first()).toHaveAttribute('data-event-id', 'vu-kich');
  await page.getByLabel('Thời gian diễn ra').selectOption('custom');
  await page.getByLabel('Từ ngày', { exact: true }).fill('2025-04-23');
  await page.getByLabel('Đến ngày', { exact: true }).fill('2025-04-26');
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await expect(page.getByTestId('event-result').first()).toHaveAttribute('data-event-id', 'van-gogh');
  await expect(page.getByTestId('event-result').nth(1)).toHaveAttribute('data-event-id', 'book-fair');
  await page.getByRole('combobox', { name: 'Giá vé', exact: true }).selectOption('over-1m');
  await expect(page.getByRole('heading', { name: 'Chưa tìm thấy sự kiện phù hợp' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xem thêm sự kiện' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
});

test('relative date filters exclude past events and use the selected 7 or 30 day range', async ({ page }) => {
  await page.clock.install({ time: new Date('2025-04-20T12:00:00+07:00') });
  await page.goto('/tim-kiem-su-kien?date=week');
  await expect(page.getByTestId('event-result')).toHaveCount(4);
  await page.getByLabel('Thời gian diễn ra').selectOption('month');
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await expect(page.getByTestId('event-result').locator('time')).not.toContainText([
    '15/04/2025',
    '19/04/2025',
  ]);
});

test('banner rotates every three seconds, loops and continues after hover or manual selection', async ({
  page,
}) => {
  await page.clock.install({ time: new Date('2025-04-20T12:00:00Z') });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const banner = page.getByRole('region', { name: 'Banner sự kiện' });
  const selected = (index) => banner.getByRole('button', { name: `Chuyển đến banner ${index}`, exact: true });
  await expect(banner).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 100).toISOString()));
  // Start a fresh interval after React's lazy page import has finished rendering.
  await selected(2).click();
  await selected(1).click();
  await page.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' }).focus();
  await page.mouse.move(0, 0);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(2999);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(1);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await expect(banner.getByRole('heading', { level: 1 })).toHaveText('HÀ ANH TUẤN - SKETCH A ROSE TOUR');
  await page.clock.runFor(3000);
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(3000);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await banner.hover();
  await page.clock.runFor(3000);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await selected(3).click();
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await expect(selected(3)).toBeFocused();
  await page.clock.runFor(2999);
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(1);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(3000);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).first().click();
  await page.goto('/tim-kiem-su-kien');
  await page.clock.runFor(10000);
  await expect(page.getByRole('heading', { name: 'Kết quả tìm kiếm', exact: true })).toBeVisible();
});

test('all banner slides center their title, ticket button and dots on desktop and mobile', async ({
  page,
}) => {
  await fs.mkdir('docs/verification/customization', { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const banner = page.getByRole('region', { name: 'Banner sự kiện' });
  await expect(banner).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 100).toISOString()));
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const index of [1, 2, 3]) {
      await banner.getByRole('button', { name: `Chuyển đến banner ${index}`, exact: true }).click();
      const heading = banner.getByRole('heading', { level: 1 });
      await expect(heading).toHaveCSS('text-align', 'center');
      const center = width / 2;
      for (const target of [heading, banner.getByRole('link', { name: /Mua Vé Ngay/ })]) {
        const box = await target.boundingBox();
        expect(Math.abs(box.x + box.width / 2 - center)).toBeLessThan(1);
      }
      const dots = await banner.getByRole('button').evaluateAll((buttons) =>
        buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return { x: box.x, width: box.width };
        }),
      );
      expect(Math.abs((dots[0].x + dots[2].x + dots[2].width) / 2 - center)).toBeLessThan(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await banner.screenshot({
        path: `docs/verification/customization/banner-centered-${width}-${index}.png`,
        animations: 'disabled',
      });
    }
  }
});

test('mobile header opens results and the mobile form submits a keyword', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('header').getByRole('link', { name: 'Tìm kiếm sự kiện', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Từ khóa tìm kiếm' }).fill('chillies');
  await page
    .getByRole('search', { name: 'Tìm sự kiện trên điện thoại' })
    .getByRole('button', { name: 'Tìm kiếm', exact: true })
    .click();
  await expect(page).toHaveURL(/q=chillies$/);
  await expect(page.getByTestId('event-result')).toHaveCount(1);
  await expect(page.getByTestId('event-result')).toContainText('CHILLIES');
});

test('home and results have consistent branding, responsive grids and no page overflow', async ({ page }) => {
  await fs.mkdir('docs/verification/customization', { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [label, route] of [
      ['home', '/'],
      ['results-all', '/tim-kiem-su-kien'],
      ['results-music', '/tim-kiem-su-kien?category=music'],
    ]) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(
        page.locator('header').getByRole('link', { name: 'NATFU Ticket — Trang chủ' }),
      ).toBeVisible();
      await expect(page.locator('footer')).toContainText('© 2026 NATFU Ticket');
      if (label !== 'home') {
        const columns = await page
          .getByTestId('event-results-grid')
          .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
        expect(columns).toBe(width === 1440 ? 4 : 2);
        await page.getByTestId('event-result').last().scrollIntoViewIfNeeded();
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.screenshot({
        path: `docs/verification/customization/${label}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      });
    }
  }
});
