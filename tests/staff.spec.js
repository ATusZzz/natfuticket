import { test, expect } from '@playwright/test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QRCodeSVG } from 'qrcode.react';

const shows = [31, 32].map((showId, i) => ({
  showId,
  showName: 'Đêm ' + (i + 1),
  venueName: 'Nhà hát Thành phố',
  city: 'TP.HCM',
  startTime: new Date(Date.now() + (i + 1) * 3600000).toISOString(),
  endTime: new Date(Date.now() + (i + 2) * 3600000).toISOString(),
  status: 'SCHEDULED',
}));
async function mockGate(page, { role = 'STAFF', slots = shows, denied = false, status = 'PUBLISHED' } = {}) {
  const submissions = [];
  const calls = [];
  await page.route('https://fonts.googleapis.com/**', (r) => r.abort());
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    calls.push(path + url.search);
    const ok = (json) => route.fulfill({ json });
    if (path === '/api/auth/csrf')
      return route.fulfill({ status: 204, headers: { 'set-cookie': 'XSRF-TOKEN=test; Path=/' } });
    if (path === '/api/auth/login') return ok({ message: 'Đã đăng nhập' });
    if (path === '/api/auth/me')
      return ok({
        accountId: 8,
        userId: 8,
        email: 'gate@example.test',
        fullName: 'Nguyễn An',
        role,
      });
    if (path === '/api/staff/event') {
      if (denied)
        return route.fulfill({ status: 403, json: { message: 'Tài khoản chưa được phân công sự kiện.' } });
      return ok({ id: 15, title: 'Đêm nhạc Sài Gòn', status, shows: slots });
    }
    if (path === '/api/staff/event/check-in-progress') {
      const validTickets = url.searchParams.has('showId') ? 10 : 20;
      const checkedInTickets = submissions.length ? 5 : 4;
      return ok({
        validTickets,
        checkedInTickets,
        remainingTickets: validTickets - checkedInTickets,
        percentage: (100 * checkedInTickets) / validTickets,
      });
    }
    if (path === '/api/organizer/events') return ok([]);
    if (path === '/api/organizer/events/15/ticket-sales-status')
      return ok({ eventId: 15, status, shows: slots });
    if (path === '/api/check-in') {
      submissions.push(route.request().postDataJSON());
      if (submissions.length > 1)
        return route.fulfill({ status: 409, json: { message: 'Vé này đã được check-in trước đó.' } });
      return ok({
        ticketCode: 'ABC',
        ticketTypeName: 'VIP',
        holderName: 'Nguyễn Minh',
        showName: 'Đêm 1',
        checkInTime: '2026-12-20T12:04:00Z',
      });
    }
    return route.fulfill({ status: 404, json: {} });
  });
  return { submissions, calls };
}

test('Staff header links directly to check-in without customer or event creation links', async ({ page }) => {
  await mockGate(page);
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
  await expect(nav.getByRole('link')).toHaveText(['Khám phá', 'Soát vé']);
  await nav.getByRole('link', { name: 'Soát vé' }).click();
  await expect(page).toHaveURL(/\/soat-ve$/);
  await expect(page.getByRole('heading', { name: 'Đêm nhạc Sài Gòn' })).toBeVisible();
});

test('Staff login opens assigned event only and requires a show before scanning', async ({ page }) => {
  const { submissions, calls } = await mockGate(page);
  await page.goto('/dang-nhap');
  await page.locator('#login-email').fill('gate@example.test');
  await page.locator('#login-password').fill('Natfu@123');
  await page.locator('#view-login button[type="submit"]').click();
  await expect(page).toHaveURL(/\/soat-ve$/);
  await expect(page.getByRole('heading', { name: 'Đêm nhạc Sài Gòn' })).toBeVisible();
  await expect(page.getByRole('combobox')).toHaveCount(1);
  await expect(page.getByRole('link', { name: /Tạo sự kiện/ })).toHaveCount(0);
  await expect(page.getByText('Tất cả suất diễn')).toHaveCount(0);
  await expect(page.getByText('Mở camera')).toHaveCount(0);
  await expect(page.getByText('20%')).toBeVisible();
  await page.getByLabel('Suất diễn', { exact: true }).selectOption('31');
  await expect(page.getByText('40%')).toBeVisible();
  await page.getByLabel('Mã vé').fill(' ABC ');
  await page.getByText('Xác nhận check-in').click();
  await expect(page.getByText('Check-in thành công')).toBeVisible();
  await expect(page.getByText('50%')).toBeVisible();
  expect(submissions).toEqual([{ eventId: 15, showId: 31, ticketCode: 'ABC' }]);
  await page.getByLabel('Mã vé').fill('ABC');
  await page.getByText('Xác nhận check-in').click();
  await expect(page.getByRole('alert')).toContainText('trước đó');
  await expect(page.getByText('Check-in thành công')).toHaveCount(0);
  await page.getByText('Toàn sự kiện').click();
  await expect(page.getByText('25%')).toBeVisible();
  await page.getByRole('combobox').selectOption('32');
  await expect(page.getByLabel('Mã vé')).toHaveValue('');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByText('50%')).toBeVisible();
  expect(calls).toContain('/api/staff/event/check-in-progress?showId=32');
  expect(calls.some((c) => c.startsWith('/api/organizer/'))).toBe(false);
});

