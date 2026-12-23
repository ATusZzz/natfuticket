import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';
import { mockCustomer } from './fixtures/customer.js';
import { eventDetailFromItem } from './fixtures/eventDetail.js';

const categories = [
  { id: 'all', label: 'Tất cả' },
  { id: 'music', label: 'Âm nhạc' },
  { id: 'sports', label: 'Thể thao' },
  { id: 'stage', label: 'Sân khấu & Kịch' },
  { id: 'workshop', label: 'Hội thảo & Workshop' },
  { id: 'exhibition', label: 'Triển lãm & Nghệ thuật' },
  { id: 'festival', label: 'Lễ hội & Ẩm thực' },
  { id: 'acoustic', label: 'Đêm nhạc Acoustic' },
];

const errors = new WeakMap();
const sampleEvents = JSON.parse(
  await fs.readFile(new URL('../src/data/events.json', import.meta.url), 'utf8'),
);
const provinceNames = { hn: 'Thành phố Hà Nội', dn: 'Thành phố Đà Nẵng', hcm: 'Thành phố Hồ Chí Minh' };
const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd');

function eventApiPage(url) {
  const { q, category, city, ticketType, from, to, page, size } = Object.fromEntries(url.searchParams);
  const terms = q ? normalize(q).split(/\s+/) : [];
  const events = sampleEvents
    .filter(
      (event) =>
        terms.every((term) => normalize(event.title).includes(term)) &&
        (!category || event.categories.includes(category)) &&
        (!city || provinceNames[event.city] === city) &&
        (!ticketType || (ticketType === 'free' ? event.price === 0 : event.price > 0)) &&
        (!from || event.date >= from) &&
        (!to || event.date <= to),
    )
    .sort((first, second) => first.date.localeCompare(second.date));
  const offset = Number(page) * Number(size);
  const items = events.slice(offset, offset + Number(size)).map((event) => {
    const categorySlug = category || event.categories[0];
    return {
      id: 100 + sampleEvents.indexOf(event),
      slug: event.id,
      title: event.title,
      thumbnailUrl: event.image,
      categorySlug,
      categoryName: categories.find(({ id }) => id === categorySlug).label,
      startsAt: new Date(event.date + 'T' + event.time + ':00+07:00').toISOString(),
      venueName: event.venue,
      city: provinceNames[event.city],
      priceFrom: event.price,
    };
  });
  return {
    items,
    page: Number(page),
    size: Number(size),
    total: events.length,
    hasMore: offset + items.length < events.length,
  };
}

test.beforeEach(async ({ page }) => {
  await mockCustomer(page);
  await page.route('**/api/categories', (route) => route.fulfill({
    json: categories.slice(1).map(({ id, label }, index) => ({
      categoryId: index + 1, slug: id, name: label,
    })),
  }));
  await page.route('**/api/banners?source=events', (route) =>
    route.fulfill({
      json: sampleEvents.filter((event) => event.headline).map((event) => ({
        id: event.id,
        title: event.title,
        imageUrl: event.image,
        targetUrl: '/chi-tiet-su-kien?slug=' + event.id,
      })),
    }),
  );
  await page.route('**/api/events/*', (route) => {
    const slug = decodeURIComponent(new URL(route.request().url()).pathname.split('/').at(-1));
    const item = eventApiPage(new URL('http://fixture.test/api/events?page=0&size=50')).items.find(
      (event) => event.slug === slug,
    );
    return route.fulfill(
      item
        ? { json: eventDetailFromItem(item) }
        : { status: 404, json: { message: 'Không tìm thấy sự kiện.' } },
    );
  });
  errors.set(page, []);
  page.on('pageerror', (error) => errors.get(page).push(error.message));
  await page.route('https://provinces.open-api.vn/api/v2/**', (route) =>
    route.fulfill({
      json: [
        { code: 1, name: 'Thành phố Hà Nội' },
        { code: 22, name: 'Tỉnh Quảng Ninh' },
        { code: 48, name: 'Thành phố Đà Nẵng' },
        { code: 79, name: 'Thành phố Hồ Chí Minh' },
      ],
    }),
  );
  await page.route('**/api/events?**', (route) => {
    const url = new URL(route.request().url());
    const ticketType = url.searchParams.get('ticketType');
    if (ticketType && !['free', 'fee'].includes(ticketType)) {
      return route.fulfill({ status: 400, json: { message: 'Loại vé phải là free hoặc fee.' } });
    }
    return route.fulfill({ json: eventApiPage(url) });
  });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page), 'React runtime errors').toEqual([]);
});

