import { test, expect } from '@playwright/test';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==',
  'base64',
);
const initial = {
  userId: 4,
  email: 'profile@example.invalid',
  fullName: 'Nguyễn Văn An',
  phone: '0912345678',
  dateOfBirth: '2000-05-20',
  gender: 'MALE',
  avatarUrl: '/test-avatar/old.png',
};

async function mockProfile(page, options = {}) {
  let saved = { ...initial };
  const calls = [];
  await page.route('**/test-avatar/**', (route) => route.fulfill({ contentType: 'image/png', body: png }));
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const call = { path, method: request.method() };
    calls.push(call);
    if (path === '/api/auth/me')
      return route.fulfill({
        status: options.guest ? 401 : 200,
        json: options.guest ? { message: 'Cần đăng nhập.' } : { ...saved, accountId: 4, role: 'CUSTOMER' },
      });
    if (path === '/api/auth/csrf')
      return route.fulfill({
        status: 204,
        headers: { 'set-cookie': 'XSRF-TOKEN=profile-csrf; Path=/; SameSite=Lax' },
      });
    if (path === '/api/users/me' && request.method() === 'GET') return route.fulfill({ json: saved });
    if (path === '/api/users/me' && request.method() === 'PATCH') {
      const multipart = await new Response(request.postDataBuffer(), {
        headers: { 'content-type': request.headers()['content-type'] },
      }).formData();
      call.profile = JSON.parse(await multipart.get('profile').text());
      call.avatar = multipart.get('avatar');
      call.csrf = request.headers()['x-xsrf-token'];
      if (options.wait) await options.wait;
      if (options.failure)
        return route.fulfill({
          status: 400,
          json: {
            message: 'Dữ liệu không hợp lệ.',
            validationErrors: { fullName: 'Tên không hợp lệ từ BE.' },
          },
        });
      saved = {
        ...saved,
        ...call.profile,
        phone: call.profile.phone?.replace(/^\+84/, '0') || null,
        avatarUrl: call.avatar ? '/test-avatar/new.png' : call.profile.removeAvatar ? null : saved.avatarUrl,
      };
      return route.fulfill({ json: saved });
    }
    if (path === '/api/events')
      return route.fulfill({ json: { items: [], total: 0, page: 0, size: 4, hasMore: false } });
    return route.fulfill({ status: 404, json: { message: 'API chưa có.' } });
  });
  return calls;
}

const patches = (calls) => calls.filter((call) => call.method === 'PATCH');

