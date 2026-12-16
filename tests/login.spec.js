import { test, expect } from '@playwright/test';

const email = 'member@natfu.test';
const password = 'Natfu@123';
const profile = (role = 'CUSTOMER') => ({
  accountId: 4,
  userId: 8,
  email,
  role,
  fullName: 'Nguyễn Minh Anh',
  phone: null,
  avatarUrl: null,
});
const otpResponse = () => ({
  message: 'Đã gửi lại mã OTP đến email của bạn.',
  email,
  expiresAt: new Date(Date.now() + 300000).toISOString(),
  resendAt: new Date(Date.now() + 60000).toISOString(),
});

async function mockAuth(page, options = {}) {
  let signedIn = options.signedIn || false;
  const calls = [];
  await page.route('**/api/auth/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    calls.push({ path, method: request.method(), data: request.postDataJSON(), headers: request.headers() });
    if (path === '/api/auth/csrf') {
      return route.fulfill({
        status: 204,
        headers: { 'set-cookie': 'XSRF-TOKEN=login-csrf; Path=/; SameSite=Lax' },
      });
    }
    if (path === '/api/auth/me') {
      if (options.meWait) await options.meWait;
      return route.fulfill({
        status: signedIn ? options.meStatus || 200 : 401,
        json: signedIn
          ? options.meBody || profile(options.role)
          : { message: 'Phiên đăng nhập không còn hợp lệ.' },
      });
    }
    if (path === '/api/auth/login') {
      if (options.loginWait) await options.loginWait;
      const status = options.loginStatus || 200;
      if (status === 200) signedIn = true;
      return route.fulfill({
        status,
        json: options.loginBody || (status === 202 ? otpResponse() : { message: 'Đăng nhập thành công.' }),
      });
    }
    if (path === '/api/auth/verify-otp') {
      return route.fulfill({
        status: 200,
        json: { message: 'Xác thực email thành công. Vui lòng đăng nhập.' },
      });
    }
    if (path === '/api/auth/logout') {
      if (options.logoutWait) await options.logoutWait;
      const status = options.logoutStatus || 204;
      if (status === 204) signedIn = false;
      return route.fulfill({
        status,
        ...(status === 204 ? {} : { json: { message: 'Chưa thể đăng xuất.' } }),
      });
    }
    return route.fulfill({ status: 404, json: { message: 'API chưa có.' } });
  });
  return calls;
}

for (const refreshStatus of [204, 401]) {
  test('session restore handles refresh status ' + refreshStatus, async ({ page }) => {
    // Kiểm tra: dùng refresh token khi access token hết hạn và quay lại đăng nhập nếu phiên bị thu hồi.
    const calls = await mockAuth(page);
    let authenticated = false;
    await page.route('**/api/auth/me', (route) => authenticated
      ? route.fulfill({ json: profile() })
      : route.fulfill({ status: 401, headers: { 'X-Auth-Session-Required': 'true' }, json: {} }));
    let refreshCount = 0;
    await page.route('**/api/auth/refresh', (route) => {
      refreshCount += 1;
      expect(route.request().method()).toBe('POST');
      expect(route.request().headers()['x-xsrf-token']).toBe('login-csrf');
      authenticated = refreshStatus === 204;
      return route.fulfill({ status: refreshStatus });
    });
    await page.goto('/ve-cua-toi');
    if (refreshStatus === 204) {
      await expect(page).toHaveURL(/ve-cua-toi/);
      await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
      await expect(page.getByRole('menu', { name: 'Menu tài khoản' })).toContainText(profile().fullName);
    } else {
      await expect(page).toHaveURL(/dang-nhap/);
    }
    expect(refreshCount).toBe(1);
    expect(calls.filter((call) => call.path === '/api/auth/csrf')).toHaveLength(1);
  });
}

async function fillLogin(page, address = email) {
  await page.goto('/dang-nhap', { waitUntil: 'domcontentloaded' });
  await page.locator('#login-email').fill(address);
  await page.locator('#login-password').fill(password);
}

