# Tiếp quản Tiễn Vua

Trả lời bằng tiếng Việt dễ hiểu. Tự xử lý mã và kiểm thử để người thiết kế tập trung vào luật, chiến thuật và trải nghiệm. Giữ giao diện thích ứng cho máy tính và điện thoại. Viết Markdown ngắn, theo công việc và quy tắc hiện hành. Đặt kết quả từng lần chạy trong báo cáo bàn giao.

## Commit và push

Khi yêu cầu chỉ là commit hoặc push, dùng Git để kiểm tra phạm vi thay đổi, thực hiện các thao tác được yêu cầu rồi báo mã commit. CI tự chạy theo cấu hình của kho. Chỉ kiểm tra bản công khai và báo kết quả triển khai khi được giao việc đó.

## Khi phát triển hoặc sửa tính năng

1. Đọc [README](README.md), [kiến trúc](docs/ARCHITECTURE.md) và phần liên quan trong `src/data/{rulesData,catalog,promotions}.json`. Giữ các thay đổi của người dùng.
2. Cài `npm ci --ignore-scripts`. Chạy `npm run dev:cf` với [D1 thật](README.md#kết-nối-cloudflare) hoặc `npm run dev` với SQLite tạm.
3. Tái hiện lỗi bằng thế cờ giả trong `/studio/` hoặc ca kiểm thử xác định. Bổ sung ca kiểm thử khi đổi hành vi.
4. Chạy `npm run format` sau khi sửa Vue hoặc TypeScript. Chọn bài [QA](docs/QA.md) theo thay đổi và ghi kết quả cùng phần chưa xác minh.

## Bộ, pack, Thăng Vị và chỉnh chiêu

**Đọc [quy trình nội dung](docs/CONTENT.md) trước khi sửa.** Chọn dòng trong [bảng rà](docs/CONTENT.md#rà-phần-dễ-sót) ngay khi bắt đầu. Yêu cầu thiết kế kết thúc ở phiếu thiết kế. Chỉ triển khai cơ chế đã được giao.

- Tra ID trong [chỉ mục chiêu](docs/SKILLS.md) và dữ liệu chính. Chạy `npm run content:check`. Tạo đúng một bản nháp cho mỗi bộ hoặc pack mới theo [các lệnh nhập](docs/CONTENT.md#bắt-đầu-trong-một-phút). Mã đã nhập thì chỉnh tại nguồn.
- Ghi [bản sắc TV0](docs/CONTENT.md#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật), dấu hiệu nhận diện khi che tên và hình, Đế Lộ hoặc Tướng Lộ và [ngân sách cả dạng](docs/CONTENT.md#1a-sức-mạnh-thăng-vị). Dùng [phiếu điều chỉnh](docs/CONTENT.md#1b-điều-chỉnh-chiêu-đã-có) khi sửa chiêu.
- Dùng biệt danh làm tên chính. Tên thật và tên dạng Latin hiện trong Mô tả. Giữ địa danh Latin, ID, tên đội và kỳ thủ.
- Mỗi mã kể cả `0L` và Thăng Vị cần luật, chọn đích, thẻ, AI và ca thử. Làm bước [sau mỗi đợt](docs/CONTENT.md#sau-mỗi-đợt), cập nhật hướng dẫn ngay tại bước dễ sót và kèm cách kiểm tra lặp lại.

## Quy tắc khi sửa mã

- Dùng Vue template, TypeScript strict và `erasableSyntaxOnly`. Script Node ghi đuôi `.ts` cho import nội bộ. Sửa nguồn, Vite tạo `dist/`.
- Theo [bảng màn hình](docs/ARCHITECTURE.md#màn-hình). Giữ bộ điều khiển trong module, để Vue kết xuất từ trạng thái. Tái sử dụng bàn cờ, dọn đồng hồ, hiệu ứng và Worker khi rời màn hình.
- Luật dùng chung `legal` → `step`. Đặt `targets` cạnh `resolve` trong `src/core/skills/`. Khi đổi kết quả, kiểm tra phát lại, tải lại giữa nước, quyền đáp và dấu `ult` của từng phe.
- AI chỉ nhận `visible(state, side)`. Truyền cùng `difficulty` qua Worker và luồng chính. Chạy `npm run league:vault` khi chỉnh đội ghép, `npm run league:levels` khi đổi chiến lược. So sánh cùng mẫu và giải thích sai khác trước khi đổi kỳ vọng.
- Giữ thứ tự bảng mã đội, khóa lưu, bộ giải mã và ca kiểm thử tương thích. Màu và ván cục bộ ở trên máy. PvP dùng góc nhìn riêng cho từng ghế và khán giả ở mọi nhịp. Xem [hợp đồng dữ liệu](docs/ARCHITECTURE.md#lưu-trữ-và-quyền-riêng-tư).
