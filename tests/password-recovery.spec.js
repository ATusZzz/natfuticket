import { test, expect } from '@playwright/test';

const address = 'member@natfu.test';
const successMessage = 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập.';
const otpMessage = 'Mã OTP đặt lại mật khẩu đã được gửi đến email của bạn.';

async function mockRecovery(page, options = {}) {
  const calls = [];
  let signedIn = false;
  await page.route('**/api/auth/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const data = request.postDataJSON();
    calls.push({ path, method: request.method(), data, headers: request.headers() });
    if (path === '/api/auth/csrf') {
      if (options.csrfFailure)
        return route.fulfill({ status: 403, json: { message: 'CSRF token thiếu hoặc không hợp lệ' } });
      return route.fulfill({
        status: 204,
        headers: { 'set-cookie': 'XSRF-TOKEN=recovery-csrf; Path=/; SameSite=Lax' },
      });
    }
    if (path === '/api/auth/forgot-password') {
      if (options.wait) await options.wait;
      if (options.networkFailure) return route.abort('failed');
      const status = options.status || 200;
      if (options.body !== undefined) return route.fulfill({ status, json: options.body });
      const deadline = await page.evaluate(() => new Date(Date.now() + 300000).toISOString());
      return route.fulfill({
        status,
        json: {
          message: otpMessage,
          email: data.email,
          expiresAt: deadline,
          resendAt: deadline,
        },
      });
    }
    if (path === '/api/auth/reset-password') {
      if (options.resetWait) await options.resetWait;
      if (!options.resetStatus && data.email === address) signedIn = false;
      return route.fulfill({
        status: options.resetStatus || 200,
        json: options.resetBody || { message: successMessage },
      });
    }
    if (path === '/api/auth/login') {
      signedIn = true;
      return route.fulfill({ status: 200, json: { message: 'Đăng nhập thành công.' } });
    }
    if (path === '/api/auth/me') {
      return route.fulfill({
        status: signedIn ? 200 : 401,
        json: signedIn
          ? {
              accountId: 4,
              userId: 4,
              email: address,
              role: 'CUSTOMER',
              fullName: 'Khách hàng',
              phone: null,
              avatarUrl: null,
            }
          : { message: 'Bạn cần đăng nhập.' },
      });
    }
    return route.fulfill({ status: 404, json: { message: 'API chưa có.' } });
  });
  return calls;
}

const resetCalls = (calls) => calls.filter((call) => call.path === '/api/auth/forgot-password');

test('password recovery validates email, sends real contract and returns to login with server message', async ({
  page,
}, testInfo) => {
  // Kiểm tra: xác thực email, gửi yêu cầu khôi phục và quay về đăng nhập.
  const calls = await mockRecovery(page);
  await page.goto('/dang-nhap');
  await page.getByRole('link', { name: 'Quên mật khẩu?', exact: true }).click();
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(page.getByRole('heading', { name: 'Quên mật khẩu', exact: true })).toBeVisible();
  await expect(page.locator('header,footer')).toHaveCount(0);
  const email = page.getByRole('textbox', { name: 'Địa chỉ Email', exact: true });
  const submit = page.getByRole('button', { name: 'Gửi mã OTP', exact: true });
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
  expect(resetCalls(calls)).toHaveLength(0);
  await email.fill('  MEMBER@NATFU.TEST  ');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await submit.click();
  await expect(page.locator('#recovery-otp')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(246, 244, 239)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('reset-form-mobile.png'), fullPage: true });
  await fillReset(page);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByRole('status')).toHaveText(successMessage);
  expect(calls.map((call) => call.path)).toEqual([
    '/api/auth/csrf',
    '/api/auth/forgot-password',
    '/api/auth/csrf',
    '/api/auth/reset-password',
  ]);
  expect(calls.find((call) => call.path === '/api/auth/reset-password').data).toEqual({
    email: address,
    otp: '012345',
    password: 'NewPassword123',
    confirmation: 'NewPassword123',
  });
  expect(resetCalls(calls)[0].data).toEqual({ email: address });
  expect(resetCalls(calls)[0].headers['x-xsrf-token']).toBe('recovery-csrf');
  await expect(page.locator('#login-email')).toHaveValue('');
  await expect(page.locator('#login-password')).toHaveValue('');
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.demo-user'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBeNull();
  await page.goto('/quen-mat-khau');
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(email).toHaveValue('');
  await email.fill('member@natfu.test');
  await page.reload();
  await expect(email).toHaveValue('');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

