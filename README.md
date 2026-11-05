# NATFU Ticket — React Frontend

Project ReactJS chuyển đổi từ **toàn bộ 13 màn hình HTML** trong thư mục `stitch_event_ticketing_platform_ui`. React render bằng JSX và component thực sự; không nhúng HTML gốc bằng iframe hoặc `dangerouslySetInnerHTML`.

Project hiện có thêm trang **Xác thực OTP**, **Quên mật khẩu**, **Tạo sự kiện**, **Quản lý người dùng & vai trò** và **Cấu hình hệ thống**, tổng cộng 18 màn hình.

## Chạy project

Yêu cầu Node.js từ **22.12** trở lên và npm. Đã cài dependencies và tạo bản build trong thư mục `dist/`.

Mở terminal tại thư mục `Even_Booking_System/FE/natfuticket`:

```powershell
npm install
npm run dev
```

Mở **http://127.0.0.1:5173/**. Nếu dependencies đã được cài, chỉ cần `npm run dev`.

### Test đăng ký với Backend

Trang **http://127.0.0.1:5173/dang-nhap?tab=register** đã gọi API đăng ký thật.

- Chạy BE Spring Boot tại cổng `8080`, cấu hình DB và Gmail trong `.env` của BE.
- Redis local dùng container `natfu-redis-dev`, cổng `127.0.0.1:6379`. Sau khi container đã được tạo, chạy `docker start natfu-redis-dev` nếu đang dừng. BE mặc định dùng `redis://localhost:6379` khi chưa có `REDIS_URL`.
- Vite chuyển tiếp `/api` sang `http://127.0.0.1:8080`. Nếu BE dùng địa chỉ khác, sao chép `.env.example` thành `.env.local`, sửa `API_PROXY_TARGET` và khởi động lại Vite.
- FE lấy cookie CSRF qua `GET /api/auth/csrf`, sau đó gửi `POST /api/auth/register` kèm header `X-XSRF-TOKEN` và cookie.
- Mật khẩu tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số; tối đa 72 byte UTF-8 theo BCrypt. Không bắt buộc ký tự đặc biệt.
- Đăng ký thành công mới chuyển sang trang OTP; email và thời hạn lấy từ BE. Chỉ lưu các thông tin này trong sessionStorage, không lưu mật khẩu hoặc mã OTP.
- Nhập hoặc dán đủ 6 số ở trang OTP sẽ tự gọi `POST /api/auth/verify-otp`; trong lúc gửi khóa nút/ô nhập và chặn request trùng. Lỗi sẽ hiện thông báo và cho sửa mã hoặc nhấn xác nhận để thử lại, không tự gửi lặp cùng mã. Thành công xóa thông tin đăng ký đang chờ và về trang đăng nhập, chưa cấp JWT.
- Nút Gửi lại được bật sau thời gian chờ do BE trả về (mặc định 60 giây). Chỉ khi người dùng nhấn mới gọi `POST /api/auth/resend-otp`; không tự gửi email khi đếm hết giờ. Thành công sẽ xóa các số đang nhập, cập nhật thời hạn mới từ BE, lưu lại thông tin đăng ký đang chờ và bắt đầu đếm ngược mới. Trong lúc gửi lại khóa cả hai thao tác gửi mã/xác thực để tránh request trùng.
- Lỗi OTP hiển thị riêng theo BE: sai mã trả 400 “Mã OTP không chính xác.”; hết hạn trả 400 “Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.”; sai đủ 5 lần trả 429 “Bạn đã nhập sai OTP 5 lần. Vui lòng yêu cầu mã mới.”. BE giữ bộ đếm có TTL sau khi hủy mã vì quá số lần để request tiếp theo vẫn báo đúng giới hạn; mã mới đặt lại bộ đếm.

Proxy trên chỉ dùng cho Vite dev server. Khi deploy bản build, cần cấu hình máy chủ chuyển tiếp `/api` tới BE.

### Mở nhanh các màn hình demo

- `/` → Trang khám phá sự kiện.
- `/chi-tiet-su-kien?event=anh-trai` → Chi tiết sự kiện có dữ liệu demo.
- `/thanh-toan?event=anh-trai` → Giao diện chọn vé và thông tin; VNPay chưa tạo giao dịch.
- `/tong-quan-btc` → Khu vực ban tổ chức demo, lọc theo quan hệ sở hữu mock.
- `/soat-ve` → Nhập mã `VV-AT-998812` để xem trạng thái check-in trong bộ nhớ phiên.
- `/tong-quan-admin` → Tổng quan quản trị demo.
- `/quan-ly-nguoi-dung` và `/cau-hinh-he-thong` → Khu vực quản trị theo Use Case; thao tác cần dữ liệu hoặc đặc tả còn thiếu.

