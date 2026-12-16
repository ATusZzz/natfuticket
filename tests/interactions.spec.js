import { test, expect } from '@playwright/test';
import { mockCustomer, buyer, ticket } from './fixtures/customer.js';
test('login and registration keep password visibility independent', async ({ page }) => {
  // Kiểm tra: bật tắt mật khẩu độc lập giữa đăng nhập và đăng ký.
  await mockCustomer(page, { guest: true });
  await page.goto('/dang-nhap');
  await page.locator('#login-password').fill('test-password');
  await page.locator('#view-login').getByRole('button', { name: 'Ẩn hoặc hiện mật khẩu' }).click();
  await expect(page.locator('#login-password')).toHaveAttribute('type', 'text');
  await page.locator('#tab-btn-register').click();
  await expect(page.locator('#view-register')).toBeVisible();
  await expect(page.locator('#reg-password')).toHaveAttribute('type', 'password');
  await page.locator('#tab-btn-login').click();
  await expect(page.locator('#login-password')).toHaveValue('test-password');
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).click();
  await expect(page).toHaveURL(/\/$/);
});
test('legacy QR URL opens purchased tickets without sample wallet controls', async ({ page }) => {
  // Kiểm tra: chuyển đường dẫn QR cũ về vé đã mua.
  await mockCustomer(page);
  await page.goto('/ticket-qr');
  await expect(page).toHaveURL(/\/ve-cua-toi\?tab=tickets$/);
  await expect(page.getByRole('heading', { name: 'NATFU Live Concert' })).toBeVisible();
  await expect(page.locator('#btn-wallet,#btn-share,#btn-print')).toHaveCount(0);
});
test('ticket search and status call the API and show empty results', async ({ page }) => {
  // Kiểm tra: gửi bộ lọc vé tới API và hiển thị kết quả rỗng.
  const calls = await mockCustomer(page);
  await page.goto('/ve-cua-toi');
  await expect(page.getByRole('heading', { name: 'NATFU Live Concert' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Tìm vé', exact: true }).fill('khong-co-ve');
  await expect(page.getByText('Chưa có vé phù hợp.')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Phân trang vé' })).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Tìm vé', exact: true }).fill('');
  await page.getByRole('group', { name: 'Trạng thái vé' }).getByRole('button', { name: 'Đã sử dụng' }).click();
  await expect
    .poll(() => calls.some((c) => c.path === '/api/users/tickets' && c.query.includes('status=USED')))
    .toBe(true);
});
test('an expired session clears the account menu and redirects to login', async ({ page }) => {
  // Kiểm tra: phiên hết hạn khi đang xem vé sẽ xóa thông tin tài khoản và đưa về đăng nhập.
  await mockCustomer(page);
  let expired = false;
  await page.route('**/api/auth/me', (route) =>
    expired ? route.fulfill({ status: 401, json: {} }) : route.fulfill({ json: buyer }),
  );
  await page.route('**/api/auth/login', (route) => {
    expired = false;
    return route.fulfill({ json: { message: 'Đăng nhập thành công' } });
  });
  await page.route('**/api/users/tickets?**', (route) =>
    expired
      ? route.fulfill({ status: 401, json: { message: 'Bạn cần đăng nhập hoặc phiên đăng nhập đã hết hiệu lực' } })
      : route.fallback(),
  );
  await page.goto('/ve-cua-toi?tab=tickets');
  await expect(page.getByRole('article')).toBeVisible();
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menu', { name: 'Menu tài khoản' })).toContainText(buyer.fullName);
  expired = true;
  await page.getByRole('group', { name: 'Trạng thái vé' }).getByRole('button', { name: 'Đã sử dụng' }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByText(buyer.fullName, { exact: true })).toHaveCount(0);
  await expect(page.getByRole('article')).toHaveCount(0);
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).click();
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem')).toHaveCount(1);
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
  await page.goBack();
  await page.locator('#login-email').fill(buyer.email);
  await page.locator('#login-password').fill('Demo@123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/ve-cua-toi\?tab=tickets$/);
  await expect(page.getByRole('article')).toBeVisible();
});

test('a 401 for one request keeps an active account session', async ({ page }) => {
  // Kiểm tra: lỗi 401 của một API không đăng xuất nếu phiên vẫn hợp lệ.
  await mockCustomer(page);
  await page.route('**/api/users/tickets?**', (route) =>
    new URL(route.request().url()).searchParams.get('status') === 'USED'
      ? route.fulfill({ status: 401, json: { message: 'Chưa thể xem vé đã sử dụng.' } })
      : route.fallback(),
  );
  await page.goto('/ve-cua-toi?tab=tickets');
  await expect(page.getByRole('article')).toBeVisible();
  const checkedSession = page.waitForResponse((response) => new URL(response.url()).pathname === '/api/auth/me');
  await page.getByRole('group', { name: 'Trạng thái vé' }).getByRole('button', { name: 'Đã sử dụng' }).click();
  expect((await checkedSession).status()).toBe(200);
  await expect(page.getByRole('alert')).toContainText('Chưa thể xem vé đã sử dụng.');
  await expect(page).toHaveURL(/\/ve-cua-toi\?tab=tickets$/);
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menu', { name: 'Menu tài khoản' })).toContainText(buyer.fullName);
});
for (const width of [1440, 390]) {
  test(`ticket pagination stays in place when the last page has one card at ${width}px`, async ({ page }) => {
    // Kiểm tra: bộ đếm trạng thái và vị trí phân trang khi số thẻ thay đổi.
    await page.setViewportSize({ width, height: 900 });
    await mockCustomer(page);
    const records = Array.from({ length: 5 }, (_, index) => ({
      ...ticket, ticketCode: `NFT-PAGE-${index + 1}`,
    }));
    await page.route('**/api/users/tickets?**', (route) => {
      const params = new URL(route.request().url()).searchParams;
      const pageIndex = Number(params.get('page'));
      const size = Number(params.get('size'));
      return route.fulfill({ json: {
        items: records.slice(pageIndex * size, (pageIndex + 1) * size),
        total: records.length, page: pageIndex, size, hasMore: pageIndex === 0,
        statusCounts: { VALID: 5, USED: 2, CANCELLED: 1, EXPIRED: 2 },
      } });
    });
    await page.goto('/ve-cua-toi');
    const filters = page.getByRole('group', { name: 'Trạng thái vé' });
    await expect(filters.getByRole('button', { name: 'Còn hiệu lực (5)' })).toHaveAttribute('aria-pressed', 'true');
    await expect(filters.getByRole('button', { name: 'Đã hủy / Hết hạn (3)' })).toBeVisible();
    await expect(filters.getByRole('button', { name: 'Tất cả (10)' })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(4);
    const nav = page.getByRole('navigation', { name: 'Phân trang vé' });
    const first = await nav.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    await nav.getByRole('button', { name: 'Trang 2', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(nav.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
    const last = await nav.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    expect(Math.abs(first - last)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
for (const width of [1440, 390]) {
  test(`owned ticket shows detail and short-lived QR then closes on Escape at ${width}px`, async ({ page }) => {
    // Kiểm tra: bố cục chi tiết vé, mã QR có hạn và trả focus sau khi đóng.
    await page.setViewportSize({ width, height: 900 });
    await mockCustomer(page);
    const longCode = 'NFT' + 'ABC123'.repeat(10);
    await page.route('**/api/users/tickets/NFT-TEST', (route) => route.fulfill({ json: {
      ticket: { ...ticket, ticketCode: longCode }, holderEmail: buyer.email, holderPhone: buyer.phone,
    } }));
    await page.route('**/api/users/tickets/' + longCode + '/qr', (route) => route.fulfill({ json: {
      token: 'signed-test-ticket-token',
      expiresAt: new Date(Date.now() + 60000).toISOString(),
      serverTime: new Date().toISOString(),
    } }));
    await page.goto('/ve-cua-toi');
    const opener = page.getByRole('button', { name: 'Xem vé', exact: true }).first();
    await opener.click();
    const modal = page.getByRole('dialog');
    const qrPanel = modal.getByRole('region', { name: 'Quét mã check-in' });
    await expect(modal).toContainText(longCode);
    await expect(qrPanel.getByRole('button', { name: 'Sao chép mã vé ' + longCode })).toBeVisible();
    expect(await qrPanel.evaluate((panel) => panel.scrollWidth)).toBeLessThanOrEqual(await qrPanel.evaluate((panel) => panel.clientWidth));
    await expect(modal).toContainText(buyer.email);
    await expect(modal).toContainText(buyer.phone);
    await expect(qrPanel.getByLabel('Mã QR vé có thời hạn')).toBeVisible();
    await expect(qrPanel.getByRole('timer')).toContainText(/Mã thay đổi sau \d+ giây/);
    const box = await modal.boundingBox();
    expect(Math.abs(box.y + box.height / 2 - 450)).toBeLessThan(2);
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(2);
    const [qrBox, titleBox, holderBox] = await Promise.all([
      qrPanel.boundingBox(),
      modal.getByRole('heading', { name: ticket.eventTitle }).boundingBox(),
      modal.getByRole('region', { name: 'Người giữ vé' }).boundingBox(),
    ]);
    if (width === 1440) {
      expect(titleBox.x + titleBox.width).toBeLessThan(qrBox.x);
    } else {
      expect(titleBox.y + titleBox.height).toBeLessThan(qrBox.y);
      expect(qrBox.y + qrBox.height).toBeLessThan(holderBox.y);
    }
    expect(await modal.evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(opener).toBeFocused();
  });
}
test('QR failure displays error without fabricating a QR', async ({ page }) => {
  // Kiểm tra: hiển thị lỗi QR mà không tự tạo mã thay thế.
  await mockCustomer(page, { qrError: true });
  await page.goto('/ve-cua-toi');
  await page
    .getByRole('button', { name: /Xem.*vé/ })
    .first()
    .click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Vé không còn hiệu lực.');
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toHaveCount(0);
});
test('guest cannot read purchased tickets', async ({ page }) => {
  // Kiểm tra: không cho khách xem vé đã mua.
  await mockCustomer(page, { guest: true });
  await page.goto('/ve-cua-toi');
  await expect(page).toHaveURL(/\/dang-nhap/);
  await expect(page.getByText('NFT-TEST')).toHaveCount(0);
});
test('staff cannot open customer ticket management', async ({ page }) => {
  // Kiểm tra: không cho STAFF truy cập trang vé của CUSTOMER.
  await mockCustomer(page, { role: 'STAFF' });
  await page.goto('/ve-cua-toi');
  await expect(page).toHaveURL(/\/home$/);
  await expect(page.getByRole('heading', { name: 'NATFU Live Concert' })).toHaveCount(0);
  await expect(page.getByText('NFT-TEST')).toHaveCount(0);
});
test('guest account menu offers only login', async ({ page }) => {
  // Kiểm tra: chỉ hiện mục đăng nhập trong menu khách.
  await mockCustomer(page, { guest: true });
  await page.goto('/');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem')).toHaveCount(1);
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
});
test('navigation replaces the ticket screen theme instead of accumulating styles', async ({ page }) => {
  // Kiểm tra: thay theme đúng khi chuyển từ trang vé về trang chủ.
  await mockCustomer(page);
  await page.goto('/ve-cua-toi');
  await expect(page.locator('style[data-screen]')).toHaveAttribute('data-screen', 've_cua_toi');
  await page.getByRole('link', { name: 'Trang chủ', exact: true }).first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('style[data-screen]')).toHaveCount(1);
  await expect(page.locator('style[data-screen]')).toHaveAttribute('data-screen', 'trang_chu');
});


test('QR refreshes after sixty seconds and stops when dialog closes', async ({ page }) => {
  // Kiểm tra: đổi QR sau 60 giây và dừng lấy mã khi đóng popup.
  await page.clock.install({ time: new Date('2026-12-11T00:00:00Z') });
  await mockCustomer(page);
  let calls = 0;
  await page.route('**/api/users/tickets/NFT-TEST/qr', async (route) => {
    calls++;
    const now = await page.evaluate(() => Date.now());
    await route.fulfill({
      json: {
        token: 'signed-token-' + calls,
        serverTime: new Date(now).toISOString(),
        expiresAt: new Date(now + 60000).toISOString(),
      },
    });
  });
  await page.goto('/ve-cua-toi');
  await page.getByRole('button', { name: 'Xem vé', exact: true }).click();
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 10000).toISOString()));
  const before = calls;
  await page.clock.runFor(61000);
  await expect.poll(() => calls).toBe(before + 1);
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toBeVisible();
  await page.getByRole('button', { name: 'Đóng chi tiết vé', exact: true }).click();
  const closed = calls;
  await page.clock.runFor(61000);
  expect(calls).toBe(closed);
});

test('expired QR disappears when replacement request fails', async ({ page }) => {
  // Kiểm tra: QR hết hạn bị ẩn khi mất mạng và không dùng lại mã cũ.
  await page.clock.install({ time: new Date('2026-12-11T00:00:00Z') });
  await mockCustomer(page);
  let calls = 0;
  await page.route('**/api/users/tickets/NFT-TEST/qr', async (route) => {
    if (++calls > 1) return route.fulfill({ status: 503, json: { message: 'Chưa tải được QR mới.' } });
    const now = await page.evaluate(() => Date.now());
    return route.fulfill({ json: { token: 'first-signed-token', serverTime: new Date(now).toISOString(), expiresAt: new Date(now + 60000).toISOString() } });
  });
  await page.goto('/ve-cua-toi');
  await page.getByRole('button', { name: 'Xem vé', exact: true }).click();
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toBeVisible();
  await page.clock.runFor(61000);
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('Đã xảy ra lỗi');
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toHaveCount(0);
});

test('QR countdown uses server offset instead of trusting buyer clock', async ({ page }) => {
  // Kiểm tra: đồng hồ người mua lệch vẫn đếm đúng thời hạn QR từ máy chủ.
  await page.clock.install({ time: new Date('2026-12-11T00:00:00Z') });
  await mockCustomer(page);
  await page.route('**/api/users/tickets/NFT-TEST/qr', (route) => route.fulfill({ json: {
    token: 'server-offset-signed-token', serverTime: '2026-12-11T03:00:00Z', expiresAt: '2026-12-11T03:01:00Z',
  } }));
  await page.goto('/ve-cua-toi');
  await page.getByRole('button', { name: 'Xem vé', exact: true }).click();
  await expect(page.getByLabel('Mã QR vé có thời hạn')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('timer')).toContainText(/Mã thay đổi sau (59|60) giây/);
});
