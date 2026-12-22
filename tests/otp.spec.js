import { test, expect } from '@playwright/test';

const email = 'new.member@natfu.test';
const password = 'Phuc1234';
const storageKey = 'natfu-ticket.registration';
const slot = (page, index) => page.getByRole('textbox', { name: `Số OTP ${index}`, exact: true });

function successResponse(now = Date.now()) {
  return {
    message: 'Đăng ký thành công. Vui lòng kiểm tra email để xác thực.',
    email,
    expiresAt: new Date(now + 300000).toISOString(),
    resendAt: new Date(now + 60000).toISOString(),
  };
}

async function mockApi(
  page,
  {
    status = 201,
    body = successResponse(),
    csrfStatus = 204,
    csrfCookie = true,
    verifyStatus = 400,
    verifyBody = { message: 'Mã OTP không chính xác.' },
    verifyWait,
    resendStatus = 200,
    resendBody,
    resendWait,
  } = {},
) {
  const calls = [];
  await page.route('**/api/auth/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path === '/api/auth/me') {
      await route.fulfill({ status: 401, json: { message: 'Bạn cần đăng nhập.' } });
      return;
    }
    calls.push({ path, method: request.method(), headers: request.headers(), body: request.postDataJSON() });
    if (path === '/api/auth/csrf') {
      await route.fulfill({
        status: csrfStatus,
        headers: csrfCookie ? { 'set-cookie': 'XSRF-TOKEN=test-csrf-token; Path=/; SameSite=Lax' } : {},
        ...(csrfStatus !== 204 ? { json: { message: 'Chưa thể chuẩn bị yêu cầu.' } } : {}),
      });
    } else if (path === '/api/auth/register') {
      await route.fulfill({ status, json: body });
    } else if (path === '/api/auth/verify-otp') {
      if (verifyWait) await verifyWait;
      await route.fulfill({ status: verifyStatus, json: verifyBody });
    } else if (path === '/api/auth/resend-otp') {
      if (resendWait) await resendWait;
      const response = typeof resendBody === 'function' ? await resendBody() : resendBody;
      await route.fulfill({
        status: resendStatus,
        json: response || { ...successResponse(), message: 'Đã gửi lại mã OTP đến email của bạn.' },
      });
    } else {
      await route.fulfill({ status: 404, json: { message: 'Chức năng chưa sẵn sàng.' } });
    }
  });
  return calls;
}

async function fillRegistration(page) {
  await page.locator('#reg-name').fill('Nguyễn Minh Anh');
  await page.locator('#reg-email').fill(email);
  await page.locator('#reg-phone').fill('0912345678');
  await page.locator('#reg-password').fill(password);
  await page.locator('#reg-confirm-password').fill(password);
}

async function begin(page) {
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
}

async function paste(page, text) {
  await slot(page, 1).evaluate((input, value) => {
    const clipboard = new DataTransfer();
    clipboard.setData('text/plain', value);
    input.dispatchEvent(
      new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: clipboard }),
    );
  }, text);
}

test('registration sends the backend contract with CSRF and saves only returned email and deadlines', async ({
  page,
}) => {
  // Kiểm tra: gửi đúng dữ liệu đăng ký, CSRF và lưu hạn OTP từ BE.
  const response = successResponse();
  const calls = await mockApi(page, { body: response });
  await begin(page);
  expect(calls.map(({ path, method }) => `${method} ${path}`)).toEqual([
    'GET /api/auth/csrf',
    'POST /api/auth/register',
  ]);
  expect(calls[1].headers['x-xsrf-token']).toBe('test-csrf-token');
  expect(calls[1].body).toEqual({
    fullName: 'Nguyễn Minh Anh',
    email,
    phone: '0912345678',
    password,
    confirmation: password,
  });
  await expect(page.getByRole('status')).toContainText('Đăng ký thành công');
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  const browserState = await page.evaluate(
    (key) => ({
      saved: sessionStorage.getItem(key),
      storage: JSON.stringify({ ...sessionStorage, ...localStorage }),
      history: JSON.stringify(history.state),
    }),
    storageKey,
  );
  expect(JSON.parse(browserState.saved)).toEqual({
    email,
    expiresAt: Date.parse(response.expiresAt),
    resendAt: Date.parse(response.resendAt),
  });
  expect(browserState.storage).not.toContain(password);
  expect(browserState.history).not.toContain(password);
  expect(browserState.storage).not.toContain('confirmation');
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain('access_token');
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain('refresh_token');
});