Các route Organizer/Admin được mở trực tiếp để trình bày UI, không xác thực hoặc bảo vệ quyền truy cập. Bảng vé của tôi và thẻ điện tử là mẫu giao diện, không phải vé phát hành từ Checkout.

```powershell
npm run build    # Build production vào dist/
npm run preview  # Xem bản production tại http://127.0.0.1:4173/
npm run lint     # Kiểm tra JSX, JavaScript và React Hooks
```

Khi triển khai lên hosting, cấu hình SPA fallback về `index.html` để các đường dẫn bên dưới mở được trực tiếp.

## Danh sách đầy đủ màn hình

| Màn hình gốc | Đường dẫn React | Thư mục component |
| --- | --- | --- |
| `trang_chu` | `/` | `src/pages/HomePage/` |
| `tim_kiem_su_kien` | `/tim-kiem-su-kien` | `src/pages/SearchPage/` |
| `tao_su_kien` | `/tao-su-kien?step=info` | `src/pages/CreateEventPage/` |
| `chi_tiet_su_kien` | `/chi-tiet-su-kien` | `src/pages/EventDetailsPage/` |
| `dang_nhap` | `/dang-nhap` | `src/pages/AuthPage/` |
| `quen_mat_khau` | `/quen-mat-khau` | `src/pages/ForgotPasswordPage/` |
| `xac_thuc_otp` | `/xac-thuc-otp` | `src/pages/OtpPage/` |
| `ve_cua_toi` | `/ve-cua-toi` | `src/pages/MyTicketsPage/` |
| `thanh_toan` | `/thanh-toan` | `src/pages/CheckoutPage/` |
| `ticket_qr` | `/ticket-qr` | `src/pages/ElectronicTicketPage/` |
| `tong_quan_btc` | `/tong-quan-btc` | `src/pages/OrganizerDashboardPage/` |
| `tong_quan_admin` | `/tong-quan-admin` | `src/pages/AdminDashboardPage/` |
| `quan_ly_nguoi_dung` | `/quan-ly-nguoi-dung` | `src/pages/AdminDashboardPage/AdminUsersPage.jsx` |
| `cau_hinh_he_thong` | `/cau-hinh-he-thong` | `src/pages/AdminDashboardPage/AdminSystemSettingsPage.jsx` |
| `quan_ly_banner` | `/quan-ly-banner` | `src/pages/BannerManagementPage/` |
| `bao_cao_doanh_thu` | `/bao-cao-doanh-thu` | `src/pages/RevenueReportPage/` |
| `soat_ve` | `/soat-ve` | `src/pages/CheckInPage/` |
| `giao_dien_mobile` | `/giao-dien-mobile` | `src/pages/MobileScannerPage/` |

Các tên thư mục gốc dạng `/chi_tiet_su_kien`, `/ve_cua_toi`, ... cũng được hỗ trợ và tự chuyển sang đường dẫn tương ứng.

## Cấu trúc

```text
FE/
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── playwright.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── components/
│   │   ├── common/           # Button, Icon, AppLink, EventCard
│   │   └── layout/           # Header, Footer, Sidebar, PageShell
│   ├── pages/                # 18 trang và khu vực chức năng
│   ├── services/             # Adapter đăng ký/OTP và khôi phục mật khẩu, điểm nối API
│   ├── hooks/                # State và hành vi tương tác của từng trang
│   ├── utils/                # Xử lý class và định dạng tiền Việt
│   ├── data/screens.json     # Danh sách màn hình
│   └── styles/
│       ├── typography.js     # Font và ba độ đậm dùng chung cho tất cả màn hình
│       ├── typography.css    # Be Vietnam Pro tải tại ứng dụng, quy tắc chữ theo vai trò
│       ├── themes/           # Màu/kích thước/spacing Tailwind theo từng màn hình
│       ├── pages/            # CSS gốc, giữ nguyên các rule và class
│       └── generated/        # CSS biên dịch từ cấu hình gốc
├── scripts/build-styles.mjs
├── tests/                    # Đối chiếu HTML/React và kiểm tra tương tác
├── design-reference/         # Bản sao HTML và screen.png gốc để đối chiếu
├── docs/
│   ├── ORIGINAL_DESIGN.md
│   └── verification/         # Kết quả kiểm tra và ảnh đối chiếu
└── dist/                     # Bản production
```

