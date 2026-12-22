import { test, expect } from '@playwright/test';
import { mockCustomer } from './fixtures/customer.js';
import { mockBookingCaptcha } from './fixtures/turnstile.js';
for (const width of [1440, 390]) {
  test(`checkout selection and buyer form fit at ${width}px`, async ({ page }) => {
    // Kiểm tra: hiển thị bước chọn vé và thông tin người mua theo kích thước màn hình.
    await page.clock.install({ time: new Date('2026-11-18T05:00:00Z') });
    await mockCustomer(page);
    await mockBookingCaptcha(page);
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/thanh-toan?slug=natfu-live-concert');
    const quantity = page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true });
    await expect(quantity).toHaveValue('0');
    await quantity.fill('1');
    await expect(page.getByTestId('checkout-total')).toHaveText(/840[.,]000/);
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: /Họ.*tên/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
test('zero selection never submits a booking', async ({ page }) => {
  // Kiểm tra: khóa bước tiếp tục khi chưa chọn vé và không gửi đơn.
  const calls = await mockCustomer(page);
  await mockBookingCaptcha(page);
  await page.clock.install({ time: new Date('2026-11-18T05:00:00Z') });
  await page.goto('/thanh-toan?slug=natfu-live-concert');
  await expect(page.getByRole('spinbutton', { name: 'Số lượng GA Standing', exact: true })).toHaveValue('0');
  await expect(page.getByRole('button', { name: 'Tiếp tục', exact: true })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Thanh toán', exact: true })).toHaveCount(0);
  expect(calls.filter((c) => c.method === 'POST' && c.path === '/api/bookings')).toEqual([]);
});
