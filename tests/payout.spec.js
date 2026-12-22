import { test, expect } from '@playwright/test';
import { mockAdmin } from './fixtures/admin.js';

async function setup(page, status = 'READY') {
  await mockAdmin(page);
  const writes = [];
  const item = {
    eventId: 21,
    eventName: 'Đêm nhạc tháng 12',
    organizerName: 'BTC thử nghiệm',
    endedAt: '2026-12-10T15:00:00Z',
    status,
    totalRevenue: 105000,
    platformFee: 5000,
    netAmount: 100000,
  };
  const detail = { item, ticketsSold: 2, refunded: 0, revision: 0, preview: 'preview', history: [] };
  if (status === 'BLOCKED') item.blockedReason = 'Thiếu thông tin nhận tiền của BTC.';
  await page.route('**/api/admin/payouts**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname;
    if (req.method() === 'POST') {
      const data = req.postDataJSON();
      writes.push({ path, data });
      if (path.endsWith('/start')) {
        item.status = 'PROCESSING';
        Object.assign(detail, {
          accountNumber: '00123456',
          accountHolderName: 'TEST BTC',
          bankName: 'TEST BANK',
          canProcess: true,
        });
      } else if (path.endsWith('/confirm')) {
        item.status = 'COMPLETED';
        detail.bankTransactionCode = data.bankTransactionCode;
      } else Object.assign(item, { payoutId: 7, payoutCode: 'NATFUP21', status: 'PENDING' });
      detail.revision++;
      return route.fulfill({ json: detail });
    }
    if (path.endsWith('/events/21')) return route.fulfill({ json: detail });
    if (path.endsWith('/export')) return route.fulfill({ contentType: 'text/csv', body: 'Mã phiếu' });
    const items = url.searchParams.get('status') === 'COMPLETED' ? [] : [item];
    return route.fulfill({
      json: {
        results: { items, total: items.length, page: 0, size: 10, hasMore: false },
        pending: 0,
        processing: 0,
        completed: 0,
        blocked: 0,
      },
    });
  });
  await page.goto('/doi-soat-thanh-toan');
  await expect(page.getByRole('button', { name: 'Chi tiết' })).toBeVisible();
  return writes;
}

test('manual payout confirms only after a matching amount and bank statement check', async ({ page }) => {
  const writes = await setup(page);
  await page.getByRole('button', { name: 'Chi tiết' }).click();
  const dialog = page.getByRole('dialog');
  const click = (name) => dialog.getByRole('button', { name, exact: true }).click();
  await click('Tạo phiếu đối soát');
  await click('Bắt đầu chuyển khoản');
  await expect(dialog.getByText('00123456')).toBeVisible();
  await click('Đối chiếu sao kê');
  await dialog.getByLabel('Mã giao dịch ngân hàng').fill('TX-123');
  await dialog.getByLabel('Thời gian chuyển').fill('2026-12-15T11:22');
  await dialog.getByLabel('Số tiền thực chuyển').fill('99999');
  await dialog.getByRole('checkbox').check();
  await click('Xác nhận đã thanh toán');
  expect(writes).toHaveLength(2);
  await dialog.getByLabel('Số tiền thực chuyển').fill('100000');
  await click('Xác nhận đã thanh toán');
  await expect(dialog.getByText(/Mã giao dịch TX-123/)).toBeVisible();
  await expect(dialog.getByText('00123456')).toHaveCount(0);
  expect(writes[0].data).toEqual({ eventId: 21, preview: 'preview' });
  expect(writes[2]).toMatchObject({
    path: '/api/admin/payouts/7/confirm',
    data: { actualAmount: 100000, verified: true, revision: 2, transferredAt: '2026-12-15T11:22:00+07:00' },
  });
});

test('missing bank blocks payments and history filter handles empty mobile view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const writes = await setup(page, 'BLOCKED');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
  await page.getByText('Chi tiết', { exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('Thiếu thông tin nhận tiền');
  await expect(dialog.getByText('Tạo phiếu đối soát')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Lịch sử', exact: true }).click();
  await expect(page.getByText('Không có sự kiện phù hợp.')).toBeVisible();
  expect(writes).toHaveLength(0);
});

test('failed transfer start requires rechecking the record before retrying', async ({ page }) => {
  await setup(page);
  await page.route('**/api/admin/payouts/7/start', (route) =>
    route.fulfill({ status: 409, json: { message: 'Phiếu đã thay đổi.' } }),
  );
  await page.getByText('Chi tiết', { exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('Tạo phiếu đối soát').click();
  await dialog.getByText('Bắt đầu chuyển khoản').click();
  await expect(dialog).toContainText('không chuyển lần nữa');
  await expect(dialog.getByText('Bắt đầu chuyển khoản')).toHaveCount(0);
});
