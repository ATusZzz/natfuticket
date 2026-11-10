const calendarZone = 'Asia/Ho_Chi_Minh';
const vietnamDate = new Intl.DateTimeFormat('vi-VN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: calendarZone,
});

export const datePresets = [
  { id: 'all', label: 'Tất cả các ngày' },
  { id: 'today', label: 'Hôm nay' },
  { id: 'tomorrow', label: 'Ngày mai' },
  { id: 'weekend', label: 'Cuối tuần này' },
  { id: 'this-month', label: 'Tháng này' },
];

export const dateModes = [...datePresets.map(({ id }) => id), 'custom', 'week', 'month'];

export function formatEventDate(date) {
  return vietnamDate.format(utcDate(date));
}

export function dateFilterLabel({ date, from, to }) {
  if (date === 'week') return '7 ngày tới';
  if (date === 'month') return '30 ngày tới';
  if (date === 'custom') {
    if (from && to && from !== to) return `${formatEventDate(from)} – ${formatEventDate(to)}`;
    return from || to ? formatEventDate(from || to) : 'Chọn khoảng ngày';
  }
  return datePresets.find(({ id }) => id === date)?.label;
}

export function todayInVietnam(now = new Date()) {
  const parts = Object.fromEntries(vietnamDate.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function utcDate(value) {
  return new Date(value + 'T00:00:00Z');
}

export function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) return '';
  const date = utcDate(value);
  return Number.isFinite(date.getTime()) && dateKey(date) === value ? value : '';
}

export function moveMonth(month, offset) {
  const date = utcDate(month);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return dateKey(date);
}

export function moveDay(day, offset) {
  const date = utcDate(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return dateKey(date);
}

export function eventDateRange({ date, from, to }, today = todayInVietnam()) {
  if (date === 'custom') return { from, to };
  if (date === 'today') return { from: today, to: today };
  if (date === 'tomorrow') {
    const tomorrow = moveDay(today, 1);
    return { from: tomorrow, to: tomorrow };
  }
  if (date === 'weekend') {
    const weekday = (utcDate(today).getUTCDay() + 6) % 7;
    return { from: moveDay(today, 5 - weekday), to: moveDay(today, 6 - weekday) };
  }
  if (date === 'this-month') {
    const first = today.slice(0, 7) + '-01';
    return { from: first, to: moveDay(moveMonth(first, 1), -1) };
  }
  if (date === 'week' || date === 'month') {
    return { from: today, to: moveDay(today, date === 'week' ? 7 : 30) };
  }
  return {};
}
