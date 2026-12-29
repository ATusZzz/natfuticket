import { test, expect } from '@playwright/test';

const ROUTE = '/tong-quan-btc';

function makeEventsFixture() {
  return [
    {
      eventId: 201,
      slug: 'dem-nhac-mua-dong-2026',
      title: 'Đêm nhạc mùa đông 2026',
      status: 'COMPLETED',
      categoryName: 'Nhạc sống',
      venueName: 'Nhà hát Hòa Bình',
      city: 'TP. Hồ Chí Minh',
      startTime: '2026-12-20T12:00:00Z',
      endTime: '2026-12-20T15:00:00Z',
      endedAt: '2026-12-20T15:00:00Z',
      canCancel: false,
      canAccessPaymentInfo: true,
      hasPaymentInfo: false,
      payoutStatus: null,
      totalTickets: 500,
      soldTickets: 480,
      revenue: 480000000,
      showCount: 1,
    },
    {
      eventId: 202,
      slug: 'workshop-am-thuc-2027',
      title: 'Workshop Ẩm Thực 2027',
      status: 'PUBLISHED',
      categoryName: 'Hội thảo',
      venueName: 'Trung tâm GEM',
      city: 'TP. Hồ Chí Minh',
      startTime: '2027-05-10T10:00:00Z',
      endTime: '2027-05-10T14:00:00Z',
      endedAt: '2027-05-10T14:00:00Z',
      canCancel: true,
      canAccessPaymentInfo: false,
      hasPaymentInfo: false,
      payoutStatus: null,
      totalTickets: 200,
      soldTickets: 80,
      revenue: 40000000,
      showCount: 1,
    },
    {
      eventId: 203,
      slug: 'su-kien-da-huy',
      title: 'Hội chợ Mùa Thu (Đã hủy)',
      status: 'CANCELLED',
      categoryName: 'Triển lãm',
      venueName: 'SECC Quận 7',
      city: 'TP. Hồ Chí Minh',
      startTime: '2026-10-01T08:00:00Z',
      endTime: '2026-10-01T15:00:00Z',
      endedAt: null,
      canCancel: false,
      canAccessPaymentInfo: false,
      hasPaymentInfo: false,
      payoutStatus: null,
      totalTickets: 100,
      soldTickets: 0,
      revenue: 0,
      showCount: 1,
    },
    {
      eventId: 204,
      slug: 'gala-cuoi-nam-2026',
      title: 'Gala Cuối Năm 2026',
      status: 'COMPLETED',
      categoryName: 'Giải trí',
      venueName: 'White Palace',
      city: 'TP. Hồ Chí Minh',
      startTime: '2026-12-10T11:00:00Z',
      endTime: '2026-12-10T15:00:00Z',
      endedAt: '2026-12-10T15:00:00Z',
      canCancel: false,
      canAccessPaymentInfo: true,
      hasPaymentInfo: true,
      payoutStatus: 'COMPLETED',
      totalTickets: 1000,
      soldTickets: 1000,
      revenue: 100000000,
      showCount: 1,
    },
  ];
}

async function mockOrganizerAuth(page, role = 'ORGANIZER') {
  await page.route('**/api/auth/csrf**', (route) =>
    route.fulfill({
      status: 200,
      json: { token: 'csrf-payment-test' },
      headers: { 'set-cookie': 'XSRF-TOKEN=csrf-payment-test; Path=/' },
    }),
  );
  await page.route('**/api/auth/me', (route) =>
    route.fulfill({
      status: 200,
      json: {
        accountId: 2,
        userId: 2,
        email: role === 'STAFF' ? 'staff@natfu.test' : 'organizer@natfu.test',
        role,
        fullName: role === 'STAFF' ? 'Nhân viên soát vé' : 'Ban Tổ Chức NATFU',
      },
    }),
  );
}