test('home categories contain plain labels and every category opens matching results', async ({ page }) => {
  // Kiểm tra: hiển thị danh mục và mở đúng kết quả tương ứng.
  for (const category of categories) {
    await page.goto('/');
    const section = page.getByRole('region', { name: 'Danh mục sự kiện' });
    await expect(section.getByRole('link')).toHaveText(categories.map((item) => item.label));
    await expect(section.locator('svg, img, .material-symbols-outlined')).toHaveCount(0);
    await expect(page.getByText('Xem Teaser', { exact: false })).toHaveCount(0);
    await expect(page.getByText('Đang Thịnh Hành', { exact: false })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /Xem tất cả/i })).toHaveCount(2);
    await section.locator(`[data-category="${category.id}"]`).click();
    await expect(page).toHaveURL(
      category.id === 'all' ? /\/tim-kiem-su-kien$/ : new RegExp(`category=${category.id}`),
    );
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    const cards = page.getByTestId('event-result');
    await expect(cards.first()).toBeVisible();
    if (category.id !== 'all') {
      for (const card of await cards.all())
        await expect(card).toHaveAttribute('data-categories', new RegExp(`\\b${category.id}\\b`));
    }
  }
});

test('all six customer headers submit accent-insensitive search using Enter or the search button', async ({
  page,
}) => {
  // Kiểm tra: tìm tiếng Việt không dấu từ các header người dùng.
  for (const [index, route] of [
    '/',
    '/tim-kiem-su-kien',
    '/chi-tiet-su-kien',
    '/ve-cua-toi',
    '/thanh-toan',
    '/ticket-qr',
  ].entries()) {
    await page.goto(route);
    const search = page.getByRole('form', { name: 'Tìm kiếm trên Header' });
    await expect(search.getByRole('combobox')).toHaveCount(0);
    await expect(search.getByRole('searchbox')).toHaveAttribute('placeholder', 'Bạn tìm gì hôm nay?');
    await search.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' }).fill('ha anh tuan');
    if (index % 2) await search.getByRole('button', { name: 'Tìm kiếm', exact: true }).click();
    else await search.getByRole('searchbox').press('Enter');
    await expect(page).toHaveURL(/\/tim-kiem-su-kien\?q=ha\+anh\+tuan$/);
    await expect(page.getByTestId('event-result')).toHaveCount(1);
    await expect(page.getByTestId('event-result')).toContainText('HÀ ANH TUẤN');
  }

  const query = page.getByRole('searchbox', { name: 'Từ khóa tìm kiếm' });
  await query.fill('Hà Anh Tuấn');
  await query.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'Hà Anh Tuấn');
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'ha-anh-tuan');
  await page.getByTestId('event-result').getByRole('link').click();
  await expect(page).toHaveURL(/\/chi-tiet-su-kien\?slug=ha-anh-tuan$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('HÀ ANH TUẤN');
  await page.goBack();
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'ha-anh-tuan');

  await query.fill('Nhà hát Hòa Bình');
  await query.press('Enter');
  await expect(page).toHaveURL((url) => url.searchParams.get('q') === 'Nhà hát Hòa Bình');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện phù hợp' })).toBeVisible();
});

