// Demo records mirror Ticket → TicketType → Show → Event → Venue.
// These records are illustrative only and are never issued by a payment flow.
const demoTickets = [
  {
    id: 'ticket-demo-001',
    ticketCode: 'VV-DEMO-2027-001',
    status: 'VALID',
    holderName: 'Nguyễn Thị Mai Anh',
    checkedIn: false,
    checkInTime: null,
    event: {
      id: 'event-demo-001',
      title: 'Anh Trai Vượt Ngàn Chông Gai · Hà Nội',
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAZxWXkC7V8q3pKTdpSHSZ8C_R86eJrBjM9qIPgonHpnN3bqwbdY2X9zwpQ4abObEhwF1xgII3bsFSMBvJ3A0rhCd50sKt3c63PSvudd9INvFPmVilGIyg--BeUMdYIh9myHFAOoSA48_Bns6Ibz7GNDyzyvZoUJ9bbOWnM_ZWxWodiw1vhdaobJ45lIU1PZJCL_6US9U8CFoClteRcKM0sBnLvVbxCUlU0HBENvB3siQYrK6VBCKBW',
    },
    show: {
      id: 'show-demo-001',
      startTime: '2027-04-15T19:30:00+07:00',
      endTime: '2027-04-15T22:30:00+07:00',
      venue: { name: 'Sân vận động Quốc gia Mỹ Đình', city: 'Hà Nội' },
    },
    ticketType: { id: 'type-demo-001', name: 'Vé VIP Fanzone', price: 2500000 },
  },
  {
    id: 'ticket-demo-002',
    ticketCode: 'VV-DEMO-2027-002',
    status: 'VALID',
    holderName: 'Nguyễn Thị Mai Anh',
    checkedIn: false,
    checkInTime: null,
    event: {
      id: 'event-demo-002',
      title: 'Hà Anh Tuấn · Sketch A Rose Tour',
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBMwpTJ4Ih6Yk3IM4-P9mcyT4DRQcOCjQ6sHGybZpjm4Ln_kU46G-SqKKIKZH5Ft40TdEDRGIVsipy_uYx-IP1jt7RQwfPR7GzXIeU8VI-KHv9-ikCduxmfPBs05MKHuoicdLJIXfNyasEMIbohJlVTlmOQ-mhAXfroSTXT6SPrz7l4hdcu-rerd_j01Hx2YE6fIY4PY_stowhsdqkryw1Wehd7_Pgf8yGy8xCuAnIiJrlYgPBn0Grh',
    },
    show: {
      id: 'show-demo-002',
      startTime: '2027-05-02T20:00:00+07:00',
      endTime: '2027-05-02T22:15:00+07:00',
      venue: { name: 'Nhà hát Hòa Bình', city: 'TP. Hồ Chí Minh' },
    },
    ticketType: { id: 'type-demo-002', name: 'Vé hạng A', price: 1200000 },
  },
  {
    id: 'ticket-demo-003',
    ticketCode: 'VV-DEMO-2026-003',
    status: 'USED',
    holderName: 'Nguyễn Thị Mai Anh',
    checkedIn: true,
    checkInTime: '2026-09-20T18:42:00+07:00',
    event: {
      id: 'event-demo-003',
      title: 'Vietnamese Concert · Đêm hội âm nhạc',
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuB8Q7Bv2q37YL-Ut0Kv2aVzy1HVeulhFLysVLe0NfzbadLMITUha0OngHP-T7NN7H6msYlszTsfCj-ntsSzNQXswvB2YkXMfgXnkTtrpMjAagV8mV3MJbVvG2Rmvo7XmvG6pRBFc0VQIDT95ZUhuMOeqhXcMWW1sGFxwwQ0oxite-cC0j1HwTwpytZz-bTauxf-v6SX_YaVx_g88-8ftzHB9f2c47S2IaVMNeN-mNM-6jE7zyUUD1qO',
    },
    show: {
      id: 'show-demo-003',
      startTime: '2026-09-20T19:00:00+07:00',
      endTime: '2026-09-20T22:00:00+07:00',
      venue: { name: 'Trung tâm Hội chợ SECC', city: 'TP. Hồ Chí Minh' },
    },
    ticketType: { id: 'type-demo-003', name: 'Vé tiêu chuẩn', price: 690000 },
  },
  {
    id: 'ticket-demo-004',
    ticketCode: 'VV-DEMO-2026-004',
    status: 'CANCELLED',
    holderName: 'Nguyễn Thị Mai Anh',
    checkedIn: false,
    checkInTime: null,
    event: {
      id: 'event-demo-004',
      title: 'Giải bóng đá V-League · Hà Nội FC vs CAHN',
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAbaII7q6cnaiDMcypIozOkttVlTDDGoGoKcynxq2HVkL3Cq8bzo79afEZ21oRxG5c0aytk61CjYLZKLbEE-Vhb6lO5Lrz7fDZs_I8sORBQObLOLqpPYGOQrUNT_WwAuI96t49ZquJiS8Pgtfp7Vgw3DFhf0WD8zPDP4Tr1KfvCz0cKWR-HOXkkXOE8RtRDUWqZwft_BMFyuKsB_UUY-_toRfwB3drtxzuZDbE80Mn6lkRIUxaxNVa-',
    },
    show: {
      id: 'show-demo-004',
      startTime: '2026-10-02T19:00:00+07:00',
      endTime: '2026-10-02T21:00:00+07:00',
      venue: { name: 'Sân vận động Hàng Đẫy', city: 'Hà Nội' },
    },
    ticketType: { id: 'type-demo-004', name: 'Vé khán đài A', price: 200000 },
  },
  {
    id: 'ticket-demo-005',
    ticketCode: 'VV-DEMO-2026-005',
    status: 'EXPIRED',
    holderName: 'Nguyễn Thị Mai Anh',
    checkedIn: false,
    checkInTime: null,
    event: {
      id: 'event-demo-005',
      title: 'Monsoon Music Festival',
      thumbnailUrl:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD7bW1cZV28Zzgg19f2uGFPfBUeKSI4hdEbyPoFzBIfUelGZXSTiMTafyn_jX67dkaF1j6VhLMLDXMDUpWkyKAysG3ip0CcL_RO6SFx51PUapejdu--6Qm8qVvU-Rf6qBjOEwanrc-mHQOw7kYYpg1bnlsyEYmYIye03LR5o3PkYCJVwTLcTLDU4EY7RXMqUB0NFwqjwZaqOMJi3A4RjhX81DnpUNk2GmZRNHpOxt6p599QkM00ryBq',
    },
    show: {
      id: 'show-demo-005',
      startTime: '2026-08-10T18:00:00+07:00',
      endTime: '2026-08-10T23:00:00+07:00',
      venue: { name: 'Hoàng Thành Thăng Long', city: 'Hà Nội' },
    },
    ticketType: { id: 'type-demo-005', name: 'Vé vào cổng', price: 650000 },
  },
];

export function getDemoTickets() {
  return demoTickets;
}
