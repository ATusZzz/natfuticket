const showDateTime = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function formatShowTime(value) {
  return value ? showDateTime.format(new Date(value)) : 'Chưa công bố';
}

export function ticketSaleStatus(eventStatus, show, ticket, now = Date.now()) {
  if (eventStatus === 'COMPLETED' || show.status === 'COMPLETED' || new Date(show.endTime).getTime() <= now) {
    return 'Đã kết thúc';
  }
  if (ticket.remainingQuantity <= 0) return 'Hết vé';
  if (now < new Date(ticket.saleStartAt).getTime()) return 'Chưa mở bán';
  if (now >= new Date(ticket.saleEndAt).getTime()) return 'Đã đóng bán';
  return 'Đang mở bán';
}
