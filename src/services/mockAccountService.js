/**
 * Mock data for the personal account management screens.
 * Covers Use Cases [14] Manage Profile, [15] Manage Bookings, [16] View Transaction History.
 * No real backend calls – illustrative only.
 */

// ── [14] Thông tin cá nhân ───────────────────────────────────────────────────
export const demoProfile = {
  fullName: 'Nguyễn Thị Mai Anh',
  email: 'maianh.nguyen@email.vn',
  phone: '0901 234 567',
  birthDate: '1998-07-15',
  gender: 'female',
  avatarUrl:
    'https://lh3.googleusercontent.com/aida/AEtjO1WPGVezWD3CyGF4hIAw-XqGA1PWs-n1jbjB01fQO2tQ8kialP3puzGg5-GP55ayfkHqbWB275E2Pl0kblNT7xYgyHtiSVk3n_3SlPRRKh_22pdQGI2Z7S-7GBm-gNYPRFO7XgZ56bEMx3zUZlUPhqG_PAnEpDBqW4FVyAIZ0JPSG3nuLnrqcYzH10Oh5gHytDsgeCkGSVlWsQD_VL8ZDWHl38Khu8rEQU5sMgl4EICvOmRfNYMbblM2Vtg',
  memberTier: 'Thành viên Vàng',
  loyaltyPoints: 1250,
};

// ── [15] Đơn đặt vé ─────────────────────────────────────────────────────────
export const demoBookings = [
  {
    id: 'booking-001',
    bookingCode: 'NATFU-BK-2027-0042',
    eventTitle: 'Anh Trai Vượt Ngàn Chông Gai · Hà Nội',
    eventDate: '2027-04-15T19:30:00+07:00',
    venue: 'Sân vận động Quốc gia Mỹ Đình, Hà Nội',
    thumbnailUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAZxWXkC7V8q3pKTdpSHSZ8C_R86eJrBjM9qIPgonHpnN3bqwbdY2X9zwpQ4abObEhwF1xgII3bsFSMBvJ3A0rhCd50sKt3c63PSvudd9INvFPmVilGIyg--BeUMdYIh9myHFAOoSA48_Bns6Ibz7GNDyzyvZoUJ9bbOWnM_ZWxWodiw1vhdaobJ45lIU1PZJCL_6US9U8CFoClteRcKM0sBnLvVbxCUlU0HBENvB3siQYrK6VBCKBW',
    status: 'CONFIRMED',
    totalAmount: 2500000,
    ticketItems: [
      { type: 'Vé VIP Fanzone', quantity: 1, unitPrice: 2500000 },
    ],
  },
  {
    id: 'booking-002',
    bookingCode: 'NATFU-BK-2027-0091',
    eventTitle: 'Hà Anh Tuấn · Sketch A Rose Tour',
    eventDate: '2027-05-02T20:00:00+07:00',
    venue: 'Nhà hát Hòa Bình, TP. Hồ Chí Minh',
    thumbnailUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBMwpTJ4Ih6Yk3IM4-P9mcyT4DRQcOCjQ6sHGybZpjm4Ln_kU46G-SqKKIKZH5Ft40TdEDRGIVsipy_uYx-IP1jt7RQwfPR7GzXIeU8VI-KHv9-ikCduxmfPBs05MKHuoicdLJIXfNyasEMIbohJlVTlmOQ-mhAXfroSTXT6SPrz7l4hdcu-rerd_j01Hx2YE6fIY4PY_stowhsdqkryw1Wehd7_Pgf8yGy8xCuAnIiJrlYgPBn0Grh',
    status: 'CONFIRMED',
    totalAmount: 1200000,
    ticketItems: [
      { type: 'Vé hạng A', quantity: 1, unitPrice: 1200000 },
    ],
  },
  {
    id: 'booking-003',
    bookingCode: 'NATFU-BK-2026-0328',
    eventTitle: 'Vietnamese Concert · Đêm hội âm nhạc',
    eventDate: '2026-09-20T19:00:00+07:00',
    venue: 'Trung tâm Hội chợ SECC, TP. Hồ Chí Minh',
    thumbnailUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB8Q7Bv2q37YL-Ut0Kv2aVzy1HVeulhFLysVLe0NfzbadLMITUha0OngHP-T7NN7H6msYlszTsfCj-ntsSzNQXswvB2YkXMfgXnkTtrpMjAagV8mV3MJbVvG2Rmvo7XmvG6pRBFc0VQIDT95ZUhuMOeqhXcMWW1sGFxwwQ0oxite-cC0j1HwTwpytZz-bTauxf-v6SX_YaVx_g88-8ftzHB9f2c47S2IaVMNeN-mNM-6jE7zyUUD1qO',
    status: 'CONFIRMED',
    totalAmount: 690000,
    ticketItems: [
      { type: 'Vé tiêu chuẩn', quantity: 1, unitPrice: 690000 },
    ],
  },
  {
    id: 'booking-004',
    bookingCode: 'NATFU-BK-2026-0415',
    eventTitle: 'Giải bóng đá V-League · Hà Nội FC vs CAHN',
    eventDate: '2026-10-02T19:00:00+07:00',
    venue: 'Sân vận động Hàng Đẫy, Hà Nội',
    thumbnailUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAbaII7q6cnaiDMcypIozOkttVlTDDGoGoKcynxq2HVkL3Cq8bzo79afEZ21oRxG5c0aytk61CjYLZKLbEE-Vhb6lO5Lrz7fDZs_I8sORBQObLOLqpPYGOQrUNT_WwAuI96t49ZquJiS8Pgtfp7Vgw3DFhf0WD8zPDP4Tr1KfvCz0cKWR-HOXkkXOE8RtRDUWqZwft_BMFyuKsB_UUY-_toRfwB3drtxzuZDbE80Mn6lkRIUxaxNVa-',
    status: 'CANCELLED',
    totalAmount: 200000,
    ticketItems: [
      { type: 'Vé khán đài A', quantity: 1, unitPrice: 200000 },
    ],
  },
  {
    id: 'booking-005',
    bookingCode: 'NATFU-BK-2026-0189',
    eventTitle: 'Monsoon Music Festival',
    eventDate: '2026-08-10T18:00:00+07:00',
    venue: 'Hoàng Thành Thăng Long, Hà Nội',
    thumbnailUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD7bW1cZV28Zzgg19f2uGFPfBUelGZXSTiMTafyn_jX67dkaF1j6VhLMLDXMDUpWkyKAysG3ip0CcL_RO6SFx51PUapejdu--6Qm8qVvU-Rf6qBjOEwanrc-mHQOw7kYYpg1bnlsyEYmYIye03LR5o3PkYCJVwTLcTLDU4EY7RXMqUB0NFwqjwZaqOMJi3A4RjhX81DnpUNk2GmZRNHpOxt6p599QkM00ryBq',
    status: 'CONFIRMED',
    totalAmount: 650000,
    ticketItems: [
      { type: 'Vé vào cổng', quantity: 1, unitPrice: 650000 },
    ],
  },
];