test('Single show ignores forged event and reads QR without exposing its value', async ({ page }) => {
  const { submissions } = await mockGate(page, { slots: shows.slice(0, 1) });
  const svg = renderToStaticMarkup(
    createElement(QRCodeSVG, { value: 'test-qr-token', size: 360, marginSize: 4 }),
  );
  await page.addInitScript((svg) => {
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 360;
      const image = new Image();
      image.src =
        'data:image/svg+xml;charset=utf-8,' +
        encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
      await image.decode();
      const stream = canvas.captureStream(10);
      canvas.getContext('2d').drawImage(image, 0, 0);
      window.testStream = stream;
      return stream;
    };
  }, svg);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/soat-ve?event=999&eventName=Injected');
  await expect(page.getByText('Đêm nhạc Sài Gòn')).toBeVisible();
  await expect(page.getByRole('combobox')).toHaveCount(0);
  await expect(page.getByText('Injected')).toHaveCount(0);
  await page.getByText('Mở camera').click();
  await expect(page.getByText('Đã đọc mã QR')).toBeVisible();
  await expect(page.getByText('test-qr-token')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.testStream.active)).toBe(false);
  expect(submissions).toHaveLength(0);
  await page.getByText('Xác nhận check-in').click();
  await expect(page.getByText('Check-in thành công')).toBeVisible();
  expect(submissions).toEqual([{ eventId: 15, showId: 31, qrToken: 'test-qr-token' }]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('Unassigned staff cannot check in or load progress', async ({ page }) => {
  const { calls } = await mockGate(page, { denied: true });
  await page.goto('/soat-ve?event=15');
  await expect(page.getByRole('alert')).toContainText('chưa được phân công');
  await expect(page.getByText('Mở camera')).toHaveCount(0);
  expect(calls.some((c) => c.includes('progress'))).toBe(false);
});

test('Closed show allows progress but no check-in', async ({ page }) => {
  await mockGate(page, { slots: [{ ...shows[0], status: 'CANCELLED' }] });
  await page.goto('/soat-ve');
  await expect(page.getByText('Suất diễn đã hủy.')).toBeVisible();
  await expect(page.getByText('40%')).toBeVisible();
  await expect(page.getByText('Mở camera')).toHaveCount(0);
});

test('Organizer cannot access a completed event from a saved check-in link', async ({ page }) => {
  const { submissions } = await mockGate(page, { role: 'ORGANIZER', status: 'COMPLETED' });
  await page.goto('/soat-ve?event=15&eventName=Live');
  await expect(page).toHaveURL(/tong-quan-btc$/);
  await expect(page.getByLabel('Mã vé')).toHaveCount(0);
  expect(submissions).toHaveLength(0);
});

test('Staff gate opens twelve hours before midnight for the selected show only', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-31T11:59:00+07:00') });
  await mockGate(page, { slots: [
    { ...shows[0], startTime: '2027-01-01T00:00:00+07:00', endTime: '2027-01-01T02:00:00+07:00' },
    { ...shows[1], startTime: '2027-01-02T00:00:00+07:00', endTime: '2027-01-02T02:00:00+07:00' },
  ] });
  await page.goto('/soat-ve');
  const select = page.getByRole('combobox');
  await select.selectOption('31');
  await expect(page.getByText(/Mở soát vé từ/)).toContainText('12:00');
  await expect(page.getByLabel('Mã vé')).toHaveCount(0);
  await page.clock.fastForward(60000);
  await expect(page.getByLabel('Mã vé')).toBeVisible();
  await expect(page.getByText('Mở camera')).toBeVisible();
  await select.selectOption('32');
  await expect(page.getByText('Mở camera')).toHaveCount(0);
  await expect(page.getByLabel('Mã vé')).toHaveCount(0);
  await expect(page.getByText('40%')).toBeVisible();
});

test('An open gate closes at show end even if a later show was cancelled', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-20T13:59:00Z') });
  await mockGate(page, {
    role: 'ORGANIZER',
    slots: [
      { ...shows[0], startTime: '2026-12-20T12:00:00Z', endTime: '2026-12-20T14:00:00Z' },
      { ...shows[1], status: 'CANCELLED', endTime: '2026-12-21T14:00:00Z' },
    ],
  });
  await page.goto('/soat-ve?event=15');
  await expect(page.getByLabel('Mã vé')).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page).toHaveURL(/tong-quan-btc$/);
  await expect(page.getByText('Mở camera')).toHaveCount(0);
});

test('Staff can view progress but cannot scan an expired scheduled show', async ({ page }) => {
  await mockGate(page, { slots: [{ ...shows[0], endTime: '2020-01-01T00:00:00Z' }] });
  await page.goto('/soat-ve');
  await expect(page.getByText('40%')).toBeVisible();
  await expect(page.getByText('Suất diễn đã kết thúc.')).toBeVisible();
  await expect(page.getByText('Mở camera')).toHaveCount(0);
  await expect(page.getByLabel('Mã vé')).toHaveCount(0);
});

test('Organizer keeps the event context and can check all shows', async ({ page }) => {
  const { calls, submissions } = await mockGate(page, { role: 'ORGANIZER' });
  await page.goto('/soat-ve?event=15&eventName=Live');
  await expect(page.locator('#gate-show')).toHaveValue('');
  await page.getByLabel('Mã vé').fill('ABC');
  await page.getByText('Xác nhận check-in').click();
  await expect(page.getByText('Check-in thành công')).toBeVisible();
  expect(submissions).toEqual([{ eventId: 15, showId: null, ticketCode: 'ABC' }]);
  expect(calls).not.toContain('/api/staff/event');
});