test('URL state persists through reload, removing a chip and browser back', async ({ page }) => {
  // Kiểm tra: giữ bộ lọc qua tải lại, xóa và quay lại trang.
  await page.goto('/tim-kiem-su-kien?category=music&q=concert');
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await page.reload();
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await page.getByRole('button', { name: 'Xóa bộ lọc concert', exact: true }).click();
  await expect(page).toHaveURL(/\?category=music$/);
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await page.goBack();
  await expect(page.getByTestId('event-result')).toHaveCount(2);
  await expect(page.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' })).toHaveValue('concert');
});

test('show more displays the remaining events and resets after a filter change', async ({ page }) => {
  // Kiểm tra: tải thêm kết quả và reset trang khi đổi bộ lọc.
  let failNextPage = true;
  await page.route('**/api/events?**', (route) => {
    const url = new URL(route.request().url());
    return failNextPage && url.searchParams.get('page') === '1'
      ? route.fulfill({ status: 503, json: { message: 'Tạm thời không tải được sự kiện.' } })
      : route.fallback();
  });
  await page.goto('/tim-kiem-su-kien');
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await expect(page.getByText('11 sự kiện phù hợp', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
  await expect(page.getByRole('button', { name: 'Xem thêm sự kiện' })).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Thử lại', exact: true })).toHaveCount(0);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  failNextPage = false;
  await page.reload();
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(11);
  await expect(page.getByRole('button', { name: 'Xem thêm sự kiện' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('combobox', { name: 'Danh mục', exact: true }).selectOption('music');
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(8);
});

test('province, category, ticket type and calendar range compose on the results page', async ({ page }) => {
  // Kiểm tra: kết hợp tỉnh, danh mục, loại vé và ngày.
  let provinceApiUnavailable = true;
  await page.route('https://provinces.open-api.vn/api/v2/**', (route) =>
    provinceApiUnavailable ? route.fulfill({ status: 503 }) : route.fallback(),
  );
  await page.clock.install({ time: new Date('2025-04-20T12:00:00+07:00') });
  await page.goto('/tim-kiem-su-kien');
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  const toolbar = page.getByRole('group', { name: 'Bộ lọc nâng cao' });
  const region = toolbar.getByRole('combobox', { name: 'Khu vực' });
  const category = toolbar.getByRole('combobox', { name: 'Danh mục' });
  const ticketType = toolbar.getByRole('combobox', { name: 'Loại vé' });
  const clear = toolbar.getByRole('button', { name: 'Xóa bộ lọc' });
  await expect(toolbar.getByText('Không tải được danh sách tỉnh thành.', { exact: false })).toBeVisible();
  provinceApiUnavailable = false;
  await toolbar.getByRole('button', { name: 'Thử lại' }).click();
  await expect(region.locator('option')).toContainText(['Tỉnh Quảng Ninh']);
  await expect(ticketType.locator('option')).toHaveText(['Tất cả', 'Miễn phí', 'Có phí']);
  const boxes = await Promise.all([region, category, ticketType, clear].map((field) => field.boundingBox()));
  expect(boxes.map((box) => Math.round(box.y))).toEqual(Array(4).fill(Math.round(boxes[0].y)));
  expect(boxes.map((box) => box.x)).toEqual(boxes.map((box) => box.x).sort((a, b) => a - b));
  await region.selectOption('79');
  await ticketType.selectOption('fee');
  const filterCount = page
    .getByRole('button', { name: 'Bộ lọc', exact: true })
    .locator('span[aria-hidden="true"]')
    .filter({ hasText: /^2$/ });
  await expect(filterCount).toHaveCSS('background-color', 'rgb(250, 232, 225)');
  await expect(filterCount).toHaveCSS('color', 'rgb(169, 54, 36)');
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  await page.getByRole('button', { name: /^Thời gian diễn ra/ }).click();
  const calendar = page.getByRole('region', { name: 'Lọc theo ngày' });
  const apply = calendar.getByRole('button', { name: 'Áp dụng' });
  await expect(calendar.getByRole('heading')).toHaveCount(2);
  await calendar.getByRole('button', { name: '23/04/2025', exact: true }).click();
  await expect(apply).toBeDisabled();
  await calendar.getByRole('button', { name: '26/04/2025', exact: true }).click();
  await expect(apply).toBeEnabled();
  await expect(page.getByTestId('event-result')).toHaveCount(5);
  const rangeRequest = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname === '/api/events' && url.searchParams.has('from');
  });
  await apply.click();
  expect(Object.fromEntries(new URL((await rangeRequest).url()).searchParams)).toMatchObject({
    city: 'Thành phố Hồ Chí Minh',
    ticketType: 'fee',
    from: '2025-04-23',
    to: '2025-04-26',
    page: '0',
  });
  await expect(page.getByTestId('event-result')).toHaveCount(1);
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'van-gogh');
  await ticketType.selectOption('free');
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'book-fair');
  await category.selectOption('music');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện phù hợp' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xem thêm sự kiện' })).toHaveCount(0);
  await clear.click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
});

