# Kết quả kiểm tra chuyển đổi React

> Báo cáo này ghi lại lần chuyển đổi ban đầu. Header/Footer sau đó được custom thành NATFU Ticket theo yêu cầu; kết quả cập nhật nằm trong `customization/RESULTS.md`. Các bài đối chiếu hiện tại chỉ kiểm tra phần `main`, còn Header/Footer và trạng thái tài khoản được kiểm tra riêng.

Ngày kiểm tra: 13/10/2026.

- `npm run lint`: đạt.
- `npm run build`: đạt; bản production nằm trong `dist/`.
- `npm test`: 34/34 bài kiểm tra đạt (26 đối chiếu giao diện + 8 kiểm tra tương tác).
- 13 màn hình gốc được chuyển đổi đầy đủ.
- 26 bản sao HTML/PNG đối chiếu có SHA-256 giống hệt nguồn.

| Màn hình | Kích thước | Số phần tử | Khác biệt bố cục/CSS | Pixel khác biệt |
| --- | --- | ---: | ---: | ---: |
| bao_cao_doanh_thu | desktop | 307 | 0 | 0 |
| bao_cao_doanh_thu | mobile | 307 | 0 | 0 |
| chi_tiet_su_kien | desktop | 424 | 0 | 0 |
| chi_tiet_su_kien | mobile | 424 | 0 | 0 |
| dang_nhap | desktop | 243 | 0 | 0 |
| dang_nhap | mobile | 243 | 0 | 0 |
| giao_dien_mobile | desktop | 194 | 0 | 0 |
| giao_dien_mobile | mobile | 194 | 0 | 0 |
| quan_ly_banner | desktop | 433 | 0 | 0 |
| quan_ly_banner | mobile | 433 | 0 | 0 |
| soat_ve | desktop | 245 | 0 | 0 |
| soat_ve | mobile | 245 | 0 | 0 |
| thanh_toan | desktop | 330 | 0 | 0 |
| thanh_toan | mobile | 330 | 0 | 0 |
| ticket_qr | desktop | 359 | 0 | 0 |
| ticket_qr | mobile | 359 | 0 | 0 |
| tim_kiem_su_kien | desktop | 515 | 0 | 0 |
| tim_kiem_su_kien | mobile | 515 | 0 | 0 |
| tong_quan_admin | desktop | 390 | 0 | 0 |
| tong_quan_admin | mobile | 390 | 0 | 0 |
| tong_quan_btc | desktop | 377 | 0 | 0 |
| tong_quan_btc | mobile | 377 | 0 | 0 |
| trang_chu | desktop | 393 | 0 | 0 |
| trang_chu | mobile | 393 | 0 | 0 |
| ve_cua_toi | desktop | 327 | 0 | 0 |
| ve_cua_toi | mobile | 327 | 0 | 0 |

Desktop: viewport 1440 × 1000. Mobile: viewport 390 × 844.

Đối chiếu ảnh dùng pixelmatch với threshold 0.1 và cách xử lý antialiasing mặc định. Các animation được tắt giống nhau; đồng hồ giữ vé tạm dừng ở giá trị ban đầu cho phép so sánh ảnh. Hành vi đếm ngược được kiểm tra riêng.

So sánh với HTML gốc đang chạy trong cùng Chromium, với cùng tài nguyên font/ảnh bên ngoài. Những URL logo lỗi trong nguồn vẫn được giữ nguyên.
