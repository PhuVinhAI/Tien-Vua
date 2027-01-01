# Kiểm thử Tiễn Vua

Chọn bài theo thay đổi. Dùng thế cờ giả và ghi lại điều kiện để người khác có thể thử lại.

Yêu cầu chỉ commit hoặc push dùng quy trình Git trong [AGENTS.md](../AGENTS.md#commit-và-push). CI chạy kiểm thử tự động.

## Lệnh kiểm tra

| Khi nào | Lệnh | Nội dung |
|---|---|---|
| Sửa một tính năng | `npm run test:unit -- tests/unit/web.test.ts` | Thay đường dẫn bằng một hoặc nhiều tệp trong [bảng dưới](#chọn-ca-kiểm-thử) |
| Đổi dữ liệu hoặc chiêu | `npm run content:check` | Rà dữ liệu, sinh [chỉ mục](SKILLS.md), thử tích hợp nội dung |
| Đổi luật | `npm run test:game` | Duyệt chuyển trạng thái và các chiêu trong kịch bản tự động |
| Đổi AI | `npm run league:levels`, `npm run league:vault` | So độ khó và kiểm tra đội ghép |
| Thử PvP thật | `npm run test:cf` | Dùng D1 phát triển khi `npm run dev:cf` đang chạy |
| Kiểm tra bản dựng đầy đủ | `npm run release` | CI chạy kiểm tra nội dung, kiểu, Vitest, luật, dựng web, Phòng thử và dựng thử Worker |

## Chọn ca kiểm thử

Tên trong bảng là phần đứng trước `.test.ts` ở `tests/unit/`.

| Phạm vi | Tệp | Điều cần xác nhận |
|---|---|---|
| Luật và quyền | `engine`, `orders`, `opening`, `rulings` | Quyền mở màn của Q, Cú chính, lệnh sau khi rơi, chiêu chen, nhường, Kháng Chỉ, Hộ Giá và thế lặp |
| Chiêu và nhánh | `skillRegistry`, `content`, `promotion`, `tuSac`, `combo` | Luật khớp từng mã, Lực, phí, hồi, đổi dạng, Quy Nguyên, màu ô và kết quả phát lại |
| Chọn đích | `targeting`, `controls`, `ceremony` | Nguồn, đích theo thứ tự, dự báo, hủy, xác nhận, từng nhịp và kết quả cuối |
| Ván lưu và AI | `match`, `adaptive`, `advisor`, `strength`, `spectator` | Khôi phục, quyền Vương Uy, độ khó, lựa chọn hợp lệ, dữ liệu máy được thấy |
| Thí Luyện Đài | `trials` | Mốc mở 18 trận, Cú chính ở trận đầu, đòn của chủ đài, góc nhìn AI và đối chiếu Worker |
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

Với Hồi Triều, mở thế **Hồi Triều · Kéo Thợ lặn** ở `/studio/`. Đẩy Thợ lặn rơi rồi khai Kéo dây từ ô 2. Sau khi cho qua, nhường để thấy Đòn ngược hoặc dùng Rút quân lùi Nhân Vương về ô 2 để cắt đòn. Ở thế **Hồi Triều · Rút về gốc**, dùng Dẫn triều cho một quân ở ô 3–4. Cho qua để thấy quân về gốc, nhận 1 Lực và lệnh Cú chính giữ nguyên. Hoàn tác để thử Kháng Chỉ. Chạy `npm run test:unit -- tests/unit/hoiTrieu.test.ts tests/unit/promotion.test.ts tests/unit/studio.test.ts` để lặp lại với hai phe, đội ghép Cung thủ và bản ghi đang chờ đáp.

Ở thế **Hồi Triều · Dẫn triều**, chọn Mỏ neo đã lộ ở ô 1 rồi cho qua. Mỏ neo lên ô 2, nhận 1 Lực và đẩy địch đối diện từ gốc lên ô 2. Hoàn tác để thử Kháng Chỉ và thử Dẫn triều lên Thợ lặn đang ẩn, khi đó chỉ quân nhà di chuyển và nhận Lực. Chạy `npm run test:unit -- tests/unit/hoiTrieu.test.ts tests/unit/opening.test.ts tests/unit/studio.test.ts` để so hai phe, Hộ Giá, dự báo đích và phát lại lệnh luật 89 qua mốc 90.

Với đợt chỉnh combo, chạy `npm run test:unit -- tests/unit/combo.test.ts tests/unit/controls.test.ts`. So hai phe từ thế đối chứng, kiểm Dệt lối khi cùng một đích có cả ô tiến lẫn ô lùi và tải lại khi Xử án hai đích theo luật 86 đang chờ đáp hoặc đang hiện hoạt ảnh. Phát tiếp qua mốc luật 87 và so lại đích, Lực, dấu lùi và lịch sử ở hai ghế PvP.

## Thử giao diện

- Kiểm tra dọc 320 × 568 và 390 × 844, ngang 844 × 390 và PC 1366 × 768. Mở sảnh, bản đồ, hồ sơ, Tra chiêu, bài học và Đội hình. Thử tên dài, bộ lọc, cuộn, quay lại, phím Tab, Enter, Esc, cảm ứng và giảm chuyển động.
- Tạo, nhân bản, sửa, lưu và dùng đội. Thử đổi thứ tự, gán màu, đội rút kín, hai tab và tải lại. Mở Máy đấu máy rồi quay về ván người chơi, đối chiếu từng ván riêng.
- Trong Đấu máy → Chọn kín, kiểm tra hai bảng chốt đội và gán màu trên dọc hẹp và PC. Thử đọc hai vai P/Q khi chưa bốc thăm. Sau khi bốc, phù hiệu đổi từ khóa sang P/Q và chỉ bảng bên bạn mới hiện màu kín. Đổi hai màu và kiểm nền, viền sáng đi theo màu mới. Thử cùng nút trong hộp đổi màu Đấu tập, bài Chốt đội và bảng PvP sau khi bấm Sẵn sàng.
- Trong PvP → Gán màu kín, so bốn phù hiệu và thứ tự ID với đội đã chốt ở ghế bên kia. Ấn trên bảng đội phải chỉ phe đối thủ. Thử đội ghép có tên quân dài ở 320 × 568 rồi bấm Sẵn sàng và kiểm lại bảng.
- Trong trận PvP, chạm tên phe đối thủ hoặc một cầu còn ẩn để mở Đội hình. Kiểm phù hiệu, ID, phe và số Ấn. Dùng So giáo làm một quân lộ rồi xem lại từ hai ghế. Chỉ hàng đã xác định cầu có màu, vị trí và Lực. Mở khán đài để kiểm các ID chưa lộ vẫn dùng hình khóa.
- Trong **Học chơi → Cơ bản → Chốt đội, bốc phe và gán màu**, thử chốt bốn ID, bốc phe và gán màu ở màn hình thấp. Xác nhận thanh lật Vân Hải cuộn cả trang qua mỗi bước, ẩn khi vào sân và hiện lại nếu màn chuẩn bị cần cuộn khi bấm **Học lại từ đầu**.
- Mở bài **Nhận diện sân Vân Hải** trên PC và điện thoại. Dùng **Mục tiếp** và **Lùi** để so vị trí được viền sáng với lời chỉ dẫn. Thử chạm cầu và bảng quân, rồi tải lại giữa bài. Các quân giữ nguyên vị trí và bài mở lại đúng mục đang xem.
- Trong bài **Cú chính và lệnh kế**, thử +1 và +2 từ cùng thế, so màu ô đáp, người đi lượt kế và phe của quân nhận lệnh. Mở ghi chú để thử qua mép, Hộ Giá, cầu vắng do Vực hoặc Trục xuất, rồi cầu có quân trở lại. Khi màu ô đáp dẫn tới cầu trống, dự báo và kết quả phải chỉ cùng phe có cầu được chọn. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Chiêu Sân và Lộ**, thử Sân chủ động, Sân · Ứng và Sân · Chặn. Cho So giáo ép lộ Phán quan rồi khai Xử án ở 0 Lực. Thử Kẻ vạch nối Tô nét trong cùng đợt, cả khi Kẻ vạch bị Kháng Chỉ. So thẻ L0 sau khi Tô nét bị chặn riêng và sau khi nhường khép đợt. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Lực và hồi chiêu**, mở thẻ khi thiếu Lực, so ngưỡng L1–L3 với phí thực trả và theo dõi đèn sáng lại. So Đoạt kỳ ở 2 Lực với cùng nước ở 3 Lực. Tiễn Thám mã đang ở Vực, trao 1 Lực để hồi Bắc nhịp và thử trao Lực cho Họa sư còn ở Vực. Kiểm tra Bắc nhịp bị Kháng Chỉ vẫn mất phí, rồi sang lượt để so dấu đã dùng và số Lực. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Vương Lệnh và Vương Uy**, so màu và thân phận Vua lúc Xé hàng, Rút quân lên chính Vua và khi đối thủ chặn. Qua cú chính, thử Quy Nguyên Tướng rồi Quy Nguyên đúng Vua để ra lại lệnh. So Vạn mã thiếu Lực, thiếu cặp và đã dùng khi đủ 3 Lực. Khai lần hai sau Quy Nguyên Vua và tích Lực lại. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/engine.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Thăng Vị và Thoái Vị**, mở Cây Thăng Vị khi thiếu Lực hoặc thiếu thế. Chọn Liệp Vương và Chấn Vương, so ô, Lực, Ấn và quyền Vương Uy trước và sau khi xác nhận. Thử Hộ Giá bằng Ấn cuối, đổi nhánh từ gốc, Vương Uy đã dùng, Thoái Vị do chiêu, Quy Nguyên và rơi khi hết Ấn. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong **Học chơi → Cơ bản → Bài 8**, đẩy Sứ thần vào Vực, thử Thư cuối rồi Quy Nguyên. Thử nhường để hết cơ hội Rơi dù còn đủ Lực. Khai Đại án ở đợt sau, so Trục xuất và Trao Lực khi Q cho qua hoặc Kháng Chỉ. Thử Tiễn tướng và Quy Nguyên tướng đã trục xuất. Kiểm tra đường dẫn cũ, Bài 8 dẫn sang Nâng cao và Bài 5 Nâng cao về lộ trình. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Vào **Học chơi → Nâng cao → Bài 1**, thử Quy Nguyên để dùng Vương Lệnh, rồi thử Thoái Vị từ cùng thế để giữ 3 Lực và khai Vạn mã. Lặp lại với Vua đã dùng Vương Uy. So lệnh cú chính, Ấn cuối, trạng thái Ẩn/Lộ và quyền Vương Uy. Kiểm tra tiêu đề đủ chữ ở 320 × 568. Thử đi tiếp từ Bài 8 Cơ bản sang Bài 1 Nâng cao và mở lại liên kết của chương cũ. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts tests/unit/rulings.test.ts` để kiểm tra lại.
- Vào **Học chơi → Nâng cao → Bài 2**. Thoái Vị Liệp Vương đã dùng Vương Uy, giữ 3 Lực để lên Chấn Vương với 0 Ấn và dùng Tách trận. Ở thế ngược lại, kiểm tra nhánh bị khóa trong lượt Q. Sang lượt P, đẩy Q · Xanh nhạt +2 để mở Liệp Vương bằng 2 Lực rồi dùng Truy dấu. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts` để kiểm tra lại.
- Trong **Học chơi → Nâng cao → Bài 3**, đẩy tướng P · Xanh nhạt +1 từ ô 3 lên mép 4. Nhường đến cú chính Q để thấy Q chỉ đẩy được tướng đó +1 Rơi. Ở lượt P kế, tập chọn nhiều màu còn quân của Q. Thử lại cùng thế khi Q dùng Xé hàng trước cú chính rồi đẩy Vàng +1, P nhận đúng Q · Xanh nhạt. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong **Học chơi → Nâng cao → Bài 4**, dùng Cầu nối đặt Vua Gương ở ô 2 hoặc Chấm son để đặt Vua ở ô 3. So ô đáp khi đẩy Q · Xanh nhạt +1 và +2, kiểm tra Thiên kính còn khóa khi Vua lệch hàng. Khai Thiên kính để so hai tướng rơi với một tướng rơi và Vua Q dùng Ấn cuối. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong **Học chơi → Nâng cao → Bài 5**, dùng Cầu nối và Chuyền khiên để bật lại đèn L2, L1 theo vòng trong cùng đợt. Chuyển Lực cho Cung thủ để dùng Tên dài. Thử lại khi Hộ vệ có 1 Lực từ đầu và so mốc 2 → 1 → 2 với 1 → 0 → 1 của Chuyền khiên. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Vào sân, đổi hướng màn hình, chọn Cú chính +1/+2, lùi đích, hủy và xác nhận. Kiểm tra nhắc phí, ô đáp, Vực, phản ứng, tốc độ phát, thoát và vào lại. Quan sát lớp phủ và vị trí nút ở mép màn hình.
- Cho Q mở màn rồi thử một chiêu cần đối thủ đáp. Thanh tên sáng theo phe có quyền, kể cả khi chủ lượt là phe kia. Tải lại giữa trận, đối chiếu đồng hồ ở hai ghế PvP và phía khán giả. Khi hết ván, đồng hồ giữ số trên kết quả và bắt đầu từ 00:00 ở ván tái đấu.
- Bật Quân sư rồi thử một đợt đáp chiêu trên PC. Nút Quân sư phải dễ bấm ở Vực và mở đúng lời gợi ý. Thử lại trên màn hình ngang thấp để kiểm tra nút vừa khoảng giữa hai cầu.
- Khi đo hiệu suất, dùng cùng máy, trình duyệt và bộ thao tác. Tách lần mở đầu, lần mở lại, đường từ sảnh và từ bản đồ. Chạy sáu vòng, bỏ vòng làm nóng, lấy trung vị từ lúc bấm đến lần vẽ sau cập nhật Vue. Ghi số lần tính kiểu và kích thước màn hình. Đo FPS và độ trễ cảm ứng trực tiếp trên thiết bị đích.

### Thí Luyện Đài

Tải mới web với bộ nhớ đệm sạch. Kiểm tra màn Thí Luyện Đài và SVG bản đồ được nạp trước khi vào sảnh. Mở đài ngay từ bản đồ để kiểm lần vào đầu tiên.

1. Mở **Vân Hải → Thí Luyện Đài** trên máy tính và điện thoại. Kéo từ Bến Mây tới Vân Môn, cuộn chuột hoặc chụm hai ngón để phóng thu và bấm **Toàn cảnh** để xem cả đài. Kiểm tra nền phủ kín ở rìa bản đồ. Chạm **Đọc lệnh** ngay sau khi kéo để xem điều kiện mở khi chưa thắng **Đón mây**. Bảng bám phía trên ô được chọn trên máy tính và hiện từ mép dưới trên điện thoại. Chạm ngoài bảng để đóng, rồi chọn **Đón mây**, bốc phe, gán màu kín và bắt đầu ván.
2. Qua một Cú chính rồi mở **Tùy chọn trận → Về bản đồ**. Chọn tiếp tục ván, tải lại và so vị trí, Ấn, thời gian cùng người có quyền. Kiểm tra bằng một thế thắng sát mép để **Đọc lệnh** sáng đường ngay khi trận kết thúc.
3. Thử chủ đài và trận ghép bằng `npm run test:unit -- tests/unit/trials.test.ts`. So quyết định Worker với luồng chính. Mở Tàng Ảnh Các sau trận và kiểm lại Đấu máy ở ván lưu riêng.
4. Trên PC và màn dọc 320 px, mở **Chọn đội** từ ải và chọn một bộ có sẵn. Vào **Quản lý đội hình**, chọn một đội ghép đã lưu và kiểm tra quay về đúng ải. Chốt đội, bốc phe và gán màu. Hai bảng phải cuộn được tới hết nội dung với khoảng trống hai bên.
5. Sau khi thắng, xem ấn ngọc trên ô ải thường và ấn vương miện trên ô chủ đài. Tải lại bản đồ để kiểm tra huy hiệu và ải kế tiếp vẫn hiện đúng.

### Tàng Ảnh Các

1. Dùng thế `seal` của Phòng thử, đặt Ấn Q về 0 và xác nhận cú đẩy quyết định. Kiểm bản ghi khi tải lại giữa hoạt ảnh, và xác nhận ván đang chơi chưa có trong kho. Với PvP, cho một ghế mất kết nối rồi vào lại sau khi bên kia nhận thua.
2. Tải mới game rồi vào Tàng Ảnh Các ngay khi sảnh hiện. Xác nhận trang và SVG được tải ở màn khởi động, và kho mở thẳng từ sảnh hoặc bản đồ. So thời lượng, lượt, kết quả và Ấn. Mở replay, kiểm tám quân ở nhịp đầu, chuyển lượt, tiến, lùi, tạm dừng và quay về vị trí danh sách cũ.
3. Xuất JSON trong kho và nhập ở hồ sơ trình duyệt mới. Nhập lần hai, thử tệp hỏng, hủy xóa một ván, rồi xác nhận xóa một, nhiều và toàn kho. Tải lại hoặc nối lại phòng cũ để xác nhận các replay đã xóa không quay trở lại.

## Kiểm tra bản dựng và dịch vụ PvP

Dùng khi được giao xác minh bản công khai hoặc khi thử thay đổi liên quan đến hạ tầng hay PvP. Chọn các mục phù hợp với phạm vi.

1. Theo [hướng dẫn Cloudflare](../README.md#kết-nối-cloudflare), chạy `npm run test:cf`. Kiểm tra phòng qua kết nối D1 độc lập, hai ghế, mã X/K, khán giả và đóng phòng.
2. Khi xác minh bản đã triển khai, đối chiếu commit trên Vercel và GitHub Actions. Xem kết quả SQL, Worker và API. Thử trang chính, JS, CSS, biểu tượng, manifest, `/studio/` trả 404 và `POST /api/pvp` trả JSON với `private, no-store`.
3. Dùng ba hồ sơ trình duyệt. Chủ phòng mời bằng K, khán giả xem bằng X. Xác minh X chỉ xem, chủ phòng nhận K khi còn ghế, phòng đủ hai người ngừng cấp ghế.
4. Chốt đội, gán màu, thử quyền mở màn của Q, nước sai quyền, mất mạng và kết nối lại. So từng nhịp ở hai ghế và khán giả khi quân ẩn, lộ rồi ẩn lại. Thử biểu cảm, nhận thua, phát lại, tái đấu và đóng phòng.

## Kiểm tra ứng dụng

1. Chạy [lệnh đóng gói](../README.md#đóng-gói-game). Đối chiếu tài nguyên trong APK và ASAR với `apps/web/`, gồm cả Worker, phông chữ và SVG. Xác minh chữ ký APK bằng `apksigner verify --verbose`.
2. Mở EXE trên Windows x64, thử F11 và đổi kích thước. Cài APK trên Android, thử dọc, ngang và quay lại sau khi chuyển ứng dụng.
3. Thử khi ngoại tuyến. Mở sảnh, Học chơi và Đấu máy, lưu đội, thoát và mở lại. Khi có mạng, thử phòng với một ghế trên web, một ghế trên ứng dụng và liên kết khán giả.
4. Khi cập nhật, cài đè APK bằng cùng khóa. Xác nhận kho đội, mục yêu thích và ván lưu còn đọc được.

## Bàn giao

Ghi phạm vi, lệnh đã chạy, kết quả, thiết bị hoặc môi trường đã thử, phần còn mở và đường dẫn đã xác minh nếu có triển khai. Đưa ca tái hiện vào kiểm thử tự động hoặc mục hướng dẫn tương ứng.
