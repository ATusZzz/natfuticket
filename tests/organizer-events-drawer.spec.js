import { test, expect } from '@playwright/test';

const route = '/tong-quan-btc';

const mockOrganizerEvents = [
  {
    eventId: 101,
    slug: 'le-hoi-am-nhac-mua-he-2026',
    title: 'Lễ Hội Âm Nhạc Mùa Hè 2026',
    bannerUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=960&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=960&q=80',
    status: 'PUBLISHED',
    categoryName: 'Nhạc sống',
    venueName: 'SECC Quận 7',
    city: 'TP. Hồ Chí Minh',
    startTime: '2026-08-15T19:30:00',
    endTime: '2026-08-15T23:00:00',
    totalTickets: 3000,
    soldTickets: 2450,
    revenue: 3675000000,
    showCount: 2,
  },
  {
    eventId: 102,
    slug: 'chay-bo-binh-minh-5k',
    title: 'Chạy bộ Bình Minh 5K',
    bannerUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=960&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=960&q=80',
    status: 'PENDING_REVIEW',
    categoryName: 'Thể thao',
    venueName: 'Hồ Bán Nguyệt',
    city: 'TP. Hồ Chí Minh',
    startTime: '2026-09-05T05:30:00',
    endTime: '2026-09-05T09:30:00',
    totalTickets: 800,
    soldTickets: 0,
    revenue: 0,
    showCount: 1,
  },
];

test.beforeEach(async ({ page }) => {
  await page.route('**/api/auth/me', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        accountId: 2,
        userId: 2,
        email: 'organizer@example.test',
        role: 'ORGANIZER',
        fullName: 'Test Organizer',
        phone: null,
        avatarUrl: null,
      },
    }),
  );
  await page.route('**/api/organizer/events**', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: mockOrganizerEvents,
    }),
  );
});

test('organizer event drawer opens immediately on clicking Quản lý, switches events quickly, traps focus, and restores focus on close (button, ESC, backdrop)', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);

  const drawer = page.locator('#event-management-panel');
  await expect(drawer).toHaveCount(0);

  const firstManageBtn = page.getByRole('button', { name: 'Quản lý' }).nth(0);
  const secondManageBtn = page.getByRole('button', { name: 'Quản lý' }).nth(1);

  // 1. Click "Quản lý" on the first event -> drawer opens immediately from the right edge
  await firstManageBtn.click();
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute('role', 'dialog');
  await expect(drawer).toHaveAttribute('aria-modal', 'true');
  await expect(drawer).toHaveAttribute('aria-labelledby', 'selected-event-management-title');

  // Verify floating panel is centered on the viewport
  const box = await drawer.boundingBox();
  expect(box).not.toBeNull();
  expect(box.x).toBeGreaterThan(100);
  expect(box.x + box.width).toBeLessThan(1340);

  // Displays event name, status, time, venue, and all management functions
  await expect(drawer.locator('#selected-event-management-title')).toContainText(
    'Lễ Hội Âm Nhạc Mùa Hè 2026',
  );
  await expect(drawer.locator('[data-drawer-event-status="PUBLISHED"]')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-time')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-venue')).toContainText('SECC Quận 7');
  await expect(drawer).toContainText('Theo dõi số lượng vé (Track Ticket Quantity)');
  await expect(drawer).toContainText('Trạng thái bán vé (Monitor Ticket Sales Status)');
  await expect(drawer).toContainText('Doanh thu sự kiện (View Event Revenue)');
  await expect(drawer).toContainText('Thống kê sự kiện (View Event Statistics)');
  await expect(drawer).toContainText('Quản lý đơn đặt vé (Manage Event Bookings)');
  await expect(drawer).toContainText('Tiến độ soát vé (View Check-in Progress)');
  await expect(drawer).toContainText('Quản lý nhân sự soát vé (Create / Delete Staff Account)');
  await expect(drawer.getByTestId('panel-cancel-event-btn')).toBeVisible();

  // Focus moves into the drawer (close button) and is trapped inside on Tab / Shift+Tab
  const closeBtn = page.locator('#btn-close-event-drawer');
  await expect(closeBtn).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  const focusedInsideAfterShiftTab = await page.evaluate(() => {
    const panel = document.getElementById('event-management-panel');
    return Boolean(panel && panel.contains(document.activeElement));
  });
  expect(focusedInsideAfterShiftTab).toBe(true);

  await page.keyboard.press('Tab');
  await expect(closeBtn).toBeFocused();

  // 2. Close via Close button -> focus returns to the first "Quản lý" button
  await closeBtn.click();
  await expect(drawer).toHaveCount(0);
  await expect(firstManageBtn).toBeFocused();

  // 3. Open the second event after closing -> displays the second event's data
  await secondManageBtn.click();
  await expect(drawer).toBeVisible();
  await expect(drawer.locator('#selected-event-management-title')).toContainText(
    'Chạy bộ Bình Minh 5K',
  );
  await expect(drawer.locator('[data-drawer-event-status="PENDING_REVIEW"]')).toBeVisible();
  await expect(drawer.getByTestId('drawer-event-venue')).toContainText('Hồ Bán Nguyệt');

  // 4. Close via ESC -> focus returns to the second "Quản lý" button
  await page.keyboard.press('Escape');
  await expect(drawer).toHaveCount(0);
  await expect(secondManageBtn).toBeFocused();

  // 5. Open again and close via backdrop click -> focus returns to the "Quản lý" button
  await firstManageBtn.click();
  await expect(drawer).toBeVisible();
  await page.getByTestId('drawer-backdrop').click({ position: { x: 40, y: 120 } });
  await expect(drawer).toHaveCount(0);
  await expect(firstManageBtn).toBeFocused();
});

test('status filter and cancel event workflow work inside the right drawer', async ({ page }) => {
  await page.route('**/api/organizer/events/*/cancel', (routeHandler) =>
    routeHandler.fulfill({
      status: 200,
      json: {
        id: 101,
        status: 'CANCELLED',
        message: 'Đã hủy sự kiện thành công.',
      },
    }),
  );

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(route);

  // Filter by PENDING_REVIEW
  await page.locator('[data-status-filter="PENDING_REVIEW"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await expect(page.locator('tbody')).toContainText('Chạy bộ Bình Minh 5K');

  // Reset filter to ALL
  await page.locator('[data-status-filter="ALL"]').click();
  await expect(page.locator('tbody tr')).toHaveCount(2);

  // Open drawer for first event and cancel it
  await page.getByRole('button', { name: 'Quản lý' }).first().click();
  const drawer = page.locator('#event-management-panel');
  await expect(drawer).toBeVisible();

  await drawer.getByTestId('panel-cancel-event-btn').click();
  const cancelModal = page.locator('#cancel-event-modal');
  await expect(cancelModal).toBeVisible();

  // Require reason before confirming
  await cancelModal.getByRole('button', { name: 'Xác nhận hủy sự kiện' }).click();
  await expect(cancelModal.getByRole('alert')).toContainText('Vui lòng nhập lý do hủy sự kiện.');

  await cancelModal.locator('#cancel-event-reason').fill('Thay đổi lịch trình tổ chức');
  await cancelModal.getByRole('button', { name: 'Xác nhận hủy sự kiện' }).click();

  await expect(cancelModal).toHaveCount(0);
  await expect(page.locator('#organizer-action-feedback')).toContainText(
    'Đã hủy sự kiện thành công.',
  );
  await expect(drawer.locator('[data-drawer-event-status="CANCELLED"]')).toBeVisible();
});

