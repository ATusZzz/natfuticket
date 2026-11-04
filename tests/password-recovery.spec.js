import { test, expect } from '@playwright/test';

test('password recovery validates email, reports service availability honestly and returns to login', async ({
  page,
}) => {
  await page.goto('/dang-nhap');
  await page.getByRole('link', { name: 'Quên mật khẩu?', exact: true }).click();
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(page.getByRole('heading', { name: 'Quên mật khẩu', exact: true })).toBeVisible();
  await expect(page.locator('header,footer')).toHaveCount(0);
  const email = page.getByRole('textbox', { name: 'Địa chỉ Email', exact: true });
  const submit = page.getByRole('button', { name: 'Gửi yêu cầu khôi phục', exact: true });
  await expect(email).toHaveValue('');
  await submit.click();
  await expect(email).toBeFocused();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await email.fill('invalid');
  await submit.click();
  expect(await email.evaluate((input) => input.validity.typeMismatch)).toBe(true);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await email.fill('member@host');
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('email hợp lệ');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('member@natfu.test');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await submit.click();
  await expect(page.getByRole('alert')).toContainText('chưa thể gửi yêu cầu');
  await expect(email).toHaveAttribute('aria-invalid', 'false');
  await expect(page.getByRole('status')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Nếu email đã đăng ký');
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.demo-user'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBeNull();
  await page.getByRole('link', { name: 'Quay lại đăng nhập', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.locator('#login-email')).toHaveValue('');
  await expect(page.locator('#login-password')).toHaveValue('');
  await page.goto('/quen-mat-khau');
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(email).toHaveValue('');
  await email.fill('member@natfu.test');
  await page.reload();
  await expect(email).toHaveValue('');
  await expect(page.getByRole('alert')).toHaveCount(0);
});