test('registration validates required fields and password confirmation before calling the API', async ({
  page,
}) => {
  // Kiểm tra: xác thực trường bắt buộc và mật khẩu xác nhận trước khi gửi.
  const calls = await mockApi(page);
  await page.goto('/dang-nhap?tab=register');
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.locator('#reg-name')).toBeFocused();
  await fillRegistration(page);
  await page.locator('#reg-confirm-password').fill('Different123');
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('chưa khớp');
  expect(calls).toHaveLength(0);
});

test('password validation follows the report and enforces the BCrypt UTF-8 byte limit', async ({ page }) => {
  // Kiểm tra: áp dụng quy tắc mật khẩu và giới hạn byte BCrypt.
  const calls = await mockApi(page);
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  for (const invalid of ['abcdefgh1', 'ABCDEFGH1', 'Abcdefghi']) {
    await page.locator('#reg-password').fill(invalid);
    await page.locator('#reg-confirm-password').fill(invalid);
    await page.locator('#view-register button[type="submit"]').click();
    await expect(page.getByRole('alert')).toContainText('chữ hoa, chữ thường và số');
  }
  const tooLong = 'Aa1' + 'ế'.repeat(24);
  await page.locator('#reg-password').fill(tooLong);
  await page.locator('#reg-confirm-password').fill(tooLong);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('72 byte UTF-8');
  expect(calls).toHaveLength(0);
  await page.locator('#reg-password').fill(password);
  await page.locator('#reg-confirm-password').fill(password);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
});

