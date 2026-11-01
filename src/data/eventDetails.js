import { bookingEvent, ticketTiers, serviceFeePerTicket } from './booking.js';

// Original demo event content; the Ticketbox page is a layout reference only.
export const eventDetails = {
  introduction:
    'Sau cơn sốt bùng nổ khắp cả nước, Live Concert "Anh Trai Vượt Ngàn Chông Gai 2025" chính thức hạ cánh tại Hà Nội trong đêm diễn quy mô kỷ lục với hơn 35.000 khán giả. Đêm diễn quy tụ hơn 30 nghệ sĩ tài năng, mang đến những bản phối âm nhạc kinh điển được làm mới với dàn nhạc giao hưởng, hệ thống âm thanh vòm L-Acoustics K1 đỉnh cao và visual visualizer 3D mãn nhãn.',
  artists: [
    {
      name: 'NSND Tự Long',
      subtitle: 'Anh Tài Tinh Hoa',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBVvJIv8ySUWXbA1z1Krt717oPQKyEcXZ0qZmBCWHHglWz66dbG9AnXJ-lRVfkQvQddG1_dmuzVZ0Mr_Hb5XZQW7YxohydxMQsppjq1o1nFC9pXRJoR92Ja2oNgEy2sbIWrezY3KqZKDoBvQvt3zcRjCgaTgGgmQxKfT0dd9h6CS9J3kO1uvxN-jdYpOBCxAoozuwQ_ajozM6VvquNUZiHZUi6poqj4VwItS_nHYjblHXGxo1ssnAVP',
    },
    {
      name: 'Tuấn Hưng',
      subtitle: 'Anh Tài Rực Lửa',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD7NXIKIbh1qdvANv1rRZPEEEJz8RGFTnNLExfmjM0-NhEHpoFTBk3BZ2FtrTkecAq9mkI7Ge9Yt2tmzuAnYPM0sToFJvdD9dvaU8ljeAWwXvnU8eKm6jZhyo32NyqUKeNx3vAAnfiKRhxtmtP477OYFqLdxZnPe8B4UI4NcUXjfDzFcvb-Vfp7Yn9fSO3nlEySjLnBSXq80pL5kJVJe9TR6FGSYplyfeHbZ6NI5a2uIKocG6uXyk3H',
    },
    {
      name: 'SOOBIN',
      subtitle: 'Toàn Năng Trẻ',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuADzhUEJbwyoiOk-At891GRjXxtowOZpnzokc8tkoW6wktMz3Cz-XJx-hzWa7HuGb7aPwhavzIpQrbEW8nIXoD3wds4qiOHNdT8QruQ42ltubYvPrcHK1QaJKFY5TPn8GBEfoAdt1uDALuddtk2F2d_jmTBbgp_XFKzBWTxLchZJlNx_VWEC5Drp3XtfRaN9rGfBeP-NJkOHEosQEzeusUF1baDUAQOqQZBADcC6IHFEkdZh3yj1ILi',
    },
    {
      name: 'Rhymastic',
      subtitle: 'Thủ Lĩnh Âm Nhạc',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAwpSEOgHZ87CA3Lnff54Z_3qQ_7jrzwz58F8i358FOmX0D-0x7qWND_yhbD4L3yOrIjET2cZDbJMi2QIk_v8KOzlxtgnvMbi4ofNZuO4qZZalmd_i2CRyiy4fwly-XlbLP169OCOAQyVeANO_RRpi1fmOV8YUFy8OT-R6wXipQd_t2dl2EnhMqUJWU6JA3b7aVjSJ9t9N0uEXpYIkiLmJAd26mf3IEsWJ5t781UUID6y68pM_tXFWK',
    },
  ],
  rules: [
    'Độ tuổi quy định: Dành cho khán giả từ 14 tuổi trở lên. Khán giả dưới 18 tuổi cần có người giám hộ đi cùng.',
    'Vật dụng cấm mang vào: Vũ khí, chất dễ cháy, máy ảnh chuyên nghiệp (ống kính rời), gậy selfie, flycam và đồ ăn thức uống từ bên ngoài.',
    'Mỗi vé điện tử (mã QR) chỉ có giá trị quét check-in 01 lần duy nhất tại cổng vào SVĐ Mỹ Đình.',
  ],
  seatingMap: {
    image: null,
    description: 'Sơ đồ vị trí các phân khu khán giả và sàn runway trình diễn tương tác.',
    caption: 'Sân vận động Quốc gia Mỹ Đình',
  },
  performances: [
    {
      id: 'anh-trai-hanoi',
      date: bookingEvent.date,
      startTime: bookingEvent.time,
      endTime: '23:00',
      venue: 'Sân vận động Quốc gia Mỹ Đình',
      address: 'Lê Đức Thọ, Nam Từ Liêm, Hà Nội',
      timeline: [
        {
          time: '16:30 - 18:30',
          title: 'Mở cổng & Check-in',
          description: 'Nhận vòng tay, Merch Fanzone và tương tác gian hàng nhà tài trợ.',
        },
        {
          time: '19:30 - 23:00',
          title: 'Live Concert Bùng Nổ',
          description: 'Hơn 35 ca khúc trình diễn liên tục, sân khấu xoay 360 độ hiện đại.',
        },
        {
          time: '23:00 - 23:30',
          title: 'Giao Lưu & Ra Về',
          description: 'Bế mạc, chụp hình lưu niệm phân khu VVIP và xe buýt trung chuyển.',
        },
      ],
    },
  ],
  tickets: ticketTiers,
  serviceFee: serviceFeePerTicket,
  organizer: {
    name: 'Yeah1 Entertainment & SpaceSpeakers',
    logo: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBOIKtaOdp4dcjOlaWYC5O7v_HK1LPZCRKJMUSr5qQ7o2Dj5Fs5BI0nROF6kXzDXHPRV0jyciSA3QN9EYRL-O_Eab5KFOMqJrJwqbWlbXBgkDq2MZfk8PZqMo0ikWRzMwnHLqhrI-puLz0YzNyKKSTT1hNz7k710m3Nk-2yGGdb-jNRH10S79XYh39c8ZMF_byyrr29yCG7JjDeFwvyogyBz5zHi05szv8gbYFHYvYWxBTLler33iXT',
    description: 'Đơn vị sản xuất chương trình âm nhạc hàng đầu.',
  },
};
