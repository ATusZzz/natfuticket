import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

test('all three checkout steps fit desktop and mobile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await fs.mkdir('docs/verification/customization', { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/thanh-toan?event=anh-trai', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Chọn vé', exact: true })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `docs/verification/customization/checkout-tickets-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('button', { name: 'Chọn vé GA Standing', exact: true }).click();
    await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
    await page.screenshot({
      path: `docs/verification/customization/checkout-customer-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    });
    await page.getByRole('textbox', { name: 'Họ và tên', exact: true }).fill('Trần Minh Anh');
    await page.getByRole('textbox', { name: 'Email nhận vé', exact: true }).fill('buyer@natfu.test');
    await page.getByRole('textbox', { name: 'Số điện thoại', exact: true }).fill('0912345678');
    await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
    await expect(page.getByTestId('vnpay-method')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({
      path: `docs/verification/customization/checkout-vnpay-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    });
  }
  expect(errors).toEqual([]);
});

test('blank customer names cannot advance and reloading begins a fresh booking', async ({ page }) => {
  await page.goto('/thanh-toan');
  await page.getByRole('button', { name: 'Chọn vé VVIP Diamond', exact: true }).click();
  await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
  await page.getByRole('textbox', { name: 'Họ và tên', exact: true }).fill('  ');
  await page.getByRole('textbox', { name: 'Email nhận vé', exact: true }).fill('buyer@natfu.test');
  await page.getByRole('textbox', { name: 'Số điện thoại', exact: true }).fill('0912345678');
  await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('họ tên');
  await expect(page.getByRole('heading', { name: 'Thông tin khách hàng', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Bước 1: Chọn vé', exact: true })).toHaveAttribute(
    'aria-current',
    'step',
  );
  await expect(page.locator('#qty-vvip')).toHaveText('0');
  await expect(page.getByTestId('checkout-total')).toHaveText('0đ');
});