test('duplicate email and field errors from ErrorResponse stay on the registration form', async ({
  page,
}) => {
  // Kiểm tra: hiển thị lỗi email trùng và lỗi trường từ BE.
  await mockApi(page, {
    status: 409,
    body: {
      status: 409,
      message: 'Email đã được đăng ký.',
      validationErrors: { email: 'Vui lòng dùng email khác.' },
    },
  });
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('Email đã được đăng ký.');
  await expect(page.getByRole('alert')).toContainText('Vui lòng dùng email khác.');
  await expect(page.locator('#reg-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page).toHaveURL(/\/dang-nhap\?tab=register$/);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull();
  await page.locator('#reg-email').fill('another@natfu.test');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('#reg-email')).toHaveAttribute('aria-invalid', 'false');
});

test('mail failure displays a generic message without navigating or creating a pending registration', async ({
  page,
}) => {
  // Kiểm tra: không chuyển bước khi gửi email đăng ký lỗi.
  await mockApi(page, {
    status: 503,
    body: { message: 'Chưa thể gửi email OTP. Vui lòng yêu cầu gửi lại sau 60 giây.' },
  });
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  await expect(page.locator('#view-register button[type="submit"]')).toBeEnabled();
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull();
});

test('submission is locked while waiting and repeated submit events do not create duplicate requests', async ({
  page,
}) => {
  // Kiểm tra: khóa form và chống gửi đăng ký lặp.
  let finish;
  const gate = new Promise((resolve) => {
    finish = resolve;
  });
  const calls = await mockApi(page);
  await page.route('**/api/auth/register', async (route) => {
    calls.push({ path: '/api/auth/register' });
    await gate;
    await route.fulfill({ status: 201, json: successResponse() });
  });
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('button', { name: 'Đang đăng ký...' })).toBeDisabled();
  await expect(page.locator('#reg-email')).toBeDisabled();
  await page
    .locator('#view-register form')
    .evaluate((form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  expect(calls.filter((call) => call.path === '/api/auth/register')).toHaveLength(1);
  finish();
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
});

test('CSRF setup failure prevents sending credentials to the registration endpoint', async ({ page }) => {
  // Kiểm tra: không gửi thông tin đăng ký khi lấy CSRF lỗi.
  const calls = await mockApi(page, { csrfStatus: 403 });
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  expect(calls.map((call) => call.path)).toEqual(['/api/auth/csrf']);
});

test('network failure is shown without treating registration as successful', async ({ page }) => {
  // Kiểm tra: không báo đăng ký thành công khi mạng lỗi.
  await page.route('**/api/auth/**', (route) => route.abort('connectionrefused'));
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  await expect(page).toHaveURL(/\/dang-nhap\?tab=register$/);
});

test('an incomplete success response cannot fabricate a local OTP session', async ({ page }) => {
  // Kiểm tra: không tự tạo phiên OTP khi phản hồi thiếu dữ liệu.
  await mockApi(page, { body: { email, message: 'Created' } });
  await page.goto('/dang-nhap?tab=register');
  await fillRegistration(page);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('Chưa nhận đủ thông tin đăng ký');
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull();
});

test('OTP uses server deadlines, checks every code with BE and never automatically resends', async ({
  page,
}) => {
  // Kiểm tra: dùng hạn OTP của BE và chỉ gửi lại theo thao tác.
  const start = new Date('2026-11-03T10:00:00Z');
  await page.clock.install({ time: start });
  const calls = await mockApi(page, {
    body: {
      ...successResponse(start.getTime()),
      expiresAt: new Date(start.getTime() + 90000).toISOString(),
    },
  });
  await begin(page);
  await expect(page.getByTestId('otp-expiry')).toHaveText(/^01:\d{2}$/);
  await expect(page.getByRole('button', { name: /Gửi lại mã sau/ })).toBeDisabled();
  await paste(page, 'Mã: 123456');
  for (const [index, digit] of [...'123456'].entries())
    await expect(slot(page, index + 1)).toHaveValue(digit);
  await expect(page.getByRole('alert')).toHaveText('Mã OTP không chính xác.');
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeEnabled();
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(1);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 10000).toISOString()));
  await page.clock.fastForward(60000);
  await expect(page.getByRole('button', { name: 'Gửi lại mã', exact: true })).toBeEnabled();
  expect(calls).toHaveLength(4);
  await page.clock.fastForward(30000);
  await expect(page.getByTestId('otp-expiry')).toHaveText('00:00');
  await expect(page.getByText('Mã OTP đã hết hạn.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeDisabled();
  await expect(page.getByText('Đã hoàn tất xác thực thử nghiệm')).toHaveCount(0);
});

test('reload preserves real pending metadata and direct visits ignore old demo sessions', async ({
  page,
}) => {
  // Kiểm tra: khôi phục phiên OTP thật sau tải lại và bỏ phiên demo.
  await mockApi(page);
  await begin(page);
  const initial = await page.evaluate((key) => sessionStorage.getItem(key), storageKey);
  await slot(page, 1).fill('12');
  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  for (const input of await page.getByRole('textbox').all()) await expect(input).toHaveValue('');
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBe(initial);
  await page.evaluate((key) => {
    sessionStorage.removeItem(key);
    sessionStorage.setItem(
      'natfu-ticket.registration-demo',
      JSON.stringify({
        mode: 'demo',
        email: 'demo@natfu.test',
        expiresAt: Date.now() + 300000,
        resendAt: Date.now() + 60000,
      }),
    );
    history.replaceState(null, '', location.pathname);
  }, storageKey);
  await page.goto('/xac-thuc-otp');
  await expect(page.getByRole('status')).toContainText('đăng ký tài khoản trước');
  await expect(page.getByTestId('otp-expiry')).toHaveCount(0);
  await expect(slot(page, 1)).toBeDisabled();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBeNull();
});

test('registration and the pending OTP page fit mobile and desktop widths', async ({ page }) => {
  // Kiểm tra: bố cục đăng ký và OTP trên máy tính và màn hình nhỏ.
  await mockApi(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await begin(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('header, footer')).toHaveCount(0);
  }
});

test('registration displays the exact approved email and spam-folder instruction', async ({ page }) => {
  // Kiểm tra: hiển thị hướng dẫn nhận OTP và kiểm tra thư rác.
  await page.goto('/dang-nhap?tab=register');
  await expect(
    page.getByText(
      'Bạn sẽ nhập mã OTP được gửi đến email đăng ký để xác thực tài khoản (kiểm tra mục Thư rác).',
      { exact: true },
    ),
  ).toBeVisible();
});

test('the sixth digit verifies automatically once, locks submission and returns to login on success', async ({
  page,
}) => {
  // Kiểm tra: xác minh một lần khi nhập đủ sáu số.
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockApi(page, {
    verifyStatus: 200,
    verifyBody: { message: 'Xác thực email thành công. Vui lòng đăng nhập.' },
    verifyWait: gate,
  });
  await begin(page);
  await slot(page, 1).focus();
  await page.keyboard.type('48291');
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(0);
  await page.keyboard.type('3');
  await expect(page.getByRole('button', { name: 'Đang xác thực...', exact: true })).toBeDisabled();
  await expect(slot(page, 1)).toBeDisabled();
  await page
    .getByRole('form', { name: 'Xác thực OTP' })
    .evaluate((form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  await expect.poll(() => calls.filter((call) => call.path === '/api/auth/verify-otp').length).toBe(1);
  const verification = calls.find((call) => call.path === '/api/auth/verify-otp');
  expect(verification.body).toEqual({ email, otp: '482913' });
  expect(verification.headers['x-xsrf-token']).toBe('test-csrf-token');
  release();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByRole('status')).toContainText('Xác thực email thành công');
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBeNull();
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain('482913');
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain('access_token');
  expect((await page.context().cookies()).map((cookie) => cookie.name)).not.toContain('refresh_token');
});

test('pasting six digits verifies once and a rejected code does not loop on timer updates', async ({
  page,
}) => {
  // Kiểm tra: dán mã OTP một lần và không tự lặp lại mã bị từ chối.
  const calls = await mockApi(page);
  await begin(page);
  await paste(page, 'Mã OTP: 482913');
  await expect(page.getByRole('alert')).toContainText('OTP không chính xác');
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeEnabled();
  await expect(slot(page, 6)).toBeEnabled();
  await page.clock.install();
  await page.clock.fastForward(3000);
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(1);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).not.toBeNull();
});

test('editing a rejected complete code automatically verifies the new code', async ({ page }) => {
  // Kiểm tra: xác minh lại sau khi sửa mã đã nhập sai.
  await mockApi(page);
  const submitted = [];
  await page.route('**/api/auth/verify-otp', async (route) => {
    const request = route.request().postDataJSON();
    submitted.push(request.otp);
    await route.fulfill(
      request.otp === '482914'
        ? { status: 200, json: { message: 'Xác thực email thành công. Vui lòng đăng nhập.' } }
        : { status: 400, json: { message: 'OTP không chính xác.' } },
    );
  });
  await begin(page);
  await paste(page, '482913');
  await expect(page.getByRole('alert')).toContainText('OTP không chính xác');
  await slot(page, 6).fill('4');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  expect(submitted).toEqual(['482913', '482914']);
});

test('after a failed automatic attempt the user can manually retry the same code', async ({ page }) => {
  // Kiểm tra: cho phép thử lại thủ công sau lần tự xác minh thất bại.
  await mockApi(page);
  let attempts = 0;
  await page.route('**/api/auth/verify-otp', async (route) => {
    attempts++;
    await route.fulfill(
      attempts === 1
        ? { status: 503, json: { message: 'Vui lòng thử lại.' } }
        : { status: 200, json: { message: 'Xác thực email thành công. Vui lòng đăng nhập.' } },
    );
  });
  await begin(page);
  await paste(page, '482913');
  await expect(page.getByRole('alert')).toContainText('Đã xảy ra lỗi');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  expect(attempts).toBe(2);
});

test('expired pending codes are not submitted automatically', async ({ page }) => {
  // Kiểm tra: không tự gửi mã OTP đã hết hạn.
  const calls = await mockApi(page);
  await page.goto('/');
  await page.evaluate(
    ({ key, address }) => {
      sessionStorage.setItem(
        key,
        JSON.stringify({
          email: address,
          expiresAt: Date.now() - 1000,
          resendAt: Date.now() - 60000,
        }),
      );
    },
    { key: storageKey, address: email },
  );
  await page.goto('/xac-thuc-otp');
  await paste(page, '482913');
  await expect(page.getByRole('alert')).toContainText('Mã OTP đã hết hạn');
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeDisabled();
  expect(calls).toHaveLength(0);
});

test('an incomplete verification response keeps the pending session and unlocks retry', async ({ page }) => {
  // Kiểm tra: giữ phiên và cho thử lại khi phản hồi xác minh thiếu.
  await mockApi(page, { verifyStatus: 200, verifyBody: {} });
  await begin(page);
  await paste(page, '482913');
  await expect(page.getByRole('alert')).toContainText('Chưa nhận được kết quả xác thực');
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeEnabled();
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).not.toBeNull();
});

