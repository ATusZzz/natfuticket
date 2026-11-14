export function downloadRevenueCsv(report) {
  const escape = (value) => {
    let text = String(value ?? '');
    if (/^[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  const rows = [
    ['Từ ngày', report.from, 'Đến ngày', report.to, 'Múi giờ', report.timeZone],
    [
      'Ngày thanh toán',
      'Tiền thanh toán thành công',
      'Tiền thuộc đơn hiện đã hoàn',
      'Doanh thu còn lại',
    ],
    ...report.daily.map((day) => [
      day.day,
      day.grossAmount,
      day.refundedBookingAmount,
      day.netSales,
    ]),
    ['Tổng', report.grossAmount, report.refundedBookingAmount, report.netSales],
    [],
    ['Phí ghi nhận trên đối soát tạo trong kỳ', report.recordedPlatformFees],
    ['Tiền đã chuyển Organizer trong kỳ', report.paidOutAmount],
  ];
  const blob = new Blob(['\ufeff' + rows.map((row) => row.map(escape).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `doanh-thu-${report.from}-${report.to}.csv`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