## Giữ nguyên thiết kế và CSS

Giữ các class CSS, màu sắc, kích thước, spacing, breakpoint, SVG và URL hình ảnh theo nguồn hoặc các tùy chỉnh đã yêu cầu. Toàn bộ 18 màn hình dùng **Be Vietnam Pro**: nội dung/ô nhập 400, menu/nút/nhãn 600, tiêu đề/logo 700. Font gồm ký tự Latin, Latin mở rộng và tiếng Việt, tải cùng ứng dụng qua `@fontsource/be-vietnam-pro`, không cần Google Fonts cho chữ nội dung.

`src/styles/typography.js` cung cấp cấu hình chung cho mọi theme; các alias `font-body-*`, `font-headline-*`, `font-label-*`, `font-sans` và `font-mono` đều dùng font mới. Alias mono dùng số dạng tabular để các bộ đếm/mã dễ đọc. `src/styles/typography.css` import ba độ đậm và quy định độ đậm của tiêu đề, nút, nhãn, menu và ô nhập. Các theme giữ riêng màu/kích thước/spacing.

Giấy phép SIL Open Font License của Be Vietnam Pro được giữ tại `public/licenses/be-vietnam-pro.txt` và tự đi kèm bản build.

Ví dụ mỗi trang import CSS đã biên dịch:

```jsx
import css from '../../styles/generated/trang_chu.css?inline';
import metadata from './metadata.json';

<PageShell metadata={metadata} css={css}>
  {/* Các component JSX của trang */}
</PageShell>
```

`PageShell` áp dụng CSS, class của `html`/`body` và viewport theo màn hình. Font chữ được import một lần tại `main.jsx`; metadata từng trang chỉ giữ stylesheet icon Material Symbols và các tài nguyên cần thiết. Component không thêm wrapper làm thay đổi flex/grid hoặc các selector `main > ...`.

Chỉnh các rule CSS tại `src/styles/pages/`, màu/kích thước tại `src/styles/themes/` và font chung tại `src/styles/typography.js`/`typography.css`. Lệnh `dev` và `build` biên dịch CSS; khi đang chạy `dev`, thay đổi JSX, hook, CSS, theme hoặc font chung sẽ tự cập nhật CSS tương ứng. Không sửa trực tiếp `src/styles/generated/` vì đây là kết quả biên dịch.

Tailwind **3.4.17** được giữ để tương thích với bản CDN gốc. Bản React sử dụng CSS được biên dịch tại máy, không chạy script Tailwind CDN trong trình duyệt.

## Logic React

### Header và Footer dùng chung — cập nhật theo nghiệp vụ nhóm

`BrandLogo` hiển thị logo chữ **NATFU Ticket**, không tải ảnh logo bên ngoài. Header sử dụng icon user thay cho avatar và mở menu bằng click. Vì chưa có Backend xác thực, menu giữ trạng thái khách với mục **Đăng nhập**; form không tạo phiên đăng nhập. Menu hỗ trợ click bên ngoài, Escape và phím mũi tên.

Bảy trang khách hàng, bao gồm Tạo sự kiện, dùng chung `CustomerHeader` theo thiết kế Trang chủ: logo xanh, font Be Vietnam Pro, nền tối, thanh tìm kiếm trắng, ba mục Khám phá/Tạo sự kiện/Vé của tôi và cùng vị trí icon. Các màu/font/spacing của Header cố định độc lập với theme nội dung từng trang. Điều hướng active theo đường dẫn; Thanh toán không active Vé của tôi. Các trang Đăng nhập/Đăng ký, OTP và Quên mật khẩu không hiển thị Header/Footer; Header khu vực quản trị/check-in giữ bố cục riêng.

**Quản lý tài khoản** hiện chỉ là nút chờ, chưa tạo trang hoặc điều hướng theo yêu cầu của nhóm. **Vé của tôi** dẫn đến màn hình vé hiện có. **Đăng xuất** xóa trạng thái demo và trở về trang chủ.

Footer đã được thay bằng logo chữ ở chính giữa và dòng **© 2026 NATFU Ticket. Tất cả quyền được bảo lưu.** bên dưới.

