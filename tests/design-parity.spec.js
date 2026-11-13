import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import screens from '../src/data/screens.json' with { type: 'json' };
import { withTypography } from '../src/styles/typography.js';

const properties = [
  'display',
  'position',
  'fontFamily',
  'fontSize',
  'fontWeight',
  'fontVariationSettings',
  'lineHeight',
  'letterSpacing',
  'color',
  'backgroundColor',
  'backgroundImage',
  'borderRadius',
  'borderColor',
  'borderWidth',
  'boxShadow',
  'padding',
  'margin',
  'gap',
  'alignItems',
  'justifyContent',
  'overflow',
  'opacity',
  'transform',
];
const resourceCache = new Map();

async function snapshot(page) {
  return page.evaluate(
    (keys) =>
      [document.querySelector('main'), ...document.querySelector('main').querySelectorAll('*')]
        .filter(
          (node) => !['SCRIPT', 'STYLE'].includes(node.tagName) && !node.closest('[data-parity-ignore]'),
        )
        .map((node) => {
          const style = getComputedStyle(node),
            rect = node.getBoundingClientRect();
          return {
            tag: node.tagName,
            classes: (node.getAttribute('class') || '').split(/\s+/).sort().join(' '),
            text:
              node.id === 'countdown-display'
                ? null
                : [...node.childNodes]
                    .filter((child) => child.nodeType === Node.TEXT_NODE)
                    .map((child) => child.textContent)
                    .join('')
                    .replace(/\s+/g, ' ')
                    .trim(),
            value: ['INPUT', 'SELECT', 'TEXTAREA'].includes(node.tagName) ? node.value : null,
            checked: node.tagName === 'INPUT' ? node.checked : null,
            rect: Object.fromEntries(
              ['x', 'y', 'width', 'height'].map((key) => {
                const origin = document.querySelector('main').getBoundingClientRect();
                const value = key === 'x' || key === 'y' ? rect[key] - origin[key] : rect[key];
                return [key, Math.round(value * 100) / 100];
              }),
            ),
            style: Object.fromEntries(keys.map((key) => [key, style[key]])),
          };
        }),
    properties,
  );
}

for (const size of [
  { label: 'desktop', width: 1440, height: 1000 },
  { label: 'mobile', width: 390, height: 844 },
]) {
  // Customized screens and newly documented admin modules have no original design to compare.
  for (const screen of screens.filter(
    ({ page }) =>
      ![
        'trang_chu',
        'tim_kiem_su_kien',
        'tao_su_kien',
        'dang_nhap',
        'quen_mat_khau',
        'xac_thuc_otp',
        'chi_tiet_su_kien',
        'thanh_toan',
        'tong_quan_btc',
        'quan_ly_nguoi_dung',
        'cau_hinh_he_thong',
      ].includes(page),
  )) {
    test(`${screen.page}: main content parity at ${size.label}`, async ({ page, context }, testInfo) => {
      await page.setViewportSize(size);
      // Both pages receive the same actual remote resources, including failed original URLs.
      await context.route(
        /https:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|lh3\.googleusercontent\.com|cdn\.tailwindcss\.com)/,
        async (route) => {
          const url = route.request().url();
          if (!resourceCache.has(url))
            resourceCache.set(
              url,
              route
                .fetch({ timeout: 15000 })
                .then(async (response) => ({
                  status: response.status(),
                  headers: response.headers(),
                  body: await response.body(),
                }))
                .catch(() => null),
            );
          const response = await resourceCache.get(url);
          if (response) await route.fulfill(response);
          else await route.abort();
        },
      );
      page.on('dialog', (dialog) => dialog.dismiss());
      const captures = [];
      for (const route of [`/design-reference/${screen.page}/code.html`, screen.route]) {
        await page.goto(route, { waitUntil: 'networkidle' });
        if (route.startsWith('/design-reference/')) {
          // Normalize only the approved font change; all other original styling stays intact.
          const originalTheme = await page.evaluate(() => window.tailwind.config);
          await page.evaluate((theme) => {
            window.tailwind.config = theme;
          }, withTypography(originalTheme));
          await page.addStyleTag({ url: '/src/styles/typography.css' });
          await expect(page.locator('body')).toHaveCSS('font-family', '"Be Vietnam Pro", sans-serif');
          if (screen.page === 'soat_ve') {
            // The new font also needs the title to shrink within its existing flex row.
            await page.locator('#btnFlashlight').evaluate((button) => {
              const controls = button.parentElement;
              controls.classList.add('shrink-0', 'whitespace-nowrap');
              controls.previousElementSibling.classList.add('min-w-0', 'flex-1');
            });
          }
        }
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('body')).toHaveCSS('margin-top', '0px');
        // Disable continuous source animations identically before inspecting layout.
        await page.addStyleTag({
          content:
            '*,*::before,*::after{animation:none!important;transition:none!important} header,footer{visibility:hidden!important}',
        });
        const pixels = await page.locator('main').first().screenshot({
          animations: 'disabled',
        });
        captures.push({ layout: await snapshot(page), pixels });
      }
      expect(captures[1].layout.length).toBe(captures[0].layout.length);
      const differences = [];
      for (let index = 0; index < captures[0].layout.length; index++) {
        const original = captures[0].layout[index],
          react = captures[1].layout[index];
        if (JSON.stringify(original) !== JSON.stringify(react)) differences.push({ index, original, react });
      }
      await fs.mkdir('docs/verification', { recursive: true });
      const first = PNG.sync.read(captures[0].pixels),
        second = PNG.sync.read(captures[1].pixels);
      let differentPixels = null;
      if (first.width === second.width && first.height === second.height)
        differentPixels = pixelmatch(first.data, second.data, null, first.width, first.height, {
          threshold: 0.1,
        });
      const record = {
        scope:
          'original main-content with approved Be Vietnam Pro typography and CheckIn title flex fit normalized; customized header/footer excluded; customized screens covered separately',
        screen: screen.page,
        viewport: size.label,
        elements: captures[0].layout.length,
        layoutDifferences: differences.length,
        differentPixels,
        width: first.width,
        height: first.height,
      };
      await fs.writeFile(
        `docs/verification/${screen.page}-${size.label}.json`,
        JSON.stringify({ ...record, differences }, null, 2),
      );
      if (differences.length || differentPixels) {
        await fs.writeFile(`docs/verification/${screen.page}-${size.label}-original.png`, captures[0].pixels);
        await fs.writeFile(`docs/verification/${screen.page}-${size.label}-react.png`, captures[1].pixels);
        await testInfo.attach('original', { body: captures[0].pixels, contentType: 'image/png' });
        await testInfo.attach('react', { body: captures[1].pixels, contentType: 'image/png' });
      }
      if (screen.page === 'giao_dien_mobile' && size.label === 'mobile') {
        await fs.writeFile(`docs/verification/${screen.page}-original.png`, captures[0].pixels);
        await fs.writeFile(`docs/verification/${screen.page}-react.png`, captures[1].pixels);
      }
      expect(differences.slice(0, 5), 'DOM structure, original classes, geometry and computed CSS').toEqual(
        [],
      );
      expect(second.width).toBe(first.width);
      expect(second.height).toBe(first.height);
      expect(differentPixels, 'Main content screenshot difference').toBe(0);
    });
  }
}
