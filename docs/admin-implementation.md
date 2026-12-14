# Giao diện Admin đã nối API

Các trang dùng khung `AdminModulePage`, component chung tại `src/components/admin`, CSS riêng `src/styles/admin.css`. Menu desktop và mobile dùng chung `src/data/adminNavigation.js`. Không sửa luồng xác thực trong `services/api.js` hoặc `AuthSessionProvider`.

## File theo module

| Trang | Logic/API |
| --- | --- |
| `/quan-ly-nguoi-dung` | `AdminUsersPage.jsx`, `services/adminUsers.js` |
| `/yeu-cau-su-kien` | `AdminEventRequestsPage.jsx` bọc `PendingApprovals.jsx`, `services/adminEvents.js` |
| `/giao-dich-he-thong` | `AdminTransactionsPage.jsx` bọc `LiveTransactions.jsx`, API GET giao dịch |
| `/cau-hinh-he-thong` | `AdminSystemSettingsPage.jsx`, `services/adminSettings.js` |
| `/quan-ly-banner` | `BannerManagementPage/index.jsx`, `SelectedBannerList.jsx`, `hooks/useBannerDrag.js`, `services/adminBanners.js` |
| `/bao-cao-doanh-thu` | `RevenueReportPage/index.jsx`, `services/adminReports.js` |
| `/tong-quan-admin` | Dashboard API, sáu chỉ số xếp ba cột trên desktop. Các liên kết hash cũ chuyển đến trang yêu cầu/giao dịch tương ứng. |
| Banner trang chủ | `HomePage/HeroBanner.jsx` hiển thị ảnh bìa nguyên bản, chấm chuyển slide đè giữa đáy ảnh và nút Xem chi tiết ở góc dưới bên phải. API `/api/banners?source=events` tự chọn một sự kiện sắp tới khi danh sách Admin chọn trống. Admin chọn, sắp xếp và gỡ sự kiện tại `/quan-ly-banner`. |

`adminApi.js` dùng lại `getJson`/`ApiError`, bổ sung write request có cookie và CSRF cho PATCH/PUT/DELETE/multipart. `useAdminResource` hủy request cũ khi đổi bộ lọc/đóng trang; `useAdminAction` chống gửi lặp, giữ lỗi BE và chỉ báo lưu sau khi server thành công.

Các file demo cũ không còn được các trang trên sử dụng có thể được giữ làm tham khảo thiết kế; chúng không phải nguồn dữ liệu của phần Admin đã nối API.

## Chuẩn bị và tự kiểm tra

1. DB development chung đã được áp dụng schema Admin ngày 13/11/2026 sau khi nhóm duyệt; không cần chạy lại migration. Nếu dùng một DB mới, chuẩn bị schema nền và script Admin trước khi chạy BE. Xem `BE/docs/admin-api.md` để đọc API, chính sách quyền và định nghĩa doanh thu.
2. Chạy BE và FE như hướng dẫn dự án. Dùng tài khoản Admin test của nhóm; tài khoản tự đăng ký mặc định là Customer.
3. Mở trang user: tìm/lọc, đổi vai trò/khóa một tài khoản test khác, nhập lý do. Reload để kiểm tra dữ liệu lưu thật. Các phiên cũ của tài khoản đó bị thu hồi.
4. Mở hồ sơ sự kiện chờ duyệt: xem suất diễn/giá vé, duyệt hoặc từ chối có lý do; kiểm tra lịch sử. Thao tác trên hồ sơ đã xử lý sẽ nhận lỗi 409.
5. Với dữ liệu kiểm thử, chọn ba sự kiện có ảnh bìa. Kéo sự kiện đầu xuống cuối rồi kéo ngược lại, hoặc chọn thẻ bằng phím Tab và dùng ↑/↓. Mỗi lần thả vào vị trí mới sẽ lưu thứ tự ngay. Chờ thông báo lưu thành công rồi tải lại để đối chiếu thứ tự với trang chủ. Khi kết nối DB chung, thao tác này thay đổi thứ tự hiển thị cho cả nhóm.
6. Lưu cấu hình có lý do; reload kiểm tra version mới. Bật bảo trì chỉ khi nhóm chủ động muốn ngừng API dữ liệu cho người dùng thường; Admin và xác thực vẫn dùng được để tắt lại.
7. Tra cứu giao dịch theo mã, trạng thái, cổng và ngày; mở chi tiết. Xem doanh thu theo kỳ và tải CSV. Nếu chưa có giao dịch thật, trạng thái rỗng là kết quả hợp lệ.

