import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { mockAdmin, png } from './fixtures/admin.js';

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
  await page.goto('/tong-quan-admin');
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


test('banner upload, create, update and delete use server persistence', async ({ page }) => {
  const state = await mockAdmin(page);
  await page.goto('/quan-ly-banner');
  await page.getByRole('button', { name: 'Thêm banner', exact: true }).click();
  let dialog = page.getByRole('dialog', { name: 'Thêm banner', exact: true });
  await dialog.getByLabel('Tiêu đề banner').fill('Chiến dịch mùa hè');
  await dialog
    .getByLabel('Tải ảnh PNG/JPEG (tối đa 5 MB)')
    .setInputFiles({ name: 'banner.png', mimeType: 'image/png', buffer: png });
  await expect(dialog.getByLabel('URL ảnh HTTPS hoặc ảnh đã tải lên')).toHaveValue(
    '/api/banners/images/test.png',
  );
  await dialog.getByLabel('Bật hiển thị trên trang chủ').check();
  await dialog.getByLabel('Lý do thay đổi').fill('Mở chiến dịch');
  await dialog.getByRole('button', { name: 'Lưu banner' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('table').getByText('Chiến dịch mùa hè')).toBeVisible();
  await page.getByRole('button', { name: 'Chỉnh sửa', exact: true }).click();
  dialog = page.getByRole('dialog', { name: 'Chỉnh sửa banner' });
  await dialog.getByLabel('Thứ tự hiển thị').fill('2');
  await dialog.getByLabel('Lý do thay đổi').fill('Đổi thứ tự');
  await dialog.getByRole('button', { name: 'Lưu banner' }).click();
  await expect(dialog).not.toBeVisible();
  expect(state.banners[0].sortOrder).toBe(2);
  expect(state.banners[0].version).toBe(1);
  await page.getByRole('button', { name: 'Xóa', exact: true }).click();
  dialog = page.getByRole('dialog', { name: 'Xóa banner', exact: true });
  await dialog.getByLabel('Lý do xóa').fill('Kết thúc chiến dịch');
  await dialog.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(
    page.getByText('Chưa có banner. Trang chủ tiếp tục hiển thị banner mặc định.'),
  ).toBeVisible();
  const removed = state.writes.find((request) => request.method === 'DELETE');
  expect(removed.data.version).toBe(1);
  expect(removed.headers['x-xsrf-token']).toBe('admin-csrf-test');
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


test('homepage retains default banners when managed API is unavailable', async ({ page }) => {
  await mockAdmin(page, { bannerError: true });
  await page.goto('/');
  await expect(page.getByRole('button', { name: /Chuyển đến banner/ })).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Mua Vé Ngay' })).toBeVisible();
});


test('admin screens fit mobile width and keep navigation accessible', async ({
  page,
}, testInfo) => {
  await mockAdmin(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, title] of [
    ['/quan-ly-nguoi-dung', 'Quản lý người dùng & vai trò'],
    ['/quan-ly-banner', 'Quản lý banner'],
    ['/cau-hinh-he-thong', 'Cấu hình hệ thống'],
    ['/bao-cao-doanh-thu', 'Doanh thu toàn nền tảng'],
  ]) {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Điều hướng quản trị trên điện thoại' }),
    ).toBeVisible();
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
