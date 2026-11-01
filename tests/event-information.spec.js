import { test, expect } from '@playwright/test';

const ticketTiers = [
  { name: 'GA Standing', description: 'Phân khu đứng bên cánh sân khấu.' },
  { name: 'Fanzone VIP', description: 'Vị trí sát sàn diễn Runway' },
  { name: 'VVIP Diamond', description: 'Ghế đệm với góc nhìn trung tâm sân khấu' },
];

test('event information follows the requested order and expands without moving ticket selection into Details', async ({
  page,
}) => {
  await page.goto('/chi-tiet-su-kien');
  const information = page.getByTestId('event-information');
  await expect(information.locator('h2')).toHaveText([
    'Giới thiệu',
    'Sơ đồ',
    'Lịch diễn',
    'Thông tin vé',
    'Ban tổ chức',
  ]);
  await expect(information.locator('input,select,form')).toHaveCount(0);
  await expect(page.locator('#ticket-tiers-section')).toHaveCount(0);

  const introduction = page.getByRole('region', { name: 'Giới thiệu', exact: true });
  await expect(introduction.getByText('NSND Tự Long', { exact: true })).toBeHidden();
  const more = introduction.getByRole('button', { name: 'Xem thêm', exact: true });
  await more.focus();
  await page.keyboard.press('Enter');
  await expect(introduction.getByRole('button', { name: 'Thu gọn', exact: true })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(introduction.getByText('NSND Tự Long', { exact: true })).toBeVisible();
  await expect(introduction.getByRole('heading', { name: 'Quy định tham gia sự kiện' })).toBeVisible();
  await introduction.getByRole('button', { name: 'Thu gọn', exact: true }).click();
  await expect(introduction.getByText('NSND Tự Long', { exact: true })).toBeHidden();

  const schedule = page.getByRole('region', { name: 'Lịch diễn', exact: true });
  await schedule.getByRole('button').click();
  await expect(schedule.getByRole('list', { name: 'Lịch trình đêm diễn' })).toBeVisible();
  await expect(schedule.getByRole('heading', { name: 'Mở cổng & Check-in', exact: true })).toBeVisible();
  await schedule.getByRole('button').click();
  await expect(schedule.getByRole('list', { name: 'Lịch trình đêm diễn' })).toBeHidden();

  const tickets = page.getByRole('region', { name: 'Thông tin vé', exact: true });
  for (const tier of ticketTiers) {
    const toggle = tickets.getByRole('button', { name: new RegExp(`^${tier.name}`) });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(tickets.getByText(tier.description, { exact: false })).toBeVisible();
  }
  await expect(page.getByRole('region', { name: 'Ban tổ chức', exact: true })).toContainText(
    'Yeah1 Entertainment & SpaceSpeakers',
  );
  await schedule.getByRole('link', { name: 'Mua vé', exact: true }).click();
  await expect(page).toHaveURL(/\/thanh-toan\?event=anh-trai$/);
  await expect(page.getByRole('heading', { name: 'Chọn vé', exact: true })).toBeVisible();
  await expect(page.getByTestId('checkout-total')).toHaveText('0đ');
});
