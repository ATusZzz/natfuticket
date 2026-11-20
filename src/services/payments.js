import { getJson, postJson } from './api.js';
export const fetchPaymentInfo = (code, signal) =>
  getJson('/api/bookings/' + encodeURIComponent(code) + '/payment', { signal });
export const payBooking = (code) => postJson('/api/bookings/' + encodeURIComponent(code) + '/payment', {});
export const fetchTransactions = (status, page, signal) =>
  getJson('/api/users/transactions?' + new URLSearchParams({ status: status || '', page, size: 4 }), {
    signal,
  });
export const fetchTransaction = (code, signal) =>
  getJson('/api/users/transactions/' + encodeURIComponent(code), { signal });
export const resendConfirmationEmail = (code) =>
  postJson('/api/bookings/' + encodeURIComponent(code) + '/resend-confirmation-email', {});
export const transactionStatuses = {
  SUCCESS: 'Thành công',
  PENDING: 'Chờ xác nhận',
  FAILED: 'Không được xác nhận',
  REVIEW_REQUIRED: 'Cần hỗ trợ',
};
export const refundStatuses = {
  WAITING: 'Đang xử lý hoàn tiền',
  PROCESSING: 'Đang xử lý hoàn tiền',
  PENDING: 'Đang xử lý hoàn tiền',
  SUCCEEDED: 'Đã hoàn tiền',
  FAILED: 'Hoàn tiền chưa thành công',
  NEEDS_REVIEW: 'Đang kiểm tra hoàn tiền',
};
export const transactionReasons = {
  AMOUNT_MISMATCH: 'Số tiền chuyển không khớp với đơn. Vui lòng liên hệ bộ phận hỗ trợ NATFU Ticket.',
  ORDER_CANCELLED: 'Đơn đã hủy nên không được cấp vé.',
  PAID_AFTER_EXPIRY: 'Khoản thanh toán được ghi nhận sau hạn của đơn.',
  NO_STOCK_AFTER_EXPIRY: 'Đơn đã hết thời gian giữ vé và không còn đủ vé để cấp.',
  EVENT_UNAVAILABLE: 'Sự kiện hoặc suất diễn không còn đủ điều kiện cấp vé.',
  DUPLICATE_PAYMENT: 'Đơn đã thanh toán. Khoản chuyển thêm được xử lý hoàn lại.',
};
