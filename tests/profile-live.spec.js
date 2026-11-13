import { test, expect } from '@playwright/test';
import { PNG } from 'pngjs';

test.skip(!process.env.NATFU_PROFILE_LIVE, 'Chỉ chạy với BE riêng dùng PostgreSQL test và Cloudinary đã cấu hình.');

test('real login and profile update persist through reload, upload and removal use Cloudinary', async ({ page }) => {
  // Chuyển API sang BE test riêng; không sửa tài khoản hay dữ liệu DB đang dùng của dev.
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = '8081';
    const response = await route.fetch({ url: url.toString() });
    await route.fulfill({ response });
  });
  await page.goto('/dang-nhap');
  await page.locator('#login-email').fill('customer4@natfu.test');
  await page.locator('#login-password').fill('Natfu@123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/home$/, { timeout: 30000 });
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Thông tin cá nhân' }).click();
  await page.getByLabel('Họ và tên').fill('Khách hàng kiểm thử hồ sơ');
  await page.getByLabel('Số điện thoại').fill('+84912345678');
  await page.getByLabel('Ngày sinh').fill('2000-05-20');
  await page.getByRole('combobox', { name: 'Giới tính' }).selectOption('OTHER');
  const png = PNG.sync.write(new PNG({ width: 8, height: 8, colorType: 6 }));
  let uploaded = false;
  try {
    await page.getByLabel('Chọn ảnh đại diện', { exact: true }).setInputFiles({ name: 'profile-live-test.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.', { timeout: 30000 });
    uploaded = true;
    await expect(page.getByLabel('Số điện thoại')).toHaveValue('0912345678');
    await expect(page.locator('main img')).toHaveAttribute('src', /^https:\/\/res\.cloudinary\.com\//);
    await page.screenshot({ path: 'test-results/profile-desktop-live.png', fullPage: true });
    await page.reload();
    await expect(page.getByLabel('Họ và tên')).toHaveValue('Khách hàng kiểm thử hồ sơ');
    await expect(page.getByLabel('Ngày sinh')).toHaveValue('2000-05-20');
    await expect(page.locator('[data-customer-header] img')).toHaveAttribute('src', /^https:\/\/res\.cloudinary\.com\//);
  } finally {
    if (uploaded) {
      // Dọn ảnh test bằng chính API profile sau khi đã xác nhận lưu thành công.
      await page.getByRole('button', { name: 'Xóa ảnh đại diện' }).click();
      await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
      await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.', { timeout: 30000 });
      await expect(page.locator('[data-customer-header] img')).toHaveCount(0);
    }
  }
});
