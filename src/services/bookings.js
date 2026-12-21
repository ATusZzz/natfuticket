import { getJson, postJson, postJsonWithStatus } from './api.js';

export const fetchBooking = (code, signal) =>
  getJson('/api/bookings/' + encodeURIComponent(code), { signal });
export const findBookingRequest = (key) => getJson('/api/bookings/by-request/' + encodeURIComponent(key));
export const cancelBooking = (code) => postJson('/api/bookings/' + encodeURIComponent(code) + '/cancel', {});
export const verifyBookingCaptcha = (showId, token) =>
  postJson('/api/bookings/captcha/verify', { showId: Number(showId), token });
export const createBooking = async (key, request, captchaToken) =>
  (await postJsonWithStatus('/api/bookings', request, 'POST', {
    'Idempotency-Key': key,
    'X-Booking-Captcha': captchaToken,
  })).data;
export const fetchBookings = (status, page, signal) =>
  getJson(
    '/api/users/bookings?' +
      new URLSearchParams({
        ...(status ? { status } : {}),
        page,
        size: 4,
      }),
    { signal },
  );

export const bookingStatuses = {
  PENDING: 'Chờ thanh toán',
  CONFIRMED: 'Đã xác nhận',
  CANCELLED: 'Đã hủy',
  REFUNDED: 'Đã hoàn tiền',
};
