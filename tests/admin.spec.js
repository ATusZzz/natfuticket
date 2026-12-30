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
  await expect(dialog.getByLabel('Vai trò mới').getByRole('option', { name: 'STAFF' })).toHaveCount(0);
  await dialog.getByLabel('Vai trò mới').selectOption('ORGANIZER');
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
  await dialog.getByLabel('Vai trò mới').selectOption('ORGANIZER');
  await dialog.getByLabel('Lý do thay đổi').fill('Test chống gửi lặp');
  await dialog.getByRole('button', { name: 'Xác nhận', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Đang lưu...' })).toBeDisabled();
  await dialog.locator('form').evaluate((form) => form.requestSubmit());
  await expect.poll(() => state.writes.length).toBe(1);
  release();
  await expect(dialog).not.toBeVisible();
});


test('event profile checks capacity, shows sales and supports approval on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const state = await mockAdmin(page, {
    organizer: { phone: '0900000000', completed: 3, rejected: 0, cancelled: 0 },
    shows: [{
      id: 1, name: 'Đêm nhạc', venue: 'Sân khấu', address: 'Quận 1', capacity: 20,
      startsAt: '2030-05-02T12:00:00Z', endsAt: '2030-05-02T14:00:00Z',
      ticketTypes: [{
        id: 1, name: 'VIP', price: 100000, totalQuantity: 25,
        saleStartsAt: '2030-05-01T10:00:00Z', saleEndsAt: '2030-05-02T10:00:00Z',
      }],
    }],
  });
  await page.goto('/yeu-cau-su-kien');
  await page.getByRole('button', { name: 'Xem hồ sơ' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('0900000000');
  await expect(dialog).toContainText('Số vé vượt sức chứa');
  await dialog.getByRole('button', { name: 'Suất diễn & vé' }).click();
  await expect(dialog.getByRole('table')).toContainText('VIP');
  await expect(dialog.getByRole('table')).toContainText('17:00');
  await dialog.getByRole('button', { name: 'Phê duyệt', exact: true }).click();
  await expect(dialog.getByRole('button', { name: 'Xác nhận quyết định' })).toBeDisabled();
  await dialog.getByLabel('Lý do xử lý').fill('Đã kiểm tra hồ sơ');
  await dialog.getByRole('button', { name: 'Xác nhận quyết định' }).click();
  await expect(dialog).not.toBeVisible();
  expect(state.event.status).toBe('PUBLISHED');
  await page.getByRole('button', { name: 'Đã duyệt', exact: true }).click();
  await page.getByRole('button', { name: 'Xem hồ sơ' }).click();
  await dialog.getByRole('button', { name: 'Lịch sử' }).click();
  await expect(dialog).toContainText('Đã kiểm tra hồ sơ');
  await expect(dialog.getByRole('button', { name: 'Phê duyệt' })).toHaveCount(0);
});

