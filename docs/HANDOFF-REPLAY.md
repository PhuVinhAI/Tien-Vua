# Bàn giao Tàng Ảnh Các

Tàng Ảnh Các có lối vào ở sảnh chính và đảo mới trên bản đồ Vân Hải. Kho trên thiết bị tự ghi ván Đấu máy và PvP khi đã có kết quả. Trình xem dùng sân Vân Hải và hiển thị đủ tám quân từ nhịp đầu, đồng thời giữ dấu lộ quân theo diễn biến. Chỉ trong kho mới có nút nhập và xuất tệp JSON. Xóa một, nhiều hoặc toàn bộ replay đều qua xác nhận.

Mở [bản thử SQLite](http://127.0.0.1:5182/#tang-anh-cac), [xem tranh SVG](../src/assets/tang-anh-cac.svg) hoặc làm lại theo [QA](QA.md#tàng-ảnh-các).

| Lần chạy | Kết quả |
|---|---|
| `npm ci --ignore-scripts` | Lần đầu bị khóa `esbuild.exe` bởi hai máy chủ dev đang chạy. Cài lại từ cùng lockfile trong thư mục tạm rồi bổ sung các tệp phụ thuộc bị thiếu. Vite chạy được, các máy chủ cũ tiếp tục hoạt động. |
| Máy chủ dev | `npm run dev` gặp cổng 5173 đã dùng. Bản SQLite riêng trên 5182 phục vụ thử nghiệm. Phòng thử trên 5173 và 5174 trả 200. |
| `npm run format`, `npm run typecheck` | Đã format. Sửa kiểu tuple khung hình, suy kiểu lựa chọn trên sân và kiểu thiết lập sân khi chạy kiểm tra. Kiểm tra kiểu cuối trong `release` đạt. |
| Vitest theo phạm vi | Lần đầu 66/67 ca đạt, một ca còn mong bản đồ có chín điểm. Sau khi cập nhật mốc kiểm, 67/67 ca đạt. Bổ sung ca mở thẳng kho sau khi đóng giữa hoạt ảnh kết quả. |
| Chrome và SQLite | Lần đầu dừng ở bộ chọn kiểm thử cũ của tám cầu. Sau khi sửa bộ chọn, đã thử lại đủ hai luồng Đấu máy và PvP, tải lại, xuất, nhập ở hồ sơ khác, chặn trùng, phát/tạm dừng/chuyển nhịp, xóa và hủy xóa. Kiểm tra 1366 × 768, 390 × 844, 320 × 568 và 844 × 390. Chạy lại bản cuối đạt. |
| `npm run test:cf` và ca replay riêng | D1 phát triển đạt ca phòng, mã X/K và hai ghế. Ca riêng ban đầu bị lỗi nạp mô-đun từ stdin, chạy lại qua tệp và đạt. Hai ghế nhận cùng replay sau khi ván kết thúc, khán giả giữ góc nhìn riêng, tệp xuất không chứa mã phòng hoặc vé ghế. |
| `npm run release` | Lần đầu dừng ở kiểu thiết lập sân. Lần cuối đạt 658 ca Vitest, 34.559 chuyển trạng thái và 104 mục luật. Dựng web, Phòng thử và dựng thử Worker đều đạt. |
| `npm run release` trước khi push | Đạt 659 ca Vitest và 34.559 chuyển trạng thái. Dựng web, Phòng thử và dựng thử Worker đều đạt. |
| `git diff --check` | Đạt. |

Ván cũ thiếu đoạn đầu và ván PvP vượt ngân sách 1 MB của bản ghi phòng được đánh dấu **Bản ghi một phần**. Ván PvP chỉ vào kho sau lần trình duyệt nhận được kết quả từ phòng. Phạm vi xác minh là web trên Chrome và D1 phát triển. Chưa chạy EXE, APK hoặc bản triển khai công khai.
