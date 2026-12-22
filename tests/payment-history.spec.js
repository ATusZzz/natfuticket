import { test, expect } from '@playwright/test';
import { mockPayments } from './fixtures/payments.js';

test('payment shows exact transfer details and confirms without reload', async ({ page }) => {
  // Kiểm tra: hiển thị đúng thông tin chuyển khoản và cập nhật đơn thành công.
  const state = await mockPayments(page);
  await page.goto('/thanh-toan?booking=NATFU-PAY-TEST');
  await expect(page.getByText('NATFU000000000001', { exact: true })).toBeVisible();
  await expect(page.getByText('0000000001', { exact: true })).toBeVisible();
  const qr = page.getByRole('img', { name: 'Mã QR chuyển khoản' });
  await expect(qr).toHaveAttribute('src', /amount=105000/);
  await page.getByRole('button', { name: 'Thanh toán', exact: true }).click();
  await expect(page.getByText('Đặt vé thành công.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toHaveCount(0);
  const sent = state.calls.filter((c) => c.path.endsWith('/payment') && c.method === 'POST');
  expect(sent).toHaveLength(1);
  expect(sent[0].headers['x-xsrf-token']).toBeTruthy();
});

test('payment error keeps pending order without fabricating tickets', async ({ page }) => {
  // Kiểm tra: lỗi thanh toán giữ đơn chờ và không hiển thị phát vé thành công.
  const state = await mockPayments(page);
  state.payError = 'Chưa xác định được kết quả chuyển tiền.';
  await page.goto('/thanh-toan?booking=NATFU-PAY-TEST');
  await page.getByRole('button', { name: 'Thanh toán', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi. Vui lòng kiểm tra trạng thái đơn trước khi thanh toán lại.');
  await expect(page.getByText('Đặt vé thành công.', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toBeEnabled();
});

test('pending payment disables duplicate clicks until response', async ({ page }) => {
  // Kiểm tra: trong lúc gửi thanh toán không tạo thêm request khi nhấn lặp.
  const state = await mockPayments(page);
  let release;
  state.payWait = new Promise((resolve) => { release = resolve; });
  await page.goto('/thanh-toan?booking=NATFU-PAY-TEST');
  await page.getByRole('button', { name: 'Thanh toán', exact: true }).click();
  try {
    const button = page.getByRole('button', { name: 'Đang xử lý…', exact: true });
    await expect(button).toBeDisabled();
    await button.dispatchEvent('click');
    expect(state.calls.filter((c) => c.path.endsWith('/payment') && c.method === 'POST')).toHaveLength(1);
  } finally { release(); }
  await expect(page.getByText('Đặt vé thành công.', { exact: true })).toBeVisible();
});

test('webhook status polling confirms order without another payment request', async ({ page }) => {
  // Kiểm tra: đơn được xác nhận qua polling mà không tự gửi thêm thanh toán.
  const state = await mockPayments(page);
  await page.goto('/thanh-toan?booking=NATFU-PAY-TEST');
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toBeEnabled();
  state.booking.status = 'CONFIRMED';
  await page.clock.runFor(3500);
  await expect(page.getByText('Đặt vé thành công.', { exact: true })).toBeVisible();
  expect(state.calls.some((c) => c.path.endsWith('/payment') && c.method === 'POST')).toBe(false);
});

test('expired order refreshes state and removes payment controls', async ({ page }) => {
  // Kiểm tra: hết thời gian giữ vé cập nhật đơn và ngừng cho thanh toán.
  const state = await mockPayments(page);
  state.booking.expiresAt = '2026-12-11T00:00:02Z';
  await page.goto('/thanh-toan?booking=NATFU-PAY-TEST');
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toBeEnabled();
  state.booking = { ...state.booking, status: 'CANCELLED', cancelReason: 'HOLD_EXPIRED' };
  await page.clock.runFor(3500);
  await expect(page.getByText('Hết thời gian giữ vé', { exact: true }).last()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toHaveCount(0);
});

for (const width of [1440, 390]) {
  test(`transaction history paginates four rows and resets page after filtering at ${width}px`, async ({ page }) => {
    // Kiểm tra: thanh phân trang giữ vị trí và trở về trang đầu khi đổi bộ lọc.
    await page.setViewportSize({ width, height: 900 });
    const state = await mockPayments(page);
    state.transactions[1].paidAt = '2026-11-30T17:15:00Z';
    state.transactions[2].paidAt = '2026-11-30T16:15:00Z';
    state.transactions[3].paidAt = '2026-10-20T10:00:00Z';
    state.transactions[4].paidAt = null;
    await page.goto('/ve-cua-toi?tab=transactions');
    const panel = page.getByRole('region', { name: 'Lịch sử giao dịch' });
    const pagination = panel.getByRole('navigation', { name: 'Phân trang giao dịch' });
    await expect(panel.locator('article')).toHaveCount(4);
    await expect(panel.getByRole('region', { name: 'Tháng 12/2026' }).getByRole('article')).toHaveCount(2);
    await expect(panel.getByRole('region', { name: 'Tháng 11/2026' }).getByRole('article')).toHaveCount(1);
    await expect(panel.getByRole('region', { name: 'Tháng 10/2026' }).getByRole('article')).toHaveCount(1);
    const firstPageNav = await pagination.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    await pagination.getByRole('button', { name: 'Trang sau', exact: true }).click();
    await expect(panel.locator('article')).toHaveCount(1);
    await expect(pagination.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(panel.getByText('Hiển thị 1 trên 5 giao dịch')).toBeVisible();
    await expect(panel.getByRole('region', { name: 'Chưa có thời gian giao dịch' }).getByRole('article')).toHaveCount(1);
    const lastPageNav = await pagination.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    expect(Math.abs(firstPageNav - lastPageNav)).toBeLessThanOrEqual(1);
    await panel.getByRole('button', { name: 'Thành công', exact: true }).click();
    await expect(pagination.getByRole('button', { name: 'Trang 1', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(panel.getByText('Hiển thị 4 trên 4 giao dịch')).toBeVisible();
    await expect(panel.locator('article')).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test('empty transaction filter hides pagination', async ({ page }) => {
  // Kiểm tra: không có giao dịch phù hợp thì ẩn hàng phân trang.
  await mockPayments(page);
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('group', { name: 'Trạng thái giao dịch' }).getByRole('button', { name: 'Không được xác nhận' }).click();
  await expect(page.getByText('Chưa có giao dịch phù hợp.')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Phân trang giao dịch' })).toHaveCount(0);
});

test('copying a transaction code briefly shows a green check', async ({ page }) => {
  // Kiểm tra: sao chép đúng mã và tự tắt thông báo sau một giây.
  await mockPayments(page);
  const copied = [];
  await page.exposeFunction('recordCopiedTransaction', (code) => copied.push(code));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: (code) => window.recordCopiedTransaction(code) },
    });
  });
  await page.goto('/ve-cua-toi?tab=transactions');
  const copy = page.getByRole('button', { name: 'Sao chép mã giao dịch PAY-TEST-0', exact: true });
  await copy.click();
  await expect(copy).toHaveAttribute('data-copied', 'true');
  await expect(copy).toHaveCSS('color', 'rgb(39, 101, 69)');
  await expect(page.getByRole('status')).toHaveText('Đã sao chép mã giao dịch.');
  expect(copied).toEqual(['PAY-TEST-0']);
  await page.clock.runFor(1100);
  await expect(copy).not.toHaveAttribute('data-copied');
  await expect(page.getByText('Đã sao chép mã giao dịch.', { exact: true })).toHaveCount(0);
});

test('failed history request can be retried', async ({ page }) => {
  // Kiểm tra: tải lịch sử lỗi có thể thử lại và hiển thị dữ liệu mới.
  const state = await mockPayments(page);
  state.historyError = true;
  await page.goto('/ve-cua-toi?tab=transactions');
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  state.historyError = false;
  await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Lịch sử giao dịch' }).locator('article')).toHaveCount(4);
});

test('transaction detail shows bank reference and successful refund', async ({ page }) => {
  // Kiểm tra: chi tiết giao dịch hiển thị mã đối chiếu và khoản hoàn thành công.
  const state = await mockPayments(page);
  state.refunds = [{ refundCode: 'RF-TEST-1', amount: 105000, reason: 'NO_STOCK_AFTER_EXPIRY', status: 'SUCCEEDED', completedAt: '2026-12-11T00:01:00Z' }];
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click();
  const modal = page.getByRole('dialog');
  await expect(modal).toContainText('SEPAY:TX-0');
  await expect(modal).toContainText('RF-TEST-1');
  await expect(modal).toContainText('Đã hoàn tiền');
  await page.keyboard.press('Escape');
  await expect(modal).toHaveCount(0);
});

test('transaction detail failure does not invent refund success', async ({ page }) => {
  // Kiểm tra: chi tiết tải lỗi chỉ báo lỗi và không tự hiển thị đã hoàn tiền.
  const state = await mockPayments(page);
  state.detailError = true;
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Không tìm thấy giao dịch.');
  await expect(page.getByText('Đã hoàn tiền', { exact: true })).toHaveCount(0);
});

test('transaction detail omits email controls and does not poll for email status', async ({ page }) => {
  // Kiểm tra: popup chỉ tải chi tiết giao dịch một lần dù email đang gửi.
  const state = await mockPayments(page);
  state.emailStatus = 'SENDING';
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click();
  const modal = page.getByRole('dialog');
  await expect(modal.getByText('Đang tải chi tiết…')).toHaveCount(0);
  await expect(modal.getByRole('button', { name: 'Gửi lại email', exact: true })).toHaveCount(0);
  await expect(modal.getByText(/email xác nhận/i)).toHaveCount(0);
  await page.clock.runFor(2500);
  expect(state.calls.filter((c) => c.path === '/api/users/transactions/PAY-TEST-0')).toHaveLength(1);
  expect(state.calls.some((c) => c.path.endsWith('/resend-confirmation-email'))).toBe(false);
});
