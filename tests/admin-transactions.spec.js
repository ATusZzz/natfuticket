import { test, expect } from '@playwright/test';
import { mockAdmin } from './fixtures/admin.js';

test('admin filters payments and reads booking lines without writing', async ({ page }) => {
  const state = await mockAdmin(page);
  const transaction = {
    id: 81,
    transactionCode: 'TX-81',
    bookingCode: 'BK-7',
    bookingStatus: 'CONFIRMED',
    method: 'VNPAY',
    amount: 120000,
    status: 'SUCCESS',
    paymentTime: '2024-02-29T12:00:00Z',
    customerName: 'Khách kiểm thử',
    customerEmail: 'test@example.invalid',
  };
  const filters = { q: 'BK-7', status: 'SUCCESS', method: 'VNPAY', from: '2024-02-29', to: '2024-03-01' };
  await page.route('**/api/admin/transactions?*', async (route) => {
    const params = new URL(route.request().url()).searchParams;
    if (!params.has('q')) return route.fallback();
    expect(Object.fromEntries(params)).toMatchObject({ ...filters, page: '0' });
    await route.fulfill({ json: { items: [transaction], total: 1, page: 0, size: 10, hasMore: false } });
  });
  await page.route('**/api/admin/transactions/81', (route) =>
    route.fulfill({
      json: {
        transaction,
        items: [{ eventTitle: 'Hòa nhạc', ticketType: 'VIP', quantity: 2, subtotal: 120000 }],
      },
    }),
  );
  await page.goto('/giao-dich-he-thong');
  await expect(page.getByText('Không có giao dịch phù hợp.')).toBeVisible();
  await page.getByLabel('Mã giao dịch hoặc đơn').fill(filters.q);
  await page.getByLabel('Trạng thái thanh toán').selectOption(filters.status);
  await page.getByLabel('Cổng thanh toán').fill(filters.method);
  await page.getByLabel('Từ ngày thanh toán').fill(filters.from);
  await page.getByLabel('Đến ngày thanh toán').fill(filters.to);
  await page.getByRole('button', { name: 'Lọc giao dịch' }).click();
  await page.getByRole('row').filter({ hasText: 'TX-81' }).getByRole('button', { name: 'Chi tiết' }).click();
  const dialog = page.getByRole('dialog', { name: 'Chi tiết giao dịch' });
  await expect(dialog).toContainText('Mã cổng thanh toán: Chưa có');
  await expect(dialog.getByRole('row').filter({ hasText: 'Hòa nhạc' })).toContainText('VIP');
  await dialog.getByRole('button', { name: 'Đóng hộp thoại' }).click();
  await expect(dialog).toHaveCount(0);
  expect(state.writes).toEqual([]);
});
