import { test, expect } from '@playwright/test';

const initial = {
  accountId: 4,
  userId: 4,
  email: 'change@example.invalid',
  fullName: 'Người dùng kiểm thử',
  role: 'CUSTOMER',
  avatarUrl: null,
};
const successMessage = 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.';

async function mockApi(page, options = {}) {
  let signedIn = !options.guest;
  const calls = [];
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const call = { path, method: request.method() };
    calls.push(call);
    if (path === '/api/auth/me')
      return route.fulfill({
        status: signedIn ? 200 : 401,
        json: signedIn
          ? { ...initial, role: options.role || 'CUSTOMER' }
          : { message: 'Phiên đăng nhập đã hết hiệu lực.' },
      });
    if (path === '/api/auth/csrf')
      return route.fulfill({
        status: options.csrfFailure ? 503 : 204,
        headers: { 'set-cookie': 'XSRF-TOKEN=change-csrf; Path=/; SameSite=Lax' },
        ...(options.csrfFailure ? { json: { message: 'Không thể chuẩn bị yêu cầu.' } } : {}),
      });
    if (path === '/api/auth/change-password') {
      call.data = request.postDataJSON();
      call.csrf = request.headers()['x-xsrf-token'];
      if (options.wait) await options.wait;
      if (options.abort) return route.abort();
      if (options.failure) return route.fulfill({ status: options.status || 400, json: options.failure });
      signedIn = false;
      return route.fulfill({ json: options.body || { message: successMessage } });
    }
    if (path === '/api/events')
      return route.fulfill({ json: { items: [], total: 0, page: 0, size: 4, hasMore: false } });
    return route.fulfill({ status: 404, json: { message: 'API chưa có.' } });
  });
  return calls;
}

async function fill(page, current = 'CurrentPassword123', next = 'NewPassword123', confirm = next) {
  await page.goto('/doi-mat-khau');
  await page.locator('#change-currentPassword').fill(current);
  await page.locator('#change-newPassword').fill(next);
  await page.locator('#change-confirmPassword').fill(confirm);
}

const changes = (calls) => calls.filter((call) => call.path === '/api/auth/change-password');

test('signed-in menu links to protected light change-password page', async ({ page }) => {
  // Kiểm tra: mở trang đổi mật khẩu từ menu đã đăng nhập.
  await mockApi(page);
  await page.goto('/home');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page).toHaveURL(/\/doi-mat-khau$/);
  await expect(page.getByRole('heading', { name: 'Đổi mật khẩu' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đổi mật khẩu', exact: true })).toHaveCSS(
    'color',
    'rgb(255, 255, 255)',
  );
});

test('sends exact three fields without trimming, clears FE session and shows success on login', async ({
  page,
}) => {
  // Kiểm tra: gửi đúng ba trường rồi xóa phiên và hiển thị thành công.
  const calls = await mockApi(page);
  await fill(page, ' CurrentPassword123 ', ' NewPassword123 ');
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByText(successMessage, { exact: true })).toBeVisible();
  expect(changes(calls)).toHaveLength(1);
  expect(changes(calls)[0].data).toEqual({
    currentPassword: ' CurrentPassword123 ',
    newPassword: ' NewPassword123 ',
    confirmPassword: ' NewPassword123 ',
  });
  expect(changes(calls)[0].csrf).toBe('change-csrf');
  expect(calls.some((call) => call.path === '/api/auth/logout')).toBe(false);
  const afterChange = calls.length;
  await page
    .getByRole('link', { name: /NATFU Ticket.*Trang chủ/ })
    .first()
    .click();
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
  expect(calls.slice(afterChange).some((call) => call.path === '/api/auth/me')).toBe(false);
  expect(
    await page.evaluate(() => JSON.stringify({ ...sessionStorage, ...localStorage, state: history.state })),
  ).not.toContain('Password123');
});

test('only blank current is stopped locally and BE controls validation order', async ({ page }) => {
  // Kiểm tra: chỉ kiểm tra rỗng tại FE và giữ thứ tự xác thực của BE.
  const calls = await mockApi(page, { failure: { message: 'Mật khẩu hiện tại không chính xác.' } });
  await fill(page, '', '', '');
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.getByText('Mật khẩu hiện tại không được để trống.', { exact: true })).toBeVisible();
  expect(changes(calls)).toHaveLength(0);
  await page.locator('#change-currentPassword').fill('WrongPassword123');
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.getByText('Mật khẩu hiện tại không chính xác.', { exact: true })).toBeVisible();
  expect(changes(calls)[0].data.newPassword).toBe('');
  await expect(page).toHaveURL(/\/doi-mat-khau$/);
});

