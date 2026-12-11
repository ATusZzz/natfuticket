import { mockCustomer, buyer } from './customer.js';

export async function mockPayments(page) {
  await page.clock.install({ time: new Date('2026-12-11T00:00:00Z') });
  await mockCustomer(page);
  const state = {
    calls: [],
    booking: {
      bookingCode: 'NATFU-PAY-TEST', status: 'PENDING', cancelReason: null,
      bookingDate: '2026-12-11T00:00:00Z', serverTime: '2026-12-11T00:00:00Z',
      expiresAt: '2026-12-11T00:15:00Z', eventTitle: 'Sự kiện kiểm thử thanh toán',
      eventSlug: 'natfu-live-concert', showName: 'Suất chính', startsAt: '2027-12-20T12:00:00Z',
      venueName: 'Nhà hát NATFU', contactName: buyer.fullName, contactEmail: buyer.email,
      contactPhone: buyer.phone, subtotal: 100000, platformFeePercent: 5,
      platformFeeAmount: 5000, totalAmount: 105000,
      items: [{ ticketTypeId: 1, name: 'Vé thường', quantity: 2, unitPrice: 50000, subtotal: 100000 }],
      payments: [],
    },
    emailStatus: 'SENT', payError: null, historyError: false, detailError: false,
    resendError: false, payWait: null,
  };
  state.transactions = Array.from({ length: 5 }, (_, i) => ({
    transactionCode: 'PAY-TEST-' + i, gatewayTransactionId: 'SEPAY:TX-' + i,
    bookingCode: state.booking.bookingCode, eventTitle: 'Giao dịch kiểm thử ' + i,
    method: 'SEPAY', amount: 105000, paidAt: '2026-12-11T00:00:00Z',
    status: i === 4 ? 'REVIEW_REQUIRED' : 'SUCCESS', reason: i === 4 ? 'AMOUNT_MISMATCH' : null,
  }));
  await page.route('**/api/bookings/NATFU-PAY-TEST**', async (route) => {
    const request = route.request(), url = new URL(request.url());
    state.calls.push({ path: url.pathname, method: request.method(), headers: request.headers() });
    if (url.pathname.endsWith('/resend-confirmation-email')) {
      if (state.resendError) return route.fulfill({ status: 429, json: { message: 'Vui lòng chờ trước khi gửi lại.' } });
      state.emailStatus = 'SENDING';
      return route.fulfill({ json: { message: 'Đang gửi email xác nhận.' } });
    }
    if (url.pathname.endsWith('/payment') && request.method() === 'GET')
      return route.fulfill({ json: { bankName: 'VietinBank', accountName: 'NATFU TEST',
        accountNumber: '0000000001', amount: 105000, paymentCode: 'NATFU000000000001' } });
    if (url.pathname.endsWith('/payment')) {
      if (state.payWait) await state.payWait;
      if (state.payError) return route.fulfill({ status: 503, json: { message: state.payError } });
      state.booking = { ...state.booking, status: 'CONFIRMED' };
      return route.fulfill({ json: { message: 'Đã tiếp nhận thanh toán.' } });
    }
    return route.fulfill({ json: state.booking });
  });
  await page.route('**/api/users/transactions**', (route) => {
    const url = new URL(route.request().url());
    state.calls.push({ path: url.pathname, method: 'GET', query: url.search });
    if (url.pathname === '/api/users/transactions') {
      if (state.historyError) return route.fulfill({ status: 503, json: { message: 'Chưa tải được giao dịch.' } });
      const status = url.searchParams.get('status'), pageIndex = Number(url.searchParams.get('page'));
      const rows = state.transactions.filter((t) => !status || t.status === status);
      return route.fulfill({ json: { items: rows.slice(pageIndex * 4, pageIndex * 4 + 4),
        total: rows.length, size: 4, page: pageIndex, hasMore: (pageIndex + 1) * 4 < rows.length } });
    }
    if (state.detailError) return route.fulfill({ status: 404, json: { message: 'Không tìm thấy giao dịch.' } });
    const transaction = state.transactions.find((t) => url.pathname.endsWith('/' + t.transactionCode));
    return route.fulfill({ json: { transaction, booking: { ...state.booking, status: 'CONFIRMED' },
      emailStatus: state.emailStatus, refunds: state.refunds || [] } });
  });
  return state;
}
