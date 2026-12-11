import { test, expect } from '@playwright/test';
import screens from '../src/data/screens.json' with { type: 'json' };
import { mockCustomer, screenRole } from './fixtures/customer.js';
import { mockAdmin } from './fixtures/admin.js';
// Màn có nghiệp vụ không còn bằng HTML mẫu: kiểm tra layout và route thực tế.
for (const width of [1440, 390])
  for (const screen of screens) {
    test(`${screen.page}: current layout at ${width}px`, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const role = screenRole(screen.page);
      await mockCustomer(page, { role });
      if (role === 'ADMIN') await mockAdmin(page);
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(screen.route);
      await expect(page.locator('main').first()).toBeVisible();
      await expect(page.locator('style[data-screen]')).toHaveCount(1);
      await expect(page.locator('main')).not.toContainText('404: Not Found');
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width);
      if (!['dang_nhap', 'quen_mat_khau', 'xac_thuc_otp'].includes(screen.page))
        await expect(page.locator('header').first()).toBeVisible();
      expect(errors).toEqual([]);
    });
  }