Khối **Nhận thông báo sớm nhất khi mở bán vé Concert** và form đăng ký email phía trên Footer đã được bỏ khỏi trang chủ theo yêu cầu.

Khối ba thẻ **100% Vé Chính Hãng**, **Thanh Toán Đa Dạng & Bảo Mật**, **E-Ticket Quét Mã Tức Thì** cũng đã được bỏ. Footer nằm ngay sau phần **Sự Kiện Sắp Diễn Ra**.

### Trang chủ và khám phá sự kiện

Danh mục trên trang chủ chỉ hiển thị chữ. Click danh mục mở trang `/tim-kiem-su-kien?category=music` (hoặc mã danh mục tương ứng). Nội dung banner được căn giữa, dùng ba ảnh gốc và tự chuyển mỗi **3 giây**, lặp lại và có chấm chọn thủ công. Ảnh chuyển mờ dần và nội dung xuất hiện nhẹ; hiệu ứng được tắt khi bật giảm chuyển động nhưng banner vẫn tự đổi. Rê chuột hoặc chọn chấm không dừng tự chuyển; chỉ tạm dừng khi tab bị ẩn. Nút **Xem teaser**, khối **Đang thịnh hành** và liên kết **Xem tất cả** trong Sự kiện nổi bật đã được bỏ.

`HeaderSearch` được dùng chung trên sáu Header phía khách hàng: thanh bo tròn nền trắng, icon tìm kiếm bên trái và placeholder **Bạn tìm gì hôm nay?**, không có chọn thành phố. Enter hoặc click biểu tượng tìm kiếm mở trang kết quả với từ khóa `q`; bộ lọc khu vực nằm ở trang kết quả. Trên điện thoại, biểu tượng tìm kiếm mở trang kết quả có form nhập từ khóa riêng. Tìm kiếm không phân biệt hoa/thường hoặc dấu tiếng Việt. Nhóm điều hướng trên desktop được dịch sang trái bằng cách tăng khoảng cách với cụm icon tài khoản/thông báo thêm 32px.

Trang kết quả dùng màu, font, Header/Footer của trang chủ NATFU; lưới bốn cột trên desktop và hai cột trên điện thoại. `useEventResults` lọc dữ liệu trong `src/data/events.json`, hiển thị tám sự kiện đầu tiên và tải thêm bằng nút **Xem thêm sự kiện**. Bộ lọc hỗ trợ danh mục, khu vực, giá vé, 7/30 ngày tới, khoảng ngày và sắp xếp ngày/giá. Trạng thái được giữ trên URL, hỗ trợ reload và quay lui; có chip bỏ từng bộ lọc và thông báo khi không có kết quả.

Ví dụ: `/tim-kiem-su-kien?category=music`, `/tim-kiem-su-kien?q=ha+anh+tuan`, `/tim-kiem-su-kien?city=hcm&price=free`, `/tim-kiem-su-kien?date=custom&from=2025-04-20&to=2025-04-30`.

Danh sách hiện dùng **11 sự kiện mẫu từ thiết kế gốc**, giữ nguyên ngày năm 2025; bộ lọc ngày tương đối tính theo ngày thực tế nên có thể không trả kết quả. Chưa kết nối API. Link trên thẻ/banner mở màn hình chi tiết demo hiện có; màn hình chi tiết chưa đọc dữ liệu theo tham số `event`.

`AuthSessionProvider` cung cấp trạng thái chung cho Header và form đăng nhập. Hiện đây là **demo giao diện**, chưa kiểm tra thông tin qua API. Mở menu → Đăng nhập → điền email/mật khẩu không rỗng → bấm Đăng Nhập để test menu đã đăng nhập. Trạng thái demo giữ trong `sessionStorage` của tab, chỉ lưu email và nhãn demo, không lưu mật khẩu hoặc token. Khi tích hợp backend, thay `signInDemo` bằng kết quả đăng nhập được máy chủ xác thực.

Trang `/dang-nhap` dùng chung hai tab Đăng nhập/Đăng ký, không hiển thị Header hoặc Footer. Form được căn giữa nền concert hiện có; logo trong form dùng `BrandLogo` NATFU Ticket và tiêu đề đã đổi tên thương hiệu. Cả hai tab bỏ hỗ trợ sự cố vé và ba mục cam kết bảo mật/nhận vé/hỗ trợ. Đăng ký bỏ khối độ mạnh mật khẩu và checkbox Tôi đồng ý/Điều khoản/Chính sách. Các trường nhập, chuyển tab và ẩn/hiện mật khẩu hoạt động; gửi form đăng nhập chỉ báo chưa kết nối Backend và không tạo phiên. Click logo trong form trở về trang chủ.

