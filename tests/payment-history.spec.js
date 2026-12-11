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
  await expect(page.getByRole('alert')).toContainText(state.payError);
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

test('transaction history paginates four rows and resets page after filtering', async ({ page }) => {
  // Kiểm tra: lịch sử phân trang bốn giao dịch và đổi lọc trở về trang đầu.
  await mockPayments(page);
  await page.goto('/ve-cua-toi?tab=transactions');
  const panel = page.getByRole('region', { name: 'Lịch sử giao dịch' });
  await expect(panel.locator('article')).toHaveCount(4);
  await panel.getByRole('button', { name: 'Trang sau', exact: true }).click();
  await expect(panel.locator('article')).toHaveCount(1);
  await expect(panel.getByText('Trang 2 · 5 giao dịch')).toBeVisible();
  await panel.getByRole('combobox').selectOption('SUCCESS');
  await expect(panel.getByText('Trang 1 · 4 giao dịch')).toBeVisible();
  await expect(panel.locator('article')).toHaveCount(4);
});

test('empty transaction filter hides pagination', async ({ page }) => {
  // Kiểm tra: không có giao dịch phù hợp thì ẩn hàng phân trang.
  await mockPayments(page);
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('region', { name: 'Lịch sử giao dịch' }).getByRole('combobox').selectOption('FAILED');
  await expect(page.getByText('Chưa có giao dịch phù hợp.')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Phân trang giao dịch' })).toHaveCount(0);
});

test('failed history request can be retried', async ({ page }) => {
  // Kiểm tra: tải lịch sử lỗi có thể thử lại và hiển thị dữ liệu mới.
  const state = await mockPayments(page);
  state.historyError = true;
  await page.goto('/ve-cua-toi?tab=transactions');
  await expect(page.getByRole('alert')).toContainText('Chưa tải được giao dịch.');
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

test('resend email polls until sent without another resend request', async ({ page }) => {
  // Kiểm tra: gửi lại một lần và cập nhật SENT qua polling trạng thái.
  const state = await mockPayments(page);
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click();
  const modal = page.getByRole('dialog');
  await modal.getByRole('button', { name: 'Gửi lại email', exact: true }).click();
  await expect(modal.getByRole('button', { name: 'Gửi lại email', exact: true })).toBeDisabled();
  state.emailStatus = 'SENT';
  await page.clock.runFor(2500);
  await expect(modal.getByRole('status')).toHaveText('Đã gửi email xác nhận.');
  await expect(modal.getByRole('button', { name: 'Gửi lại email', exact: true })).toBeEnabled();
  expect(state.calls.filter((c) => c.path.endsWith('/resend-confirmation-email'))).toHaveLength(1);
});

test('resend email rate limit keeps ticket confirmation intact', async ({ page }) => {
  // Kiểm tra: gửi lại bị giới hạn vẫn giữ đơn đã xác nhận và thông báo rõ lỗi.
  const state = await mockPayments(page);
  state.resendError = true;
  await page.goto('/ve-cua-toi?tab=transactions');
  await page.getByRole('button', { name: 'Xem chi tiết', exact: true }).first().click();
  const modal = page.getByRole('dialog');
  await modal.getByRole('button', { name: 'Gửi lại email', exact: true }).click();
  await expect(modal.getByRole('status')).toHaveText('Vui lòng chờ trước khi gửi lại.');
  await expect(modal.getByRole('button', { name: 'Gửi lại email', exact: true })).toBeEnabled();
});