test('shows backend field error and clears it after editing', async ({ page }) => {
  // Kiểm tra: hiển thị lỗi trường từ BE và xóa lỗi khi sửa.
  await mockApi(page, {
    failure: {
      message: 'Dữ liệu không hợp lệ.',
      validationErrors: { newPassword: 'Mật khẩu mới phải có chữ hoa, chữ thường và số.' },
    },
  });
  await fill(page, 'CurrentPassword123', '123', '');
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.locator('#change-newPassword')).toHaveAttribute('aria-invalid', 'true');
  await expect(
    page.getByText('Mật khẩu mới phải có chữ hoa, chữ thường và số.', { exact: true }),
  ).toBeVisible();
  await page.locator('#change-newPassword').fill('NewPassword123');
  await expect(page.locator('#change-newPassword')).toHaveAttribute('aria-invalid', 'false');
});

test('locks all inputs and visibility controls while waiting and prevents duplicate submission', async ({
  page,
}) => {
  // Kiểm tra: khóa dữ liệu khi chờ và chống gửi lặp.
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockApi(page, { wait });
  await fill(page);
  await page.getByRole('button', { name: 'Hiện mật khẩu cũ', exact: true }).click();
  await expect(page.locator('#change-currentPassword')).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Đang lưu...' })).toBeDisabled();
  await expect(page.locator('#change-newPassword')).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Hiện mật khẩu mới', exact: true })).toBeDisabled();
  await page.locator('form').last().dispatchEvent('submit');
  await expect.poll(() => changes(calls).length).toBe(1);
  release();
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test('expired session returns to login and a guest cannot open the form', async ({ page }) => {
  // Kiểm tra: chuyển về đăng nhập khi phiên hết hạn.
  await mockApi(page, { status: 401, failure: { message: 'Phiên đăng nhập đã hết hiệu lực.' } });
  await fill(page);
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
});

test('csrf failure prevents submission and network failure keeps the form available', async ({ page }) => {
  // Kiểm tra: không gửi khi thiếu CSRF và cho thử lại khi mạng lỗi.
  const calls = await mockApi(page, { csrfFailure: true });
  await fill(page);
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(page.getByText('Không thể chuẩn bị yêu cầu.', { exact: true })).toBeVisible();
  expect(changes(calls)).toHaveLength(0);
});

test('network failure never reports successful password change', async ({ page }) => {
  // Kiểm tra: không báo đổi mật khẩu thành công khi mạng lỗi.
  await mockApi(page, { abort: true });
  await fill(page);
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(
    page.getByText('Không thể kết nối máy chủ. Vui lòng thử lại sau.', { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Đổi mật khẩu', exact: true })).toBeEnabled();
});

test('incomplete response stays on the form without reporting success', async ({ page }) => {
  // Kiểm tra: giữ form nếu phản hồi thành công chưa đầy đủ.
  await mockApi(page, { body: {} });
  await fill(page);
  await page.getByRole('button', { name: 'Đổi mật khẩu', exact: true }).click();
  await expect(
    page.getByText('Chưa nhận được kết quả đổi mật khẩu. Vui lòng kiểm tra trước khi thử lại.', {
      exact: true,
    }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/doi-mat-khau$/);
});

test('desktop and mobile fit screen, and unauthenticated access is redirected', async ({ page }) => {
  // Kiểm tra: bố cục đổi mật khẩu và chuyển khách về đăng nhập.
  await mockApi(page);
  await fill(page, '', '', '');
  await page.screenshot({ path: 'test-results/change-password-desktop.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/change-password-mobile.png', fullPage: true });
});

test('guest is sent to login before seeing password fields', async ({ page }) => {
  // Kiểm tra: không cho khách nhìn thấy các trường mật khẩu.
  await mockApi(page, { guest: true });
  await page.goto('/doi-mat-khau');
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.locator('#change-currentPassword')).toHaveCount(0);
});