Form Đăng nhập đã bỏ Google/Facebook và dòng phân cách Hoặc đăng nhập với. Câu Đặt vé thần tốc • Trải nghiệm sân khấu đỉnh cao đã được bỏ ở phần đầu dùng chung của cả hai tab.

Các ô đăng nhập/đăng ký khởi tạo trống, không điền sẵn email, họ tên, số điện thoại hoặc mật khẩu. Ghi nhớ đăng nhập không chọn sẵn. Các nhãn/icon báo hợp lệ tĩnh của dữ liệu mẫu đã được bỏ; placeholder vẫn dùng làm hướng dẫn nhập.

Placeholder trong `AuthFrame` dùng 13px theo yêu cầu, áp dụng cho Đăng nhập/Đăng ký và Quên mật khẩu; chữ người dùng nhập vẫn dùng 16px. Rule chỉ tác động pseudo-element `::placeholder`, không thay đổi kích thước ô nhập hoặc thanh tìm kiếm Header.

Trang `/quen-mat-khau` mở từ liên kết **Quên mật khẩu?** ở tab Đăng nhập. Trang dùng chung AuthFrame, logo NATFU Ticket, nền và font hiện tại; không Header/Footer. Có ô email trống, kiểm tra bắt buộc/định dạng, nút Gửi yêu cầu khôi phục và Quay lại đăng nhập.

Form Quên mật khẩu gọi `POST /api/auth/forgot-password` để gửi OTP cho tài khoản đang hoạt động và đã xác thực email; bước này giữ nguyên mật khẩu và phiên đăng nhập. FE chuyển sang form OTP, mật khẩu mới và xác nhận mật khẩu ngay tại `/quen-mat-khau`. Chỉ khi nhấn Đặt lại mật khẩu mới gọi `POST /api/auth/reset-password`, không tự gửi khi nhập đủ 6 số. OTP có hạn 300 giây; Gửi lại mã dùng lại forgot-password sau 300 giây và chỉ gửi khi người dùng nhấn. BE lưu BCrypt, tăng sessionVersion, xóa refresh token và dọn OTP sau commit. Thành công về Đăng nhập, hiển thị message BE và xóa cache người dùng nếu trùng tài khoản vừa reset. Lỗi ErrorResponse hiển thị riêng theo nguyên nhân, giữ form để sửa; khóa thao tác trong lúc gửi và khi vượt giới hạn OTP. Chỉ lưu email/expiresAt/resendAt trong sessionStorage để khôi phục form khi F5, không lưu OTP hay mật khẩu. Dùng cookie CSRF/credentials và không tự gọi `/me` trên trang này.

Form đăng ký kiểm tra dữ liệu theo quy tắc BE, lấy cookie CSRF rồi gọi API đăng ký. Chỉ mở `/xac-thuc-otp` khi BE trả thành công cùng email và thời hạn hợp lệ; lỗi từ ErrorResponse hiển thị trên form. Trong lúc gửi, khóa nút và các ô nhập để tránh gửi lặp. `AuthFrame` dùng chung cho đăng nhập/đăng ký, Quên mật khẩu và OTP; các trang này không hiển thị Header/Footer.

Trang OTP có sáu ô số, chuyển focus, hỗ trợ dán mã và phím mũi tên/Backspace. Nhãn “Mã OTP gồm 6 số” được căn giữa. Bộ đếm MM:SS lấy mốc hết hạn từ BE, không tự tạo lại khi tải trang và không tự gửi lại khi hết 60 giây. Mở trực tiếp khi chưa đăng ký thì nhắc đăng ký trước, không tạo bộ đếm giả. Link Quay lại đăng ký mở `/dang-nhap?tab=register`.

**Đăng ký, xác thực và gửi lại OTP đã gọi BE thật** qua `services/api.js` và `services/registration.js`; BE tạo tài khoản, lưu OTP vào Redis và gửi Gmail. Đã xóa `registrationDemo.js` và mã OTP demo. Chỉ email và mốc thời gian do BE trả về được lưu trong sessionStorage; không lưu mật khẩu, OTP hoặc JWT. Tải lại OTP giữ email/thời hạn, các ô mã để trống. Nhập đủ 6 số tự gọi `/api/auth/verify-otp`; thành công mới xóa thông tin đăng ký đang chờ và về đăng nhập kèm thông báo. Gửi lại gọi `/api/auth/resend-otp` khi người dùng nhấn sau thời gian chờ, mã mới thay mã cũ và đặt lại số lần nhập sai. FE không tự đánh dấu tài khoản đã xác thực hoặc tự đăng nhập.