// ── [16] Lịch sử giao dịch ───────────────────────────────────────────────────
export const demoTransactions = [
  {
    id: 'txn-001',
    transactionCode: 'TXN-2027041501',
    gatewayCode: 'VNPAY-20270415-001',
    method: 'VNPAY',
    amount: 2500000,
    status: 'SUCCESS',
    createdAt: '2027-04-10T14:22:11+07:00',
    bookingCode: 'NATFU-BK-2027-0042',
    eventTitle: 'Anh Trai Vượt Ngàn Chông Gai · Hà Nội',
    refund: null,
  },
  {
    id: 'txn-002',
    transactionCode: 'TXN-2027050201',
    gatewayCode: 'MOMO-20270502-019',
    method: 'MoMo',
    amount: 1200000,
    status: 'SUCCESS',
    createdAt: '2027-04-28T09:05:44+07:00',
    bookingCode: 'NATFU-BK-2027-0091',
    eventTitle: 'Hà Anh Tuấn · Sketch A Rose Tour',
    refund: null,
  },
  {
    id: 'txn-003',
    transactionCode: 'TXN-2026092001',
    gatewayCode: 'VNPAY-20260920-007',
    method: 'VNPAY',
    amount: 690000,
    status: 'SUCCESS',
    createdAt: '2026-09-15T16:48:02+07:00',
    bookingCode: 'NATFU-BK-2026-0328',
    eventTitle: 'Vietnamese Concert · Đêm hội âm nhạc',
    refund: null,
  },
  {
    id: 'txn-004',
    transactionCode: 'TXN-2026100201',
    gatewayCode: 'ZALOPAY-20261002-003',
    method: 'ZaloPay',
    amount: 200000,
    status: 'SUCCESS',
    createdAt: '2026-09-30T11:30:00+07:00',
    bookingCode: 'NATFU-BK-2026-0415',
    eventTitle: 'Giải bóng đá V-League · Hà Nội FC vs CAHN',
    refund: { amount: 200000, status: 'SUCCESS', refundedAt: '2026-10-03T08:15:00+07:00' },
  },
  {
    id: 'txn-005',
    transactionCode: 'TXN-2026081001',
    gatewayCode: 'MOMO-20260810-042',
    method: 'MoMo',
    amount: 650000,
    status: 'SUCCESS',
    createdAt: '2026-08-05T20:12:55+07:00',
    bookingCode: 'NATFU-BK-2026-0189',
    eventTitle: 'Monsoon Music Festival',
    refund: null,
  },
  {
    id: 'txn-006',
    transactionCode: 'TXN-2026071501',
    gatewayCode: 'VNPAY-20260715-091',
    method: 'VNPAY',
    amount: 450000,
    status: 'FAILED',
    createdAt: '2026-07-15T22:03:10+07:00',
    bookingCode: 'NATFU-BK-2026-0101',
    eventTitle: 'Chillies Concert Tour',
    refund: null,
  },
];

export function getDemoProfile() { return { ...demoProfile }; }
export function getDemoBookings() { return [...demoBookings]; }
export function getDemoTransactions() { return [...demoTransactions]; }