Không dùng tài khoản hoặc sự kiện thật của đồng đội để kiểm tra thao tác khóa/đổi quyền/duyệt. Bộ test tự động dùng fixture riêng.

## Kiểm tra tự động

```powershell
npm.cmd run build
npm.cmd test -- --config playwright.admin.config.js tests/admin.spec.js
```

Config Admin mở Vite riêng ở cổng 5183, không tái sử dụng server 5173 của người dùng. Mỗi test mock toàn bộ API trong browser context riêng nên không sửa dữ liệu nhóm hoặc gửi email. Các bài kiểm tra banner bao gồm chọn và gỡ sự kiện, kéo thả hai chiều, tự cuộn, hủy kéo, sắp xếp bằng bàn phím, lỗi lưu và xung đột thứ tự. Các bài khác kiểm tra chống gửi lặp, lỗi BE, lưu/reload, duyệt sự kiện, CSV, fallback trang chủ và bố cục mobile.

Các suite hồi quy đã dùng thêm: `login.spec.js`, `otp.spec.js`, `password-recovery.spec.js`, `home-events.spec.js`, `event-information.spec.js` và `profile.spec.js`.

Lint toàn repo chạy sạch sau khi đồng bộ PR #8. Lỗi `logoutHover` cũ đã được bản cập nhật main của nhóm sửa.

Kết quả sau khi đồng bộ main tại FE `6674f46`: 98 bài trình duyệt qua, gồm 11 bài Admin và các bài của module thông tin cá nhân mới. Build production thành công và đã xem ảnh desktop/mobile. Sau khi nhóm duyệt, script schema BE đã áp dụng vào DB chung ngày 13/11/2026; BE khởi động thành công và proxy FE `/api/banners` trả 200 trong lần kiểm tra tích hợp.

## Review theo nhiệm vụ (14/11/2026)

Code được chia thành bốn nhánh/PR nối tiếp TLCN-14 → TLCN-15 → TLCN-16 → TLCN-17. Tất cả PR lấy develop làm base. Sau khi merge PR trước bằng Create a merge commit, diff PR kế tiếp tự thu gọn. Nếu squash/rebase thì phải cập nhật chuỗi nhánh trước khi merge tiếp. FE và BE có PR riêng cho từng nhiệm vụ.

Đã đồng bộ main FE b13d21b (phần tạo/quản lý sự kiện). Build/lint qua ở cả bốn nhánh; các bước 14/15/16 qua lần lượt 4/6/10 bài Admin; toàn bộ 11 bài Admin của bước 17 đều qua. Hồi quy mở rộng: 109/113 qua trong lượt tổng. Ba lỗi cũng tái hiện trên main: focus ảnh tạo sự kiện, workflow hủy sự kiện thiếu mock/CSRF, và kỳ vọng số menuitem header. Một bài cooldown khôi phục mật khẩu thất bại trong lượt tổng nhưng qua khi chạy lại riêng. Kết quả được công khai trong PR; phần Admin giữ nguyên các chức năng tạo/hủy sự kiện và khôi phục mật khẩu.

## Nhánh tích hợp develop

Luồng làm việc thống nhất ngày 14/11/2026: nhánh tính năng → PR/review → develop → kiểm tra tích hợp → PR/review → main. Cả bốn PR TLCN-14 đến TLCN-17 đều lấy develop làm base. Các nhánh vẫn kế thừa code nên cần review và merge đúng thứ tự 14 → 15 → 16 → 17 bằng Create a merge commit; khi phần trước đã merge, diff PR kế tiếp tự thu gọn. Trước khi phần trước merge, PR sau còn hiển thị cả code các nhiệm vụ trước. Chỉ tạo PR develop → main sau khi nhóm xác nhận bản tích hợp ổn. Các nhiệm vụ mới bắt đầu từ develop đã cập nhật.
