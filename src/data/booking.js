import events from './events.json';

// The existing event-detail design represents this demo event.
export const bookingEvent = events.find((event) => event.id === 'anh-trai');
export const serviceFeePerTicket = 20000;
export const ticketTiers = [
  {
    id: 'ga',
    name: 'GA Standing',
    price: 800000,
    description: 'Phân khu đứng bên cánh sân khấu. Tặng kèm lightstick cổ vũ chính thức.',
  },
  {
    id: 'vip',
    name: 'Fanzone VIP',
    price: 1800000,
    description: 'Vị trí sát sàn diễn Runway, bộ merch Tour 2025 và lối check-in riêng.',
  },
  {
    id: 'vvip',
    name: 'VVIP Diamond',
    price: 3500000,
    description: 'Ghế đệm với góc nhìn trung tâm sân khấu, tiệc nhẹ trước giờ diễn và thẻ lưu niệm.',
  },
];
