import { test, expect } from '@playwright/test';
import { eventDetailFromItem } from './fixtures/eventDetail.js';

const events = Array.from({ length: 14 }, (_, index) => ({
  id: 1000 + index,
  slug: `su-kien-${index + 1}`,
  title: `Sự kiện ${index + 1}`,
  thumbnailUrl: index === 1 ? null : 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
  categorySlug: index % 2 === 0 ? 'music' : 'workshop',
  categoryName: index % 2 === 0 ? 'Âm nhạc' : 'Hội thảo & Workshop',
  startsAt: index === 13 ? '2020-01-02T12:00:00Z' : `2026-12-${String(index + 1).padStart(2, '0')}T12:00:00Z`,
  venueName: 'Không gian sự kiện',
  city: index % 2 === 0 ? 'Hà Nội' : 'Hồ Chí Minh',
  priceFrom: index % 3 === 0 ? 0 : 250000,
  bookable: index !== 13,
  featured: index % 2 === 0 || index === 13,
}));

function responseFor(url) {
  const params = url.searchParams;
  const hasDates = params.has('from') || params.has('to');
  const now = Date.parse('2026-11-11T05:00:00Z');
  const selected = events.filter((event) => {
    const date = event.startsAt.slice(0, 10);
    return (!params.has('featured') || event.featured === (params.get('featured') === 'true')) &&
      (params.get('bookable') !== 'true' || event.bookable) &&
      (hasDates || Date.parse(event.startsAt) + 3 * 60 * 60 * 1000 > now) &&
      (hasDates || params.get('upcoming') !== 'true' || Date.parse(event.startsAt) >= now) &&
      (!params.has('category') || event.categorySlug === params.get('category')) &&
      (!params.has('city') || params.get('city').includes(event.city)) &&
      (!params.has('q') || event.title.includes(params.get('q'))) &&
      (!params.has('ticketType') || (params.get('ticketType') === 'free' ? event.priceFrom === 0 : event.priceFrom > 0)) &&
      (!params.has('from') || date >= params.get('from')) &&
      (!params.has('to') || date <= params.get('to'));
  }).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const page = Number(params.get('page'));
  const size = Number(params.get('size'));
  return {
    items: selected.slice(page * size, (page + 1) * size),
    total: selected.length,
    page,
    size,
    hasMore: (page + 1) * size < selected.length,
  };
}

test.beforeEach(async ({ page }) => {
  await page.route('**/api/events/*', (route) => {
    const slug = decodeURIComponent(new URL(route.request().url()).pathname.split('/').at(-1));
    const item = events.find((event) => event.slug === slug);
    return route.fulfill(item ? { json: eventDetailFromItem(item) } : { status: 404, json: { message: 'Không tìm thấy sự kiện.' } });
  });
  await page.route('**/api/categories', (route) => route.fulfill({ json: [
    { categoryId: 1, slug: 'music', name: 'Âm nhạc' },
    { categoryId: 2, slug: 'workshop', name: 'Hội thảo & Workshop' },
  ] }));
  await page.clock.install({ time: new Date('2026-11-11T12:00:00+07:00') });
  await page.route('**/api/auth/me', (route) => route.fulfill({ status: 401, json: {} }));
  await page.route('https://provinces.open-api.vn/api/v2/**', (route) => route.fulfill({ json: [
    { code: 1, name: 'Thành phố Hà Nội' },
    { code: 79, name: 'Thành phố Hồ Chí Minh' },
  ] }));
  await page.route('**/api/events?**', (route) => route.fulfill({
    json: responseFor(new URL(route.request().url())),
  }));
});

test('Home loads four API cards per section and opens details by slug', async ({ page }) => {
  // Kiểm tra: tải bốn sự kiện mỗi mục và mở chi tiết bằng slug.
  const requests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/events') requests.push(new URL(request.url()));
  });
  await page.goto('/home');
  const featured = page.getByRole('region', { name: 'Sự kiện nổi bật', exact: true });
  const upcoming = page.getByRole('region', { name: 'Sự kiện sắp tới', exact: true });
  await expect(featured.locator('article')).toHaveCount(4);
  await expect(upcoming.locator('article')).toHaveCount(4);
  const viewAllStyles = await Promise.all([featured, upcoming].map((section) => section.getByRole('link', { name: /Xem tất cả/ }).evaluate((link) => {
    const style = getComputedStyle(link);
    return [style.backgroundColor, style.borderColor, style.borderRadius, style.color, style.padding];
  })));
  expect(viewAllStyles[0]).toEqual(viewAllStyles[1]);
  expect(new Set(requests.map((url) => url.search))).toHaveProperty('size', 2);
  expect(requests.every((url) => url.searchParams.get('size') === '4')).toBe(true);
  expect(requests.every((url) => url.searchParams.get('upcoming') === 'true')).toBe(true);
  expect(requests.some((url) => url.searchParams.get('featured') === 'true')).toBe(true);
  expect(requests.every((url) => url.searchParams.get('bookable') === 'true')).toBe(true);
  await expect(upcoming).toContainText('Miễn phí');
  await featured.locator('article').first().getByRole('link').click();
  await expect(page).toHaveURL(/\/chi-tiet-su-kien\?slug=su-kien-1$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sự kiện 1');
});

