import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { mockCustomer, screenRole } from './fixtures/customer.js';
import screens from '../src/data/screens.json' with { type: 'json' };

for (const width of [1440, 390]) {
  test(`Be Vietnam Pro loads locally and stays consistent on all screens at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await fs.mkdir('docs/verification/customization', { recursive: true });
    await page.setViewportSize({ width, height: 844 });
    for (const screen of screens) {
      await mockCustomer(page, { role: screenRole(screen.page) });
      await page.goto(screen.route, { waitUntil: 'networkidle' });
      await page.evaluate(async () => {
        for (const weight of [400, 600, 700])
          await document.fonts.load(`${weight} 16px "Be Vietnam Pro"`, 'Đăng ký — Nhập mã xác thực');
        await document.fonts.ready;
      });
      const audit = await page.evaluate(() => {
        const visibleText = [...document.querySelectorAll('body *')].filter((node) => {
          if (node.closest('svg, script, style, .material-symbols-outlined')) return false;
          if (!node.getClientRects().length) return false;
          return [...node.childNodes].some(
            (child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim(),
          );
        });
        const wrongFonts = visibleText.filter(
          (node) => !getComputedStyle(node).fontFamily.startsWith('"Be Vietnam Pro"'),
        );
        const wrongWeights = visibleText.filter(
          (node) => !['400', '600', '700'].includes(getComputedStyle(node).fontWeight),
        );
        const loadedFaces = [...document.fonts].filter(
          (font) => font.family.replaceAll('"', '') === 'Be Vietnam Pro' && font.status === 'loaded',
        );
        const describe = (node) => ({
          tag: node.tagName,
          text: node.textContent.trim().slice(0, 80),
          font: getComputedStyle(node).fontFamily,
          weight: getComputedStyle(node).fontWeight,
        });
        return {
          textNodes: visibleText.length,
          wrongFonts: wrongFonts.map(describe),
          wrongWeights: wrongWeights.map(describe),
          loadedWeights: [...new Set(loadedFaces.map((font) => font.weight))].sort(),
          scrollWidth: document.documentElement.scrollWidth,
          oldFonts: [...document.querySelectorAll('link[rel="stylesheet"]')]
            .filter((link) => /Inter|Space\+Grotesk|Plus\+Jakarta/.test(link.href))
            .map((link) => link.href),
          headers: [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
            .filter((node) => node.getClientRects().length)
            .map((node) => getComputedStyle(node).fontWeight),
          labels: [...document.querySelectorAll('button[class],label[class],legend[class],nav a[class]')]
            .filter((node) => node.getClientRects().length)
            .map((node) => getComputedStyle(node).fontWeight),
        };
      });
      expect(audit.textNodes, screen.page).toBeGreaterThan(0);
      expect(audit.loadedWeights, screen.page).toEqual(['400', '600', '700']);
      expect(audit.wrongFonts, screen.page).toEqual([]);
      expect(audit.wrongWeights, screen.page).toEqual([]);
      expect(audit.oldFonts, screen.page).toEqual([]);
      expect(audit.scrollWidth, `${screen.page} page overflow`).toBeLessThanOrEqual(width);
      expect(
        audit.headers.every((weight) => weight === '700'),
        `${screen.page} heading weights`,
      ).toBe(true);
      expect(
        audit.labels.every((weight) => weight === '600'),
        `${screen.page} label weights`,
      ).toBe(true);
      if (
        [
          'trang_chu',
          'dang_nhap',
          'quen_mat_khau',
          'xac_thuc_otp',
          'tim_kiem_su_kien',
          'tao_su_kien',
          'thanh_toan',
          'soat_ve',
        ].includes(screen.page)
      )
        await page.screenshot({
          path: `docs/verification/customization/font-${screen.page}-${width}.png`,
          fullPage: true,
          animations: 'disabled',
        });
    }
    expect(errors).toEqual([]);
  });
}
