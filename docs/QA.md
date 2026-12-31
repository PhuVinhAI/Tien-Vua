# Kiểm thử Tiễn Vua

Chọn bài theo thay đổi. Dùng thế cờ giả và ghi lại điều kiện để người khác có thể thử lại.

## Lệnh kiểm tra

| Khi nào | Lệnh | Nội dung |
|---|---|---|
| Sửa một tính năng | `npm run test:unit -- tests/unit/web.test.ts` | Thay đường dẫn bằng một hoặc nhiều tệp trong [bảng dưới](#chọn-ca-kiểm-thử) |
| Đổi dữ liệu hoặc chiêu | `npm run content:check` | Rà dữ liệu, sinh [chỉ mục](SKILLS.md), thử tích hợp nội dung |
| Đổi luật | `npm run test:game` | Duyệt chuyển trạng thái và các chiêu trong kịch bản tự động |
| Đổi AI | `npm run league:levels`, `npm run league:vault` | So độ khó và kiểm tra đội ghép |
| Thử PvP thật | `npm run test:cf` | Dùng D1 phát triển khi `npm run dev:cf` đang chạy |
| Trước bàn giao | `npm run release` | Kiểm tra nội dung, kiểu, Vitest, luật, dựng web, Phòng thử và dựng thử Worker |

## Chọn ca kiểm thử

Tên trong bảng là phần đứng trước `.test.ts` ở `tests/unit/`.

| Phạm vi | Tệp | Điều cần xác nhận |
|---|---|---|
| Luật và quyền | `engine`, `orders`, `opening`, `rulings` | Quyền mở màn của Q, Cú chính, lệnh sau khi rơi, chiêu chen, nhường, Kháng Chỉ, Hộ Giá và thế lặp |
| Chiêu và nhánh | `skillRegistry`, `content`, `promotion`, `tuSac`, `combo` | Luật khớp từng mã, Lực, phí, hồi, đổi dạng, Quy Nguyên, màu ô và kết quả phát lại |
| Chọn đích | `targeting`, `controls`, `ceremony` | Nguồn, đích theo thứ tự, dự báo, hủy, xác nhận, từng nhịp và kết quả cuối |
| Ván lưu và AI | `match`, `adaptive`, `advisor`, `strength`, `spectator` | Khôi phục, quyền Vương Uy, độ khó, lựa chọn hợp lệ, dữ liệu máy được thấy |
| Tàng Ảnh Các | `replay`, `pvp`, `web` | Chỉ lưu ván xong, lưu giữa nhịp kết liễu, giữ toàn bộ diễn biến qua giới hạn 32 hành động trực tiếp, phát lại đủ quân và nhập tệp |
| Đội hình | `web`, `desk`, `blindAndAbdication` | Mã ngắn và dài, thứ tự ID, kho đội, yêu thích, đổi tab, đầy bộ nhớ, rút kín và Thoái Vị |
| Giao diện | `boot`, `preload`, `court`, `learn`, `studio` | Tải trang, bàn đấu, bài học, thế thử, điều khiển trên hai hướng màn hình |
| Trực tuyến | `hosting`, `worker`, `pvp`, `lobby` | Cấu hình triển khai, API, hai ghế, khán giả, kết nối lại, hết hạn và đóng phòng |

## Thử luật và ván lưu

1. Mở `/studio/`. Ghi đội P/Q, màu, vị trí, Lực, Ấn, cờ đã dùng, pha, người có quyền và hành động. So hai góc nhìn. Thử nước hợp lệ, hoàn tác và xuất thế giả để làm ca kiểm thử.
2. Với từng mã, thử thế đủ điều kiện, thiếu 1 Lực, mất đích, bị chặn và hồi. Thử ô 0, mép 4, Vực, trục xuất và Vua còn 0 hoặc 1 Ấn. Đối chiếu [phiếu nội dung](CONTENT.md#rà-phần-dễ-sót).
3. Thử một chuỗi có phản ứng. Tạm dừng giữa nhịp, tải lại, tiếp tục và phát lại. So vị trí, thân phận, chi phí, quyền đáp, lệnh kế và `ult` hai phe. Đọc cả bản ghi có nhiều mốc luật trong một lượt.
4. Khi so AI, cố định đội, thứ tự, hạt giống, mức khó và ngân sách tính. Đổi P/Q. Thử Worker và tình huống Worker lỗi. Tách số nước hợp lệ, thời gian tính, số ván và tỷ lệ thắng. Đánh giá cân bằng và khả năng thắng ngay lượt đầu bằng thử nghiệm riêng.

Với Tứ Sắc, mở thế **Tứ Sắc thiếu tướng** ở `/studio/`. Tứ kỳ khai trận đẩy ba địch trùng màu từ ô 2 lên 3. Địch ở màu Vàng còn trống đứng yên. Hoàn tác để thử Thăng Vị Tán Kỳ. Chạy `npm run test:unit -- tests/unit/tuSac.test.ts` để lặp lại với hai phe, quân ở Vực, đội ghép, Điểm sắc đánh trả và bản ghi qua mốc luật 85–86.

Với Hồi Triều, mở thế **Hồi Triều · Kéo Thợ lặn** ở `/studio/`. Đẩy Thợ lặn rơi rồi khai Kéo dây từ ô 2. Sau khi cho qua, nhường để thấy Đòn ngược hoặc dùng Rút quân lùi Nhân Vương về ô 2 để cắt đòn. Ở thế **Hồi Triều · Rút về gốc**, dùng Dẫn triều cho một quân ở ô 3–4. Cho qua để thấy quân về gốc, nhận 1 Lực và lệnh Cú chính giữ nguyên. Hoàn tác để thử Kháng Chỉ. Trong **Học chơi → Combo nâng cao**, chọn bài Kéo Thợ lặn để kiểm tra dự báo lên mép và về ô 2. Chạy `npm run test:unit -- tests/unit/hoiTrieu.test.ts tests/unit/promotion.test.ts tests/unit/studio.test.ts` để lặp lại với hai phe, đội ghép Cung thủ và bản ghi đang chờ đáp.

Với đợt chỉnh combo, chạy `npm run test:unit -- tests/unit/combo.test.ts tests/unit/controls.test.ts`. So hai phe từ thế đối chứng, kiểm Dệt lối khi cùng một đích có cả ô tiến lẫn ô lùi và tải lại khi Xử án hai đích theo luật 86 đang chờ đáp hoặc đang hiện hoạt ảnh. Phát tiếp qua mốc luật 87 và so lại đích, Lực, dấu lùi và lịch sử ở hai ghế PvP.

## Thử giao diện

- Kiểm tra dọc 320 × 568 và 390 × 844, ngang 844 × 390 và PC 1366 × 768. Mở sảnh, bản đồ, hồ sơ, Tra chiêu, bài học và Đội hình. Thử tên dài, bộ lọc, cuộn, quay lại, phím Tab, Enter, Esc, cảm ứng và giảm chuyển động.
- Tạo, nhân bản, sửa, lưu và dùng đội. Thử đổi thứ tự, gán màu, đội rút kín, hai tab và tải lại. Mở Máy đấu máy rồi quay về ván người chơi, đối chiếu từng ván riêng.
- Trong Đấu máy → Chọn kín, kiểm tra hai bảng chốt đội và gán màu trên dọc hẹp và PC. Thử đọc hai vai P/Q khi chưa bốc thăm. Sau khi bốc, phù hiệu đổi từ khóa sang P/Q và chỉ bảng bên bạn mới hiện màu kín. Đổi hai màu và kiểm nền, viền sáng đi theo màu mới. Thử cùng nút trong hộp đổi màu Đấu tập, bài Chốt đội và bảng PvP sau khi bấm Sẵn sàng.
- Vào sân, đổi hướng màn hình, chọn Cú chính +1/+2, lùi đích, hủy và xác nhận. Kiểm tra nhắc phí, ô đáp, Vực, phản ứng, tốc độ phát, thoát và vào lại. Quan sát lớp phủ và vị trí nút ở mép màn hình.
- Cho Q mở màn rồi thử một chiêu cần đối thủ đáp. Thanh tên sáng theo phe có quyền, kể cả khi chủ lượt là phe kia. Tải lại giữa trận, đối chiếu đồng hồ ở hai ghế PvP và phía khán giả. Khi hết ván, đồng hồ giữ số trên kết quả và bắt đầu từ 00:00 ở ván tái đấu.
- Bật Quân sư rồi thử một đợt đáp chiêu trên PC. Nút Quân sư phải dễ bấm ở Vực và mở đúng lời gợi ý. Thử lại trên màn hình ngang thấp để kiểm tra nút vừa khoảng giữa hai cầu.
- Khi đo hiệu suất, dùng cùng máy, trình duyệt và bộ thao tác. Tách lần mở đầu, lần mở lại, đường từ sảnh và từ bản đồ. Chạy sáu vòng, bỏ vòng làm nóng, lấy trung vị từ lúc bấm đến lần vẽ sau cập nhật Vue. Ghi số lần tính kiểu và kích thước màn hình. Đo FPS và độ trễ cảm ứng trực tiếp trên thiết bị đích.

### Tàng Ảnh Các

1. Dùng thế `seal` của Phòng thử, đặt Ấn Q về 0 và xác nhận cú đẩy quyết định. Kiểm bản ghi khi tải lại giữa hoạt ảnh, và xác nhận ván đang chơi chưa có trong kho. Với PvP, cho một ghế mất kết nối rồi vào lại sau khi bên kia nhận thua.
2. Tải mới game rồi vào Tàng Ảnh Các ngay khi sảnh hiện. Xác nhận trang và SVG được tải ở màn khởi động, và kho mở thẳng từ sảnh hoặc bản đồ. So thời lượng, lượt, kết quả và Ấn. Mở replay, kiểm tám quân ở nhịp đầu, chuyển lượt, tiến, lùi, tạm dừng và quay về vị trí danh sách cũ.
3. Xuất JSON trong kho và nhập ở hồ sơ trình duyệt mới. Nhập lần hai, thử tệp hỏng, hủy xóa một ván, rồi xác nhận xóa một, nhiều và toàn kho. Tải lại hoặc nối lại phòng cũ để xác nhận các replay đã xóa không quay trở lại.

## Kiểm tra bản dựng và dịch vụ PvP

1. Theo [hướng dẫn Cloudflare](../README.md#kết-nối-cloudflare), chạy `npm run test:cf`. Kiểm tra phòng qua kết nối D1 độc lập, hai ghế, mã X/K, khán giả và đóng phòng.
2. Sau khi push `main`, đối chiếu commit trên Vercel và GitHub Actions. Xem kết quả SQL, Worker và API. Thử trang chính, JS, CSS, biểu tượng, manifest, `/studio/` trả 404 và `POST /api/pvp` trả JSON với `private, no-store`.
3. Dùng ba hồ sơ trình duyệt. Chủ phòng mời bằng K, khán giả xem bằng X. Xác minh X chỉ xem, chủ phòng nhận K khi còn ghế, phòng đủ hai người ngừng cấp ghế.
4. Chốt đội, gán màu, thử quyền mở màn của Q, nước sai quyền, mất mạng và kết nối lại. So từng nhịp ở hai ghế và khán giả khi quân ẩn, lộ rồi ẩn lại. Thử biểu cảm, nhận thua, phát lại, tái đấu và đóng phòng.

## Kiểm tra ứng dụng

1. Chạy [lệnh đóng gói](../README.md#đóng-gói-game). Đối chiếu tài nguyên trong APK và ASAR với `apps/web/`, gồm cả Worker, phông chữ và SVG. Xác minh chữ ký APK bằng `apksigner verify --verbose`.
2. Mở EXE trên Windows x64, thử F11 và đổi kích thước. Cài APK trên Android, thử dọc, ngang và quay lại sau khi chuyển ứng dụng.
3. Thử khi ngoại tuyến. Mở sảnh, Học chơi và Đấu máy, lưu đội, thoát và mở lại. Khi có mạng, thử phòng với một ghế trên web, một ghế trên ứng dụng và liên kết khán giả.
4. Khi cập nhật, cài đè APK bằng cùng khóa. Xác nhận kho đội, mục yêu thích và ván lưu còn đọc được.

## Bàn giao

Ghi phạm vi, lệnh đã chạy, kết quả, thiết bị hoặc môi trường đã thử, phần còn mở và đường dẫn đã xác minh nếu có triển khai. Đưa ca tái hiện vào kiểm thử tự động hoặc mục hướng dẫn tương ứng.