for (const scenario of [
  { name: 'attempt limit', status: 429, message: 'Bạn đã nhập sai OTP 5 lần. Vui lòng yêu cầu mã mới.' },
  { name: 'expired code', status: 400, message: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.' },
]) {
  test(`verification displays the exact backend message for ${scenario.name}`, async ({ page }) => {
    // Kiểm tra: hiển thị đúng thông báo lỗi OTP từ BE.
    const calls = await mockApi(page, {
      verifyStatus: scenario.status,
      verifyBody: { message: scenario.message },
    });
    await begin(page);
    await paste(page, '482913');
    await expect(page.getByRole('alert')).toHaveText(scenario.status >= 500 ? 'Đã xảy ra lỗi' : scenario.message);
    expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(1);
    expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).not.toBeNull();
  });
}

test('resend waits sixty seconds and only sends on click, then resets digits and deadlines', async ({
  page,
}) => {
  // Kiểm tra: chỉ gửi lại sau 60 giây và reset mã theo hạn mới.
  const start = new Date('2026-11-03T10:00:00Z');
  await page.clock.install({ time: start });
  const calls = await mockApi(page, {
    body: successResponse(start.getTime()),
    resendBody: async () => ({
      ...successResponse(await page.evaluate(() => Date.now())),
      message: 'Đã gửi lại mã OTP đến email của bạn.',
    }),
  });
  await begin(page);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 10000).toISOString()));
  await slot(page, 1).fill('12');
  await expect(page.getByRole('button', { name: /Gửi lại mã sau/ })).toBeDisabled();
  expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(0);
  await page.clock.fastForward(60000);
  await expect(page.getByRole('button', { name: 'Gửi lại mã', exact: true })).toBeEnabled();
  expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(0);
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Đã gửi lại mã OTP đến email của bạn.');
  const resendCalls = calls.filter((call) => call.path === '/api/auth/resend-otp');
  expect(resendCalls).toHaveLength(1);
  expect(resendCalls[0].body).toEqual({ email });
  expect(resendCalls[0].headers['x-xsrf-token']).toBe('test-csrf-token');
  for (const input of await page.getByRole('textbox').all()) await expect(input).toHaveValue('');
  await expect(slot(page, 1)).toBeFocused();
  await expect(page.getByTestId('otp-expiry')).toHaveText('05:00');
  await expect(page.getByRole('button', { name: 'Gửi lại mã sau 60s', exact: true })).toBeDisabled();
  const saved = await page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), storageKey);
  expect(saved.expiresAt - saved.resendAt).toBe(240000);
  expect(saved.resendAt).toBeGreaterThan(start.getTime() + 60000);
});