test('mobile calendar applies Vietnamese date presets and resets independently', async ({ page }) => {
  // Kiểm tra: áp dụng và reset bộ lọc ngày trên màn hình nhỏ.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install({ time: new Date('2025-04-20T00:05:00+07:00') });
  await page.goto('/tim-kiem-su-kien');
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  const toolbar = page.getByRole('group', { name: 'Bộ lọc nâng cao' });
  const clear = await toolbar.getByRole('button', { name: 'Xóa bộ lọc' }).boundingBox();
  const ticketType = await toolbar.getByRole('combobox', { name: 'Loại vé' }).boundingBox();
  expect(clear.y).toBeGreaterThan(ticketType.y);
  const trigger = page.getByRole('button', { name: /^Thời gian diễn ra/ });
  const calendar = page.getByRole('region', { name: 'Lọc theo ngày' });
  await trigger.click();
  await expect(calendar.getByRole('heading')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await calendar.getByRole('button', { name: 'Ngày mai', exact: true }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await calendar.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(1);
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'saigon-teu');
  await trigger.click();
  await calendar.getByRole('button', { name: 'Cuối tuần này', exact: true }).click();
  await calendar.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(page.getByTestId('event-result')).toHaveCount(1);
  await expect(page.getByTestId('event-result')).toHaveAttribute('data-event-slug', 'chillies');
  await trigger.click();
  await calendar.getByRole('button', { name: 'Thiết lập lại' }).click();
  await calendar.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
});

test('banner rotates every three seconds, loops and continues after hover or manual selection', async ({
  page,
}) => {
  // Kiểm tra: đổi banner mỗi ba giây và tiếp tục sau thao tác thủ công.
  await page.clock.install({ time: new Date('2025-04-20T12:00:00Z') });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const banner = page.getByRole('region', { name: 'Banner sự kiện' });
  const selected = (index) => banner.getByRole('button', { name: `Chuyển đến banner ${index}`, exact: true });
  await expect(banner).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 10000).toISOString()));

  await selected(2).click();
  await selected(1).click();
  await page.getByRole('searchbox', { name: 'Tìm kiếm sự kiện' }).focus();
  await page.mouse.move(0, 0);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(2999);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(1);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await expect(banner.getByRole('heading', { level: 1 })).toHaveText('HÀ ANH TUẤN - SKETCH A ROSE TOUR');
  await page.clock.runFor(3000);
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(3000);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await banner.hover();
  await page.clock.runFor(3000);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await selected(3).click();
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await expect(selected(3)).toBeFocused();
  await page.clock.runFor(2999);
  await expect(selected(3)).toHaveAttribute('aria-current', 'true');
  await page.clock.runFor(1);
  await expect(selected(1)).toHaveAttribute('aria-current', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(3000);
  await expect(selected(2)).toHaveAttribute('aria-current', 'true');
  await page.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).first().click();
  await page.goto('/tim-kiem-su-kien');
  await page.clock.runFor(10000);
  await expect(page.getByRole('searchbox', { name: 'Từ khóa tìm kiếm', exact: true })).toBeVisible();
});

test('all banner slides overlay controls inside the image on desktop and mobile', async ({
  page,
}, testInfo) => {
  // Kiểm tra vị trí nút xem chi tiết và chấm chuyển trang trên từng ảnh.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const banner = page.getByRole('region', { name: 'Banner sự kiện' });
  await expect(banner).toBeVisible();
  await page.clock.pauseAt(await page.evaluate(() => new Date(Date.now() + 10000).toISOString()));
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    for (const index of [1, 2, 3]) {
      await banner.getByRole('button', { name: `Chuyển đến banner ${index}`, exact: true }).click();
      const heading = banner.getByRole('heading', { level: 1 });
      const imageArea = await banner.locator('.home-hero__images').boundingBox();
      await expect(heading).toHaveText(sampleEvents.filter((event) => event.headline)[index - 1].title);
      for (const target of [
        banner.getByRole('link', { name: 'Xem chi tiết' }),
        banner.locator('.home-hero__pagination'),
      ]) {
        const box = await target.boundingBox();
        expect(box.y).toBeGreaterThan(imageArea.y);
        expect(box.y + box.height).toBeLessThan(imageArea.y + imageArea.height);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await banner.screenshot({
        path: testInfo.outputPath(`banner-${width}-${index}.png`),
        animations: 'disabled',
      });
    }
  }
});