test('account menu opens standalone profile, old tickets no longer contain profile tab', async ({ page }) => {
  // Kiểm tra: mở hồ sơ riêng từ menu tài khoản.
  await mockProfile(page);
  await page.goto('/ve-cua-toi');
  await expect(
    page
      .getByRole('navigation', { name: 'Điều hướng tài khoản' })
      .getByRole('button', { name: 'Thông tin cá nhân' }),
  ).toHaveCount(0);
  await expect(page.getByText('Nguyễn Thị Mai Anh', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Thông tin cá nhân' }).click();
  await expect(page).toHaveURL(/\/thong-tin-ca-nhan$/);
  await expect(page.getByRole('heading', { name: 'Thông tin cá nhân' })).toBeVisible();
  await expect(page.getByLabel('Email', { exact: true })).toBeDisabled();
  await expect(page.getByRole('combobox', { name: 'Giới tính' })).toHaveValue('MALE');
  await expect(page.getByRole('button', { name: 'Hủy thay đổi' })).toHaveCount(0);
});

test('saves full form as multipart with csrf and synchronizes header without another me request', async ({
  page,
}) => {
  // Kiểm tra: gửi multipart có CSRF và cập nhật tên ở header.
  const calls = await mockProfile(page);
  await page.goto('/thong-tin-ca-nhan');
  await expect(page.getByLabel('Họ và tên')).toBeVisible();
  const initialMeCalls = calls.filter((call) => call.path === '/api/auth/me').length;
  await page.getByLabel('Họ và tên').fill('Tên vừa cập nhật');
  await page.getByLabel('Số điện thoại').fill('+84912345678');
  await page.getByRole('combobox', { name: 'Giới tính' }).selectOption('FEMALE');
  await page.getByLabel('Ngày sinh').fill('');
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.');
  expect(patches(calls)).toHaveLength(1);
  expect(patches(calls)[0].profile).toEqual({
    fullName: 'Tên vừa cập nhật',
    phone: '+84912345678',
    dateOfBirth: null,
    gender: 'FEMALE',
    removeAvatar: false,
  });
  expect(patches(calls)[0].csrf).toBe('profile-csrf');
  expect(patches(calls)[0].avatar).toBeNull();
  expect(calls.filter((call) => call.path === '/api/auth/me')).toHaveLength(initialMeCalls);
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menu')).toContainText('Tên vừa cập nhật');
});

test('new avatar is previewed locally and only uploaded once on save, with fields locked', async ({
  page,
}) => {
  // Kiểm tra: chỉ upload avatar khi lưu và khóa thao tác khi chờ.
  let release;
  const wait = new Promise((resolve) => {
    release = resolve;
  });
  const calls = await mockProfile(page, { wait });
  await page.goto('/thong-tin-ca-nhan');
  await page
    .getByLabel('Chọn ảnh đại diện', { exact: true })
    .setInputFiles({ name: 'portrait.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('main img').first()).toHaveAttribute('src', /^blob:/);
  expect(patches(calls)).toHaveLength(0);
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Đang cập nhật...' })).toBeDisabled();
  await expect(page.getByLabel('Họ và tên')).toBeDisabled();
  await expect.poll(() => patches(calls).length).toBe(1);
  release();
  await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.');
  expect(patches(calls)[0].avatar.name).toBe('portrait.png');
  await expect(page.locator('[data-customer-header] img')).toHaveAttribute('src', '/test-avatar/new.png');
});

test('deletion is staged until save and selecting another image cancels deletion', async ({ page }) => {
  // Kiểm tra: chờ lưu mới xóa ảnh và ưu tiên ảnh thay thế.
  const calls = await mockProfile(page);
  await page.goto('/thong-tin-ca-nhan');
  await page.getByRole('button', { name: 'Xóa ảnh đại diện' }).click();
  await expect(page.locator('main img')).toHaveCount(0);
  await expect(page.locator('[data-customer-header] img')).toHaveAttribute('src', '/test-avatar/old.png');
  expect(patches(calls)).toHaveLength(0);
  await page
    .getByLabel('Chọn ảnh đại diện', { exact: true })
    .setInputFiles({ name: 'replacement.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.');
  expect(patches(calls)[0].profile.removeAvatar).toBe(false);
  await page.getByRole('button', { name: 'Xóa ảnh đại diện' }).click();
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Cập nhật hồ sơ thành công.');
  expect(patches(calls)[1].profile.removeAvatar).toBe(true);
  await expect(page.locator('[data-customer-header] img')).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('Họ và tên')).toBeVisible();
  await expect(page.locator('main img')).toHaveCount(0);
  await page.screenshot({ path: 'test-results/profile-desktop-default-avatar.png', fullPage: true });
});

test('validates phone birthday and image size before calling update API', async ({ page }) => {
  // Kiểm tra: xác thực điện thoại, ngày sinh và kích thước ảnh.
  const calls = await mockProfile(page);
  await page.goto('/thong-tin-ca-nhan');
  await page.getByLabel('Số điện thoại').fill('091234567890123');
  await page.getByLabel('Ngày sinh').fill('2099-01-01');
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByRole('alert')).toHaveCount(2);
  expect(patches(calls)).toHaveLength(0);
  await page
    .getByLabel('Chọn ảnh đại diện', { exact: true })
    .setInputFiles({ name: 'huge.png', mimeType: 'image/png', buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  await expect(page.getByText('Ảnh đại diện không được vượt quá 5 MB.')).toBeVisible();
  expect(patches(calls)).toHaveLength(0);
});

test('server validation failure retains edits and keeps saved header unchanged', async ({ page }) => {
  // Kiểm tra: giữ dữ liệu đang sửa khi BE từ chối.
  await mockProfile(page, { failure: true });
  await page.goto('/thong-tin-ca-nhan');
  await page.getByLabel('Họ và tên').fill('Tên chưa lưu');
  await page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true }).click();
  await expect(page.getByText('Tên không hợp lệ từ BE.')).toBeVisible();
  await expect(page.getByLabel('Họ và tên')).toHaveValue('Tên chưa lưu');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menu')).toContainText(initial.fullName);
});

test('mobile layout fits screen and signed-out visitors are sent to login', async ({ page }) => {
  // Kiểm tra: hiển thị hồ sơ trên màn hình nhỏ và chuyển khách về đăng nhập.
  await page.setViewportSize({ width: 390, height: 844 });
  await mockProfile(page);
  await page.goto('/thong-tin-ca-nhan');
  await expect(page.getByLabel('Họ và tên')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Cập nhật hồ sơ', exact: true })).toHaveCSS('color', 'rgb(255, 255, 255)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'test-results/profile-mobile.png', fullPage: true });
});

test('profile route requires authentication', async ({ page }) => {
  // Kiểm tra: bắt buộc đăng nhập để xem hồ sơ.
  await mockProfile(page, { guest: true });
  await page.goto('/thong-tin-ca-nhan');
  await expect(page).toHaveURL(/\/dang-nhap$/);
});