test('event rejection requires a reason and persists backend decision', async ({ page }) => {
  const state = await mockAdmin(page);
  await page.goto('/tong-quan-admin#pending-approvals');
  await page.getByRole('button', { name: 'Xem hồ sơ' }).click();
  const dialog = page.getByRole('dialog', { name: 'Chi tiết và duyệt sự kiện' });
  await dialog.getByRole('button', { name: 'Từ chối', exact: true }).click();
  await dialog.getByLabel('Lý do thường gặp').selectOption({ label: 'Thông tin sự kiện chưa đầy đủ' });
  await expect(dialog.getByLabel('Lý do xử lý')).toHaveValue('Thông tin sự kiện chưa đầy đủ');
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
  await dialog.getByRole('button', { name: 'Phê duyệt', exact: true }).click();
  await dialog.getByLabel('Lý do xử lý').fill('Test đồng thời');
  await dialog.getByRole('button', { name: 'Xác nhận quyết định' }).click();
  await expect(dialog.getByRole('alert')).toContainText('Sự kiện đã được xử lý.');
  await dialog.getByRole('button', { name: 'Tải lại hồ sơ' }).click();
  await expect(dialog.getByRole('button', { name: 'Phê duyệt' })).toHaveCount(0);
  await expect(dialog).toContainText('Đã duyệt');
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


for (const [enableRefunds, refundDeadlineHours] of [[false, 0], [true, 720]]) {
  test(`settings preserve hidden refund policy (${refundDeadlineHours} hours)`, async ({ page }) => {
    const state = await mockAdmin(page);
    Object.assign(state.settings, { enableRefunds, refundDeadlineHours, version: 7 });
    await page.goto('/cau-hinh-he-thong');
    await expect(page.locator('main')).not.toContainText(/hoàn tiền|hoàn vé/i);
    await page.getByText('Thông tin liên hệ', { exact: true }).click();
    const email = page.getByLabel('Email hỗ trợ');
    await email.fill('other@test.invalid');
    await page.getByRole('button', { name: 'Khôi phục giá trị đã tải' }).click();
    await expect(email).toHaveValue('support@test.invalid');
    await email.fill('new@test.invalid');
    await page.getByLabel('Lý do cập nhật').fill('Đổi email hỗ trợ');
    await page.getByRole('button', { name: 'Lưu cấu hình', exact: true }).click();
    await expect(page.getByRole('status')).toContainText('Đã lưu thay đổi.');
    expect(state.writes[0].data).toMatchObject({
      version: 7, enableRefunds, refundDeadlineHours, supportEmail: 'new@test.invalid',
    });
    await page.reload();
    await expect(page.getByLabel('Email hỗ trợ')).toHaveValue('new@test.invalid');
    await expect(page.locator('main')).not.toContainText(/hoàn tiền|hoàn vé/i);
  });
}

test('Admin chọn sự kiện rồi gỡ slide cuối', async ({ page }) => {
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
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/test.png', targetUrl: '/chi-tiet-su-kien?slug=' + title });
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
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/test.png', targetUrl: '/chi-tiet-su-kien?slug=' + id,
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
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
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
  await expectTwoRowsOfThree(page);
  for (const note of [
    'Chỉ dành cho tài khoản Admin',
    'Thao tác theo quyền quản trị',
    'Các thao tác thay đổi được kiểm tra quyền',
    'Theo dõi thanh toán thành công',
  ]) {
    await expect(page.getByText(note)).toHaveCount(0);
  }
  await expect(page.getByRole('form', { name: 'Kỳ báo cáo' })).toBeVisible();
  await expect(page.getByText('Cách tính đối soát')).toBeVisible();
  await expect(page.getByText(/Bảng hiển thị tối đa 100 hồ sơ/)).toBeHidden();
  await page.getByText('Cách tính đối soát').click();
  await expect(page.getByText(/Bảng hiển thị tối đa 100 hồ sơ/)).toBeVisible();
  await expect(page.getByRole('table', { name: 'Doanh thu theo ngày' })).toContainText(
    '02/11/2026',
  );
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất CSV' }).click();
  const download = await downloadPromise;
  const path = testInfo.outputPath('revenue.csv');
  await download.saveAs(path);
  const text = await readFile(path, 'utf8');
  expect(text).toContain('300000');
  expect(text).toContain('"2026-11-02","300000","100000","200000"');
  expect(text).toContain('Asia/Ho_Chi_Minh');
  expect(text.charCodeAt(0)).toBe(0xfeff);
});

test('revenue groups partial weeks and months across New Year without refetching', async ({ page }, testInfo) => {
  const state = await mockAdmin(page);
  Object.assign(state.report, {
    from: '2023-12-30',
    to: '2024-01-09',
    grossAmount: 850000,
    refundedBookingAmount: 150000,
    netSales: 700000,
    successfulPayments: 4,
    daily: [
      { day: '2023-12-31', grossAmount: 100000, refundedBookingAmount: 0, netSales: 100000 },
      { day: '2024-01-01', grossAmount: 200000, refundedBookingAmount: 50000, netSales: 150000 },
      { day: '2024-01-07', grossAmount: 500000, refundedBookingAmount: 50000, netSales: 450000 },
      { day: '2024-01-09', grossAmount: 50000, refundedBookingAmount: 50000, netSales: 0 },
    ],
  });
  let requests = 0;
  page.on('request', (request) => {
    if (request.url().includes('/api/admin/revenue')) requests++;
  });
  await page.goto('/bao-cao-doanh-thu');
  const slots = page.locator('.revenue-slot');
  await expect(slots).toHaveCount(11);
  const initialRequests = requests;
  await page.getByRole('button', { name: 'Tuần', exact: true }).click();
  await expect(slots).toHaveCount(3);
  await slots.nth(1).hover();
  const tip = page.getByRole('tooltip');
  for (const label of ['01/01/2024 – 07/01/2024', '700.000', '100.000', '600.000']) {
    await expect(tip).toContainText(label);
  }
  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
  await slots.first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(slots.nth(1)).toBeFocused();
  await expect(tip).toContainText('600.000');
  const table = page.getByRole('table', { name: 'Doanh thu theo tuần' });
  await expect(table).toContainText('30/12/2023 – 31/12/2023');
  await expect(table).toContainText('08/01/2024 – 09/01/2024');
  await page.getByRole('button', { name: 'Biểu đồ đường' }).click();
  await expect(page.locator('.revenue-track polyline')).toHaveCount(2);
  await page.getByRole('button', { name: 'Tháng', exact: true }).click();
  await expect(slots).toHaveCount(2);
  await expect(page.getByRole('table', { name: 'Doanh thu theo tháng' })).toContainText('750.000');
  expect(requests).toBe(initialRequests);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Xuất CSV' }).click();
  const path = testInfo.outputPath('revenue-month.csv');
  await (await download).saveAs(path);
  const csv = await readFile(path, 'utf8');
  expect(csv).toContain('"2024-01-01 – 2024-01-09","750000","150000","600000"');
  expect(csv).toContain('"Tổng","850000","150000","700000"');
});

test('revenue presets use Vietnam dates, omit future days and handle empty reports', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2024-02-29T17:30:00Z'));
  await page.setViewportSize({ width: 390, height: 844 });
  const state = await mockAdmin(page);
  Object.assign(state.report, {
    from: '2024-03-01',
    to: '2024-03-31',
    daily: [{ ...state.report.daily[0], day: '2024-03-01' }],
  });
  await page.goto('/bao-cao-doanh-thu');
  const slots = page.locator('.revenue-slot');
  await expect(slots).toHaveCount(1);
  await slots.first().click();
  await expect(page.getByRole('tooltip')).toContainText('01/03/2024');
  for (const [name, from, count] of [
    ['7 ngày qua', '2024-02-24', 7],
    ['30 ngày qua', '2024-02-01', 30],
    ['12 tháng qua', '2023-04-01', 12],
  ]) {
    Object.assign(state.report, { from, to: '2024-03-01' });
    const request = page.waitForRequest('**/api/admin/revenue?*');
    await page.getByRole('button', { name, exact: true }).click();
    const params = new URL((await request).url()).searchParams;
    expect(params.get('from')).toBe(from);
    expect(params.get('to')).toBe('2024-03-01');
    await expect(slots).toHaveCount(count);
  }
  await expect(page.getByRole('button', { name: 'Tháng', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  Object.assign(state.report, { daily: [], grossAmount: 0, netSales: 0, refundedBookingAmount: 0, successfulPayments: 0 });
  await page.getByRole('button', { name: 'Tháng hiện tại' }).click();
  await expect(page.getByText('Không có thanh toán thành công trong kỳ.')).toBeVisible();
  await expect(page.getByText('Chưa có giao dịch trong kỳ.')).toBeVisible();
  await expect(page.getByText('Không có thanh toán, phí hoặc khoản chuyển tiền trong kỳ.')).toBeVisible();
  await expect(slots).toHaveCount(0);
});

test('revenue dates stay Vietnamese and both API exports use the applied period', async ({ page }) => {
  const state = await mockAdmin(page);
  const requests = [];
  await page.route('**/api/admin/revenue/export?*', async (route) => {
    const params = new URL(route.request().url()).searchParams;
    requests.push(Object.fromEntries(params));
    if (requests.length === 3) {
      return route.fulfill({ status: 400, json: { message: 'Không thể xuất kỳ đã chọn.' } });
    }
    return route.fulfill({ contentType: 'text/csv;charset=UTF-8', body: '\uFEFF"Tiếng Việt"\r\n' });
  });
  await page.goto('/bao-cao-doanh-thu');
  const from = page.getByRole('textbox', { name: 'Từ ngày', exact: true });
  const to = page.getByRole('textbox', { name: 'Đến ngày', exact: true });
  await expect(from).toHaveValue('01/11/2026');
  await expect(to).toHaveValue('30/11/2026');
  await from.fill('31/02/2026');
  await page.getByRole('button', { name: 'Xem báo cáo' }).click();
  expect(await from.evaluate((field) => field.validity.valid)).toBe(false);
  await from.fill('02112026');
  await page.getByLabel('Mở lịch chọn đến ngày').fill('2026-11-24');
  await expect(from).toHaveValue('02/11/2026');
  await expect(to).toHaveValue('24/11/2026');
  Object.assign(state.report, { from: '2026-11-02', to: '2026-11-24' });
  const query = page.waitForRequest('**/api/admin/revenue?from=2026-11-02&to=2026-11-24');
  await page.getByRole('button', { name: 'Xem báo cáo' }).click();
  await query;
  await expect(page.locator('.revenue-trend-heading')).toContainText('02/11/2026 – 24/11/2026');
  const toggle = page.getByRole('button', { name: 'Xuất báo cáo' });
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  for (const [label, type] of [
    ['Tổng hợp theo sự kiện (.csv)', 'summary_by_event'],
    ['Chi tiết giao dịch (.csv)', 'transaction_details'],
  ]) {
    await toggle.click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: label }).click();
    const file = await download;
    expect(requests.at(-1)).toEqual({ startDate: '2026-11-02', endDate: '2026-11-24', type });
    expect(await readFile(await file.path(), 'utf8')).toBe('\uFEFF"Tiếng Việt"\r\n');
  }
  await toggle.click();
  await page.getByRole('button', { name: 'Chi tiết giao dịch (.csv)' }).click();
  await expect(page.getByRole('alert')).toContainText('Không thể xuất kỳ đã chọn.');
  await expect(toggle).toBeEnabled();
  await page.getByRole('button', { name: 'Tháng hiện tại' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('revenue shows all transactions without a source selector and exports the same scope', async ({ page }) => {
  const state = await mockAdmin(page);
  Object.assign(state.report, {
    source: 'all', estimatedPlatformFees: 93020000, pendingPayout: 500000,
    eventReconciliations: [{
      eventId: 10, eventName: 'Giao dịch hỗn hợp', organizerName: 'BTC', ticketsSold: 3,
      totalTickets: 10, netGmv: 500000, estimatedPlatformFee: 25000,
      platformRevenue: 0, paidToOrganizer: 0, pendingPayout: 500000, status: 'MIXED', mixedSources: true,
    }],
  });
  const initial = page.waitForRequest(req => new URL(req.url()).pathname === '/api/admin/revenue');
  await page.goto('/bao-cao-doanh-thu');
  expect(new URL((await initial).url()).searchParams.has('source')).toBe(false);
  await expect(page.getByRole('group', { name: 'Nguồn giao dịch' })).toHaveCount(0);
  await expect(page.getByText(/Không gắn DEMO|Dữ liệu demo|Phân loại theo chữ DEMO/i)).toHaveCount(0);
  await expect(page.locator('.revenue-kpis')).toContainText('93.020.000');
  await expect(page.locator('.revenue-kpis .admin-metric').last()).toContainText('—');
  await expect(page.locator('.report-events td[data-label="Doanh thu nền tảng"]')).toHaveText('—');
  const request = page.waitForRequest('**/api/admin/revenue?from=*');
  await page.getByRole('button', { name: '7 ngày qua' }).click();
  await request;
  await page.route('**/api/admin/revenue/export?*', route => route.fulfill({ contentType: 'text/csv', body: 'csv' }));
  const csv = page.waitForRequest('**/api/admin/revenue/export?*');
  await page.getByRole('button', { name: 'Xuất báo cáo' }).click();
  await page.getByRole('button', { name: 'Tổng hợp theo sự kiện (.csv)' }).click();
  for (const response of [await request, await csv]) {
    expect(new URL(response.url()).searchParams.has('source')).toBe(false);
  }
});

test('revenue blocks partial data instead of showing it as the full report', async ({ page }) => {
  const state = await mockAdmin(page);
  state.report.source = 'live';
  await page.goto('/bao-cao-doanh-thu');
  await expect(page.getByRole('alert')).toContainText('chưa đầy đủ dữ liệu');
  await expect(page.locator('.revenue-kpis')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Xuất báo cáo' })).toBeDisabled();
});

test('revenue displays fees, method shares and filters event reconciliation locally', async ({ page }) => {
  const state = await mockAdmin(page);
  const item = {
    eventId: 1, eventName: 'Đêm nhạc', organizerName: 'Mây Concert', ticketsSold: 2, totalTickets: 45, estimatedPlatformFee: 12000,
    netGmv: 200000, platformRevenue: 15000, paidToOrganizer: 0, pendingPayout: 185000, status: 'PENDING_PAYOUT',
  };
  Object.assign(state.report, {
    from: '2026-11-02', to: '2026-11-03', pendingPayout: -100000,
    comparison: { netSalesChangePercent: 12.25, platformRevenueChangePercent: -5 },
    paymentMethods: [
      { method: 'VNPAY', netSales: 150000, transactionCount: 2 },
      { method: 'SEPAY', netSales: 50000, transactionCount: 1 },
    ],
    eventReconciliations: [
      item,
      { ...item, eventId: 2, eventName: 'Workshop', organizerName: 'Đồng Xanh', ticketsSold: 0,
        netGmv: 0, platformRevenue: 0, paidToOrganizer: 285000, pendingPayout: -285000, status: 'NEGATIVE_BALANCE' },
    ],
    daily: [
      { ...state.report.daily[0], platformRevenue: 5000 },
      { day: '2026-11-03', grossAmount: 0, netSales: 0, refundedBookingAmount: 0, platformRevenue: 10000 },
    ],
  });
  await page.goto('/bao-cao-doanh-thu');
  await expectTwoRowsOfThree(page);
  const kpis = page.locator('.revenue-kpis');
  await expect(kpis).toContainText('Chênh lệch trong kỳ');
  await expect(page.getByText(/Chênh lệch có thể âm/)).toBeVisible();
  for (const text of ['-100.000', '+12,25%', '-5%', 'Doanh thu thực nền tảng', 'Net GMV']) {
    await expect(kpis).toContainText(text);
  }
  await expect(page.getByRole('progressbar', { name: 'Tỷ trọng VNPAY' })).toHaveAttribute('value', '75');
  const bars = page.locator('.report-ticket-count progress');
  await expect(bars).toHaveCount(2);
  const [first, second] = await Promise.all([bars.first().boundingBox(), bars.last().boundingBox()]);
  expect(first.x).toBe(second.x);
  expect(first.width).toBe(second.width);
  await expect(page.locator('.revenue-track polyline.platformRevenue')).toHaveCount(1);
  await page.getByRole('button', { name: 'Biểu đồ đường' }).click();
  await expect(page.locator('.revenue-track polyline')).toHaveCount(3);
  for (const unit of ['Tuần', 'Tháng']) {
    await page.getByRole('button', { name: unit, exact: true }).click();
    await page.locator('.revenue-slot').first().hover();
    await expect(page.getByRole('tooltip')).toContainText('15.000');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const table = page.getByRole('table', { name: 'Doanh thu & Đối soát theo sự kiện' });
  const search = page.getByRole('searchbox', { name: /Tìm theo tên sự kiện/ });
  await expect(table).toContainText('2 / 45');
  await expect(table).toContainText('12.000');
  await expect(table.getByRole('progressbar', { name: /Đêm nhạc/ })).toHaveAttribute('max', '45');
  await expect(table).toContainText('-285.000');
  await search.fill('dong xanh');
  await expect(page.getByText(/Bộ lọc chỉ áp dụng cho bảng/)).toBeVisible();
  await expect(table).toContainText('Workshop');
  await expect(table).not.toContainText('Đêm nhạc');
  await page.getByLabel('Trạng thái đối soát').selectOption('PENDING_PAYOUT');
  await expect(page.getByText('Không tìm thấy sự kiện phù hợp với bộ lọc.')).toBeVisible();
  await search.fill('dem nhac');
  await expect(table).toContainText('185.000');
  await expect(table).not.toContainText('Workshop');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(state.writes).toHaveLength(0);
});

test('revenue loading blocks exports and failed report can be retried', async ({ page }) => {
  const state = await mockAdmin(page);
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  let retry = false;
  await page.route(url => url.pathname === '/api/admin/revenue', async route => {
    await pending;
    if (retry) return route.fulfill({ json: state.report });
    return route.fulfill({ status: 500, json: { message: 'Không thể tải báo cáo.' } });
  });
  await page.goto('/bao-cao-doanh-thu');
  const button = page.getByRole('button', { name: 'Xuất báo cáo' });
  await expect(page.getByText('Đang tải dữ liệu...')).toBeVisible();
  await expect(button).toBeDisabled();
  release();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  retry = true;
  await page.getByRole('button', { name: 'Tải lại' }).click();
  await expect(button).toBeEnabled();
  await expectTwoRowsOfThree(page);
});

test('active managed banner is displayed on public homepage', async ({ page }) => {
  const state = await mockAdmin(page);
  state.banners.push({
    id: 4,
    title: 'Banner quản trị đã xuất bản',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/test.png',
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

test('Hero links the full banner and centers dots on desktop and mobile', async ({page}, testInfo) => {
  await page.clock.install();
  const state = await mockAdmin(page);
  await page.route('https://res.cloudinary.com/demo/image/upload/hero-*.svg', (route) => {
    const size = route.request().url().endsWith('hero-1.svg') ? [1980, 600] : [1600, 900];
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="${size[0]}" height="${size[1]}"/>`,
    });
  });
  state.banners = [1, 2].map(id => ({
    id, title: 'Sự kiện ' + id, enabled: true,
    imageUrl: `https://res.cloudinary.com/demo/image/upload/hero-${id}.svg`, targetUrl: '/chi-tiet-su-kien?slug=event-' + id,
  }));
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Banner sự kiện' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 950});
    const image = hero.locator('.home-hero__image').first();
    await expect(image).toHaveCSS('object-fit', 'contain');
    await expect(image).toHaveCSS('opacity', '1');
    const area = await hero.locator('.home-hero__images').boundingBox();
    const link = hero.getByRole('link', { name: 'Xem chi tiết' });
    await expect(link).toHaveAttribute('href', state.banners[0].targetUrl);
    await expect(hero.getByText('Xem chi tiết')).toHaveCount(0);
    const banner = await image.boundingBox();
    expect(banner.width / banner.height).toBeCloseTo(33 / 10, 2);
    const target = await link.boundingBox();
    for (const key of ['x', 'y', 'width', 'height']) {
      expect(Math.abs(target[key] - banner[key])).toBeLessThan(1);
    }
    const dots = await hero.getByRole('button', {name:'Chuyển đến banner 1', exact:true}).boundingBox();
    expect(dots.y).toBeGreaterThan(banner.y + banner.height / 2);
    expect(dots.y + dots.height).toBeLessThanOrEqual(banner.y + banner.height + 1);
    const pagination = await hero.locator('.home-hero__pagination').boundingBox();
    expect(Math.abs(pagination.x + pagination.width / 2 - (area.x + area.width / 2))).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await hero.screenshot({path: testInfo.outputPath('hero-' + width + '.png')});
    await hero.getByRole('button', { name: 'Banner tiếp theo' }).click();
    await expect(link).toHaveAttribute('href', state.banners[1].targetUrl);
    const cover = await hero.locator('.home-hero__image').nth(1).boundingBox();
    expect(cover.width / cover.height).toBeCloseTo(16 / 9, 2);
    await hero.getByRole('button', { name: 'Banner trước' }).click();
    await expect(link).toHaveAttribute('href', state.banners[0].targetUrl);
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