test('resending after an invalid full code clears it without automatically verifying the old code again', async ({
  page,
}) => {
  // Kiểm tra: xóa mã sai khi gửi lại và không tự xác minh mã cũ.
  const calls = await mockApi(page, {
    body: { ...successResponse(), resendAt: new Date(Date.now() - 1000).toISOString() },
  });
  await begin(page);
  await paste(page, '482913');
  await expect(page.getByRole('alert')).toHaveText('Mã OTP không chính xác.');
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Đã gửi lại mã OTP đến email của bạn.');
  await expect(page.getByRole('alert')).toHaveCount(0);
  for (const input of await page.getByRole('textbox').all()) await expect(input).toHaveValue('');
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(1);
  expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(1);
  const saved = await page.evaluate((key) => sessionStorage.getItem(key), storageKey);
  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBe(saved);
  await expect(page.getByRole('button', { name: /Gửi lại mã sau/ })).toBeDisabled();
});

test('resend locks both actions while sending and rejects duplicate clicks', async ({ page }) => {
  // Kiểm tra: khóa thao tác và chống gửi lại OTP lặp.
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockApi(page, {
    body: { ...successResponse(), resendAt: new Date(Date.now() - 1000).toISOString() },
    resendWait: gate,
  });
  await begin(page);
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  const busyButton = page.getByRole('button', { name: 'Đang gửi lại mã...', exact: true });
  await expect(busyButton).toBeDisabled();
  await expect(slot(page, 1)).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true })).toBeDisabled();
  await busyButton.evaluate((button) => button.dispatchEvent(new MouseEvent('click', { bubbles: true })));
  await expect.poll(() => calls.filter((call) => call.path === '/api/auth/resend-otp').length).toBe(1);
  release();
  await expect(page.getByRole('status')).toHaveText('Đã gửi lại mã OTP đến email của bạn.');
  await expect(slot(page, 1)).toBeEnabled();
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(0);
});

