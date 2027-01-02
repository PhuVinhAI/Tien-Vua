# Tiễn Vua

Game chiến thuật ẩn danh cho hai phe, mỗi phe một Vua và ba Tướng. Giao diện Vue dùng chung trên máy tính và điện thoại. Luật TypeScript chạy trên trình duyệt và trọng tài PvP.

[Chơi trên web](https://tien-vua.vercel.app/) · [Mã nguồn](https://github.com/PhuVinhAI/Tien-Vua) · [Kiểm tra triển khai](https://github.com/PhuVinhAI/Tien-Vua/actions/workflows/check.yml)

## Phát triển trên máy

Dùng Node.js 24 và npm. Từ thư mục chứa `package.json`, chạy `npm ci --ignore-scripts`. Chọn môi trường theo dữ liệu cần thử.

| Môi trường | Lệnh | Game | Phòng thử | Dữ liệu PvP |
|---|---|---|---|---|
| Cloudflare Free | `npm run dev:cf` sau khi [kết nối](#kết-nối-cloudflare) | [5174](http://127.0.0.1:5174/) | [Studio](http://127.0.0.1:5174/studio/) | D1 thật `tien-vua-dev` |
| Trên máy | `npm run dev` | [5173](http://127.0.0.1:5173/) | [Studio](http://127.0.0.1:5173/studio/) | SQLite trong bộ nhớ, tạo lại khi khởi động |

Mỗi địa chỉ có kho đội và ván lưu riêng trong trình duyệt. Để thử hai ghế trên cùng máy, mở hai hồ sơ trình duyệt cùng địa chỉ.

**Tàng Ảnh Các** có ở sảnh chính và bản đồ Vân Hải. Kho tự lưu các ván Đấu máy, Thí Luyện Đài và PvP đã kết thúc trên thiết bị. Mở một replay để xem đủ hai đội trên sân Vân Hải. Dùng **Xuất** trong kho để lấy tệp JSON và **Nhập replay** để xem ván từ thiết bị hoặc kỳ thủ khác. Replay khác mốc luật hiện **Lỗi thời** và có thể xóa.

**Thí Luyện Đài** mở từ bản đồ Vân Hải. Thắng các chủ đài để đi từ Bến Mây qua Cầu Ngược Triều đến Vân Môn. Chặng đầu có 12 trận trên đường chính và 6 trận nhánh. Mỗi trận có AI riêng theo đội hình, ván đang chơi và dấu chiến thắng lưu trên thiết bị.

## Kết nối Cloudflare

1. Chạy `npm run cf:login` và cấp quyền trong trình duyệt. Kiểm tra tài khoản bằng `npx wrangler whoami`.
2. Chạy `npm run cf:setup`. Công cụ tìm hoặc tạo `tien-vua-dev`, ghi `wrangler.dev.json` và áp dụng SQL từ `drizzle/`. Lặp lại khi thêm migration.
3. Chạy `npm run dev:cf`. Ở terminal thứ hai, chạy `npm run cf:check` để xem migration và `npm run test:cf` để thử phòng trên D1 thật.

## Đóng gói game

Game dùng chung mã Vue và tài nguyên cục bộ. Đấu máy, Thí Luyện Đài, Học chơi và Kho đội hoạt động ngoại tuyến. Đấu người dùng dịch vụ HTTPS tại `homepage` trong `package.json`. Mỗi ứng dụng có kho lưu riêng.

Trên Windows, cài thư viện gốc rồi chạy `npm run apps:setup` để cài công cụ từ `apps/package-lock.json`. Android cần JDK 21, SDK Platform 36, Build-Tools 35.0.0 và hai biến `JAVA_HOME`, `ANDROID_HOME`.

| Lệnh | Kết quả trong `release/` |
|---|---|
| `npm run apps:win` | `Tien-Vua-Windows-x64.exe` chạy trực tiếp. F11 bật hoặc tắt toàn màn hình |
| `npm run apps:apk` | `Tien-Vua-Android.apk` có chữ ký, dành cho Android 7 trở lên với WebView cập nhật |
| `npm run apps:build` | Cả hai tệp từ cùng một lần dựng game |

**Khóa Android** được tạo ở lần dựng APK đầu tiên. Sao lưu riêng cả thư mục `%USERPROFILE%\.android\tien-vua` trong kho bảo mật. Khi đổi máy, khôi phục thư mục này trước khi dựng. Để cập nhật ứng dụng đã cài, giữ cùng khóa và mã ứng dụng, tăng `version` trong `package.json` và đồng bộ `package-lock.json`.

## Tài liệu phát triển

| Công việc | Tài liệu |
|---|---|
| Tiếp quản, quy tắc làm việc | [AGENTS.md](AGENTS.md) |
| Tìm màn hình, luật, AI, lưu ván và PvP | [Kiến trúc](docs/ARCHITECTURE.md) |
| Thiết kế, nhập bộ, pack, Thăng Vị và chỉnh chiêu | [Quy trình nội dung](docs/CONTENT.md) |
| Tìm hàm chọn đích và hiệu ứng theo mã | [Chỉ mục chiêu](docs/SKILLS.md) |
| Chọn bài kiểm thử, đo hiệu suất, xác minh triển khai | [QA](docs/QA.md) |

## Cập nhật bản công khai

Commit và push theo quy trình Git thông thường. Push lên `main` tự kích hoạt hai luồng độc lập.

- **Vercel Hobby** nhận mã qua GitHub, chạy `npm run build` và phục vụ `dist/` tại [tien-vua.vercel.app](https://tien-vua.vercel.app/). [vercel.json](vercel.json) chuyển `/api/pvp` tới Worker.
- **Cloudflare Free** dùng [GitHub Actions](.github/workflows/check.yml). CI chạy `npm run release`. Sau khi kiểm thử đạt, commit mới nhất trên `main` được áp dụng SQL vào D1 `tien-vua-pvp`, triển khai Worker cùng tên và kiểm tra API. Có thể chạy lại bằng **Run workflow → main**.

Để kết nối môi trường triển khai, liên kết dự án Vercel với kho GitHub và chọn nhánh sản xuất `main`. Trong GitHub, đặt biến `CLOUDFLARE_ACCOUNT_ID` và secret `CLOUDFLARE_API_TOKEN` tại **Settings → Environments → cloudflare-production**. Giới hạn token cho tài khoản game với quyền sửa Workers Scripts và D1. Giữ cấu hình đăng nhập và tệp môi trường riêng trên máy hoặc dịch vụ tương ứng.

Khi đổi địa chỉ Worker, cập nhật đích trong `vercel.json`. Duy trì khả năng tương tác giữa web và API trong lúc hai luồng chạy. Sau đó [thử phòng công khai](docs/QA.md#kiểm-tra-bản-dựng-và-dịch-vụ-pvp) và theo dõi lượng yêu cầu, lượt đọc và ghi trên bảng điều khiển Vercel và Cloudflare.