test('header discovery opens unfiltered results and the logo returns Home at every breakpoint', async ({
  page,
}) => {
  // Kiểm tra: điều hướng khám phá và quay về trang chủ ở các kích thước.
  for (const width of [1440, 834, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const header = page.locator('header[data-customer-header]');
    const discovery = header.getByRole('link', { name: 'Khám phá', exact: true });
    await expect(discovery).not.toHaveAttribute('aria-current', 'page');
    await discovery.click();
    await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
    await expect(discovery).toHaveAttribute('aria-current', 'page');
    await expect(page.getByTestId('event-result')).toHaveCount(8);

    const search = page.getByRole('search', { name: 'Tìm sự kiện', exact: true });
    await search.getByRole('searchbox').fill('chillies');
    await search.getByRole('button', { name: 'Tìm kiếm', exact: true }).click();
    await expect(page).toHaveURL(/q=chillies$/);
    await expect(page.getByTestId('event-result')).toHaveCount(1);
    await expect(page.getByTestId('event-result')).toContainText('CHILLIES');

    await discovery.click();
    await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
    await expect(page.getByTestId('event-result')).toHaveCount(8);
    await header.getByRole('link', { name: 'NATFU Ticket — Trang chủ' }).click();
    await expect(page).toHaveURL(/\/$/);
  }
});

test('home and results have consistent branding, responsive grids and no page overflow', async ({ page }) => {
  // Kiểm tra: bố cục trang chủ và kết quả không tràn ngang.
  await fs.mkdir('docs/verification/customization', { recursive: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const [label, route] of [
      ['home', '/'],
      ['results-all', '/tim-kiem-su-kien'],
      ['results-music', '/tim-kiem-su-kien?category=music'],
    ]) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(
        page.locator('header').getByRole('link', { name: 'NATFU Ticket — Trang chủ' }),
      ).toBeVisible();
      await expect(page.locator('footer')).toContainText('© 2026 NATFU Ticket');
      if (label !== 'home') {
        const columns = await page
          .getByTestId('event-results-grid')
          .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
        expect(columns).toBe(width === 1440 ? 4 : 1);
        await page.getByTestId('event-result').last().scrollIntoViewIfNeeded();
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.screenshot({
        path: `docs/verification/customization/${label}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      });
    }
  }
});

test('footer displays public email and phone as plain text', async ({ page }) => {
  await page.route('**/api/platform-config', (route) =>
    route.fulfill({
      json: {
        platformName: 'NATFU Live',
        supportEmail: 'hotro@example.invalid',
        supportPhone: '+84 (28) 1234-5678',
      },
    }),
  );
  await page.goto('/');
  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();
  await expect(footer.getByRole('link', { name: 'NATFU Live — Trang chủ' })).toHaveAttribute('href', '/');
  await expect(footer).toContainText('© 2026 NATFU Live');
  await expect(footer.getByText('hotro@example.invalid')).toBeVisible();
  await expect(footer.getByText('+84 (28) 1234-5678')).toBeVisible();
  await expect(footer.getByRole('link')).toHaveCount(1);
  await page.setViewportSize({ width: 375, height: 800 });
  expect(await footer.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBeTruthy();
});

test('footer keeps the default name when public settings are unavailable', async ({ page }) => {
  await page.route('**/api/platform-config', (route) => route.fulfill({ status: 503, json: {} }));
  const response = page.waitForResponse('**/api/platform-config');
  await page.goto('/');
  const footer = page.locator('footer');
  await footer.scrollIntoViewIfNeeded();
  await response;
  await expect(footer.getByRole('link', { name: 'NATFU Ticket — Trang chủ' })).toBeVisible();
  await expect(footer.locator('.site-footer-contact')).toHaveCount(0);
});
