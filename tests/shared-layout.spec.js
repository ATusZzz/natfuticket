import { test, expect } from '@playwright/test';
import screens from '../src/data/screens.json' with { type: 'json' };

const footerPages = new Set([
  'trang_chu',
  'tim_kiem_su_kien',
  'tao_su_kien',
  'chi_tiet_su_kien',
  've_cua_toi',
  'thanh_toan',
  'ticket_qr',
]);

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (route) =>
    route.fulfill({ status: 503, json: { message: 'Layout test only' } }),
  );
  await page.route('**/api/users/me', (route) =>
    route.fulfill({
      json: {
        accountId: 1,
        userId: 1,
        email: 'layout@natfu.test',
        fullName: 'Layout Customer',
        phone: null,
        avatarUrl: null,
        gender: 'OTHER',
        dateOfBirth: null,
      },
    }),
  );
  await page.route('**/api/auth/**', async (route) => {
    if (new URL(route.request().url()).pathname === '/api/auth/csrf') {
      return route.fulfill({ status: 204, headers: { 'set-cookie': 'XSRF-TOKEN=layout-test; Path=/' } });
    }
    return route.fulfill({ status: 401, json: { message: 'Email hoặc mật khẩu không chính xác.' } });
  });
});

test('NATFU branding and shared user menu on every existing header/footer', async ({ page }) => {
  // Kiểm tra: hiển thị thương hiệu và menu tài khoản theo trạng thái phiên.
  let role = null;
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: role ? 200 : 401,
      json: role
        ? {
            accountId: 1,
            userId: 1,
            email: 'layout@natfu.test',
            role,
            fullName: 'Layout test',
            phone: null,
            avatarUrl: null,
          }
        : { message: 'Bạn cần đăng nhập.' },
    }),
  );
  for (const screen of screens) {
    role = ['soat_ve', 'giao_dien_mobile'].includes(screen.page)
      ? 'STAFF'
      : [
            'tong_quan_admin',
            'quan_ly_nguoi_dung',
            'cau_hinh_he_thong',
            'quan_ly_banner',
            'bao_cao_doanh_thu',
          ].includes(screen.page)
        ? 'ADMIN'
        : screen.page === 'tong_quan_btc'
          ? 'ORGANIZER'
          : [
                'tao_su_kien',
                'thanh_toan',
                'thong_tin_ca_nhan',
                'doi_mat_khau',
                've_cua_toi',
                'ticket_qr',
              ].includes(screen.page)
            ? 'CUSTOMER'
            : null;
    await page.goto(screen.route);
    if (['dang_nhap', 'xac_thuc_otp', 'quen_mat_khau'].includes(screen.page)) {
      await expect(page.locator('header, footer')).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' })).toBeVisible();
      continue;
    }
    await expect(
      page.locator('header').getByRole('link', { name: 'NATFU Ticket — Trang chủ' }),
      'Header at ' + screen.route,
    ).toBeVisible();
    await expect(page.locator('header img')).toHaveCount(0);
    await expect(page.locator('header')).not.toContainText('VéViệt');
    if (screen.page !== 'giao_dien_mobile') {
      await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
      await expect(page.getByRole('menuitem')).toHaveCount(
        role ? (['ADMIN', 'ORGANIZER'].includes(role) ? 5 : 4) : 1,
      );
      await expect(
        page.getByRole('menuitem', { name: role ? 'Đăng xuất' : 'Đăng nhập', exact: true }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menu')).toHaveCount(0);
    }
    if (footerPages.has(screen.page)) {
      await expect(page.locator('footer')).toHaveText(
        'NATFU Ticket© 2026 NATFU Ticket. Tất cả quyền được bảo lưu.',
      );
      await expect(page.locator('footer img')).toHaveCount(0);
      await expect(page.locator('footer').getByRole('link')).toHaveCount(1);
      await expect(page.locator('footer > div')).toHaveCSS('align-items', 'center');
    }
  }
});

test('rejected login cannot create frontend session', async ({ page }) => {
  // Kiểm tra: không tạo phiên FE sau khi đăng nhập bị từ chối.
  await page.goto('/');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await page.locator('#login-email').fill('member@natfu.test');
  await page.locator('#login-password').fill('demo-password');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.getByRole('alert')).toHaveText('Email hoặc mật khẩu không chính xác.');
  const demoUser = await page.evaluate(() => sessionStorage.getItem('natfu-ticket.demo-user'));
  expect(demoUser).toBeNull();
  await page.goto('/');
  await page.getByRole('button', { name: 'Tài khoản', exact: true }).click();
  await expect(page.getByRole('menuitem')).toHaveCount(1);
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeVisible();
});

