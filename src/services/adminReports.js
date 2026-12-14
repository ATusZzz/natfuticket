import { adminQuery } from './adminApi.js';
import { ApiError, fetchApi } from './api.js';

function saveCsv(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportRevenueCsv({ from, to }, type, signal) {
  const params = adminQuery({ startDate: from, endDate: to, type });
  const response = await fetchApi('/api/admin/revenue/export?' + params, {
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(60000)]),
  });
  if (!response.ok || !response.headers.get('content-type')?.includes('text/csv')) {
    const error = await response.json().catch(() => null);
    throw new ApiError(error?.message || 'Không thể tải báo cáo. Vui lòng thử lại.', response.status);
  }
  const blob = await response.blob();
  if (!signal.aborted) saveCsv(blob, `doanh-thu-${type}-${from}-${to}.csv`);
}

export function downloadRevenueCsv(report, periods, unit) {
  const escape = (value) => {
    let text = String(value ?? '');
    if (/^[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const hasFees = report.daily.some((day) => day.platformRevenue != null);
  const rows = [
    ['Từ ngày', report.from, 'Đến ngày', report.to, 'Múi giờ', report.timeZone],
    [
      unit + ' thanh toán',
      'Tiền thanh toán thành công',
      'Tiền thuộc đơn hiện đã hoàn',
      'Net GMV',
      ...(hasFees ? ['Doanh thu thực nền tảng'] : []),
    ],
    ...periods.map((day) => [
      day.from === day.to ? day.from : day.from + ' – ' + day.to,
      day.grossAmount,
      day.refundedBookingAmount,
      day.netSales,
      ...(hasFees ? [day.platformRevenue] : []),
    ]),
    [
      'Tổng',
      report.grossAmount,
      report.refundedBookingAmount,
      report.netSales,
      ...(hasFees ? [report.recordedPlatformFees] : []),
    ],
    [],
    ['Phí ghi nhận trên đối soát tạo trong kỳ', report.recordedPlatformFees],
    ['Tiền đã chuyển Organizer trong kỳ', report.paidOutAmount],
  ];
  const blob = new Blob(['\ufeff' + rows.map((row) => row.map(escape).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  saveCsv(blob, `doanh-thu-${report.from}-${report.to}.csv`);
}
