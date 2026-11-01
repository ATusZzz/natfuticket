import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const email = 'new.member@natfu.test';
const password = 'TestPassword42!';
const slot = (page, index) => page.getByRole('textbox', { name: `Số OTP ${index}`, exact: true });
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
  await expect(slot(page, 1)).toBeVisible();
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

test('registration requires valid fields and matching passwords before opening OTP', async ({ page }) => {
  await page.goto('/dang-nhap?tab=register');
  await expect(page.locator('#view-register')).toBeVisible();
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.locator('#reg-name')).toBeFocused();
  await fillRegistration(page);
  await page.locator('#reg-confirm-password').fill('DifferentPassword42!');
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page.getByRole('alert')).toContainText('chưa khớp');
  await page.locator('#reg-confirm-password').fill(password);
  await page.locator('#view-register button[type="submit"]').click();
  await expect(page).toHaveURL(/\/xac-thuc-otp$/);
  await expect(page.getByRole('textbox')).toHaveCount(6);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await expect(page.locator('header, footer')).toHaveCount(0);
  const browserState = await page.evaluate(() => ({
    storage: sessionStorage.getItem('natfu-ticket.registration-demo'),
    history: JSON.stringify(history.state),
  }));
  expect(browserState.storage).not.toContain(password);
  expect(browserState.history).not.toContain(password);
  expect(JSON.parse(browserState.storage).email).toBe(email);
});

test('OTP supports numeric typing, arrow navigation, Backspace, paste and demo verification', async ({
  page,
}) => {
  await begin(page);
  await expect(slot(page, 1)).toBeFocused();
  await page.keyboard.type('1');
  await expect(slot(page, 2)).toBeFocused();
  await page.keyboard.type('a');
  await expect(slot(page, 2)).toHaveValue('');
  await page.keyboard.type('2');
  await expect(slot(page, 3)).toBeFocused();
  await page.keyboard.press('Backspace');
  await expect(slot(page, 2)).toBeFocused();
  await expect(slot(page, 2)).toHaveValue('');
  await page.keyboard.press('ArrowLeft');
  await expect(slot(page, 1)).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(slot(page, 2)).toBeFocused();
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('nhập đủ 6 số');
  await paste(page, 'Mã: 654321');
  for (const [index, number] of [...'654321'].entries())
    await expect(slot(page, index + 1)).toHaveValue(number);
  await expect(slot(page, 6)).toBeFocused();
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('không đúng');
  await paste(page, '123456');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Đã hoàn tất xác thực thử nghiệm' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBeNull();
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.demo-user'))).toBeNull();
  expect(await page.evaluate(() => history.state?.usr)).toBeNull();
  await page.getByRole('link', { name: 'Đăng nhập', exact: true }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await expect(page.locator('#login-email')).toHaveValue('');
  await expect(page.locator('#login-password')).toHaveValue('');
});

test('OTP resend waits sixty seconds, clears digits and restarts expiry; expired codes cannot verify', async ({
  page,
}) => {
  await page.clock.install();
  await begin(page);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 100).toISOString()));
  await expect(page.getByRole('button', { name: /Gửi lại mã sau/ })).toBeDisabled();
  await slot(page, 1).fill('123');
  await page.clock.fastForward(60000);
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('tạo lại');
  for (const input of await page.getByRole('textbox').all()) await expect(input).toHaveValue('');
  await expect(slot(page, 1)).toBeFocused();
  await expect(page.getByRole('button', { name: /Gửi lại mã sau/ })).toBeDisabled();
  await expect(page.getByTestId('otp-expiry')).toHaveText('05:00');
  await page.clock.fastForward(300000);
  await expect(page.getByTestId('otp-expiry')).toHaveText('00:00');
  await expect(page.getByText('Mã đã hết hạn. Vui lòng gửi lại mã.', { exact: true })).toBeVisible();
  await slot(page, 1).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('hết hạn');
  await expect(page.getByRole('heading', { name: 'Đã hoàn tất xác thực thử nghiệm' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Gửi lại mã', exact: true }).click();
  await slot(page, 1).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Đã hoàn tất xác thực thử nghiệm' })).toBeVisible();
});

test('direct OTP visits show a countdown and cannot verify without a registration', async ({ page }) => {
  await page.clock.install();
  await page.goto('/xac-thuc-otp');
  await expect(page.getByRole('textbox')).toHaveCount(6);
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 100).toISOString()));
  await expect(page.getByText('Hãy hoàn tất bước đăng ký', { exact: false })).toHaveCount(0);
  const countdown = page.getByTestId('otp-expiry');
  await expect(countdown).toHaveText(/^0[45]:\d{2}$/);
  const initialCountdown = await countdown.textContent();
  await page.clock.runFor(1000);
  await expect(countdown).not.toHaveText(initialCountdown);
  await page.clock.fastForward(300000);
  await expect(countdown).toHaveText('00:00');
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBeNull();
  await expect(page.getByRole('button', { name: 'Gửi lại mã', exact: true })).toBeDisabled();
  await slot(page, 1).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('đăng ký tài khoản trước');
  await page.getByRole('link', { name: 'Quay lại đăng ký', exact: true }).click();
  await expect(page.locator('#view-register')).toBeVisible();
  await expect(page.locator('#reg-email')).toHaveValue('');
});

test('OTP reload preserves the pending email and deadlines but clears typed digits', async ({ page }) => {
  await begin(page);
  const initial = await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'));
  await slot(page, 1).fill('12');
  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  for (const input of await page.getByRole('textbox').all()) await expect(input).toHaveValue('');
  expect(await page.evaluate(() => sessionStorage.getItem('natfu-ticket.registration-demo'))).toBe(initial);
  await slot(page, 1).fill('123456');
  await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Đã hoàn tất xác thực thử nghiệm' })).toBeVisible();
  await page.reload();
  await expect(
    page.getByText('Hãy hoàn tất bước đăng ký trước khi xác thực email.', { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByTestId('otp-expiry')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Gửi lại mã', exact: true })).toBeDisabled();
});

test('OTP input and success screens use NATFU branding and fit desktop and mobile', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await fs.mkdir('docs/verification/customization', { recursive: true });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/xac-thuc-otp');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByTestId('otp-expiry')).toBeVisible();
    await expect(page.getByText('Hãy hoàn tất bước đăng ký', { exact: false })).toHaveCount(0);
    await page.screenshot({
      path: `docs/verification/customization/otp-preview-${width}.png`,
      fullPage: true,
    });
    await begin(page);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('header, footer')).toHaveCount(0);
    const logo = await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).boundingBox();
    expect(Math.abs(logo.x + logo.width / 2 - width / 2)).toBeLessThan(1);
    const legend = page.locator('legend');
    await expect(legend).toHaveCSS('text-align', 'center');
    const label = await legend.boundingBox();
    expect(Math.abs(label.x + label.width / 2 - width / 2)).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `docs/verification/customization/otp-input-${width}.png`, fullPage: true });
    await paste(page, '123456');
    await page.getByRole('button', { name: 'Xác nhận mã OTP', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Đã hoàn tất xác thực thử nghiệm' })).toBeVisible();
    await page.screenshot({
      path: `docs/verification/customization/otp-success-${width}.png`,
      fullPage: true,
    });
  }
  expect(errors).toEqual([]);
});