test('Event card images stay 16:9 on Home and search results', async ({ page }) => {
  await page.route('https://res.cloudinary.com/demo/image/upload/sample.jpg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="navy"/></svg>',
    }),
  );
  await page.goto('/home');

  for (const name of ['Sự kiện nổi bật', 'Sự kiện sắp tới']) {
    const region = page.getByRole('region', { name, exact: true });
    const image = region.locator('article').first().locator('img');
    await expect(image).toHaveCSS('object-fit', 'cover');
    await expect(image).toHaveJSProperty('naturalWidth', 160);
    await expect(image.locator('..')).toHaveCSS('aspect-ratio', '16 / 9');
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tim-kiem-su-kien');
  const searchImage = page.getByTestId('event-result').first().locator('img');
  await expect(searchImage).toBeVisible();
  await expect(searchImage.locator('..')).toHaveCSS('aspect-ratio', '16 / 9');
  const { width, height } = await searchImage.boundingBox();
  expect(Math.abs(height - (width * 9) / 16)).toBeLessThan(1);
});

test('View all preserves upcoming through reload and pagination, then removes it on filtering', async ({ page }) => {
  // Kiểm tra: giữ upcoming khi tải lại hoặc phân trang và bỏ khi lọc.
  await page.goto('/home');
  await page.getByRole('region', { name: 'Sự kiện sắp tới', exact: true })
    .getByRole('link', { name: /Xem tất cả/ }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?upcoming=true$/);
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  await expect(page.getByText('13 sự kiện phù hợp', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('event-result')).toHaveCount(8);
  const nextPage = page.waitForRequest((request) => {
    const url = new URL(request.url());
    return url.pathname === '/api/events' && url.searchParams.get('page') === '1';
  });
  await page.getByRole('button', { name: 'Xem thêm sự kiện' }).click();
  const nextUrl = new URL((await nextPage).url());
  expect(nextUrl.searchParams.get('upcoming')).toBe('true');
  expect(nextUrl.searchParams.get('size')).toBe('8');
  await expect(page.getByTestId('event-result')).toHaveCount(13);
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await expect(page).toHaveURL(/upcoming=true/);
  await page.getByRole('combobox', { name: 'Danh mục', exact: true }).selectOption('music');
  await expect(page).toHaveURL(/\/tim-kiem-su-kien\?category=music$/);
  await expect(page.getByRole('button', { name: 'Xóa bộ lọc Sự kiện sắp tới' })).toHaveCount(0);
  await expect(page.getByTestId('event-result')).toHaveCount(7);

  await page.goto('/tim-kiem-su-kien?upcoming=true');
  await page.getByRole('searchbox', { name: 'Từ khóa tìm kiếm' }).fill('Sự kiện 14');
  await page.getByRole('searchbox', { name: 'Từ khóa tìm kiếm' }).press('Enter');
  await expect(page).toHaveURL((url) => !url.searchParams.has('upcoming'));
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện phù hợp', exact: true })).toBeVisible();
  await expect(page.getByTestId('event-result')).toHaveCount(0);
});

test('Date popup applies dates and only finds bookable events', async ({ page }) => {
  // Kiểm tra: chỉ áp dụng ngày sau khi xác nhận bộ lọc.
  await page.goto('/tim-kiem-su-kien?upcoming=true');
  await page.getByRole('button', { name: /^Thời gian diễn ra/ }).click();
  await expect(page).toHaveURL(/upcoming=true/);
  const calendar = page.getByRole('region', { name: 'Lọc theo ngày' });
  await calendar.getByRole('button', { name: '01/12/2026', exact: true }).click();
  await expect(calendar.getByRole('button', { name: 'Áp dụng' })).toBeDisabled();
  await calendar.getByRole('button', { name: '03/12/2026', exact: true }).click();
  await calendar.getByRole('button', { name: 'Áp dụng' }).click();
  await expect(page).toHaveURL((url) => !url.searchParams.has('upcoming') && url.searchParams.get('from') === '2026-12-01');
  await expect(page.getByTestId('event-result')).toHaveCount(3);

  await page.goto('/tim-kiem-su-kien?date=custom&from=2020-01-02&to=2020-01-02');
  await expect(page.getByRole('heading', { name: 'Không tìm thấy sự kiện phù hợp' })).toBeVisible();
  await expect(page.getByTestId('event-result')).toHaveCount(0);
  await page.goto('/chi-tiet-su-kien?slug=su-kien-14');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sự kiện 14');
  await expect(page.locator('#event-booking-status')).toHaveText('Sự kiện đã kết thúc');
  await expect(page.getByRole('button', { name: 'Mua vé ngay', exact: true })).toBeDisabled();
});

test('Featured view can be cleared and Home distinguishes API failure from empty results', async ({ page }) => {
  // Kiểm tra: xóa lọc nổi bật và phân biệt lỗi API với dữ liệu rỗng.
  let unavailable = true;
  await page.route('**/api/events?**', (route) => unavailable
    ? route.fulfill({ status: 503, json: { message: 'Không tải được sự kiện.' } })
    : route.fallback());
  await page.goto('/home');
  const featured = page.getByRole('region', { name: 'Sự kiện nổi bật', exact: true });
  const upcoming = page.getByRole('region', { name: 'Sự kiện sắp tới', exact: true });
  for (const section of [featured, upcoming]) {
    await expect(section.getByRole('heading')).toBeVisible();
    await expect(section.getByRole('status')).toHaveCount(0);
    await expect(section.getByRole('alert')).toHaveCount(0);
    await expect(section.getByRole('button', { name: 'Thử lại' })).toHaveCount(0);
    await expect(section.locator('article')).toHaveCount(0);
  }
  unavailable = false;
  await page.reload();
  await expect(featured.locator('article')).toHaveCount(4);
  await featured.getByRole('link', { name: /Xem tất cả/ }).click();
  await expect(page).toHaveURL(/featured=true&upcoming=true/);
  await expect(page.getByTestId('event-result')).toHaveCount(7);
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await page.getByRole('button', { name: 'Xóa bộ lọc', exact: true }).click();
  await expect(page).toHaveURL(/\/tim-kiem-su-kien$/);
  await expect(page.getByText('13 sự kiện phù hợp', { exact: true })).toBeVisible();

  await page.route('**/api/events?**', (route) => {
    const url = new URL(route.request().url());
    return route.fulfill({ json: { items: [], page: Number(url.searchParams.get('page')), total: 0, hasMore: false } });
  });
  await page.goto('/home');
  await expect(featured.getByRole('status')).toHaveText('Chưa có sự kiện nổi bật sắp diễn ra.');
  await expect(upcoming.getByRole('status')).toHaveText('Chưa có sự kiện sắp tới.');
});

for (const failure of ['server', 'network']) {
  test(`Initial ${failure} failure leaves Home and discovery empty without error or empty-state messages`, async ({ page }) => {
    // Kiểm tra: xử lý lỗi tải ban đầu mà không tạo dữ liệu giả.
    let unavailable = true;
    await page.route('**/api/events?**', (route) => {
      if (!unavailable) return route.fallback();
      return failure === 'network'
        ? route.abort('failed')
        : route.fulfill({ status: 502, contentType: 'text/plain', body: 'Bad Gateway' });
    });

    for (const path of ['/home', '/tim-kiem-su-kien']) {
      unavailable = true;
      await page.goto(path);
      await expect(page.getByRole('heading', {
        name: path === '/home' ? 'Sự kiện nổi bật' : 'Khám phá sự kiện', level: path === '/home' ? 2 : 1,
      })).toBeVisible();
      await expect(page.getByText('Đang tải sự kiện…', { exact: true })).toHaveCount(0);
      await expect(page.locator('article[data-event-id]')).toHaveCount(0);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Thử lại', exact: true })).toHaveCount(0);
      await expect(page.getByText('Không tìm thấy sự kiện phù hợp', { exact: true })).toHaveCount(0);
      await expect(page.getByText(/^Chưa có sự kiện/)).toHaveCount(0);
      await expect(page.getByText('Đã xảy ra lỗi', { exact: true })).toHaveCount(0);

      unavailable = false;
      await page.reload();
      await expect(page.locator('article[data-event-id]')).toHaveCount(8);
    }
  });
}

test('Danh mục mới từ API được giữ khi mở trang tìm kiếm', async ({ page }) => {
  await page.route('**/api/categories', (route) => route.fulfill({
    json: [{ categoryId: 80, slug: 'phim-doc-lap', name: 'Phim độc lập' }],
  }));
  await page.goto('/');
  const nav = page.getByRole('region', { name: 'Danh mục sự kiện' });
  await expect(nav.getByRole('link')).toHaveText(['Tất cả', 'Phim độc lập']);
  const request = page.waitForRequest('**/api/events?*category=phim-doc-lap*');
  await nav.getByText('Phim độc lập').click();
  await request;
  await page.getByRole('button', { name: 'Bộ lọc', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Danh mục', exact: true })).toHaveValue('phim-doc-lap');
  await expect(page.locator('option:checked', { hasText: 'Phim độc lập' })).toHaveCount(1);
});

test('Danh mục lỗi có thể tải lại và danh sách rỗng vẫn có Tất cả', async ({ page }) => {
  let failed = true;
  await page.route('**/api/categories', (route) =>
    route.fulfill(failed ? { status: 500, json: {} } : { json: [] }),
  );
  await page.goto('/');
  const nav = page.getByRole('region', { name: 'Danh mục sự kiện' });
  const retry = nav.getByRole('button', { name: 'Tải lại danh mục' });
  await expect(retry).toBeVisible();
  failed = false;
  await retry.click();
  await expect(nav.locator('nav')).toHaveAttribute('aria-busy', 'false');
  await expect(retry).toHaveCount(0);
  await expect(nav.getByRole('link')).toHaveText(['Tất cả']);
});