async function submit(page) {
  await page.locator('#view-login button[type="submit"]').click();
}

for (const role of ['CUSTOMER', 'ORGANIZER', 'ADMIN']) {
  test(`${role} logs in to home and only sees its own role menu`, async ({ page }) => {
    // Kiểm tra: đăng nhập và hiển thị menu đúng vai trò.
    const calls = await mockAuth(page, { role });
    await fillLogin(page, '  MEMBER@NATFU.TEST  ');
    expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(0);
    await submit(page);
    await expect(page).toHaveURL(/\/home$/);
    await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
    await expect(page.getByRole('menuitem', { name: 'Đăng xuất', exact: true })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Quản lý sự kiện', exact: true })).toHaveCount(
      role === 'ORGANIZER' ? 1 : 0,
    );
    await expect(page.getByRole('menuitem', { name: 'Quản trị', exact: true })).toHaveCount(
      role === 'ADMIN' ? 1 : 0,
    );
    const login = calls.filter((call) => call.path === '/api/auth/login');
    expect(login).toHaveLength(1);
    expect(login[0].data).toEqual({ email, password });
    expect(login[0].headers['x-xsrf-token']).toBe('login-csrf');
    const loginIndex = calls.indexOf(login[0]);
    expect(calls.slice(loginIndex + 1).some((call) => call.path === '/api/auth/me')).toBe(true);
    expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(1);
    const stored = await page.evaluate(() =>
      JSON.stringify({ ...sessionStorage, ...localStorage, history: history.state }),
    );
    expect(stored).not.toContain(password);
    expect(stored).not.toContain('accessToken');
    if (role !== 'CUSTOMER') {
      await page
        .getByRole('menuitem', { name: role === 'ADMIN' ? 'Quản trị' : 'Quản lý sự kiện', exact: true })
        .click();
      await expect(page).toHaveURL(new RegExp(role === 'ADMIN' ? '/tong-quan-admin$' : '/tong-quan-btc$'));
      await expect(page.locator('aside')).toBeVisible();
    }
  });
}

test('authentication pages never restore me on open or reload', async ({ page }) => {
  // Kiểm tra: không tự phục hồi phiên khi mở hoặc tải lại trang xác thực.
  const calls = await mockAuth(page, { signedIn: true });
  for (const route of [
    '/dang-nhap',
    '/dang-nhap?tab=register',
    '/quen-mat-khau',
    '/xac-thuc-otp',
    '/dang-nhap/',
  ]) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toBeVisible();
    expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(0);
  }
});