for (const [status, message] of [
  [404, 'Email chưa được đăng ký.'],
  [403, 'Tài khoản đã bị khóa.'],
  [403, 'Email chưa được xác thực. Vui lòng xác thực tài khoản trước khi yêu cầu cấp lại mật khẩu.'],
  [429, 'Bạn vừa yêu cầu mã OTP. Vui lòng chờ trước khi gửi lại.'],
  [503, 'Chưa thể gửi email OTP. Vui lòng thử lại sau.'],
]) {
  test(`recovery ${status} displays exact backend message: ${message}`, async ({ page }) => {
    // Kiểm tra: hiển thị đúng thông báo khôi phục mật khẩu từ BE.
    const calls = await mockRecovery(page, { status, body: { status, message, validationErrors: null } });
    await page.goto('/quen-mat-khau');
    await page.locator('#recovery-email').fill(address);
    await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText(message);
    await expect(page).toHaveURL(/\/quen-mat-khau$/);
    await expect(page.locator('#recovery-email')).toBeEnabled();
    await expect(page.locator('#recovery-email')).toHaveValue(address);
    await expect(page.getByRole('status')).toHaveCount(0);
    expect(resetCalls(calls)).toHaveLength(1);
    expect(calls.some((call) => call.path === '/api/auth/me')).toBe(false);
    await page.locator('#recovery-email').fill('other@natfu.test');
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
}

test('recovery field validation from backend marks email and clears on edit', async ({ page }) => {
  // Kiểm tra: gắn lỗi vào trường email và xóa lỗi khi chỉnh sửa.
  await mockRecovery(page, {
    status: 400,
    body: {
      message: 'Dữ liệu không hợp lệ.',
      validationErrors: { email: 'Email không hợp lệ.' },
    },
  });
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Email không hợp lệ.');
  await expect(page.locator('#recovery-email')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#recovery-email').fill('other@natfu.test');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('#recovery-email')).toHaveAttribute('aria-invalid', 'false');
});

test('recovery locks form and rejects duplicate submissions while sending', async ({ page }) => {
  // Kiểm tra: khóa form và chống gửi yêu cầu khôi phục lặp.
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockRecovery(page, { wait });
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.locator('#recovery-email')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Đang gửi yêu cầu...', exact: true })).toBeDisabled();
  await expect(page.getByRole('form', { name: 'Khôi phục mật khẩu' })).toHaveAttribute('aria-busy', 'true');
  await page.getByRole('form', { name: 'Khôi phục mật khẩu' }).evaluate((form) => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  await expect.poll(() => resetCalls(calls).length).toBe(1);
  release();
  await expect(page.getByRole('heading', { name: 'Đặt lại mật khẩu', exact: true })).toBeVisible();
});

test('recovery CSRF setup failure prevents changing password', async ({ page }) => {
  // Kiểm tra: không gửi yêu cầu khi lấy CSRF lỗi.
  const calls = await mockRecovery(page, { csrfFailure: true });
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('CSRF token thiếu hoặc không hợp lệ');
  expect(resetCalls(calls)).toHaveLength(0);
});

test('recovery network failure stays on form without claiming success', async ({ page }) => {
  // Kiểm tra: giữ form và không báo thành công khi mạng lỗi.
  await mockRecovery(page, { networkFailure: true });
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Không thể kết nối máy chủ. Vui lòng thử lại sau.');
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('incomplete recovery success response cannot fabricate successful reset', async ({ page }) => {
  // Kiểm tra: không tự tạo kết quả đặt lại từ phản hồi thiếu dữ liệu.
  await mockRecovery(page, { body: {} });
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Chưa nhận được thông tin OTP hợp lệ.');
  await expect(page).toHaveURL(/\/quen-mat-khau$/);
  await expect(page.getByRole('status')).toHaveCount(0);
});

for (const target of [address, 'other@natfu.test']) {
  test(`recovery clears only the affected cached account: ${target}`, async ({ page }) => {
    // Kiểm tra: chỉ xóa tài khoản lưu tạm tương ứng với email khôi phục.
    const calls = await mockRecovery(page);
    await page.goto('/quen-mat-khau');
    await page.getByRole('link', { name: 'Quay lại đăng nhập', exact: true }).click();
    await page.locator('#login-email').fill(address);
    await page.locator('#login-password').fill('Natfu@123');
    await page.locator('#view-login button[type="submit"]').click();
    await expect(page).toHaveURL(/\/home$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/quen-mat-khau$/);
    await page.locator('#recovery-email').fill(target);
    await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
    await fillReset(page);
    await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
    await expect(page).toHaveURL(/\/dang-nhap$/);
    await expect(page.getByRole('status')).toHaveText(successMessage);
    const meCalls = calls.filter((call) => call.path === '/api/auth/me').length;
    await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ', exact: true }).click();
    await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
    await expect(
      page.getByRole('menuitem', { name: target === address ? 'Đăng nhập' : 'Đăng xuất', exact: true }),
    ).toBeVisible();
    expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(meCalls);
  });
}

async function fillReset(page) {
  await page.locator('#recovery-otp').fill('012345');
  await page.locator('#recovery-password').fill('NewPassword123');
  await page.locator('#recovery-confirmation').fill('NewPassword123');
}

async function startReset(page) {
  await page.goto('/quen-mat-khau');
  await page.locator('#recovery-email').fill(address);
  await page.getByRole('button', { name: 'Gửi mã OTP', exact: true }).click();
  await expect(page.locator('#recovery-otp')).toBeVisible();
}

const passwordCalls = (calls) => calls.filter((call) => call.path === '/api/auth/reset-password');

test('OTP never auto-submits and passwords must match before API call', async ({ page }) => {
  // Kiểm tra: không tự gửi OTP và kiểm tra mật khẩu xác nhận trước API.
  const calls = await mockRecovery(page);
  await startReset(page);
  await fillReset(page);
  await page.locator('#recovery-confirmation').fill('Different123');
  expect(passwordCalls(calls)).toHaveLength(0);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Mật khẩu xác nhận không khớp.');
  expect(passwordCalls(calls)).toHaveLength(0);
  await page.locator('#recovery-confirmation').fill('NewPassword123');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test('reload preserves email and cooldown but never stores OTP or passwords', async ({ page }) => {
  // Kiểm tra: chỉ lưu email và thời gian chờ sau khi tải lại.
  const calls = await mockRecovery(page);
  await startReset(page);
  await fillReset(page);
  const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem('natfu-ticket.password-reset')));
  expect(Object.keys(saved).sort()).toEqual(['email', 'expiresAt', 'resendAt']);
  await page.reload();
  await expect(page.locator('#recovery-otp')).toHaveValue('');
  await expect(page.locator('#recovery-password')).toHaveValue('');
  await expect(page.getByRole('button', { name: /^Gửi lại mã/ })).toBeDisabled();
  expect(resetCalls(calls)).toHaveLength(1);
  expect(calls.some((call) => call.path === '/api/auth/me')).toBe(false);
});

test('expiry blocks reset and user can resend only after 300 seconds', async ({ page }) => {
  // Kiểm tra: chặn OTP hết hạn và cho gửi lại sau 300 giây.
  await page.clock.install();
  const calls = await mockRecovery(page);
  await startReset(page);
  await fillReset(page);
  await page.clock.fastForward(299000);
  await expect(page.getByRole('button', { name: /^Gửi lại mã/ })).toBeDisabled();
  expect(resetCalls(calls)).toHaveLength(1);
  await page.clock.fastForward(1000);
  await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true })).toBeDisabled();
  await expect(page.getByText('Mã OTP đã hết hạn. Vui lòng gửi lại mã.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await expect(page.locator('#recovery-otp')).toHaveValue('');
  await expect(page.getByRole('button', { name: /^Gửi lại mã/ })).toBeDisabled();
  expect(resetCalls(calls)).toHaveLength(2);
  expect(passwordCalls(calls)).toHaveLength(0);
});

for (const [status, message] of [
  [400, 'Mã OTP không chính xác.'],
  [400, 'Mã OTP không còn hiệu lực. Vui lòng yêu cầu mã mới.'],
  [429, 'Bạn đã nhập sai OTP 5 lần. Vui lòng yêu cầu mã mới.'],
]) {
  test(`reset shows exact OTP error: ${message}`, async ({ page }) => {
    // Kiểm tra: hiển thị đúng lỗi OTP khi đặt lại mật khẩu.
    await mockRecovery(page, { resetStatus: status, resetBody: { message } });
    await startReset(page);
    await fillReset(page);
    await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText(message);
    await expect(page).toHaveURL(/\/quen-mat-khau$/);
    if (status === 429) {
      await expect(page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true })).toBeDisabled();
      await page.locator('#recovery-password').fill('AnotherPassword123');
      await expect(page.getByRole('alert')).toHaveText(message);
    }
  });
}

test('reset prevents duplicate submissions', async ({ page }) => {
  // Kiểm tra: chống gửi đặt lại mật khẩu lặp.
  let release;
  const resetWait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockRecovery(page, { resetWait });
  await startReset(page);
  await fillReset(page);
  await page.getByRole('button', { name: 'Đặt lại mật khẩu', exact: true }).click();
  await expect(page.locator('#recovery-password')).toBeDisabled();
  await page.getByRole('form', { name: 'Khôi phục mật khẩu' }).evaluate((form) => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  await expect.poll(() => passwordCalls(calls).length).toBe(1);
  release();
  await expect(page).toHaveURL(/\/dang-nhap$/);
});
