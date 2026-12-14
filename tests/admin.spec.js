import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { mockAdmin } from './fixtures/admin.js';

async function expectTwoRowsOfThree(page) {
  const cards = page.locator('.admin-dashboard-metrics .admin-metric');
  await expect(cards).toHaveCount(6);
  const boxes = await cards.evaluateAll(elements => elements.map(element => {
    const box = element.getBoundingClientRect();
    return { x: box.x, y: box.y, width: box.width };
  }));
  expect(boxes[0].y).toBe(boxes[1].y);
  expect(boxes[1].y).toBe(boxes[2].y);
  expect(boxes[3].y).toBe(boxes[4].y);
  expect(boxes[4].y).toBe(boxes[5].y);
  expect(boxes[3].y).toBeGreaterThan(boxes[0].y);
  expect(boxes[3].x).toBe(boxes[0].x);
  expect(boxes[1].width).toBeCloseTo(boxes[0].width, 0);
}

test('Admin navigation opens separate pages and overview metrics form two rows of three', async ({ page }) => {
  await mockAdmin(page);
  await page.goto('/tong-quan-admin');
  const menu = page.getByRole('navigation', { name: 'Điều hướng quản trị viên', exact: true });
  await expectTwoRowsOfThree(page);
  const cards = page.locator('.admin-dashboard-metrics .admin-metric');
  await expect(page.locator('#pending-approvals, #live-transactions')).toHaveCount(0);
  await menu.getByRole('link', { name: 'Yêu cầu sự kiện', exact: true }).click();
  await expect(page).toHaveURL(/\/yeu-cau-su-kien$/);
  await expect(menu.getByRole('link', { name: 'Yêu cầu sự kiện' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#pending-approvals')).toBeVisible();
  await expect(page.locator('.admin-dashboard-metrics, #live-transactions')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('#pending-approvals')).toBeVisible();
  await menu.getByRole('link', { name: 'Giao dịch', exact: true }).click();
  await expect(page).toHaveURL(/\/giao-dich-he-thong$/);
  await expect(menu.getByRole('link', { name: 'Giao dịch', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#live-transactions')).toBeVisible();
  await expect(page.locator('#pending-approvals, .admin-dashboard-metrics')).toHaveCount(0);
  await menu.getByRole('link', { name: 'Tổng quan', exact: true }).click();
  await expect(cards).toHaveCount(6);
  await page.goto('/tong-quan-admin#live-transactions');
  await expect(page).toHaveURL(/\/giao-dich-he-thong$/);
});

test('user role changes through API, survives reload, and protects current admin', async ({
  page,
}) => {
  const state = await mockAdmin(page);
  await page.goto('/quan-ly-nguoi-dung');
  const ownRow = page.getByRole('row').filter({ hasText: 'admin@test.invalid' });
  await expect(ownRow.getByRole('button', { name: 'Đổi vai trò' })).toBeDisabled();
  const row = page.getByRole('row').filter({ hasText: 'customer@test.invalid' });
  await row.getByRole('button', { name: 'Đổi vai trò' }).click();
  const dialog = page.getByRole('dialog', { name: 'Đổi vai trò', exact: true });
  await dialog.getByLabel('Vai trò mới').selectOption('ORGANIZER');
  await dialog.getByLabel('Lý do thay đổi').fill('Phân công tổ chức');
  await dialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(row.getByRole('cell', { name: 'ORGANIZER', exact: true })).toBeVisible();
  expect(state.writes[0].headers['x-xsrf-token']).toBe('admin-csrf-test');
  await page.reload();
  await expect(
    page
      .getByRole('row')
      .filter({ hasText: 'customer@test.invalid' })
      .getByRole('cell', { name: 'ORGANIZER', exact: true }),
  ).toBeVisible();
});


test('backend role error keeps dialog and leaves user unchanged', async ({ page }) => {
  await mockAdmin(page, { roleError: true });
  await page.goto('/quan-ly-nguoi-dung');
  await page
    .getByRole('row')
    .filter({ hasText: 'customer@test.invalid' })
    .getByRole('button', { name: 'Đổi vai trò' })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Vai trò mới').selectOption('STAFF');
  await dialog.getByLabel('Lý do thay đổi').fill('Test lỗi');
  await dialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Không thể thay đổi vai trò tài khoản này.');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Xác nhận', exact: true })).toBeEnabled();
});


test('pending account mutation blocks duplicate submissions', async ({ page }) => {
  let release;
  const roleWait = new Promise((resolve) => {
    release = resolve;
  });
  const state = await mockAdmin(page, { roleWait });
  await page.goto('/quan-ly-nguoi-dung');
  await page
    .getByRole('row')
    .filter({ hasText: 'customer@test.invalid' })
    .getByRole('button', { name: 'Đổi vai trò' })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Vai trò mới').selectOption('STAFF');
  await dialog.getByLabel('Lý do thay đổi').fill('Test chống gửi lặp');
  await dialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Đang lưu...' })).toBeDisabled();
  await dialog.locator('form').evaluate((form) => form.requestSubmit());
  await expect.poll(() => state.writes.length).toBe(1);
  release();
  await expect(dialog).not.toBeVisible();
});


test('event rejection requires a reason and persists backend decision', async ({ page }) => {
  const state = await mockAdmin(page);
  await page.goto('/tong-quan-admin#pending-approvals');
  await page.getByRole('button', { name: 'Xem hồ sơ' }).click();
  const dialog = page.getByRole('dialog', { name: 'Chi tiết và duyệt sự kiện' });
  await dialog.getByLabel('Quyết định').selectOption('REJECTED');
  await dialog.getByLabel('Lý do xử lý').fill('Cần bổ sung hồ sơ');
  await dialog.getByRole('button', { name: 'Xác nhận quyết định' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText('Không có sự kiện phù hợp.')).toBeVisible();
  expect(state.event.status).toBe('REJECTED');
  expect(state.history[0].reason).toBe('Cần bổ sung hồ sơ');
});


test('stale event decision shows conflict and can refresh the record', async ({ page }) => {
  await mockAdmin(page, { eventConflict: true });
  await page.goto('/yeu-cau-su-kien');
  await page.getByRole('button', { name: 'Xem hồ sơ' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Lý do xử lý').fill('Test đồng thời');
  await dialog.getByRole('button', { name: 'Xác nhận quyết định' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Sự kiện đã được xử lý.');
  await dialog.getByRole('button', { name: 'Tải lại hồ sơ' }).click();
  await expect(dialog.getByLabel('Quyết định')).toHaveCount(0);
  await expect(dialog).toContainText('PUBLISHED');
});


test('settings save real response version and survive reload', async ({ page }) => {
  const state = await mockAdmin(page);
  await page.goto('/cau-hinh-he-thong');
  await page.getByLabel('Thời gian giữ vé (phút)').fill('20');
  await page.getByLabel('Lý do cập nhật').fill('Điều chỉnh thời gian giữ vé');
  await page.getByRole('button', { name: 'Lưu cấu hình', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Đã lưu thay đổi.');
  expect(state.settings.version).toBe(1);
  await page.reload();
  await expect(page.getByLabel('Thời gian giữ vé (phút)')).toHaveValue('20');
});


test('Admin chọn ảnh bìa sự kiện rồi gỡ slide cuối', async ({ page }) => {
  const state = await mockAdmin(page);
  await page.goto('/quan-ly-banner');
  await expect(page.getByRole('row').filter({hasText:'Thiếu ảnh bìa'}).getByRole('button')).toBeDisabled();
  await page.getByRole('row').filter({hasText:'Đêm nhạc'}).getByRole('button').click();
  await expect(page.getByRole('button', {name: 'Gỡ Đêm nhạc khỏi trang chủ'})).toBeVisible();
  expect(state.writes[0].data).toEqual({eventId: 7});
  expect(state.writes[0].headers['x-xsrf-token']).toBe('admin-csrf-test');
  await page.goto('/');
  const hero = page.getByRole('region', {name: 'Banner sự kiện'});
  await expect(hero.getByRole('heading')).toHaveText('Đêm nhạc');
  await hero.getByRole('link', {name: 'Xem chi tiết'}).click();
  await expect(page).toHaveURL(/chi-tiet-su-kien\?heroEvent=7&slug=dem-nhac/);
  await page.goto('/quan-ly-banner');
  await page.getByRole('button', {name: 'Gỡ Đêm nhạc khỏi trang chủ'}).click();
  await expect(page.getByText('Chưa chọn sự kiện cho trang chủ.')).toBeVisible();
  await Promise.all([page.waitForResponse(r=>r.url().includes('/api/banners?source=events')), page.goto('/')]);
  await expect(hero.getByRole('heading')).toHaveText('Đêm nhạc');
  await expect(hero.getByRole('link', {name: 'Xem chi tiết'})).toHaveAttribute('href', '/chi-tiet-su-kien?slug=dem-nhac');
  expect(state.banners).toHaveLength(0);
});


test('Đưa B lên trước A cập nhật slide đầu tiên của trang chủ', async ({ page }) => {
  const state = await mockAdmin(page);
  for (const [id, title] of [[1, 'A'], [2, 'B']]) {
    state.banners.push({ id, title, eventId: id, enabled: true, visible: true,
      imageUrl: '/api/banners/images/test.png', targetUrl: '/chi-tiet-su-kien?slug=' + title });
  }
  await page.goto('/quan-ly-banner');
  const first = await page.getByRole('button', { name: 'Sắp xếp A', exact: true }).boundingBox();
  const second = await page.getByRole('button', { name: 'Sắp xếp B', exact: true }).boundingBox();
  expect(second.y).toBeGreaterThan(first.y + first.height);
  expect(second.x).toBe(first.x);
  await page.mouse.move(second.x + 30, second.y + second.height / 2);
  await page.mouse.down();
  await page.mouse.move(first.x + 30, first.y + 8, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByText('Đã cập nhật thứ tự trình chiếu.', {exact:true})).toBeVisible();
  expect(state.writes[0].data).toEqual({ previous: [1, 2], order: [2, 1] });
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Banner sự kiện' }).getByRole('heading')).toHaveText('B');
});

function bannerItems(count = 3) {
  return Array.from({ length: count }, (_, index) => {
    const id = index + 1;
    return {
      id, title: 'Banner ' + id, eventId: id, enabled: true, visible: true,
      imageUrl: '/api/banners/images/test.png', targetUrl: '/chi-tiet-su-kien?slug=' + id,
    };
  });
}

test('dragging the first banner to third and back keeps tracking the pointer and saves once per drop', async ({ page }) => {
  const state = await mockAdmin(page);
  state.banners = bannerItems();
  await page.goto('/quan-ly-banner');
  const rows = page.locator('.selected-banner-row');
  const titles = rows.locator('strong');
  const handle = page.getByRole('button', { name: 'Sắp xếp Banner 1', exact: true });
  await expect(rows).toHaveCount(3);
  const first = await handle.boundingBox();
  const last = await rows.last().boundingBox();
  const x = first.x + 22;
  const top = first.y + first.height / 2;
  const bottom = last.y + last.height / 2;
  await page.mouse.move(x, top);
  await page.mouse.down();
  await page.mouse.move(x, top + 24, { steps: 3 });
  await expect.poll(async () => (await handle.boundingBox()).y - first.y).toBeCloseTo(24, 0);
  await page.mouse.move(x, bottom, { steps: 16 });
  await expect(handle.locator('.selected-banner-order')).toHaveText('3');
  expect(state.writes).toHaveLength(0);
  await page.mouse.up();
  await expect(titles).toHaveText(['Banner 2', 'Banner 3', 'Banner 1']);
  await expect(handle).toHaveAttribute('aria-disabled', 'false');
  expect(state.writes.map(write => write.data)).toEqual([{ previous: [1, 2, 3], order: [2, 3, 1] }]);
  await page.mouse.down();
  await page.mouse.move(x, top, { steps: 16 });
  await page.mouse.up();
  await expect(titles).toHaveText(['Banner 1', 'Banner 2', 'Banner 3']);
  await expect(handle).toHaveAttribute('aria-disabled', 'false');
  expect(state.writes).toHaveLength(2);
  expect(state.writes[1].data).toEqual({ previous: [2, 3, 1], order: [1, 2, 3] });
});

test('a long banner list scrolls while holding at the edge and can return without saving', async ({ page }) => {
  const state = await mockAdmin(page);
  state.banners = bannerItems(12);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/quan-ly-banner');
  const handle = page.getByRole('button', { name: 'Sắp xếp Banner 1', exact: true });
  const number = handle.locator('.selected-banner-order');
  const box = await handle.boundingBox();
  const x = box.x + 20;
  await page.mouse.move(x, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, 836, { steps: 8 });
  await expect(number).toHaveText('12');
  await expect(handle).toBeInViewport({ ratio: 1 });
  await page.mouse.move(x, 74, { steps: 8 });
  await expect(number).toHaveText('1');
  await page.mouse.up();
  await expect(page.locator('.selected-banner-row.is-dragging')).toHaveCount(0);
  expect(state.writes).toHaveLength(0);
});

test('banner order stays visible during save and recovers from failures and concurrent changes', async ({ page }) => {
  const state = await mockAdmin(page);
  state.banners = bannerItems();
  const save = Promise.withResolvers();
  await page.route('**/api/admin/banners/selection/order', async (route) => {
    await save.promise;
    await route.fulfill({ status: 500, json: { message: 'Không thể lưu thứ tự.' } });
  }, { times: 1 });
  await page.goto('/quan-ly-banner');
  const titles = page.locator('.selected-banner-row strong');
  const handle = page.getByRole('button', { name: 'Sắp xếp Banner 1', exact: true });
  await handle.press('ArrowDown');
  await expect(titles).toHaveText(['Banner 2', 'Banner 1', 'Banner 3']);
  await expect(handle).toHaveAttribute('aria-disabled', 'true');
  save.resolve();
  await expect(page.getByRole('alert')).toContainText('Không thể lưu thứ tự.');
  await expect(titles).toHaveText(['Banner 1', 'Banner 2', 'Banner 3']);

  await page.route('**/api/admin/banners/selection/order', async (route) => {
    state.banners.reverse();
    await route.fulfill({ status: 409, json: { message: 'Danh sách đã thay đổi.' } });
  });
  await handle.press('ArrowDown');
  await expect(page.getByRole('alert')).toContainText('Danh sách đã thay đổi.');
  await expect(titles).toHaveText(['Banner 3', 'Banner 2', 'Banner 1']);
});

test('banner sorting supports keyboard and cancelling a drag without saving', async ({page}) => {
  const state = await mockAdmin(page);
  state.banners = bannerItems();
  await page.setViewportSize({width:390, height:950});
  await page.goto('/quan-ly-banner');
  const item = page.getByRole('button', {name:'Sắp xếp Banner 1', exact:true});
  const box = await item.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + box.height + 80, {steps:8});
  await item.dispatchEvent('pointercancel', {pointerId:1, isPrimary:true});
  await page.mouse.up();
  expect(state.writes).toHaveLength(0);
  await item.focus();
  await item.press('ArrowDown');
  await expect(page.getByText('Đã cập nhật thứ tự trình chiếu.', {exact:true})).toBeVisible();
  expect(state.writes[0].data).toEqual({previous:[1,2,3],order:[2,1,3]});
  await page.reload();
  await expect(page.locator('.selected-banner-row').first()).toContainText('Banner 2');
});

test('report renders API figures and exports UTF-8 CSV', async ({ page }, testInfo) => {
  await mockAdmin(page);
  await page.goto('/bao-cao-doanh-thu');
  await expect(page.getByRole('table', { name: 'Doanh thu theo ngày' })).toContainText(
    '2026-11-02',
  );
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất CSV' }).click();
  const download = await downloadPromise;
  const path = testInfo.outputPath('revenue.csv');
  await download.saveAs(path);
  const text = await readFile(path, 'utf8');
  expect(text).toContain('300000');
  expect(text).toContain('Asia/Ho_Chi_Minh');
  expect(text.charCodeAt(0)).toBe(0xfeff);
});


test('active managed banner is displayed on public homepage', async ({ page }) => {
  const state = await mockAdmin(page);
  state.banners.push({
    id: 4,
    title: 'Banner quản trị đã xuất bản',
    imageUrl: '/api/banners/images/test.png',
    targetUrl: '/tim-kiem-su-kien',
    enabled: true,
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Banner quản trị đã xuất bản');
  await page.getByRole('link', { name: 'Xem chi tiết', exact: true }).click();
  await expect(page).toHaveURL(/tim-kiem-su-kien$/);
});


test('homepage hides Hero when the banner API is unavailable', async ({ page }) => {
  await mockAdmin(page, { bannerError: true });
  await Promise.all([page.waitForResponse(r => r.url().includes('/api/banners?source=events')), page.goto('/')]);
  await expect(page.getByRole('region', { name: 'Banner sự kiện' })).toHaveCount(0);
});

test('Hero overlays centered dots and the bottom right link on desktop and mobile', async ({page}, testInfo) => {
  await page.clock.install();
  const state = await mockAdmin(page);
  state.banners = [1, 2].map(id => ({
    id, title: 'Sự kiện ' + id, enabled: true,
    imageUrl: '/api/banners/images/test.png', targetUrl: '/chi-tiet-su-kien?slug=event-' + id,
  }));
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Banner sự kiện' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 950});
    const image = hero.locator('.home-hero__image').first();
    await expect(image).toHaveCSS('object-fit', 'contain');
    await expect(image).toHaveCSS('opacity', '1');
    const area = await hero.locator('.home-hero__images').boundingBox();
    const button = await hero.getByRole('link', {name:'Xem chi tiết'}).boundingBox();
    const dots = await hero.getByRole('button', {name:'Chuyển đến banner 1', exact:true}).boundingBox();
    expect(button.y + button.height).toBeLessThan(area.y + area.height);
    expect(button.y).toBeGreaterThan(area.y + area.height / 2);
    expect(button.x + button.width).toBeGreaterThan(area.x + area.width - 40);
    expect(dots.y + dots.height).toBeLessThan(area.y + area.height);
    const pagination = await hero.locator('.home-hero__pagination').boundingBox();
    expect(Math.abs(pagination.x + pagination.width / 2 - (area.x + area.width / 2))).toBeLessThan(1);
    expect(pagination.x + pagination.width).toBeLessThan(button.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await hero.screenshot({path: testInfo.outputPath('hero-' + width + '.png')});
  }
});


test('admin screens fit mobile width and keep navigation accessible', async ({
  page,
}, testInfo) => {
  await mockAdmin(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, title] of [
    ['/tong-quan-admin', 'Tổng quan nền tảng'],
    ['/yeu-cau-su-kien', 'Yêu cầu sự kiện'],
    ['/giao-dich-he-thong', 'Giao dịch hệ thống'],
    ['/quan-ly-nguoi-dung', 'Quản lý người dùng & vai trò'],
    ['/quan-ly-banner', 'Quản lý banner'],
    ['/cau-hinh-he-thong', 'Cấu hình hệ thống'],
    ['/bao-cao-doanh-thu', 'Doanh thu toàn nền tảng'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: title, exact: true, level: 1 })).toBeVisible();
    const mobileNav = page.getByRole('navigation', { name: 'Điều hướng quản trị trên điện thoại' });
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.locator('[aria-current="page"]')).toBeInViewport({ ratio: 1 });
    await expect(page.getByText('Đang tải dữ liệu...', { exact: true })).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath(title.replaceAll(' ', '-') + '-mobile.png'),
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/quan-ly-nguoi-dung');
  await expect(page.getByRole('table', { name: 'Danh sách người dùng' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('admin-users-desktop.png'), fullPage: true });
});