- `useAuth`: tab đăng nhập/đăng ký, ẩn/hiện mật khẩu; nội dung form vẫn được giữ khi đổi tab.
- `usePasswordRecovery`: email, trạng thái gửi và phản hồi của adapter khôi phục mật khẩu.
- `useOtpVerification`: đọc thông tin đăng ký thật, nhập/dán mã, thao tác bàn phím, đếm ngược, tự xác thực khi đủ 6 số và xử lý thử lại/chặn gửi trùng.
- Trang chi tiết sự kiện bỏ chọn số lượng/tóm tắt đặt vé và các nút chia sẻ/lưu, khối Bảo mật 100%. Nội dung được căn giữa; Mua vé ngay mở `/thanh-toan` ở bước chọn vé.
- Trang chi tiết giữ phần hero hiện có, chỉ căn lại ba thẻ thời gian/địa điểm/giá: nội dung căn trái, icon không co, nhãn và nội dung cùng hàng, thẻ cùng chiều cao; từ 768px có ba cột đều nhau, màn nhỏ hơn xếp dọc. Phần bên dưới theo thứ tự **Giới thiệu → Sơ đồ (nếu có) → Lịch diễn → Thông tin vé → Ban tổ chức**, tham khảo cách trình bày của [Ticketbox](https://ticketbox.vn/ntpmm-year-end-hanoi-2026-26645) với màu/font NATFU. Giới thiệu có Xem thêm/Thu gọn để xem dàn nghệ sĩ và quy định; lịch diễn mở chi tiết timeline, Mua vé dẫn tới Thanh toán; mỗi hạng vé mở mô tả, không có ô chọn số lượng ở trang này.
- `src/data/eventDetails.js` giữ nội dung demo từ thiết kế gốc, gồm bốn nghệ sĩ/ảnh gốc, sơ đồ Mỹ Đình, lịch trình và hồ sơ Yeah1 Entertainment & SpaceSpeakers từ bản HTML gốc. `seatingMap: null` sẽ bỏ phần Sơ đồ. Giá/mô tả GA/VIP/VVIP và phí dịch vụ dùng chung `booking.js` với Checkout. Không lấy nội dung/suất diễn/giá vé của sự kiện NTPMM để thay dữ liệu demo; tham số `event` trên URL vẫn chưa kết nối dữ liệu sự kiện khác.
- `useCheckout`: ba bước chọn vé → thông tin khách hàng → VNPay, số lượng từng hạng (0–8), tính tiền vé/phí dịch vụ và giữ dữ liệu khi quay lại bước trước. Các ô thông tin khách hàng khởi tạo trống. Header Thanh toán không đánh dấu Vé của tôi là trang hiện tại.
- `useMyTickets`, `useElectronicTicket`: tab vé, modal QR, toast Wallet, chia sẻ/copy và gọi hộp thoại in.
- `useBanners`: mở/đóng drawer, sửa tên chiến dịch, chọn tệp, lọc banner và toast phản hồi.
- `useCheckIn`: số lượt vào cổng, nhập mã, âm báo, trạng thái đèn flash, phím F2 và Enter.
- `useBannerCarousel`, `useEventResults`: chuyển banner tự động và lọc/tải thêm danh sách sự kiện theo URL.

Tương tác UI dùng `useState`, `useRef` và các handler React. `useEffect` quản lý timer, phím tắt, click ngoài menu và dọn chúng khi component unmount. Tham chiếu DOM dùng cho focus bàn phím, khởi tạo React và tích hợp CSS/font/metadata của document.

## Phạm vi theo nguồn

Nguồn ban đầu là bản thiết kế/demo frontend, chưa có API xác thực, đặt vé, thanh toán, tạo PKPass, kiểm tra QR hoặc truy cập camera thật. Các biểu đồ, bảng và dữ liệu mẫu được giữ theo nguồn. Xuất bản banner vẫn là mô phỏng; không gửi dữ liệu lên máy chủ.

Thanh toán chỉ còn VNPay, không có form thẻ hoặc các ví khác. Nút Thanh toán qua VNPay hiện thông báo cổng chưa khả dụng; không tạo giao dịch, báo thanh toán thành công hoặc phát hành QR. Chưa tích hợp API VNPay, đặt/giữ vé hoặc callback xác minh giao dịch. Các bước chọn vé và nhập thông tin chạy bằng state React để nhóm tiếp tục chỉnh nghiệp vụ. Tải lại trang bắt đầu đơn mới; thông tin khách hàng không được lưu vào storage. Giá GA/VIP/VVIP và phí dịch vụ mẫu 20.000đ/vé lấy theo thiết kế ban đầu, được tổ chức tại `src/data/booking.js`.

Điều hướng giữa các màn hình có sẵn dùng React Router. Nút Tạo sự kiện trên Header, Sidebar và dashboard ban tổ chức mở trang riêng `/tao-su-kien?step=info`. Khu vực quản lý người dùng/vai trò có route riêng và dùng các thuộc tính trong Class Diagram; cấu hình hệ thống có route demo giải thích rõ vì tài liệu chưa mô tả trường hoặc quy tắc cấu hình.

Font chữ Be Vietnam Pro được tải cùng ứng dụng. Hình ảnh và icon Material Symbols vẫn sử dụng URL bên ngoài như bản gốc, nên cần Internet. Logo ở Header/Footer đã chuyển sang chữ NATFU Ticket theo yêu cầu. Đối chiếu phần nội dung được thực hiện với **HTML gốc đang chạy trong cùng trình duyệt và cùng tài nguyên**, sau khi áp dụng thay đổi font đã được yêu cầu và chỉnh tiêu đề soát vé vừa hàng flex cho bản tham chiếu; không cam kết các URL bên ngoài luôn hiển thị như `screen.png` đã xuất trước đó.

## Kiểm tra

```powershell
npx playwright install chromium
npm test
```

16 bài kiểm tra đối chiếu phần `main` của 8 màn hình còn giữ bố cục gốc ở desktop **1440 × 1000** và mobile **390 × 844**: cấu trúc DOM, class gốc, nội dung, giá trị form, hình học phần tử, CSS thực tế và ảnh nội dung. Font của bản HTML tham chiếu được chuẩn hóa bằng đúng cấu hình Be Vietnam Pro chung; các màu, kích thước và rule bố cục tham chiếu vẫn lấy từ HTML gốc. Riêng Soát vé chuẩn hóa thêm bốn class flex ở phần đầu: tiêu đề được co/cắt gọn như rule truncate hiện có, cụm Flash/Âm báo giữ đủ chiều rộng, tránh tràn ngang với font mới. Trang chủ và Tìm kiếm được custom theo yêu cầu mới nên kiểm tra riêng trong `discovery.spec.js`; Đăng nhập/Đăng ký được kiểm tra tương tác và ảnh riêng trong `interactions.spec.js`; Chi tiết sự kiện/Thanh toán kiểm tra riêng trong `booking.spec.js` và `interactions.spec.js`; Header/Footer cũng được kiểm tra riêng. Animation liên tục được tắt giống nhau; tài nguyên bên ngoài được dùng chung trong mỗi phép so sánh để tránh sai lệch do mạng.

8 bài kiểm tra tương tác kiểm tra các hook, event handler và việc đổi trang không làm CSS của trang cũ ảnh hưởng trang mới. 4 bài kiểm tra layout dùng chung kiểm tra branding, menu khách/đăng nhập, đăng xuất, thao tác bàn phím và bố cục Header/Footer desktop/mobile. 10 bài kiểm tra khám phá sự kiện kiểm tra toàn bộ danh mục, tìm kiếm từ sáu Header, URL, bộ lọc, tải thêm, carousel, căn giữa cả ba banner và responsive. Kết quả đối chiếu được lưu trong `docs/verification/`; ảnh trang chủ, kết quả và Header/Footer mới ở `docs/verification/customization/`.

27 bài kiểm tra trong `otp.spec.js` dùng HTTP response giả lập để kiểm tra hợp đồng API, cookie/header CSRF, quy tắc mật khẩu, ErrorResponse, khóa gửi lặp, lỗi mail/kết nối, mốc OTP từ BE, reload, bố cục desktop/mobile và câu hướng dẫn đã duyệt. Các test xác thực kiểm tra số thứ sáu/paste tự gửi một lần, khóa nút khi chờ, lỗi không tự gửi lặp, sửa mã hoặc nhấn thử lại, hết hạn và về đăng nhập/xóa thông tin đang chờ khi thành công. Không gọi API tạo tài khoản/gửi mail thật trong các bài kiểm tra này. Ảnh OTP demo cũ trong thư mục verification là kết quả lịch sử, không đại diện cho chức năng xác thực hiện tại.

2 bài kiểm tra font trong `typography.spec.js` mở cả 18 màn hình ở 1440px/390px, kiểm tra font thực sự đã tải cho ba độ đậm với ký tự tiếng Việt, font của mọi chữ hiển thị, độ đậm theo vai trò, stylesheet font cũ, tràn ngang và lỗi React. Icon Material Symbols được kiểm tra riêng khỏi font chữ. Ảnh font mới ở `docs/verification/customization/font-{trang_chu,tim_kiem_su_kien,dang_nhap,quen_mat_khau,xac_thuc_otp,thanh_toan,soat_ve}-{1440,390}.png`.

`password-recovery.spec.js` kiểm tra điều hướng/validation, hợp đồng API và CSRF, thành công quay về Đăng nhập, các lỗi từ BE (gồm cooldown 300 giây), chống gửi trùng, lỗi mạng, response thiếu dữ liệu và cập nhật phiên đúng tài khoản. Các request dùng API giả lập, không gửi email thật hoặc thay đổi mật khẩu trong DB.

`event-information.spec.js` kiểm tra thứ tự năm phần, xem thêm/thu gọn bằng bàn phím, lịch trình, mở thông tin cả ba hạng vé, hồ sơ ban tổ chức và chuyển sang chọn vé ở Checkout. Ảnh/đối chiếu phần đầu trước và sau thay đổi nằm trong `docs/verification/customization/event-hero-{before,after}.json`; chỉ ba thẻ thông tin thay đổi. `event-information-checks.json` ghi kiểm tra ở 1440px/768px/640px/390px; ảnh các mục thu gọn/mở đầy đủ ở `event-information-*.png`.

Tài liệu công nghệ: [React Hooks](https://react.dev/reference/react), [Vite](https://vite.dev/guide/), [Tailwind v3](https://v3.tailwindcss.com/docs/configuration).



## Tạo sự kiện

Trang mới dùng chung Header/Footer, màu nền tối, màu xanh/cam và font Be Vietnam Pro với các trang khách hàng. Bốn bước: `?step=info` (thông tin, ảnh bìa/logo/sơ đồ, địa điểm hoặc trực tuyến, ban tổ chức) → `?step=tickets` (nhiều suất diễn, vé riêng từng suất, thời gian bán, giá, số lượng và giới hạn mỗi đơn) → `?step=settings` (công khai/riêng tư, thông tin người mua, VNPay, hỗ trợ và chính sách hoàn/hủy) → `?step=review` (xem lại và chỉnh sửa).

Điều hướng chặn bỏ qua dữ liệu bắt buộc, giữ dữ liệu khi quay lại hoặc dùng lịch sử trình duyệt; thời gian luôn hiểu theo UTC+7. Ảnh PNG/JPG/WEBP tối đa 3 MB mỗi ảnh được kiểm tra nội dung và xem trước. Bản nháp chỉ được lưu khi bấm Lưu bản nháp hoặc Hoàn tất bản nháp, dùng IndexedDB để giữ cả ảnh, có khôi phục khi mở lại. Hiện có một bản nháp hiện hành trên trình duyệt này. Hoàn tất chỉ lưu bản nháp hoàn chỉnh, chưa gửi API, duyệt hoặc công bố sự kiện; dashboard và danh sách sự kiện mẫu chưa đọc bản nháp. Cấu hình trong bản nháp chưa áp dụng cho Checkout của sự kiện mẫu.

Trang tham khảo https://ticketbox.vn/organizer/create-event?step=info hiển thị yêu cầu đăng nhập khi mở công khai, nên không đối chiếu biểu mẫu ẩn. Giao diện mới bám theo NATFU Ticket và luồng bốn bước đã thống nhất. `tests/event-creation.spec.js` kiểm tra điều hướng, dữ liệu bắt buộc, ảnh lỗi, nhiều suất diễn/vé, giới hạn, lịch sử, lưu/khôi phục và lỗi storage ở desktop/mobile; ảnh `create-{info,tickets,settings,review}-{1440,390}.png` nằm trong `docs/verification/customization/`.
