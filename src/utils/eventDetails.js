const showDateTime = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function formatShowTime(value) {
  return value ? showDateTime.format(new Date(value)) : 'Chưa công bố';
}

export function canBuyTicket(event, show, ticket, now = Date.now()) {
  if (!event || !show || !ticket) return false;
  return (
    event.status === 'PUBLISHED' &&
    Date.parse(event.endDate) > now &&
    !['CANCELLED', 'COMPLETED'].includes(show.status) &&
    Date.parse(show.endTime) > now &&
    now >= Date.parse(ticket.saleStartAt) &&
    now < Date.parse(ticket.saleEndAt) &&
    ticket.remainingQuantity > 0
  );
}

export function findBookableShow(event, now = Date.now()) {
  return event.shows.find((show) =>
    show.ticketTypes.some((ticket) => canBuyTicket(event, show, ticket, now)),
  );
}

export function eventBookingUnavailableReason(event, now = Date.now()) {
  if (event.status === 'COMPLETED' || Date.parse(event.endDate) <= now) {
    return 'Sự kiện đã kết thúc';
  }

  const shows = event.shows.filter(
    (show) => !['CANCELLED', 'COMPLETED'].includes(show.status) && Date.parse(show.endTime) > now,
  );
  const statuses = shows.flatMap((show) =>
    show.ticketTypes.map((ticket) => ticketSaleStatus(event.status, show, ticket, now)),
  );
  if (statuses.includes('Hết vé')) return 'Hết vé';
  if (statuses.includes('Chưa mở bán')) return 'Chưa mở bán';
  if (statuses.includes('Đã đóng bán')) return 'Đã đóng bán';
  return 'Hiện chưa có vé để mua';
}

export function ticketSaleStatus(eventStatus, show, ticket, now = Date.now()) {
  if (eventStatus === 'COMPLETED' || show.status === 'COMPLETED' || new Date(show.endTime).getTime() <= now) {
    return 'Đã kết thúc';
  }
  if (now < new Date(ticket.saleStartAt).getTime()) return 'Chưa mở bán';
  if (now >= new Date(ticket.saleEndAt).getTime()) return 'Đã đóng bán';
  if (ticket.remainingQuantity <= 0) return 'Hết vé';
  return 'Đang mở bán';
}
