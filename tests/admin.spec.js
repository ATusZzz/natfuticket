import { test, expect } from '@playwright/test';
import { mockAdmin } from './fixtures/admin.js';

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


test('admin screens fit mobile width and keep navigation accessible', async ({
  page,
}, testInfo) => {
  await mockAdmin(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [path, title] of [
    ['/quan-ly-nguoi-dung', 'Quản lý người dùng & vai trò'],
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