test.describe('Organizer Payment Info & Payout Tracking', () => {
  test('opens check-in from the dashboard on the previous day without reloading', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-05-09T11:59:00+07:00') });
    await mockOrganizerAuth(page);
    let open = false;
    await page.route('**/api/organizer/events', (route) => {
      const event = makeEventsFixture()[1];
      event.startTime = '2027-05-10T00:00:00+07:00';
      event.canCheckIn = open;
      event.nextCheckInChangeAt = open ? event.endTime : '2027-05-09T12:00:00+07:00';
      return route.fulfill({ json: [event] });
    });
    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="202"]').click();
    const drawer = page.locator('#event-management-panel');
    await expect(drawer.getByText(/Mở soát vé từ/)).toBeVisible();
    open = true;
    await page.clock.fastForward(61000);
    await expect(drawer.locator('a[href^="/soat-ve"]')).toBeVisible();
  });

  test('refreshes eligibility at the last show end without reloading the page', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-05-10T13:59:00Z') });
    await mockOrganizerAuth(page);
    let ended = false;
    await page.route('**/api/organizer/events', (route) => {
      const event = makeEventsFixture()[1];
      event.canAccessPaymentInfo = ended;
      event.canCancel = !ended;
      return route.fulfill({ json: [event] });
    });
    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="202"]').click();
    await expect(page.getByTestId('panel-cancel-event-btn')).toBeVisible();
    await expect(page.getByTestId('panel-payment-info-btn')).toHaveCount(0);
    // The fixture's last show ends at 14:00 UTC. Only the server can grant access.
    ended = true;
    await page.clock.fastForward(61000);
    await expect(page.getByTestId('panel-payment-info-btn')).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('panel-cancel-event-btn')).toHaveCount(0);
  });

  test('refreshes an outdated missing-bank banner and keeps keyboard focus in the dialog', async ({ page }) => {
    await mockOrganizerAuth(page);
    await page.route('**/api/organizer/events', (route) => route.fulfill({ json: makeEventsFixture() }));
    await page.route('**/api/organizer/events/201/payment-info', (route) => route.fulfill({
      json: {
        eventId: 201, eventStatus: 'COMPLETED', editable: false,
        paymentInfo: { bankName: 'ABC', accountHolderName: 'BTC', accountNumber: '001234' },
        payout: { status: 'PROCESSING', payoutCode: 'TEST201', netAmount: 100000 },
      },
    }));
    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="201"]').click();
    const trigger = page.getByTestId('panel-payment-info-btn');
    await trigger.click();
    await expect(page.getByTestId('payout-status-badge')).toHaveText('Đang xử lý');
    await expect(page.getByTestId('event-payment-info-modal')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByTestId('payment-info-close-btn')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#event-payment-info-modal :focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(page.getByTestId('payment-info-missing-banner')).toHaveCount(0);
  });

  test('completed and just-ended events never link to the scanner', async ({ page }) => {
    await mockOrganizerAuth(page);
    const items = makeEventsFixture();
    items[0].canAccessPaymentInfo = false;
    items[1].startTime = '2020-01-01T00:00:00Z';
    items[1].endedAt = '2020-01-02T00:00:00Z';
    await page.route('**/api/organizer/events', (route) => route.fulfill({ json: items }));
    await page.goto(ROUTE);
    for (const id of [201, 202]) {
      await page.locator('[data-manage-event-btn="' + id + '"]').click();
      const drawer = page.locator('#event-management-panel');
      await expect(drawer.locator('a[href^="/soat-ve"]')).toHaveCount(0);
      await expect(drawer.getByText('Tiến độ soát vé', { exact: true })).toBeVisible();
      if (id === 201) await expect(drawer).toContainText('Sự kiện ở trạng thái Đã kết thúc');
      await expect(drawer).not.toContainText('Đã kết thúc không thể hủy');
      await page.getByTestId('close-event-drawer-btn').click();
    }
  });

  test('shows Cancel before end, replaces with Payment Info after end, hides both on CANCELLED', async ({
    page,
  }) => {
    await mockOrganizerAuth(page);
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );

    await page.goto(ROUTE);

    // 1. Sự kiện chưa kết thúc -> hiển thị nút Hủy sự kiện, chưa có nút Thông tin nhận tiền / banner
    await page.locator('[data-manage-event-btn="202"]').click();
    await expect(page.getByTestId('panel-cancel-event-btn')).toBeVisible();
    await expect(page.getByTestId('panel-payment-info-btn')).toHaveCount(0);
    await expect(page.getByTestId('payment-info-missing-banner')).toHaveCount(0);
    await page.getByTestId('close-event-drawer-btn').click();

    // 2. Sự kiện đã kết thúc & chưa có TK -> thay thế bằng Thông tin nhận tiền + banner nhắc nhở
    await page.locator('[data-manage-event-btn="201"]').click();
    await expect(page.getByTestId('panel-payment-info-btn')).toBeVisible();
    await expect(page.getByTestId('panel-cancel-event-btn')).toHaveCount(0);
    await expect(page.getByTestId('payment-info-missing-banner')).toBeVisible();
    await expect(page.getByTestId('payment-info-missing-banner')).toContainText(
      'Vui lòng bổ sung thông tin tài khoản ngân hàng',
    );
    await page.getByTestId('close-event-drawer-btn').click();

    // 3. Sự kiện đã hủy -> không hiển thị Hủy sự kiện và không mở Thông tin nhận tiền
    await page.locator('[data-manage-event-btn="203"]').click();
    await expect(page.getByTestId('panel-cancel-event-btn')).toHaveCount(0);
    await expect(page.getByTestId('panel-payment-info-btn')).toHaveCount(0);
    await expect(page.getByTestId('payment-info-missing-banner')).toHaveCount(0);
  });

  test('validates input, preserves leading zeros, masks/unmasks, updates, and hides missing banner', async ({
    page,
  }) => {
    await mockOrganizerAuth(page);
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );

    let savedBank = null;
    const putPayloads = [];

    await page.route('**/api/organizer/events/201/payment-info', async (route) => {
      if (route.request().method() === 'GET') {
        return route.fulfill({
          status: 200,
          json: {
            eventId: 201,
            eventStatus: 'COMPLETED',
            endedAt: '2026-12-20T15:00:00Z',
            eligiblePayoutAt: '2026-12-22T15:00:00Z',
            paymentInfo: savedBank,
            payout: null,
            editable: true,
          },
        });
      }
      const body = route.request().postDataJSON();
      putPayloads.push(body);
      savedBank = {
        bankName: body.bankName,
        accountHolderName: body.accountHolderName,
        accountNumber: body.accountNumber,
        updatedAt: '2026-12-21T10:00:00Z',
      };
      return route.fulfill({
        status: 200,
        json: {
          eventId: 201,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-20T15:00:00Z',
          eligiblePayoutAt: '2026-12-22T15:00:00Z',
          paymentInfo: savedBank,
          payout: null,
          editable: true,
        },
      });
    });

    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="201"]').click();
    await expect(page.getByTestId('payment-info-missing-banner')).toBeVisible();

    // Mở modal qua nút "Bổ sung ngay"
    await page.getByTestId('banner-add-payment-info-btn').click();
    const modal = page.getByTestId('event-payment-info-modal');
    await expect(modal).toBeVisible();
    await expect(modal.getByTestId('payout-status-badge')).toHaveText('Chưa lập phiếu');

    // Validation thất bại với số tài khoản chứa chữ cái & không làm mất dữ liệu đang nhập
    await modal.locator('#payment-bank-name').fill('Vietcombank');
    await modal.locator('#payment-account-holder').fill('NGUYỄN VĂN A');
    await modal.locator('#payment-account-number').fill('123ABC456');
    await modal.getByTestId('payment-info-save-btn').click();

    await expect(modal.getByText('Số tài khoản chỉ gồm chữ số 0-9')).toBeVisible();
    await expect(modal.locator('#payment-bank-name')).toHaveValue('Vietcombank');
    await expect(modal.locator('#payment-account-holder')).toHaveValue('NGUYỄN VĂN A');
    await expect(modal.locator('#payment-account-number')).toHaveValue('123ABC456');
    expect(putPayloads).toHaveLength(0);

    // Nhập số tài khoản có số 0 ở đầu và lưu thành công
    await modal.locator('#payment-account-number').fill('001234567890');
    await modal.getByTestId('payment-info-save-btn').click();

    await expect(modal.getByTestId('payment-info-success')).toBeVisible();
    expect(putPayloads).toHaveLength(1);
    expect(putPayloads[0]).toEqual({
      bankName: 'Vietcombank',
      accountHolderName: 'NGUYỄN VĂN A',
      accountNumber: '001234567890',
    });

    // Che số tài khoản ở chế độ xem & hiện khi bấm icon mắt
    await expect(modal.getByTestId('payment-info-account-number')).toHaveText(/•+7890$/);
    await modal.getByTestId('toggle-account-number-visibility').click();
    await expect(modal.getByTestId('payment-info-account-number')).toHaveText('001234567890');

    // Chỉnh sửa lại: form phải hiển thị giá trị đầy đủ (không dùng chuỗi che)
    await modal.getByTestId('payment-info-edit-btn').click();
    await expect(modal.locator('#payment-account-number')).toHaveValue('001234567890');
    await modal.locator('#payment-bank-name').fill('Techcombank');
    await modal.getByTestId('payment-info-save-btn').click();
    await expect(modal.getByTestId('payment-info-bank-name')).toHaveText('Techcombank');

    // Đóng modal -> banner thiếu thông tin nhận tiền phải đã biến mất
    await modal.getByTestId('payment-info-close-btn').click();
    await expect(page.getByTestId('payment-info-missing-banner')).toHaveCount(0);
  });

  test('renders all four payout statuses and enforces edit lock rules', async ({ page }) => {
    await mockOrganizerAuth(page);
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );

    const cases = [
      {
        status: 'PENDING',
        label: 'Chờ thanh toán',
        editable: false,
        payout: { payoutCode: 'NATFUP204', status: 'PENDING', netAmount: 95000000, transferredAt: null },
      },
      {
        status: 'PROCESSING',
        label: 'Đang xử lý',
        editable: false,
        payout: { payoutCode: 'NATFUP204', status: 'PROCESSING', netAmount: 95000000, transferredAt: null },
      },
      {
        status: 'COMPLETED',
        label: 'Đã thanh toán',
        editable: false,
        payout: {
          payoutCode: 'NATFUP204',
          status: 'COMPLETED',
          netAmount: 95000000,
          transferredAt: '2026-12-23T03:00:00Z',
        },
      },
      {
        status: 'REJECTED',
        label: 'Cần kiểm tra lại',
        editable: true,
        payout: { payoutCode: 'NATFUP204', status: 'REJECTED', netAmount: 95000000, transferredAt: null },
      },
    ];

    let activeCase = cases[0];
    await page.route('**/api/organizer/events/204/payment-info', (route) =>
      route.fulfill({
        status: 200,
        json: {
          eventId: 204,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-10T15:00:00Z',
          eligiblePayoutAt: '2026-12-12T15:00:00Z',
          paymentInfo: {
            bankName: 'Vietcombank',
            accountHolderName: 'CÔNG TY SỰ KIỆN NATFU',
            accountNumber: '009876543210',
            updatedAt: '2026-12-11T09:00:00Z',
          },
          payout: activeCase.payout,
          editable: activeCase.editable,
        },
      }),
    );

    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="204"]').click();

    for (const item of cases) {
      activeCase = item;
      await page.getByTestId('panel-payment-info-btn').click();
      const modal = page.getByTestId('event-payment-info-modal');
      await expect(modal.getByTestId('payout-status-badge')).toHaveText(item.label);
      await expect(modal.getByTestId('payout-code')).toHaveText('NATFUP204');
      await expect(modal.getByTestId('payout-net-amount')).toContainText('95.000.000');

      if (item.editable) {
        await expect(modal.getByTestId('payment-info-edit-btn')).toBeVisible();
        await expect(modal.getByTestId('payout-rejected-notice')).toBeVisible();
      } else {
        await expect(modal.getByTestId('payment-info-edit-btn')).toHaveCount(0);
        await expect(modal.getByTestId('payment-info-lock-notice')).toBeVisible();
      }

      if (item.status === 'COMPLETED') {
        await expect(modal.getByTestId('payout-transferred-at')).toContainText('10:00 - 23/12/2026');
      }

      await modal.getByTestId('payment-info-close-btn').click();
    }
  });

  test('prevents double submit, handles HTTP 409 lock reload, API error, and switching events cleanly', async ({
    page,
  }) => {
    await mockOrganizerAuth(page);
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );

    let putCount = 0;
    let event201Locked = false;
    let event204ShouldFail = true;

    await page.route('**/api/organizer/events/201/payment-info', async (route) => {
      if (route.request().method() === 'PUT') {
        putCount += 1;
        await new Promise((r) => setTimeout(r, 250));
        event201Locked = true;
        return route.fulfill({
          status: 409,
          json: { message: 'Thông tin nhận tiền đã được khóa do phiếu thanh toán đã được lập.' },
        });
      }
      return route.fulfill({
        status: 200,
        json: {
          eventId: 201,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-20T15:00:00Z',
          eligiblePayoutAt: '2026-12-22T15:00:00Z',
          paymentInfo: event201Locked
            ? {
                bankName: 'ACB',
                accountHolderName: 'BTC CŨ',
                accountNumber: '0011223344',
                updatedAt: '2026-12-21T08:00:00Z',
              }
            : null,
          payout: event201Locked
            ? { payoutCode: 'NATFUP201', status: 'PENDING', netAmount: 12000000, transferredAt: null }
            : null,
          editable: !event201Locked,
        },
      });
    });

    await page.route('**/api/organizer/events/204/payment-info', async (route) => {
      if (event204ShouldFail) {
        return route.fulfill({ status: 500, json: { message: 'Lỗi máy chủ' } });
      }
      return route.fulfill({
        status: 200,
        json: {
          eventId: 204,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-10T15:00:00Z',
          eligiblePayoutAt: '2026-12-12T15:00:00Z',
          paymentInfo: {
            bankName: 'BIDV',
            accountHolderName: 'GALA ORG',
            accountNumber: '00555666777',
            updatedAt: '2026-12-11T09:00:00Z',
          },
          payout: { payoutCode: 'NATFUP204', status: 'COMPLETED', netAmount: 95000000, transferredAt: '2026-12-23T03:00:00Z' },
          editable: false,
        },
      });
    });

    await page.goto(ROUTE);
    await page.locator('[data-manage-event-btn="201"]').click();
    await page.getByTestId('panel-payment-info-btn').click();
    const modal = page.getByTestId('event-payment-info-modal');

    await modal.locator('#payment-bank-name').fill('MB Bank');
    await modal.locator('#payment-account-holder').fill('NGUYỄN VĂN B');
    await modal.locator('#payment-account-number').fill('0088990011');

    // Nhấn lưu 2 lần liên tiếp -> nút bị khóa ngay và chỉ gửi 1 PUT request (chống double submit)
    await page.evaluate(() => {
      const btn = document.querySelector('[data-testid="payment-info-save-btn"]');
      btn?.click();
      btn?.click();
    });

    // Nhận 409 -> hiển thị thông báo lỗi & tự tải lại sang chế độ chỉ xem
    await expect(modal.getByTestId('payment-info-error')).toContainText('đã được khóa');
    await expect(modal.getByTestId('payout-status-badge')).toHaveText('Chờ thanh toán');
    await expect(modal.getByTestId('payment-info-edit-btn')).toHaveCount(0);
    expect(putCount).toBe(1);

    // Chuyển sang sự kiện 204 -> không hiển thị dữ liệu của 201, hiển thị lỗi API rồi retry thành công
    await modal.getByTestId('payment-info-close-btn').click();
    await page.getByTestId('close-event-drawer-btn').click();

    await page.locator('[data-manage-event-btn="204"]').click();
    await page.getByTestId('panel-payment-info-btn').click();
    await expect(modal.getByRole('alert')).toBeVisible();
    await expect(modal.getByText('ACB')).toHaveCount(0);

    event204ShouldFail = false;
    await modal.getByRole('button', { name: 'Thử lại' }).click();
    await expect(modal.getByTestId('payment-info-bank-name')).toHaveText('BIDV');
    await expect(modal.getByTestId('payout-code')).toHaveText('NATFUP204');
  });

  test('supports email deep-link directly when logged in and after login redirect, and cleans query params', async ({
    page,
  }) => {
    let signedIn = false;

    await page.route('**/api/auth/csrf**', (route) =>
      route.fulfill({ status: 200, json: { token: 'csrf-deeplink' } }),
    );
    await page.route('**/api/auth/me', (route) => {
      if (!signedIn) {
        return route.fulfill({ status: 401, json: { message: 'Chưa đăng nhập' } });
      }
      return route.fulfill({
        status: 200,
        json: {
          accountId: 2,
          userId: 2,
          email: 'organizer@natfu.test',
          role: 'ORGANIZER',
          fullName: 'Ban Tổ Chức NATFU',
        },
      });
    });
    await page.route('**/api/auth/login', (route) => {
      signedIn = true;
      return route.fulfill({ status: 200, json: { message: 'Đăng nhập thành công' } });
    });
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );
    await page.route('**/api/organizer/events/201/payment-info', (route) =>
      route.fulfill({
        status: 200,
        json: {
          eventId: 201,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-20T15:00:00Z',
          eligiblePayoutAt: '2026-12-22T15:00:00Z',
          paymentInfo: null,
          payout: null,
          editable: true,
        },
      }),
    );

    // Chưa đăng nhập -> mở link từ email -> chuyển sang /dang-nhap
    await page.goto(`${ROUTE}?eventId=201&action=payment-info`);
    await expect(page).toHaveURL(/\/dang-nhap/);

    // Đăng nhập -> tự quay lại đúng URL nội bộ và mở luôn modal Thông tin nhận tiền của sự kiện 201
    await page.locator('#login-email').fill('organizer@natfu.test');
    await page.locator('#login-password').fill('Password123!');
    await page.locator('#login-form button[type="submit"], form button[type="submit"]').first().click();

    const modal = page.getByTestId('event-payment-info-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Đêm nhạc mùa đông 2026');

    // Đóng modal -> xóa query param để tránh tự mở lại liên tục
    await modal.getByTestId('payment-info-close-btn').click();
    await expect(modal).toHaveCount(0);
    await expect(page).toHaveURL(/\/tong-quan-btc$/);

    // Đường dẫn sự kiện không thuộc quyền / không tồn tại -> hiện thông báo phù hợp
    await page.goto(`${ROUTE}?eventId=9999&action=payment-info`);
    await expect(page.getByTestId('organizer-deeplink-notice')).toContainText('Không tìm thấy sự kiện');
    await expect(page).toHaveURL(/\/tong-quan-btc$/);
  });

  test('blocks STAFF from accessing Organizer payment info route and keeps mobile responsive without horizontal overflow', async ({
    page,
  }) => {
    await mockOrganizerAuth(page, 'STAFF');
    await page.goto(`${ROUTE}?eventId=201&action=payment-info`);
    await expect(page).not.toHaveURL(/\/tong-quan-btc/);
    await expect(page.getByTestId('event-payment-info-modal')).toHaveCount(0);

    // Kiểm tra responsive trên viewport mobile 390x844
    await page.unrouteAll();
    await mockOrganizerAuth(page, 'ORGANIZER');
    await page.route('**/api/organizer/events', (route) =>
      route.fulfill({ status: 200, json: makeEventsFixture() }),
    );
    await page.route('**/api/organizer/events/201/payment-info', (route) =>
      route.fulfill({
        status: 200,
        json: {
          eventId: 201,
          eventStatus: 'COMPLETED',
          endedAt: '2026-12-20T15:00:00Z',
          eligiblePayoutAt: '2026-12-22T15:00:00Z',
          paymentInfo: null,
          payout: null,
          editable: true,
        },
      }),
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${ROUTE}?eventId=201&action=payment-info`);
    const modal = page.getByTestId('event-payment-info-modal');
    await expect(modal).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
