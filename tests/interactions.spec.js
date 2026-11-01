import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

test.beforeEach(async ({ page }) => {
  page.on('dialog', (dialog) => dialog.dismiss());
});

test('event details contain centered information and direct users to ticket selection in Checkout', async ({
  page,
}) => {
  await page.goto('/chi-tiet-su-kien');
  await expect(page.locator('#btn-share, #btn-bookmark, #ticket-tiers-section')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Bảo mật thanh toán 100%');
  await expect(page.locator('main h1')).toHaveCSS('text-align', 'center');
  await page.getByRole('link', { name: 'Chọn vé trong demo', exact: true }).click();
  await expect(page).toHaveURL(/\/thanh-toan\?event=anh-trai$/);
  await expect(page.locator('header a[data-path="ve-cua-toi"]')).not.toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#total-price-display')).toHaveText('0đ (0 vé)');
  const increase = page.getByRole('button', { name: 'Tăng số lượng GA Standing', exact: true });
  const decrease = page.getByRole('button', { name: 'Giảm số lượng GA Standing', exact: true });
  await expect(decrease).toBeDisabled();
  for (let index = 0; index < 8; index++) await increase.click();
  await expect(page.locator('#qty-ga')).toHaveText('8');
  await expect(increase).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Chọn vé GA Standing', exact: true })).toBeDisabled();
  for (let index = 0; index < 8; index++) await decrease.click();
  await expect(page.locator('#qty-ga')).toHaveText('0');
  await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('ít nhất 1 vé');
  await page.getByRole('button', { name: 'Chọn vé Fanzone VIP', exact: true }).click();
  await expect(page.locator('#total-price-display')).toHaveText('1.800.000đ (1 vé)');
  await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Thông tin khách hàng', exact: true })).toBeVisible();
});
test('login and register tabs, both password visibility controls', async ({ page }) => {
  await fs.mkdir('docs/verification/customization', { recursive: true });
  await page.goto('/dang-nhap');
  await expect(page.locator('header, footer')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('NATFU Ticket');
  await expect(page.locator('main img')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(
    /VéViệt|Cần hỗ trợ sự cố vé|Bảo mật SSL|Nhận vé điện tử tức thì|Hỗ trợ sự kiện 24\/7|Độ mạnh mật khẩu|Tôi đồng ý|Google|Facebook|Hoặc đăng nhập với|Đặt vé thần tốc/,
  );
  await expect(page.locator('#view-login')).toBeVisible();
  for (const input of await page.locator('main input:not([type="checkbox"])').all())
    await expect(input).toHaveValue('');
  await expect(page.locator('#view-login').getByRole('checkbox')).not.toBeChecked();
  await expect(page.locator('#view-register')).not.toContainText('Email hợp lệ');
  await page.locator('#login-password').fill('test-password');
  await page.locator('#view-login').getByRole('button', { name: 'Ẩn hoặc hiện mật khẩu' }).click();
  await expect(page.locator('#login-password')).toHaveAttribute('type', 'text');
  await page.locator('#tab-btn-register').click();
  await expect(page.locator('#view-register')).toBeVisible();
  await expect(page.locator('#view-login')).toBeHidden();
  await page.locator('#view-register').getByRole('button', { name: 'Ẩn hoặc hiện mật khẩu' }).click();
  await expect(page.locator('#reg-password')).toHaveAttribute('type', 'text');
  await page.locator('#tab-btn-login').click();
  await expect(page.locator('#view-login')).toBeVisible();
  await expect(page.locator('#login-password')).toHaveValue('test-password');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#login-password').fill('');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const view of ['login', 'register']) {
      await page.locator(`#tab-btn-${view}`).click();
      const form = page.locator(`#view-${view}`);
      await expect(form).toBeVisible();
      if (view === 'register') await expect(form.getByRole('checkbox')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const logo = await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).boundingBox();
      expect(Math.abs(logo.x + logo.width / 2 - width / 2)).toBeLessThan(1);
      await page.screenshot({
        path: `docs/verification/customization/auth-${view}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      });
    }
  }
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).click();
  await expect(page).toHaveURL('http://127.0.0.1:5173/');
});

test('checkout selects tickets, validates customer information and reviews a VNPay-only order', async ({
  page,
}) => {
  await page.goto('/thanh-toan');
  await expect(page.getByRole('button', { name: 'Bước 3: Thanh toán', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Tăng số lượng GA Standing', exact: true }).click();
  await page.getByRole('button', { name: 'Tăng số lượng GA Standing', exact: true }).click();
  await page.getByRole('button', { name: 'Chọn vé Fanzone VIP', exact: true }).click();
  await expect(page.getByTestId('checkout-total')).toHaveText('3.460.000đ');
  await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
  const name = page.getByRole('textbox', { name: 'Họ và tên', exact: true });
  const email = page.getByRole('textbox', { name: 'Email nhận vé', exact: true });
  const phone = page.getByRole('textbox', { name: 'Số điện thoại', exact: true });
  await expect(name).toHaveValue('');
  await expect(email).toHaveValue('');
  await expect(phone).toHaveValue('');
  await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
  await expect(name).toBeFocused();
  await name.fill('Nguyễn Minh Anh');
  await email.fill('buyer@natfu.test');
  await phone.fill('abc');
  await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('số điện thoại hợp lệ');
  await phone.fill('0912345678');
  await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
  await expect(page.getByTestId('vnpay-method')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bước 3: Thanh toán', exact: true })).toHaveAttribute(
    'aria-current',
    'step',
  );
  await expect(page.locator('main')).not.toContainText(/MoMo|ZaloPay|ShopeePay|VISA|Mastercard/);
  await expect(page.locator('#input-card-number, #card-form-container, #countdown-display')).toHaveCount(0);
  await page.getByRole('button', { name: 'Sửa thông tin', exact: true }).click();
  await expect(name).toHaveValue('Nguyễn Minh Anh');
  await expect(email).toHaveValue('buyer@natfu.test');
  await page.getByRole('button', { name: 'Quay lại chọn vé', exact: true }).click();
  await page.getByRole('button', { name: 'Giảm số lượng Fanzone VIP', exact: true }).click();
  await expect(page.getByTestId('checkout-total')).toHaveText('1.640.000đ');
  await page.getByRole('button', { name: 'Tiếp tục đặt vé', exact: true }).click();
  await page.getByRole('button', { name: 'Tiếp tục thanh toán', exact: true }).click();
  await page.getByRole('button', { name: 'Thanh toán qua VNPay', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('chưa khả dụng');
  await expect(page.locator('main')).not.toContainText('Thanh toán thành công');
  await expect(page).toHaveURL(/\/thanh-toan$/);
});
test('ticket states and sample ticket details open and close', async ({ page }) => {
  await page.goto('/ve-cua-toi');
  await page.getByRole('tab').nth(1).click();
  await expect(page.getByRole('tab').nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab').nth(0)).toHaveAttribute('aria-selected', 'false');
  await page
    .getByRole('button', { name: 'Xem chi tiết vé mẫu', exact: true })
    .first()
    .click();
  await expect(page.locator('#ticket-qr-modal')).toBeVisible();
  await expect(page.getByRole('dialog')).toContainText('Mã QR chưa được cấp');
  await page.locator('#ticket-qr-modal button').first().click();
  await expect(page.locator('#ticket-qr-modal')).toBeHidden();
});

test('my tickets search filters demo records and shows an honest empty state', async ({ page }) => {
  await page.goto('/ve-cua-toi');
  const search = page.getByRole('searchbox', { name: 'Tìm vé theo mã, sự kiện, loại vé hoặc người tham dự' });
  await search.fill('Hà Anh Tuấn');
  await expect(page.getByRole('heading', { name: 'Hà Anh Tuấn · Sketch A Rose Tour' })).toBeVisible();
  await expect(page.locator('#ticket-list article')).toHaveCount(1);
  await search.fill('khong-co-ve-nay');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy vé phù hợp' })).toBeVisible();
  await page.getByRole('button', { name: 'Xem tất cả vé', exact: true }).click();
  await expect(page.locator('#ticket-list article')).toHaveCount(5);
});

test('banner drawer, edit values, filtering, file upload and feedback', async ({ page }) => {
  await page.goto('/quan-ly-banner');
  await page.locator('#btn-open-drawer').click();
  await expect(page.locator('#banner-drawer')).toHaveClass(/translate-x-0/);
  await expect(page.locator('#drawer-title')).toHaveText('Thêm / Tạo Mới Banner Quảng Cáo');
  await page.locator('#campaign-name').fill('Banner React');
  await page
    .locator('#file-input')
    .setInputFiles({ name: 'banner.png', mimeType: 'image/png', buffer: Buffer.from('demo') });
  await expect(page.locator('#toast-desc')).toContainText('banner.png');
  await page.locator('#btn-publish-banner').click();
  await expect(page.locator('#banner-drawer')).toHaveClass(/translate-x-0/);
  await expect(page.locator('#toast-title')).toHaveText('Chưa thể xuất bản');
  await page.locator('#btn-close-drawer').click();
  await page.locator('[data-filter="category"]').click();
  await expect(page.locator('.banner-card:visible')).toHaveCount(1);
  await page.locator('[data-filter="all"]').click();
  await expect(page.locator('.banner-card:visible')).toHaveCount(4);
  const card = page.locator('.banner-card').first();
  const title = await card.locator('h3').textContent();
  await card.locator('.btn-edit-action').click();
  await expect(page.locator('#drawer-title')).toHaveText('Chỉnh Sửa Banner & Tối Ưu Tần Suất');
  await expect(page.locator('#campaign-name')).toHaveValue(title);
  await page.locator('#btn-save-draft').click();
  await expect(page.locator('#toast-title')).toHaveText('Bản nháp chưa được lưu');
});

test('manual check-in demo accepts only its sample code and cannot confirm it twice', async ({ page }) => {
  await page.goto('/soat-ve');
  await expect(page.locator('#manualInput')).toBeVisible();
  await page.keyboard.press('F2');
  await expect(page.locator('#manualInput')).toBeFocused();
  await page.locator('#manualInput').fill('VV-998812');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toContainText('Không khớp mã vé mẫu');
  await expect(page.locator('#checkedInCount')).toHaveText('0');
  await page.locator('#manualInput').fill('VV-AT-998812');
  await page.keyboard.press('Enter');
  await expect(page.locator('#manualCheckinForm [role="status"]')).toContainText('Mã mẫu hợp lệ');
  await page.getByRole('button', { name: 'Xác nhận check-in demo', exact: true }).click();
  await expect(page.locator('#checkedInCount')).toHaveText('1');
  await expect(page.locator('#manualCheckinForm [role="status"]')).toContainText('Mã mẫu đã được xác nhận');
  await page.locator('#manualInput').fill('VV-AT-998812');
  await page.keyboard.press('Enter');
  await expect(page.locator('#manualCheckinForm [role="status"]')).toContainText('đã được xác nhận trong phiên demo');
  await expect(page.locator('#checkedInCount')).toHaveText('1');
});

test('electronic ticket demo explains wallet and sharing limits while print works', async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      window.printRequested = true;
    };
  });
  await page.goto('/ticket-qr');
  await page.locator('#btn-wallet').click();
  await expect(page.locator('#wallet-toast')).toHaveClass(/opacity-100/);
  await expect(page.locator('#wallet-toast')).toContainText('chưa tạo tệp pass');
  await page.locator('#btn-share').click();
  await expect(page.locator('#share-modal')).toBeVisible();
  await expect(page.locator('#share-modal')).toContainText('chưa tạo liên kết truy cập vé riêng');
  await expect(page.locator('#share-modal button:disabled')).toContainText('Chưa khả dụng');
  await page.locator('#share-modal').getByRole('button', { name: 'Đóng', exact: true }).click();
  await page.locator('#btn-print').click();
  expect(await page.evaluate(() => window.printRequested)).toBe(true);
});

test('search filter removal and navigation without style leaking', async ({ page }) => {
  await page.goto('/tim-kiem-su-kien?city=hcm');
  await page.getByRole('button', { name: 'Xóa bộ lọc TP. Hồ Chí Minh' }).click();
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc TP. Hồ Chí Minh' })).toHaveCount(0);
  await page.locator('header a[data-path="ve-cua-toi"]').first().click();
  await expect(page).toHaveURL(/\/ve-cua-toi$/);
  await expect(page.locator('style[data-screen]')).toHaveCount(1);
  await expect(page.locator('style[data-screen]')).toHaveAttribute('data-screen', 've_cua_toi');
});
