import { getJson } from './api.js';
export const fetchTickets = (status, q, page, signal) =>
  getJson('/api/users/tickets?' + new URLSearchParams({ status, q, page, size: 4 }), { signal });
export const fetchTicket = (code, signal) =>
  getJson('/api/users/tickets/' + encodeURIComponent(code), { signal });
export const fetchTicketQr = (code, signal) =>
  getJson('/api/users/tickets/' + encodeURIComponent(code) + '/qr', { signal });
export const ticketStatuses = {
  VALID: 'Còn hiệu lực',
  USED: 'Đã sử dụng',
  CANCELLED: 'Đã hủy',
  EXPIRED: 'Đã hết hạn',
};