for (const scenario of [
  { name: 'cooldown', status: 429, message: 'Vui lòng chờ đủ 60 giây kể từ lần gửi trước.' },
  {
    name: 'mail failure',
    status: 503,
    message: 'Chưa thể gửi email OTP. Vui lòng yêu cầu gửi lại sau 60 giây.',
  },
]) {
  test(`resend displays ${scenario.name} without replacing pending metadata or typed digits`, async ({
    page,
  }) => {
    // Kiểm tra: giữ dữ liệu và mã đang nhập khi gửi lại OTP lỗi.
    const calls = await mockApi(page, {
      body: { ...successResponse(), resendAt: new Date(Date.now() - 1000).toISOString() },
      resendStatus: scenario.status,
      resendBody: { message: scenario.message },
    });
    await begin(page);
    const saved = await page.evaluate((key) => sessionStorage.getItem(key), storageKey);
    await slot(page, 1).fill('12');
    await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
    await expect(page.getByRole('alert')).toHaveText(scenario.status >= 500 ? 'Đã xảy ra lỗi' : scenario.message);
    await expect(slot(page, 1)).toHaveValue('1');
    await expect(slot(page, 2)).toHaveValue('2');
    expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBe(saved);
    expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(1);
    await expect(page.getByRole('status')).not.toContainText('Đã gửi lại');
  });
}

test('an incomplete resend response cannot invent fresh OTP deadlines', async ({ page }) => {
  // Kiểm tra: không tự tạo hạn OTP mới từ phản hồi thiếu dữ liệu.
  await mockApi(page, {
    body: { ...successResponse(), resendAt: new Date(Date.now() - 1000).toISOString() },
    resendBody: { email },
  });
  await begin(page);
  const saved = await page.evaluate((key) => sessionStorage.getItem(key), storageKey);
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Chưa nhận đủ thông tin mã mới');
  expect(await page.evaluate((key) => sessionStorage.getItem(key), storageKey)).toBe(saved);
  await expect(page.getByRole('status')).not.toContainText('Đã gửi lại');
});
