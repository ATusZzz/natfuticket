import { test, expect } from '@playwright/test';

test.skip(!process.env.NATFU_CHANGE_PASSWORD_LIVE, 'Chỉ chạy với BE 8081 và PostgreSQL test riêng.');

async function login(page, password) {
  await page.goto('/dang-nhap');
  await page.locator('#login-email').fill('customer4@natfu.test');
  await page.locator('#login-password').fill(password);
  await page.locator('#view-login button[type="submit"]').click();
}

async function openChangePassword(page) {
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.locator('#change-currentPassword')).toBeVisible();
}

async function submit(page, current, next, confirm = next) {
  await page.locator('#change-currentPassword').fill(current);
  await page.locator('#change-newPassword').fill(next);
  await page.locator('#change-confirmPassword').fill(confirm);
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
}

test('real change password checks old first, returns to login, rejects old and accepts new password', async ({ page }) => {
  // Chỉ điều hướng API sang BE dùng DB test riêng, không đổi mật khẩu DB của dev.
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    url.port = '8081';
    const response = await route.fetch({ url: url.toString() });
    await route.fulfill({ response });
  });
  await login(page, 'Natfu@123');
  await expect(page).toHaveURL(/\/home$/);
  await openChangePassword(page);
  await submit(page, 'WrongPassword123', '1', '');
  await expect(page.getByText('Mật khẩu hiện tại không chính xác.', { exact: true })).toBeVisible();
  await submit(page, 'Natfu@123', 'ChangedPassword123');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByText('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.', { exact: true })).toBeVisible();
  await login(page, 'Natfu@123');
  await expect(page.getByText('Email hoặc mật khẩu không chính xác.', { exact: true })).toBeVisible();
  await page.locator('#login-password').fill('ChangedPassword123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/home$/);
  await openChangePassword(page);
  // Khôi phục mật khẩu fixture bằng chính chức năng vừa kiểm tra.
  await submit(page, 'ChangedPassword123', 'Natfu@123');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByText('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.', { exact: true })).toBeVisible();
});