test('user menu opens only on click and closes outside or with Escape; keyboard access', async ({ page }) => {
  // Kiểm tra: mở đóng menu bằng chuột và bàn phím.
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Tài khoản', exact: true });
  await trigger.hover();
  await expect(page.getByRole('menu')).toHaveCount(0);
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' }).click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('menuitem', { name: 'Đăng nhập', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('customer headers match Home across page themes at desktop and mobile widths', async ({
  page,
}, testInfo) => {
  // Kiểm tra: giữ header người dùng đồng nhất giữa các trang.
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 200,
      json: {
        accountId: 4,
        userId: 4,
        email: 'customer@natfu.test',
        role: 'CUSTOMER',
        fullName: 'Customer Layout',
        phone: null,
        avatarUrl: null,
      },
    }),
  );
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    let homeHeader;
    for (const [label, route] of [
      ['home', '/'],
      ['search', '/tim-kiem-su-kien'],
      ['create', '/tao-su-kien?step=info'],
      ['event', '/chi-tiet-su-kien'],
      ['checkout', '/thanh-toan'],
      ['tickets', '/ve-cua-toi'],
      ['qr', '/ticket-qr'],
    ]) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      const header = page.locator('header[data-customer-header]');
      await expect(header).toBeVisible();
      await expect(header.locator('nav a')).toHaveText(['Khám phá', 'Tạo sự kiện', 'Vé của tôi']);
      const capture = await header.evaluate((root) => {
        const pick = (element, properties) => {
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          return {
            rect: [box.x, box.y, box.width, box.height],
            ...Object.fromEntries(properties.map((name) => [name, style[name]])),
          };
        };
        return {
          header: pick(root, ['backgroundColor', 'borderBottomColor', 'height', 'fontFamily']),
          brand: pick(root.querySelector('a[data-path="kham-pha"] span'), [
            'color',
            'fontFamily',
            'fontSize',
            'fontWeight',
            'lineHeight',
            'letterSpacing',
          ]),
          search: pick(root.querySelector('form'), ['backgroundColor', 'borderRadius']),
          input: pick(root.querySelector('input'), ['fontFamily', 'fontSize', 'lineHeight', 'color']),
          notification: pick(root.querySelector('button[aria-label="Thông báo"]'), ['color', 'borderRadius']),
          account: pick(root.querySelector('button[aria-label="Tài khoản"]'), ['color', 'borderRadius']),
          nav: [...root.querySelectorAll('nav a')].map((link) => ({
            fontFamily: getComputedStyle(link).fontFamily,
            fontSize: getComputedStyle(link).fontSize,
            lineHeight: getComputedStyle(link).lineHeight,
          })),
        };
      });
      if (label === 'home') homeHeader = capture;
      else {
        expect(capture.nav).toEqual(homeHeader.nav);
        for (const key of ['header', 'brand', 'search', 'input', 'notification', 'account']) {
          const { rect, ...appearance } = capture[key];
          const { rect: homeRect, ...homeAppearance } = homeHeader[key];
          expect(appearance, `${label} ${key} styling must match Home at ${width}px`).toEqual(homeAppearance);

          rect.forEach((value, index) => expect(value).toBeCloseTo(homeRect[index], 0));
        }
      }
      const expectedActive = ['search', 'event'].includes(label)
        ? 'Khám phá'
        : ['tickets', 'qr'].includes(label)
          ? 'Vé của tôi'
          : label === 'create'
            ? 'Tạo sự kiện'
            : null;
      const active = header.locator('nav a[aria-current="page"]');
      if (expectedActive) await expect(active).toHaveText(expectedActive);
      else await expect(active).toHaveCount(0);
      const trigger = page.getByRole('button', { name: 'Tài khoản', exact: true });
      await trigger.click();
      const box = await page.getByRole('menu').boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      await header.screenshot({
        path: testInfo.outputPath(`shared-header-${label}-${width}.png`),
      });
      await page.keyboard.press('Escape');
      const logo = await page.locator('footer').getByRole('link').boundingBox();
      expect(Math.abs(logo.x + logo.width / 2 - width / 2)).toBeLessThan(1);
    }
  }
});