test('leaving an authentication page restores session once and reuses it during navigation', async ({
  page,
}) => {
  // Kiểm tra: chỉ phục hồi phiên một lần khi rời trang xác thực.
  const calls = await mockAuth(page, { signedIn: true });
  await page.route('**/api/users/tickets?**', (route) =>
    route.fulfill({ json: { items: [], total: 0, page: 0, size: 4, hasMore: false } }),
  );
  await page.goto('/dang-nhap');
  await expect(page.locator('#login-email')).toBeVisible();
  expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(0);
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ', exact: true }).click();
  const trigger = page.getByRole('button', { name: 'Tài khoản', exact: true });
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await expect(page.getByRole('menuitem', { name: 'Đăng xuất', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(1);
  await page.locator('header a[data-path="ve-cua-toi"]').click();
  await expect(page).toHaveURL(/\/ve-cua-toi$/);
  await expect(page.getByText('Chưa có vé phù hợp.', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ', exact: true }).first().click();
  await expect(page).toHaveURL(/\/$/);
  expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(1);
});

test('unverified login uses returned OTP metadata once, verifies and returns to login', async ({ page }) => {
  // Kiểm tra: xác minh OTP cho tài khoản chưa xác minh trước khi đăng nhập.
  const calls = await mockAuth(page, { loginStatus: 202 });
  await fillLogin(page);
  await submit(page);
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  const pending = await page.evaluate(() => JSON.parse(sessionStorage.getItem('natfu-ticket.registration')));
  expect(Object.keys(pending).sort()).toEqual(['email', 'expiresAt', 'resendAt']);
  expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(0);
  await page.getByRole('textbox', { name: 'Số OTP 1', exact: true }).evaluate((input) => {
    const clipboard = new DataTransfer();
    clipboard.setData('text/plain', '012345');
    input.dispatchEvent(
      new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: clipboard }),
    );
  });
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByRole('status')).toContainText('Xác thực email thành công');
  expect(calls.filter((call) => call.path === '/api/auth/verify-otp')).toHaveLength(1);
});

for (const [status, message] of [
  [401, 'Email hoặc mật khẩu không chính xác.'],
  [403, 'Tài khoản đã bị khóa.'],
  [429, 'Vui lòng chờ đủ 60 giây kể từ lần gửi trước.'],
  [503, 'Chưa thể gửi email OTP.'],
]) {
  test(`login ${status} displays a user-facing message and leaves form available`, async ({ page }) => {
    // Kiểm tra: giữ lỗi nghiệp vụ và ẩn lỗi máy chủ khi đăng nhập.
    const calls = await mockAuth(page, { loginStatus: status, loginBody: { message } });
    await fillLogin(page);
    await submit(page);
    await expect(page.getByRole('alert')).toHaveText(status >= 500 ? 'Đã xảy ra lỗi' : message);
    await expect(page).toHaveURL(/\/dang-nhap$/);
    await expect(page.locator('#login-password')).toBeEnabled();
    expect(calls.filter((call) => call.path === '/api/auth/resend-otp')).toHaveLength(0);
  });
}

test('login blocks duplicate submissions and tabs while request is pending', async ({ page }) => {
  // Kiểm tra: chống gửi đăng nhập lặp và chuyển tab khi đang chờ.
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockAuth(page, { loginWait: wait });
  await fillLogin(page);
  await submit(page);
  await expect(page.locator('#login-email')).toBeDisabled();
  await expect(page.locator('#login-password')).toBeDisabled();
  await expect(page.locator('#tab-btn-register')).toBeDisabled();
  await page.locator('#view-login form').evaluate((form) => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
  expect(calls.filter((call) => call.path === '/api/auth/login')).toHaveLength(1);
  release();
  await expect(page).toHaveURL(/\/home$/);
});

test('login cannot create frontend session when subsequent me fails', async ({ page }) => {
  // Kiểm tra: không tạo phiên FE nếu bước lấy tài khoản thất bại.
  await mockAuth(page, { meStatus: 401, meBody: { message: 'Phiên đăng nhập không còn hợp lệ.' } });
  await fillLogin(page);
  await submit(page);
  await expect(page.getByRole('alert')).toHaveText('Phiên đăng nhập không còn hợp lệ.');
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test('incomplete 202 response does not create pending OTP session', async ({ page }) => {
  // Kiểm tra: không tạo phiên OTP từ phản hồi thiếu dữ liệu.
  await mockAuth(page, { loginStatus: 202, loginBody: { email, message: 'Thiếu thời hạn' } });
  await fillLogin(page);
  await submit(page);
  await expect(page.getByRole('alert')).toContainText('Chưa nhận đủ thông tin');
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration'))).toBeNull();
});

test('reload restores account through me and ignores former demo session', async ({ page }) => {
  // Kiểm tra: phục hồi tài khoản qua API phiên và bỏ dữ liệu demo cũ.
  const calls = await mockAuth(page, { signedIn: true, role: 'ORGANIZER' });
  await page.addInitScript(() =>
    sessionStorage.setItem(
      'natfu-ticket.demo-user',
      JSON.stringify({ mode: 'demo', email: 'fake@natfu.test' }),
    ),
  );
  await page.goto('/home');
  await page.reload();
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Quản lý sự kiện', exact: true })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.demo-user'))).toBeNull();
  expect(calls.filter((call) => call.path === '/api/auth/me').length).toBeGreaterThanOrEqual(2);
});

test('guest and customer cannot enter organizer or admin routes directly', async ({ page }) => {
  // Kiểm tra: chặn khách và CUSTOMER vào trang quản trị hoặc ban tổ chức.
  await mockAuth(page);
  await page.goto('/tong-quan-admin');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await page.goto('/tong-quan-btc');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await page.unrouteAll({ behavior: 'wait' });
  await mockAuth(page, { signedIn: true });
  for (const path of [
    '/tong-quan-admin',
    '/yeu-cau-su-kien',
    '/giao-dich-he-thong',
    '/tong-quan-btc',
    '/quan-ly-nguoi-dung',
    '/cau-hinh-he-thong',
    '/quan-ly-banner',
    '/bao-cao-doanh-thu',
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/home$/);
  }
});

test('organizer and admin cannot enter each other workspace', async ({ page }) => {
  // Kiểm tra: chặn truy cập chéo giữa các vai trò.
  await mockAuth(page, { signedIn: true, role: 'ORGANIZER' });
  await page.goto('/tong-quan-admin');
  await expect(page).toHaveURL(/\/home$/);
  await page.unrouteAll({ behavior: 'wait' });
  await mockAuth(page, { signedIn: true, role: 'ADMIN' });
  await page.goto('/tong-quan-btc');
  await expect(page).toHaveURL(/\/home$/);
});

test('logout calls backend with CSRF and session remains gone after reload', async ({ page }) => {
  // Kiểm tra: gọi đăng xuất có CSRF và không khôi phục phiên khi tải lại.
  const calls = await mockAuth(page, { signedIn: true });
  await page.goto('/home');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đăng xuất', exact: true }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
  const logout = calls.filter((call) => call.path === '/api/auth/logout');
  expect(logout).toHaveLength(1);
  expect(logout[0].headers['x-xsrf-token']).toBe('login-csrf');
});

test('logout failure keeps authenticated menu and reports error', async ({ page }) => {
  // Kiểm tra: giữ menu đã đăng nhập khi đăng xuất lỗi.
  await mockAuth(page, { signedIn: true, role: 'ADMIN', logoutStatus: 503 });
  await page.goto('/home');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đăng xuất', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveText('Đã xảy ra lỗi');
  await expect(page.getByRole('menuitem', { name: 'Quản trị', exact: true })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Đăng xuất', exact: true })).toBeEnabled();
});

test('role menus preserve arrow keys, Home, End and Escape navigation', async ({ page }) => {
  // Kiểm tra: điều khiển menu vai trò bằng bàn phím.
  for (const role of ['CUSTOMER', 'ORGANIZER', 'ADMIN']) {
    await mockAuth(page, { signedIn: true, role });
    await page.goto('/home');
    const trigger = page.getByRole('button', { name: 'Tài khoản', exact: true });
    await expect(trigger).toBeEnabled();
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Thông tin cá nhân', exact: true })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('menuitem', { name: 'Đăng xuất', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(
      page.getByRole('menuitem', {
        name: role === 'ADMIN' ? 'Quản trị' : role === 'ORGANIZER' ? 'Quản lý sự kiện' : 'Vé của tôi',
        exact: true,
      }),
    ).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('menuitem', { name: 'Thông tin cá nhân', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.unrouteAll({ behavior: 'wait' });
  }
});

test('logout blocks duplicate requests while keeping menu available', async ({ page }) => {
  // Kiểm tra: chống gửi yêu cầu đăng xuất lặp.
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockAuth(page, { signedIn: true, logoutWait: wait });
  await page.goto('/home');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đăng xuất', exact: true }).click();
  const button = page.getByRole('menuitem', { name: 'Đang đăng xuất...', exact: true });
  await expect(button).toBeDisabled();
  await button.dispatchEvent('click');
  await expect.poll(() => calls.filter((call) => call.path === '/api/auth/logout').length).toBe(1);
  release();
  await expect(page.getByRole('menu')).toHaveCount(0);
});
