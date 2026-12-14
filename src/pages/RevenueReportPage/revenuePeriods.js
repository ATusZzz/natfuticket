export const periods = { day: 'Ngày', week: 'Tuần', month: 'Tháng' };

const iso = (date) => date.toISOString().slice(0, 10);
export const formatDate = (day) => day.split('-').reverse().join('/');
export const periodLabel = ({ from, to }) =>
  from === to ? formatDate(from) : formatDate(from) + ' – ' + formatDate(to);

function todayInVietnam() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());
}

export function quickRange(range) {
  const to = todayInVietnam();
  const start = new Date(to);
  if (range === 'year') start.setUTCMonth(start.getUTCMonth() - 11, 1);
  else start.setUTCDate(start.getUTCDate() - (range === 'week' ? 6 : 29));
  return { from: iso(start), to };
}

// The API already returns Vietnamese calendar dates. UTC here only advances the calendar.
export function groupRevenue(report, period) {
  if (!report?.daily.length) return [];
  const days = new Map(report.daily.map((row) => [row.day, row]));
  const lastPayment = report.daily.reduce((last, row) => (row.day > last ? row.day : last), todayInVietnam());
  const end = report.to < lastPayment ? report.to : lastPayment;
  const buckets = [];
  let bucket;
  for (const date = new Date(report.from); iso(date) <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const day = iso(date);
    if (
      !bucket ||
      period === 'day' ||
      (period === 'week' ? date.getUTCDay() === 1 : date.getUTCDate() === 1)
    ) {
      bucket = {
        from: day,
        grossAmount: 0,
        refundedBookingAmount: 0,
        netSales: 0,
        platformRevenue: 0,
        hasActivity: false,
      };
      buckets.push(bucket);
    }
    bucket.to = day;
    const row = days.get(day);
    if (!row) continue;
    bucket.hasActivity = true;
    // Add in hundredths to preserve the API's two decimal places.
    for (const field of ['grossAmount', 'refundedBookingAmount', 'netSales', 'platformRevenue']) {
      bucket[field] = (Math.round(bucket[field] * 100) + Math.round((row[field] ?? 0) * 100)) / 100;
    }
  }
  return buckets;
}
