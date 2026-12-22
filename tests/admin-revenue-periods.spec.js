import { test, expect } from '@playwright/test';
import { groupRevenue, periodLabel } from '../src/pages/RevenueReportPage/revenuePeriods.js';

const report = {
  from: '2024-02-29',
  to: '2024-03-04',
  daily: [
    { day: '2024-02-29', grossAmount: 100, refundedBookingAmount: 25, netSales: 75, platformRevenue: 0.1 },
    { day: '2024-03-03', platformRevenue: 0.2 },
    { day: '2024-03-04', grossAmount: 50, netSales: 50 },
  ],
};

test('daily series distinguishes missing days from fee-only days', () => {
  const days = groupRevenue(report, 'day');
  expect(days).toHaveLength(5);
  expect(days[1]).toMatchObject({ from: '2024-03-01', netSales: 0, hasActivity: false });
  expect(days[3]).toMatchObject({ netSales: 0, platformRevenue: 0.2, hasActivity: true });
  expect(periodLabel(days[0])).toBe('29/02/2024');
});

test('weekly totals preserve cents and start a new period on Monday', () => {
  const weeks = groupRevenue(report, 'week');
  expect(weeks).toHaveLength(2);
  expect(weeks[0]).toMatchObject({
    grossAmount: 100,
    refundedBookingAmount: 25,
    netSales: 75,
    platformRevenue: 0.3,
  });
  expect(periodLabel(weeks[0])).toBe('29/02/2024 – 03/03/2024');
  expect(weeks[1]).toMatchObject({ from: '2024-03-04', to: '2024-03-04', netSales: 50 });
});

test('monthly grouping keeps partial months without changing source rows', () => {
  const input = structuredClone(report);
  const months = groupRevenue(input, 'month');
  expect(months.map(({ netSales, platformRevenue }) => [netSales, platformRevenue])).toEqual([
    [75, 0.1],
    [50, 0.2],
  ]);
  expect(input).toEqual(report);
});

test('empty reports do not generate chart points', () => {
  expect(groupRevenue({ ...report, daily: [] }, 'day')).toEqual([]);
});
