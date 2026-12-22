import { test, expect } from '@playwright/test';
import { connectLiveApi } from './fixtures/liveApi.js';

test.skip(!process.env.NATFU_LIVE_API_URL, 'Chỉ dùng BE local với PostgreSQL kiểm thử đã nạp dữ liệu mẫu.');

test('seeded admin signs in and opens the live dashboard and payment search', async ({ page }) => {
  await connectLiveApi(page);
  await page.goto('/dang-nhap');
  await page.locator('#login-email').fill('admin@natfu.test');
  await page.locator('#login-password').fill('Natfu@123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/home$/);
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  const response = page.waitForResponse((res) => new URL(res.url()).pathname === '/api/admin/dashboard');
  await page.getByRole('menuitem', { name: 'Quản trị', exact: true }).click();
  const dashboard = await response;
  expect(dashboard.status()).toBe(200);
  const { totalUsers } = await dashboard.json();
  expect(totalUsers).toBeGreaterThan(0);
  const card = page.locator('.admin-metric').filter({ hasText: 'Tổng tài khoản' });
  await expect(card.locator('strong')).toHaveText(String(totalUsers));
  await page
    .getByRole('navigation', { name: 'Điều hướng quản trị viên', exact: true })
    .getByRole('link', { name: 'Giao dịch', exact: true })
    .click();
  await page.getByLabel('Mã giao dịch hoặc đơn').fill('NO-MATCH-NATFU-ADMIN');
  const search = page.waitForResponse(
    (res) => new URL(res.url()).searchParams.get('q') === 'NO-MATCH-NATFU-ADMIN',
  );
  await page.getByRole('button', { name: 'Lọc giao dịch' }).click();
  expect((await search).status()).toBe(200);
  await expect(page.getByText('Không có giao dịch phù hợp.')).toBeVisible();
});
