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

Dùng `npm run league:vault -- PB-V` để chạy riêng các đội ghép lấy Tâm Bão Vương làm Vua. Có thể chạy từng mã Vua song song để phủ toàn bộ kho. Mỗi mã giữ đúng đội đối diện và thế cờ của lần chạy toàn bộ.

Dùng `npm run league:levels -- --deck=TC --detail` để so riêng các cặp có Thủ Thành ở cả hai ghế. Hạt giống và thứ tự màu khớp các cặp đó trong lần chạy đầy đủ.

| Phạm vi | Tệp | Điều cần xác nhận |
|---|---|---|
| Luật và quyền | `engine`, `orders`, `opening`, `rulings` | Quyền mở màn của Q, Cú chính, lệnh sau khi rơi, chiêu chen, nhường, Kháng Chỉ, Hộ Giá và thế lặp |
| Hiệu ứng và loại sân | `fieldEffects`, `studio`, `replay`, `spectator` | Ba phạm vi, vòng đời, Bơi né, huy hiệu theo phe, tải lại và dữ liệu công khai |
| Thời tiết | `weather`, `phucBao`, `replay`, `pvp`, `studio` | Trời Quang, cửa đáp, nhịp xô bão, Trụ Bão, Kéo Bão, thế lặp và bản lưu cũ |
| Chiêu và nhánh | `skillRegistry`, `content`, `promotion`, `tuSac`, `combo` | Luật khớp từng mã, Lực, phí, hồi, đổi dạng, Quy Nguyên, màu ô và kết quả phát lại |
| Chọn đích | `targeting`, `controls`, `ceremony` | Nguồn, đích theo thứ tự, dự báo, hủy, xác nhận, từng nhịp và kết quả cuối |
| Video combo | `comboVideo`, `replay`, `court` | Đọc thẻ trên thế trước nhịp, giữ đủ tên và HUD, diễn hoạt trên sân Vân Hải và hiện kết quả từ JSON |
| Hồ sơ và SVG Thăng Vị | `web`, `court`, `content`, `comboVideo` | Tab đúng dạng, vách kéo ở PC, cùng SVG ở cây và Mô tả, số quân và dấu Trạng thái trên sân |
| Ván lưu và AI | `match`, `adaptive`, `advisor`, `strength`, `spectator` | Khôi phục, quyền Vương Uy, độ khó, lựa chọn hợp lệ, dữ liệu máy được thấy |
| Thí Luyện Đài | `trials` | Mốc mở 18 trận, Cú chính ở trận đầu, đòn của chủ đài, góc nhìn AI và đối chiếu Worker |
| Tàng Ảnh Các | `replay`, `pvp`, `web` | Chỉ lưu ván xong, lưu giữa nhịp kết liễu, giữ toàn bộ diễn biến qua giới hạn 32 hành động trực tiếp, phát lại đủ quân và nhập tệp |
| Đội hình | `web`, `desk`, `blindAndAbdication` | Mã ngắn và dài, thứ tự ID, kho đội, yêu thích, đổi tab, đầy bộ nhớ, rút kín và Thoái Vị |
| Giao diện | `boot`, `preload`, `court`, `learn`, `studio` | Tải trang, bàn đấu, bài học, thế thử, điều khiển trên hai hướng màn hình |
| Trực tuyến | `hosting`, `worker`, `pvp`, `lobby` | Cấu hình triển khai, API, hai ghế, khán giả, kết nối lại, hết hạn và đóng phòng |

## Thử luật và ván lưu

1. Mở `/studio/`. Ghi đội P/Q, màu, vị trí, Lực, Ấn, cờ đã dùng, pha, người có quyền và hành động. So hai góc nhìn. Thử nước hợp lệ, hoàn tác và xuất thế giả để làm ca kiểm thử.
2. Với từng mã, thử thế đủ điều kiện, thiếu 1 Lực, mất đích, bị chặn và hồi. Thử ô 0, mép 4, Vực, trục xuất và Vua còn 0 hoặc 1 Ấn. Đối chiếu [phiếu nội dung](CONTENT.md#rà-phần-dễ-sót).
3. Thử một chuỗi có phản ứng. Tạm dừng giữa nhịp, tải lại, tiếp tục và phát lại. So vị trí, thân phận, chi phí, quyền đáp, lệnh kế và `ult` hai phe. Chạy lại cùng bản lưu mốc hiện hành. Với bản lưu thiếu mốc hoặc khác mốc, thấy thông báo dừng ván ở Đấu máy và Thí Luyện Đài. Ở PvP thử gửi một nước cũ và để khán giả thăm dò với `rev` trùng phiên bản phòng. Cả hai ghế và khán giả phải về sảnh vòng mới, giữ tên và ghế. Chạy `npm run test:unit -- tests/unit/match.test.ts tests/unit/pvp.test.ts tests/unit/replay.test.ts`.
4. Khi so AI, cố định đội, thứ tự, hạt giống, mức khó và ngân sách tính. Đổi P/Q. Thử Worker và tình huống Worker lỗi. Tách số nước hợp lệ, thời gian tính, số ván và tỷ lệ thắng. Đánh giá cân bằng và khả năng thắng ngay lượt đầu bằng thử nghiệm riêng.

Mở **Lam Hải · Triều Dâng** trong `/studio/`. Cả hai huy hiệu mở Cầu Mây trước khi dùng **Gọi Nước → Cho qua**. Sau lệnh, P có Cầu Ngập và nước trên các cầu nhà. Q vẫn có Cầu Mây. Bấm từng huy hiệu để xem phe tạo, phạm vi và lượt hết. Nhường hai lần sang lượt Q, khai **Án phí** vào **P Xanh dương** rồi bấm **Bơi né**. Quân giữ ô 2 và trạng thái ẩn. Hoàn tác để so với **Cho qua** rồi đi qua hết lượt Q để xem nước rút. Lặp lại ở dọc 320 × 568, ngang 844 × 390 và PC 1366 × 768. Chạy `npm run test:unit -- tests/unit/fieldEffects.test.ts tests/unit/studio.test.ts tests/unit/replay.test.ts tests/unit/spectator.test.ts` để kiểm tra luật và ván lưu.

Mở **Lam Hải · Lướt ép Ấn**. Gọi Nước, nhường hai lần, dùng Cú chính +1 vào P Xanh nhạt. Thả Phao chọn chính Phao Tiêu. Buộc Phao chọn P Hồng. Khi Cho qua, Gác Bờ lên ô 2, tiêu lượt Bơi và có Vệt Triều. Vệt Nước chọn cầu Hồng nhà, đẩy Vua Gương đối diện dùng Ấn cuối để Hộ Giá. Hoàn tác về nhịp Buộc Phao để thử Kháng Chỉ hoặc cho Ốc Ngọc lên Vô Song rồi dùng Nghe Dòng. Trong thế **Lam Hải · Triều Dâng**, cho Q dùng Án phí vào P Xanh dương. Bơi né giữ ô và tạo huy hiệu Vệt Triều cho quân còn ẩn.

Mở **Lam Hải · Khép Hải Khẩu**. Đặt Sào lên P Xanh nhạt, xem Nước Lên Đèn. Nhường hai lần, đẩy chính Q Xanh dương một bước. Vệt P Xanh nhạt giữ qua Cú chính. Ném Phao Xa cho P Xanh dương để dựng vệt thứ hai rồi lên Hải Khẩu Đế. So Ấn, lệnh và vị trí trước sau kết ván. Thử đổi Cú chính để dời một quân giữ vệt, tạo hai vệt cùng đợt hoặc đẩy địch đối diện ra ngoài tầm. Kiểm sáu thế Thăng Vị, Hộ Giá, Quy Nguyên, tải ván giữa đáp và phát lại bằng `npm run test:unit -- tests/unit/lamHai.test.ts tests/unit/comboVideo.test.ts tests/unit/pvp.test.ts`.

Mở **Phục Bão · Gọi Bão và Kéo Bão**. Cho qua Gọi Bão để thấy P còn 3 nhịp. Nhường một lần, dùng **Kéo Bão → Cho qua** rồi kiểm chỉ sân P lên Cầu Ngập và còn 2 nhịp. Nhường hai lần để thấy gió xô đầu lượt Q. Hoàn tác và thử Kháng Chỉ. Ở **Phục Bão · Hai Vua ở mép**, nhường hai lần để xem hòa và đối chiếu Cờ Giông ở mép vẫn giữ ô. Mở hai thế TV1 để thử đổi dạng. Chạy `npm run test:unit -- tests/unit/phucBao.test.ts tests/unit/pvp.test.ts tests/unit/match.test.ts tests/unit/studio.test.ts`.

Với Tứ Sắc, mở **Chuyền cờ ép Ấn** ở `/studio/`. Dùng Phất Hiệu lên P Vàng, Nhuộm Cờ đưa Xạ kỳ lên ô 1 Hồng, rồi đẩy chính Q Vàng +1. Chọn Q Hồng cho Xuyên Sắc và cho qua để thấy Hộ Giá. Ở **Tứ Sắc thiếu tướng**, Tứ Kỳ Khai Trận chọn một địch và đẩy 1 bước khi nhà giữ ba màu.

Mở **Đổi màu sau Kháng Chỉ**. Chặn Nhuộm Cờ rồi dùng Khâu Mối đưa Kỳ vệ về ô 3. Cú chính +1 tạo dấu Xanh dương. Tiếp Kỳ chọn P Hồng để nhận Lực rồi Q Xanh dương để đẩy. Hoàn tác lúc đang chờ đáp để thấy dấu trở lại. Khi mọi quân Tứ Sắc còn ẩn, đổi từ góc nhìn chủ dấu sang đối phương để thử quyền xem.

Mở **Khép Phổ**. Dùng Mồi Tiễn vào Q Xanh nhạt rồi Xuyên Hai Sắc vào Q Vàng. Đẩy chính Q Hồng +2 để Luật Hồi Kỳ gọi lệnh kế P Xanh dương. Dùng Nối Phổ chọn P Xanh nhạt rồi Q Xanh dương, dùng Mở Phổ và lên Tứ Sắc Đế. Vị trí, Vực, Ấn và lệnh giữ nguyên khi Khép Phổ thắng. Chạy `npm run test:unit -- tests/unit/tuSac.test.ts tests/unit/combo.test.ts tests/unit/comboVideo.test.ts` để lặp lại luật, hai ghế, khán giả và video.

Mở **Hồi Triều · Rút dây ép Ấn** trong `/studio/`. Dồn Triều chọn Mỏ neo rồi Thợ lặn. Cho qua để thấy đầu giữ ở ô 4, đầu về ở ô 2. Nhường, Chuyền Lực cho Thợ lặn, nhường rồi dùng Đòn Ngược. Dây mất lúc khai. Nhân Vương dùng Ấn cuối để Hộ Giá và về gốc. Hoàn tác để thử Kháng Chỉ ngay lúc dựng. Dùng Cú chính 1 bước, Nén Hơi và Hạ Dây để đưa Thợ lặn khỏi mép. Thế **Kéo dây phản công** bắt đầu ở lượt kế từ đúng bàn này. Đẩy 2 bước để lấy nhịp rơi, Kéo Dây, Đòn Ngược và kiểm Vua địch trục xuất khi đã hết Ấn.

Mở **Dẫn Triều** và **Rút về ô 2** để so thế cũ. Quân từ ô 1 tiến lên 2, quân ở ô 3–4 về 2, địch giữ vị trí. Mở **Kéo Thợ lặn** để so đường cứu cũ. Sau khi cứu, thử lùi Nhân Vương về ô 2 hoặc đẩy Mỏ neo khỏi mép trước khi Thợ lặn tới quyền. Quy Nguyên đầu dây và Bơi né đòn chốt đều để lại lần dựng đã dùng.

Mở **Đóng Cửa Triều**. Dồn Nước chọn Hoa tiêu rồi Neo Trụ. So trả phí, Neo Trụ nhận Lực và Nước Bù đưa Vua về 3 Lực. Nhường hai lần. Đẩy Thợ lặn 2 bước, kiểm lệnh kế chốt vào Q Xanh dương. Kéo Dây, nhường rồi lên Hồi Triều Đế. Thử đổi thành Cú chính 1 bước, chặn kéo hoặc dời địch đối diện về ô 2 để khóa Thiên Mệnh. Dùng `npm run test:unit -- tests/unit/hoiTrieu.test.ts tests/unit/promotion.test.ts tests/unit/studio.test.ts tests/unit/combo.test.ts tests/unit/comboVideo.test.ts` với hai ghế, khán giả, ván lưu và phát lại.

Với đợt chỉnh combo, chạy `npm run test:unit -- tests/unit/combo.test.ts tests/unit/controls.test.ts`. So hai phe từ thế đối chứng. Với Dệt Hai Lối, chọn đồng minh đầu và ô đáp rồi chọn đồng minh thứ hai. Lùi từng bước chọn, đổi ô đầu và kiểm dự báo, phí cùng hai vị trí sau khi xác nhận.

Với Liên Trận, mở **Liên Trận · Dàn hàng cho Đồng án**. Khai Song chỉnh vào Vàng và Xanh nhạt, Chấm son vào Phán quan, rồi thử đổi hai đích của Đồng án. Cho qua để thấy đích chọn trước đi 2 bước, hoặc Kháng Chỉ để giữ vị trí và thấy phí vẫn mất. Làm lại từ cùng thế, chặn Kẻ vạch rồi dùng Tô nét dựng hàng 1 và lên Thánh Vương.

Mở **Liên Trận · Giữ bốn cầu**. Đẩy Q Xanh nhạt 1 bước theo Bước gương rồi dùng Chêm trụ kéo lại ô 3. Nhường hết lượt Q và lên Thiên Đế. Cả tám quân ở trên bàn, Q còn 3 Ấn, kết quả ghi Khép Trận. Thử chặn Chêm trụ, đổi cầu thứ tư, giảm 1 Lực và che một Tướng Vô Song bằng Quy Nguyên. Chạy `npm run test:unit -- tests/unit/lienTran.test.ts tests/unit/combo.test.ts tests/unit/pvp.test.ts` để lặp lại với đầu lượt, hai góc nhìn, quyền đáp và kết quả trong replay. Xuất lại [clip Khép Trận](../studio/combo/examples/lien-tran/khep-tran.json) bằng `npm run combo:video -- studio/combo/examples/lien-tran/khep-tran.json`.

Mở **Thủ Thành · Mở cửa phản đòn**. Dùng Dựng Tiền Đồn, Kháng Chỉ rồi Chừa Bậc lên P Hồng để mở đường lên Trấn Vương. Hoàn tác về đầu thế và cho qua Sân. Dùng Rút Về Cửa lên P Hồng, Tên Qua Cửa, Tiếp Ca cho Cung thủ rồi Tên Sát Mép. Cho qua để thấy Q dùng một Ấn Hộ Giá, giữ Lực và trở về gốc. Thử Kháng Chỉ Tên Sát Mép, Bơi né, hồi L2 ở 2 → 1 → 2 và khóa ở 3 → 2 → 3.

Mở **Thủ Thành · Giữ Tam Môn**. Cho Q đi cầu Vàng một bước, nhường qua hai đợt và đưa Liên Lũy Vương lên Tam Môn Đế. Tám quân giữ nguyên ô, Q còn 3 Ấn. Từ cùng thế, dùng Kẻ vạch lên Q Xanh nhạt để mất mốc. Thử lệnh cố định vào Vua để chọn đẩy một bước hoặc hậu vệ chịu hai bước. Chạy `npm run test:unit -- tests/unit/thuThanh.test.ts tests/unit/pvp.test.ts tests/unit/replay.test.ts` để so lại cả hai phe và khán giả.

## Thử giao diện

- Xuất lại các [video combo Xung Phong](CONTENT.md#xuất-video-combo-từ-json). Dừng ở thẻ Dồn Mép đầu tiên để kiểm Bá Vương còn 2 Lực và Triều Vương ở ô 3. Xem riêng cảnh trả phí, Q đáp, đòn trúng và Triều Vương tiến ô 4. Xem Hộ Giá giảm Ấn rồi đưa Vua về gốc ngay trên sân. Từ đầu lượt tới bàn giao, kiểm Cú chính đúng cầu ghi ở lệnh và chỉ chuyển lượt sau hai lần nhường ở đợt sau.
- Trong Studio, xem cùng Vua từ hai phía, bấm quân Vua rồi thử từng huy hiệu trên quân. Thánh Vương có một huy hiệu Thánh Tính. Thần Vương có Thánh Tính và Thần Luật. So Dẫn Lối và Lệch Hàng trong cả hồ sơ lẫn clip nhìn từ Hồi Triều. Khi lên Lôi Đình Đế, kiểm hai huy hiệu biến mất và Q còn 3 Ấn ở cảnh kết trận.
- Dùng thế `XP-THAN` và `LT-V-TD` để so tên trên sân, trên nhánh cây và trong nhật ký khi lên dạng. Kiểm tên lam sáng, tím và vàng kim, rồi mở hồ sơ để thấy bậc riêng. Mở Toàn cảnh 2D và Vừa toàn cây để xem từ dạng gốc tới nhánh cuối. Ở 320 × 568 và 844 × 390, kiểm tên đọc đủ và ánh sáng tĩnh khi bật giảm chuyển động. Ở thẻ chiêu, kiểm Thánh Uy và Thần Uy đúng mã dạng.
- Huy hiệu đi theo Vua từ trên trái, trên phải, dưới trái đến dưới phải. Với năm huy hiệu, ô cuối hiện `+2`. Trong thẻ và thông báo Thánh Tính, Thần Luật, kiểm biểu tượng nằm đúng tâm ô tròn của khung.
- Trong Sổ quân, mở Bá Vương rồi lần lượt chọn Thánh Vương, Thần Vương và Thiên Đế. Kiểm Dẫn Lối ở hai dạng đầu, Lệch Hàng ở Thần Vương và tab Kỹ năng ở Thiên Đế. Trên PC, kéo vách sang trái, dùng phím mũi tên, ẩn và mở lại cây, rồi thử đổi kích thước cửa sổ. Trên điện thoại, kiểm cả năm tab vừa khung và vuốt đọc được nội dung.
- Kiểm tra dọc 320 × 568 và 390 × 844, ngang 844 × 390 và PC 1366 × 768. Mở sảnh, bản đồ, hồ sơ, Tra chiêu, bài học và Đội hình. Thử tên dài, bộ lọc, cuộn, quay lại, phím Tab, Enter, Esc, cảm ứng và giảm chuyển động.
- Ở thế **Lam Hải · Triều Dâng**, cho qua **Gọi Nước** để xem mép bọt dâng từ dưới lên trong phạm vi cầu phe tạo. Khép lượt đối thủ để xem mép nước rút. Khi bấm **Bơi né**, đối chiếu vệt nước, cú lướt về ô cũ và huy hiệu người bơi ở góc ô. Trong Tàng Ảnh Các, tiến đến nhịp Bơi né, bấm phát rồi tạm dừng để kiểm ba phần cùng dừng và tiếp tục. Lùi rồi tiến một nhịp để xem lại. Thử ×2,5, chế độ **Nhẹ**, giảm chuyển động, tải lại và đóng đợt để kiểm mốc vừa bơi. Chạy `npm run test:unit -- tests/unit/ceremony.test.ts` để kiểm bộ điều khiển nhịp.
- Bấm **Thế giới** trên thanh đầu bàn để mở tab **Thời tiết** và xem phạm vi **Toàn sân**. Trên mobile, bấm biểu tượng địa cầu. Trong Studio, đổi góc nhìn rồi dùng **Gọi Nước → Cho qua**. Hai huy hiệu loại sân phản ánh từng phe. Tab Thời tiết hiển thị tình trạng chung. Trong trận và replay, kiểm tra bảng báo lúc vào sân, tự tắt sau 2,6 giây và thay bảng khi thời tiết đổi. Bấm biểu tượng khi bảng báo đang hiện, tải lại ván hiện hành và thử chế độ giảm chuyển động.
- Với Phục Bão, mở hồ sơ Vua và Tướng để bấm **Trụ Bão** bằng chạm và phím Enter. Thử cả hai nhánh TV1. Khi Bão Biển hoạt động, nền SVG phủ hai phe và Vực. Trong replay nhịp đầu lượt, kiểm vệt gió trên cả bàn, vệt ở quân đang trượt và ở mép khi quân rơi. So đếm nhịp, Ấn và nút trên thanh đầu ở màn hẹp. Thử chế độ Nhẹ và giảm chuyển động.
- Mở **Đấu máy → Đấu tập** và cuộn tới **Hồi Triều** cùng **Lam Hải**. Thử chọn từng bộ trên dọc 320 px và PC để xem nền bến neo và đèn biển, dấu chọn và tên quân.
- Mở hồ sơ bốn quân Lam Hải. So sáu SVG giữa cây và tab **Mô tả** ở dọc 320 × 568, ngang 844 × 390 và PC. Trong trận, bấm Vệt Triều trên quân và hai huy hiệu Vua để mở **Trạng thái**. Khi có hơn bốn huy hiệu, bấm `+n`. Ô và cách tạo vệt công khai. Tên và số quân theo quyền của người xem.
- Trên màn dọc 320 px và ngang 844 × 390, đổi ghế P/Q trong Đấu máy hoặc PvP. So **Lượt mình** và **Lượt địch** với bên đang đi. Dùng tên kỳ thủ dài và khai Vương Lệnh để kiểm ô đếm Ấn, ba hình Ấn và nhãn lượt vẫn nằm trong thanh tên. Góc xem trận hiển thị **Lượt P** hoặc **Lượt Q**.
- Tạo, nhân bản, sửa, lưu và dùng đội. Thử đổi thứ tự, gán màu, đội rút kín, hai tab và tải lại. Mở Máy đấu máy rồi quay về ván người chơi, đối chiếu từng ván riêng.
- Trong Đấu máy → Chọn kín, kiểm tra hai bảng chốt đội và gán màu trên dọc hẹp và PC. Thử đọc hai vai P/Q khi chưa bốc thăm. Sau khi bốc, phù hiệu đổi từ khóa sang P/Q và chỉ bảng bên bạn mới hiện màu kín. Đổi hai màu và kiểm nền, viền sáng đi theo màu mới. Thử cùng nút trong hộp đổi màu Đấu tập, bài Chốt đội và bảng PvP sau khi bấm Sẵn sàng.
- Trong PvP → Gán màu kín, so bốn phù hiệu và thứ tự ID với đội đã chốt ở ghế bên kia. Ấn trên bảng đội phải chỉ phe đối thủ. Thử đội ghép có tên quân dài ở 320 × 568 rồi bấm Sẵn sàng và kiểm lại bảng.
- Trong trận PvP, chạm tên phe đối thủ hoặc một cầu còn ẩn để mở Đội hình. Kiểm phù hiệu, ID, phe và số Ấn. Dùng Xử án vào một địch còn ẩn trong cặp ngang rồi xem lại từ hai ghế. Chỉ hàng đã xác định cầu có màu, vị trí và Lực. Mở khán đài để kiểm các ID chưa lộ vẫn dùng hình khóa.
- Trong **Học chơi → Cơ bản → Chốt đội, bốc phe và gán màu**, thử chốt bốn ID, bốc phe và gán màu ở màn hình thấp. Xác nhận thanh lật Vân Hải cuộn cả trang qua mỗi bước, ẩn khi vào sân và hiện lại nếu màn chuẩn bị cần cuộn khi bấm **Học lại từ đầu**.
- Mở bài **Nhận diện sân Vân Hải** trên PC và điện thoại. Dùng **Mục tiếp** và **Lùi** đến hai mục huy hiệu, bấm Cầu Mây cạnh tên từng phe và Trời Quang trên thanh đầu để xem thông tin. Chạm cầu và bảng quân, tải lại giữa bài rồi đối chiếu vị trí quân và mục đang xem. Bản lưu đã học hết 8 mục mở tiếp ở **Huy hiệu loại sân**.
- Trong bài **Cú chính và lệnh kế**, thử +1 và +2 từ cùng thế, so màu ô đáp, người đi lượt kế và phe của quân nhận lệnh. Mở ghi chú để thử qua mép, Hộ Giá, cầu vắng do Vực hoặc Trục xuất, rồi cầu có quân trở lại. Khi màu ô đáp dẫn tới cầu trống, dự báo và kết quả phải chỉ cùng phe có cầu được chọn. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Chiêu Sân và Lộ**, thử Chấm son, Thả Phao và Che cờ. Cho Ngắm Qua Khe ép lộ Phán quan rồi khai Xử án ở 0 Lực. Thử Kẻ vạch nối Tô nét trong cùng đợt, cả khi Kẻ vạch bị Kháng Chỉ. So thẻ L0 sau khi Tô nét bị chặn riêng và sau khi nhường khép đợt. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Lực và hồi chiêu**, mở thẻ khi thiếu Lực, so ngưỡng L1–L3 với phí thực trả và theo dõi đèn sáng lại. So Đoạt kỳ ở 2 Lực với cùng nước ở 3 Lực. Tiễn Thám mã đang ở Vực, trao 1 Lực để hồi Chia đường và thử trao Lực cho Họa sư còn ở Vực. Kiểm tra Chia đường bị Kháng Chỉ vẫn mất phí, rồi sang lượt để so dấu đã dùng và số Lực. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong bài **Vương Lệnh và Vương Uy**, thử Điều Quân, Rút Về Cửa lên chính Vua, Kháng Chỉ Dẫn Triều và dùng Che cờ chặn Sào Bờ. Qua Cú chính, thử Quy Nguyên Tướng rồi Quy Nguyên Vua để cấp lại lệnh. So Nâng trận ở thế thiếu Lực, thiếu cặp và đã dùng Uy. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/engine.test.ts tests/unit/controls.test.ts`.
- Trong bài **Thăng Vị và Thoái Vị**, lên Thánh Vương rồi Thần Vương của Liên Trận. So ô, Lực, Ấn và dấu Uy trước và sau. Thử Hộ Giá, Quy Nguyên và rơi khi hết Ấn với Trấn Vương. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts tests/unit/controls.test.ts`.
- Trong **Học chơi → Cơ bản → Bài 8**, đẩy Họa sư vào Vực, thử Tranh lưu rồi Quy Nguyên. Nhường để thấy cửa Rơi đóng. Dùng Bắc nhịp cứu Họa sư vừa rơi rồi thử Kháng Chỉ. Tiễn Phán quan đang ở Vực và trao Lực cho Vua. Thử Quy Nguyên một tướng đã trục xuất và nút **Bài tiếp** sang Bài 9. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong **Học chơi → Cơ bản → Bài 9**, dùng **Gọi Nước**, mở cả hai huy hiệu sân rồi chọn **Bơi né · Xanh nhạt** khi Q dùng Án phí. Kiểm tra Phao Tiêu còn ở ô 2 và giữ 1 Lực cùng trạng thái ẩn. Ở thế tiếp theo, dùng **Gọi Bão → Kéo Bão**, đọc số nhịp, xem sân P là Cầu Ngập và sân Q là Cầu Mây. Mở **Trụ Bão** trong hồ sơ Cờ Giông, sang lượt và so với Giáo úy trong cùng đội. Qua nhịp cuối, kiểm tra Trời Quang và Cầu Mây trở lại. Thử **Xem mẫu**, **Tự tập** và mở trực tiếp từ hai mục tương ứng trong Tra luật. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/fieldEffects.test.ts tests/unit/weather.test.ts`.
- Vào **Học chơi → Nâng cao → Bài 1**, thử Quy Nguyên để dùng Vương Lệnh, rồi thử Thoái Vị từ cùng thế để giữ 3 Lực và khai Thu Tuyến. Lặp lại với Vua đã dùng Vương Uy. So lệnh cú chính, Ấn cuối, trạng thái Ẩn/Lộ và quyền Vương Uy. Kiểm tra tiêu đề đủ chữ ở 320 × 568. Thử đi tiếp từ Bài 9 Cơ bản sang Bài 1 Nâng cao và mở lại liên kết của chương cũ. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts tests/unit/rulings.test.ts` để kiểm tra lại.
- Vào **Học chơi → Nâng cao → Bài 2**. Thoái Vị Hộ Đê Vương đã dùng Uy, giữ 3 Lực để lên Điều Phong Vương với 0 Ấn và dùng Quét Gió. Ở thế ngược lại, chờ lượt P để lên Hộ Đê Vương trên Cầu Ngập. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/promotion.test.ts tests/unit/blindAndAbdication.test.ts`.
- Trong **Học chơi → Nâng cao → Bài 3**, đẩy tướng P · Xanh nhạt +1 từ ô 3 lên mép 4. Nhường đến cú chính Q để thấy Q chỉ đẩy được tướng đó +1 Rơi. Ở lượt P kế, tập chọn nhiều màu còn quân của Q. Thử thế Q dùng Tên Sát Mép trước Cú chính rồi đẩy Vàng +1, P nhận đúng Q · Xanh nhạt. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts` để kiểm tra lại.
- Trong **Học chơi → Nâng cao → Bài 4**, so Canh gương để dàn cặp ô 2 và Đổi tuyến để dàn cặp ô 3. Thử Q · Xanh nhạt +1 và +2 rồi kiểm thứ tự đích của Đồng án và Hộ Giá của Vua Q. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/orders.test.ts tests/unit/controls.test.ts`.
- Trong **Học chơi → Nâng cao → Bài 5**, dùng Chuyền Lực và Cắm Cờ để bật lại đèn L2, L1 trong cùng đợt. Chuyển Lực cho Cung thủ để dùng Tên Sát Mép qua Cửa mở. Thử lại khi Cờ Giông có 1 Lực từ đầu và so 2 → 1 → 2 với 1 → 0 → 1 của Cắm Cờ. Ở **Cơ bản → Bài 5**, kiểm lại mốc 3 → 2 → 3 của Thám mã giữ L2 đã dùng. Chạy `npm run test:unit -- tests/unit/learn.test.ts tests/unit/opening.test.ts tests/unit/controls.test.ts` để lặp lại.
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

- Nhập một ván đã kết thúc thiếu `rulesRevision` và một ván có mốc thấp hơn hiện hành. Tìm cả hai ở bộ lọc **Lỗi thời**, kiểm nút phát và xuất đã khóa rồi xóa từ danh sách. Nhập một replay hiện hành để thử lại nút phát và xuất.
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

### Xung Phong · Fulminia

Luật 94 đưa Xung Phong lên lộ trình mới với 44 mã chiêu. Ca thử bao gồm Kháng Chỉ rồi dựng lại thế, hồi Dồn Mép, Tuyệt Kỹ, Thoái Vị và Thiên Mệnh khi đối thủ còn 0, 1 hoặc 3 Ấn. [Chỉ mục chiêu](SKILLS.md#xung-phong--xp) · [Kịch bản video](../studio/combo/examples/)

| Lần chạy | Kết quả |
|---|---|
| `npm ci --ignore-scripts`, `npm run dev`, `npm run content:check` | Cài đặt và chạy SQLite tạm. Đạt 7 ca nội dung. Chỉ mục của lần chạy đó khớp 252 mã. |
| `npm run league:vault -- XP-V` | Kiểm 2.300 đội ghép và 6.900 quyết định hợp lệ. Ca riêng kiểm máy thoát vòng chuyền Lực khi thế cờ lặp. |
| Mẫu đối chứng AI | 26 trận Dễ–Vừa mỗi bản với cùng cách gán màu và đổi phe. Số lần khai chiêu tăng từ 721 lên 872. Số lượt trung bình tăng từ 14,2 lên 15,9. |
| Chrome cục bộ | Kiểm ở 1366 × 768, 390 × 844, 320 × 568 và 844 × 390. Thử Trạng thái từ hai phe, bảng Thế giới trên mobile, đọc chiêu, quay lại và xác nhận chọn đích. Kiểm luồng hình của bốn clip MP4 1280 × 720. |
| `npm run format`, `npm run verify`, `git diff --check` | Đạt 826 ca unit, 37.048 chuyển trạng thái qua 163 mã và hai bản dựng web, Studio. |

#### SVG và hồ sơ Thăng Vị

| Lần chạy | Kết quả |
|---|---|
| `/studio/` và Sổ quân | Thực hiện và hoàn tác đủ sáu lần Thăng Vị. Kiểm sáu SVG khác nhau và đối chiếu hình trên cây với tab Mô tả của từng dạng. |
| Chrome cục bộ | Kéo khung đọc từ 532 lên 777 px tại 1366 × 768. Kiểm phím mũi tên, ẩn cây, toàn cảnh và giới hạn chiều rộng khi thu cửa sổ. Ở 320 × 568, 390 × 844 và 844 × 390, cả năm tab vừa khung, đọc được Thần Luật và xem được SVG trong Mô tả. |
| Cảnh combo trong Studio | Xem cảnh Thần Vương và Thiên Đế trên Vân Hải ở 1366 × 768 và 390 × 844. SVG xuất hiện khi mở cây. Quân trên sân dùng số và dấu Trạng thái. |
| `npm run format`, `npm run content:check`, `git diff --check` | Đạt 7 ca nội dung và khớp 252 mã chiêu. |
| `npm run verify` | Đạt 827 ca unit, 37.048 chuyển trạng thái qua 163 mã, bản dựng web và Studio. |

### Lần nhập Lam Hải · Pelagia

Ở lần nhập, `LH` có bốn quân gốc và hai nhánh TV1. Thả Phao mở Lực, Gọi Nước giữ cầu, Nghe Sóng nối Rẽ Sóng sau Bơi né. Kết quả dưới đây ghi lần nhập và kiểm tra Triều Dâng. [Đại tu ở luật 100](#lam-hải--pelagia-và-mốc-luật-100)

| Lần chạy | Kết quả |
|---|---|
| `npm ci --ignore-scripts`, `npm run dev`, `npm run content:check` | SQLite tạm và kiểm tra nội dung đạt. Lượt xem nháp đầu phát hiện biệt danh Hải Đăng Vương trùng Hồi Triều. Đổi Vua Lam Hải thành Hải Lưu Vương, rồi xem và nhập thành công một bản nháp. Chỉ mục có 181 chiêu. |
| Ca luật, nội dung và hồi phục | Kiểm đủ 27 mã Lam Hải ở P và Q, phí và cửa đáp. Lượt đầu thiếu nhánh Lam Hải trong bảng kiểm và mẫu ngẫu nhiên bỏ sót một chiêu Hồi Triều. Giữ mẫu cũ, mở thêm mẫu Lam Hải và kiểm nhánh mới ở ca riêng. |
| `npm run format` và `npm run release` | Sửa tham chiếu kiểu dư, cập nhật kỳ vọng đội rút kín và mã dài. Cho ca vét toàn bộ mã đội đủ thời gian. Lượt cuối 703 ca unit đạt, 37.521 chuyển trạng thái và 121 chiêu gốc được thử. Web, Studio và Worker dry-run dựng thành công. Sau khi xóa phiếu, 6 ca kiểm tra tài liệu đạt. |
| Chrome cục bộ | Chọn bộ trong Đấu máy, khai Gọi Nước ở 390 × 844, Bơi né và tải lại ở 320 × 568, 844 × 390 và 1366 × 768. Thử hai thế TV1, chế độ giảm chuyển động và hoạt ảnh ở ×2,5. |
| PvP SQLite | Chốt hai bộ Lam Hải từ API và kiểm Triều Dâng ở hai ghế và khán giả. Ca PvP thử Bơi né, che màu Vua, đồng bộ nhịp và nhập lại replay. |
| `npm run league:vault` | Chuyển lượt quét nối tiếp sang sáu lượt theo mã Vua, giữ cùng dãy thế cờ. 9.240 đội hình và 27.720 quyết định qua cả ba độ khó, tất cả hợp lệ. |
| `npm run league:levels` | Lượt đầu chạm giới hạn ở kèo Thủ Thành tự đấu. Bài đo dùng cùng quy tắc hòa với Đấu máy, hạt giống riêng cho cặp bộ và báo ván còn dang dở. Chạy đủ 216 ván. Lượt Normal–Hard chạy riêng khớp kết quả toàn bộ. 150 ván đối chứng giữ nguyên thế mở, kết quả và số lượt. Có 3 ván chạm giới hạn, trong đó 2 ván Lam Hải gặp Thủ Thành. |
| Mẫu AI ngang độ khó | 10 ván Normal cùng hạt giống, Lam Hải thắng 1 ván với chiến thuật riêng và 1 ván với đội ghép. Chiến thuật riêng tạo 99 đợt nước và bơi 49 lần. Nhánh Thăng Vị chưa xuất hiện trong mẫu. Các bản thử thêm Lực, thêm đẩy sau Rẽ Sóng và tăng Sào Bờ khi ngập thắng 0–1 ván. Giữ thông số hiện tại. |

#### Hoạt ảnh Triều Dâng và Bơi né

| Lần chạy | Kết quả |
|---|---|
| Kiểm tra ban đầu | 702 ca unit đạt. Ca `ceremony` phát hiện chuyển động CSS của Bơi né nằm ngoài bộ điều khiển nhịp. Giữ nét SVG và gắn chuyển động quân, vệt nước cùng huy hiệu vào vòng đời hoạt ảnh của sân. Lượt dựng kế tiếp phát hiện kiểu bộ điều khiển Học chơi thiếu `speed`. Sân lấy tốc độ từ Đấu máy hoặc replay và mặc định ×1 ở Học chơi. |
| Chrome cục bộ | Đấu máy 390 × 844 và 1366 × 768 thử Gọi Nước rồi tải lại khi sân ngập. Studio 390 × 844 xác nhận mép sóng dâng, rút và chỉ phủ phe tạo. Tàng Ảnh Các xác nhận lùi, tiến, dừng và chạy tiếp ở ×2,5 trên 1366 × 768 và 844 × 390, lần lượt cho P và Q. Giảm chuyển động ở 320 × 568 và chế độ Nhẹ ở 390 × 844 vẫn hiện huy hiệu. |
| Kiểm tra sau khi sửa | `npm run format` và `git diff --check` đạt. Nhóm `ceremony`, `fieldEffects`, `studio`, `replay`, `pvp` đạt 51 ca. `npm run content:check` đối chiếu đủ 181 chiêu và đạt 7 ca nội dung. `npm run release` đạt 704 ca unit, 37.521 chuyển trạng thái và dựng được web, Studio cùng Worker dry-run. Phiếu nhập `LH` đã được đối chiếu với dữ liệu chính thức trước khi xóa. |

### Thời tiết và nền Đấu tập

Trời Quang là thời tiết mặc định của toàn sân. Huy hiệu nằm trên thanh đầu bàn. Bảng báo Vân Hải hiện 2,6 giây khi vào trận hoặc khi thời tiết đổi. Đấu tập dùng SVG bến neo cho Hồi Triều và đèn biển cho Lam Hải.

| Lần chạy | Kết quả |
|---|---|
| `npm ci --ignore-scripts`, `npm run dev` | Giải phóng `esbuild.exe` do Vite giữ, cài lại thành công rồi chạy với SQLite tạm ở cổng 5173. |
| Kiểm luật và hoạt ảnh | Lượt đầu cần tạo engine sau khi thay bộ chọn đích của chiêu trong ca thử. Sửa ca mẫu rồi đạt 56 ca liên quan. Sau khi ghép bảng báo và bố cục thanh đầu, nhóm thời tiết, sân, Học chơi, Studio, replay, khán giả và PvP đạt 120 ca. |
| Chrome cục bộ | Tái hiện hai thẻ Đấu tập thiếu ảnh nền, rồi xác nhận hai SVG đúng bộ khi chọn. Thử thanh đầu và bảng báo trên 320 × 568, 390 × 844, 844 × 390 và 1366 × 768. Lượt rà Học chơi phát hiện huy hiệu chạm tiêu đề trên màn hẹp. Tách cột tiêu đề khỏi hai cụm nút và kiểm lại các kích thước trên. |
| Chrome lưu ván và PvP | Tải lại ván, nhập replay và thử hai lần đổi thời tiết trong replay và kiểm chế độ giảm chuyển động. Kiểm huy hiệu ở hai ghế PvP SQLite và khán giả. Studio xác nhận Trời Quang dùng chung khi P có Cầu Ngập và Q có Cầu Mây. |
| `npm run format`, `npm run content:check`, `npm run release` | Kiểm tra định dạng và 181 chiêu đạt. Bản đầu đạt 708 ca unit. Bản sau chỉnh thanh đầu và hoạt ảnh đạt 709 ca unit, 37.521 chuyển trạng thái. Web, Studio và Worker dry-run dựng thành công. |
| Nhãn lượt và Ấn trên mobile | Nhãn **Lượt mình** rộng 64 px khi Đấu máy có dấu VL. Thử **Lượt địch** và **Lượt Q** ở hai ghế PvP cùng khán giả trên 320 × 568 và 844 × 390 với tên dài. Cụm đếm và đủ ba hình Ấn nằm trong thanh tên. Sau chỉnh, 72 ca kiểm tra tập trung và toàn bộ `npm run release` với 709 ca unit đều đạt. |

### Phục Bão · Procella

`PB` ở Nubimare có 4 quân gốc, 17 chiêu TV0 và 10 chiêu TV1. Tâm Bão Vương có **Điều Phong Vương** `PB-F1` ép cầu liền kề trong bão và **Hộ Đê Vương** `PB-F2` dàn lại quân trên Cầu Ngập. Mốc thiết kế lấy TV0 là 100% và mỗi nhánh TV1 là 120% ngân sách. Điều Phong là hướng Đế Lộ, Hộ Đê dừng ở TV1. Các tầng sâu và Tướng Lộ nằm ở đợt thiết kế sau.

Bản sắc TV0 thấy được qua hai cầu nhà ngoài gốc, Vua còn ẩn hẹn nhịp gió và Thợ Cống chọn giữ gió hay đổi nước. Từ khai cuộc, đẩy quân nhà lên ô 1 để mở **Hứng Gió → Cắm Cờ**, dùng cú chính kế để đạt ô 2 rồi **Gọi Bão → Kéo Bão**. Địch có thể Kháng Chỉ hoặc rút khỏi mép. Nhánh tấn công dùng Mũi Gió dồn địch ra ô 4. Thế thử đội ghép cho thấy bão có thể cùng lúc xô hai Vua hết Ấn và bỏ qua Cờ Giông đứng ở mép. Kết quả là hòa do bão.

| Lần chạy | Kết quả |
|---|---|
| Cài và nhập nội dung | `npm ci --ignore-scripts` đạt. Bản nền có 181 chiêu và 7 ca nội dung đạt. Tạo một nháp `PB`, xem trước và nhập một lần. Đối chiếu bản nhập khớp bộ, hai nhánh và sáu hồ sơ trong nháp. Bản cuối có 208 chiêu và 7 ca nội dung đạt. |
| Luật theo hai phe | Ca cố định phủ đủ 27 mã, phí Lực, đích, dự báo ô đáp, quyền dùng và Kháng Chỉ. Thử nhịp đầu ở lượt sau, hao nhịp khi kéo, giữ hạn và dấu bơi, Trụ Bão trong đội ghép và qua hai dạng TV1, Quy Nguyên, Hộ Giá, Vực và hòa. Thử tải lại giữa nhịp gió rồi phát lại ván hiện hành. |
| Bản dựng trước đợt thêm nền | Vòng đầu phát hiện giả định một trang chỉ mục chứa hết bảy Vua và một số mẫu thử cần cập nhật. Mẫu vét chiêu được bổ sung sau khi bỏ sót `PB-T3:2`. Vòng kế đạt 764 ca unit, 39.807 chuyển trạng thái và 138 chiêu gốc. Dựng web, Studio và Worker dry-run đạt. |
| Bản dựng có SVG nền và vệt gió | Bốn ca ván AI chạm giới hạn thời gian khi chạy đồng thời các mô phỏng. Phát lại cũng phát hiện vệt gió lưu ở cầu cũ khi chuyển sang nhịp rơi. Đã cập nhật trạng thái từng cầu và hạ ưu tiên các tiến trình mô phỏng khi dựng. `npm run format` và nhóm 56 ca tập trung đạt. Lượt cuối `npm run release` đạt 766 ca unit, 39.807 chuyển trạng thái, 138 chiêu gốc, dựng web, Studio và Worker dry-run. |
| Trình duyệt và PvP | Chạy Vite với SQLite tạm. Dùng hai ghế và khán giả qua API từ khai cuộc đội ghép đến Gọi Bão, Kéo Bão, nhịp xô và Tàng Ảnh Các. Chrome ở 320 × 568, 844 × 390 và 1366 × 768 xác nhận nền bão, huy hiệu trên thanh đầu, vệt gió và chuyển động quân. Trụ Bão mở được bằng chạm và Enter. Chế độ Nhẹ giảm lớp vệt và chế độ giảm chuyển động dùng hình tĩnh. |
| `npm run league:vault` | Chia theo bảy ID Vua. Có 16.100 đội ghép và 48.300 quyết định hợp lệ ở ba độ khó, gồm 2.300 đội dùng Tâm Bão Vương. |
| `npm run league:levels -- --detail` | Chạy 294 ván, chia theo bộ phe P với cùng hạt giống và ngân sách. Easy–Normal thắng 10–88. Easy–Hard thắng 4–92, còn 2 ván dang dở. Normal–Hard thắng 32–65, còn 1 ván dang dở. Cả 216 ván đối chứng giữ nguyên màu, kết quả và lượt kết. 78 ván có Phục Bão đi hết mẫu. |
| So AI cùng độ khó | 12 ván Normal với sáu đối thủ, mỗi cặp đổi phe. Phục Bão thắng 4, thua 8. Có 11 lần gọi thành công, 6 lần bị Kháng Chỉ và 1 lần kéo. Hai dạng TV1 chơi được từ thế chuẩn bị của Studio và chưa xuất hiện trong mẫu khai cuộc này. |

Cân bằng hai hướng TV1 trong đấu người còn cần thử. PvP đã thử trên SQLite tạm trong lần này.

#### Khoảng cách ô Trụ Bão

Trong Sổ quân, mở hồ sơ Tâm Bão Vương rồi bấm phù hiệu **Trụ Bão**. Đo từ đáy ô mô tả đến hàng bậc chiêu. Chrome cục bộ tái hiện khoảng cách 0 px trên PC và dọc 320 px. Sau chỉnh, khoảng cách là 12 px trên 1366 × 768, 320 × 568, 390 × 844 và 844 × 390. Thử mở bằng Enter, chọn chiêu khi ô đang mở trên màn cảm ứng, đóng ô và đổi hai nhánh TV1. `npm run format`, `npm run typecheck` và 102 ca `web`, `controls` đạt.

#### Phiếu điều chỉnh Gọi Bão và Dựng Phong Kỳ

- **Mã và nguyên nhân.** `PB-V:0` và `PB-T1:3` dùng chung giới hạn một lần gọi thành công mỗi phe trong luật 92. Hết cơn đầu, Phục Bão mất nguồn mở lại các chiêu cần gió hoặc Cầu Ngập, kể cả khi dàn lại đúng thế.
- **Luật 93.** Hai chiêu gọi được nhiều cơn. Khi nhịp cuối kết thúc, chờ hết lượt đó và lượt kế tiếp rồi cả hai phe mới có thể gọi lại. Vua gọi 3 nhịp từ thế hai quân ngoài gốc. Cờ Giông gọi 2 nhịp khi đủ Lực và cùng hàng. Địch có thể Kháng Chỉ lúc khai hoặc dùng thời gian hồi để rời mép. Mỗi phe kéo được một lần trong từng cơn.
- **Thế thử.** So cùng thế đã dùng quyền gọi ở hai mốc luật. Cho cơn đầu tan, thử gọi trong từng lượt chờ, Quy Nguyên giữa lúc chờ, rồi dùng Cờ Giông gọi lần hai khi Vua đã lên Điều Phong. Thử Kháng Chỉ, Kéo Bão của cơn mới và phát lại ván lưu giữa hai cơn.

Mở **Phục Bão · Gọi bão lần nữa** trong Studio. Nhường hai lần để nhịp cuối đến ở đầu lượt 7. Bấm Trời Quang để xem trạng thái hiện tại. Mỗi lượt chờ dùng Nhường hai lần, Đẩy 1 bước rồi Nhường hai lần. Đến lượt 9, khai **Dựng Phong Kỳ → Cho qua** để thấy cơn mới còn 2 nhịp. Trên sân đấu, xem số lượt hồi ở hàng chiêu hoặc bấm chiêu để mở chi tiết.

| Lần chạy | Kết quả |
|---|---|
| Đối chứng luật và giao diện | Bản nền đạt 36 ca Phục Bão. Sau chỉnh đạt 58 ca luật, Studio, thời tiết và replay. Thêm nối lại PvP rồi đạt 86 ca. Chrome xác nhận chỉ báo chờ, tải ván và thanh đầu trên 320 × 568, 844 × 390 và 1366 × 768. |
| Cùng mẫu 12 ván Normal | Số lần gọi thành công tăng từ 11 lên 17, có ván gọi 3 lần. Kéo Bão tăng từ 1 lên 4. Phục Bão thắng 4 ván ở cả hai lượt chạy. Dữ liệu mẫu vẫn chưa có lần Thăng Vị. |
| Bản dựng cuối | `npm run format`, `git diff --check` và `npm run content:check` đạt với 208 chiêu. `npm run release` đạt 771 ca unit, 39.807 chuyển trạng thái, 138 chiêu gốc, dựng web, Studio và Worker dry-run. |

#### Hiển thị lượt hồi trong chiêu

Sau khi bão tan, mở huy hiệu Trời Quang để xem **Toàn sân**. Mở lệnh Vua hoặc Cờ Giông trên sân để xem **Còn 2 lượt hồi** ngay trên Gọi Bão hoặc Dựng Phong Kỳ. Bấm vào chiêu để xem cùng thông báo trong chi tiết. Chrome tái hiện thông báo cũ ở huy hiệu, rồi xác nhận hai vị trí mới và tải ván trên 320 × 568, 844 × 390 và 1366 × 768. Ca thời tiết thử cho hiệu ứng khác chạy qua cả thời gian hồi và đối chiếu đếm 2 → 1 → 0. `npm run format`, `git diff --check` và `npm run release` đạt, gồm 773 ca unit, 39.807 chuyển trạng thái và ba bản dựng kiểm tra.

#### Khung Trụ Bão và nền Bão Biển Vân Hải

Mở hồ sơ Phục Bão, bật **Trụ Bão** và so viền, kiểu tiêu đề cùng khoảng cách với thẻ chiêu. Trong thế **Phục Bão · Gọi Bão và Kéo Bão**, cho qua **Gọi Bão**, nhường một lần rồi cho qua **Kéo Bão**. So cảnh bão qua hai phe và Vực trước và sau khi sân P lên Cầu Ngập. Trong bản phát lại có nhịp xô, lùi đến Trời Quang để đối chiếu lần chuyển nền.

| Lần chạy | Kết quả |
|---|---|
| Môi trường | Vite với SQLite tạm. `npm ci --ignore-scripts` đạt sau khi dừng Vite đang giữ tệp esbuild, rồi khởi động lại bằng `npm run dev`. |
| Hồ sơ | Chrome ở 320 × 568, 390 × 844, 844 × 390 và 1366 × 768 xác nhận khung và thẻ chiêu cùng viền, khoảng cách 12 px và nội dung vừa chiều ngang. Thử cảm ứng mô phỏng, Enter, chọn chiêu khi đang mở và đổi hai nhánh TV1. |
| Sân và phát lại | Nền phủ cả hai phe và Vực ở cả bốn kích thước. Cầu Ngập hiện riêng bên P. Nhịp xô và quân rơi qua mép vẫn có vệt gió. Chế độ Nhẹ và giảm chuyển động hiện nền tĩnh. Studio tải nền khi gọi bão và gỡ khi hoàn tác. |
| Lệnh kiểm tra | `npm run format`, `npm run typecheck`, `npm run build` và `npm run build:studio` đạt. 170 ca `web`, `controls`, `weather`, `phucBao`, `fieldEffects`, `studio` và `replay` đạt. |

Kích thước điện thoại được kiểm tra bằng Chrome mô phỏng màn hình và cảm ứng.

### Học chơi · Loại sân, thời tiết và bị động

| Lần chạy | Kết quả |
|---|---|
| Đối chứng | `npm ci --ignore-scripts` đạt. Vite chạy với SQLite tạm. Bộ `learn` ban đầu đạt 51 ca. |
| Bài 2 | Chrome mở được cả hai huy hiệu sân và huy hiệu thời tiết. Tải lại giữ mục đang xem. Ca bản lưu xác nhận người đã hoàn thành 8 mục tiếp tục ở huy hiệu loại sân. |
| Bài 9 | Chrome tự tập đủ 7 bước, mở thông tin sân, thời tiết và Trụ Bão trong hồ sơ Cờ Giông rồi đi tiếp sang Nâng cao. Kiểm tra lại ở 320 × 568, 390 × 844, 844 × 390 và 1366 × 768 sau khi chỉnh phần hiển thị số nhịp trên màn dọc. |
| Lệnh kiểm tra | `npm run format`, `npm run typecheck`, `git diff --check`, `npm run build` và `npm run build:studio` đạt. 244 ca `learn`, `controls`, `weather`, `fieldEffects`, `phucBao`, `studio`, `web`, `replay` và `orders` đạt. |

Kiểm tra trình duyệt dùng Chrome và cảm ứng mô phỏng.

### Liên Trận · Vitrea và mốc luật 95

Vua Gương dàn trận, Người vẽ cầu giữ cặp, Họa sư nối Lực và Phán quan dứt điểm. Giữ thứ tự `LT-V`, `LT-C`, `LT-H`, `LT-P` và mã đội hiện có. Bản đại tu nhập 44 mã chiêu và sáu dạng có SVG riêng. Đế Lộ của Vua Gương cần 3 Lực lúc lên, ba cặp ở hàng 2 hoặc 3 gồm Vua và ít nhất một Tướng nhà Vô Song, cùng cặp thứ tư ở hàng kế về phía Vực. Kiểm cùng hàng và màu cầu thứ tư ở đầu lượt và lúc lên. **Khép Trận** tự khai, thắng ngay, giữ tám quân và số Ấn. [Chỉ mục Liên Trận](SKILLS.md#liên-trận--lt)

| Lần chạy | Kết quả |
|---|---|
| Cài và mở Studio | `npm ci --ignore-scripts` ở thư mục chính gặp tệp `esbuild.exe` đang được Vite dùng. Cài theo lockfile đạt trong bản thử. Vite và SQLite tạm mở Studio ở cổng 5181. Thử Song chỉnh → Chấm son → Đồng án và Giữ bốn cầu → Chêm trụ → Khép Trận. |
| Đối chiếu trước khi gỡ luật cũ | 181 ca tập trung đạt. Bản quyền đáp và replay sau đó chuyển sang một mốc luật chung. |
| Rà dữ liệu và bộ kiểm thử | `npm run content:check` đạt 7 ca, chỉ mục khớp 240 chiêu. Ca gỡ luật cũ phát hiện bài Học chơi, preset và kỳ vọng còn gọi chiêu đã xóa. Đã thay bằng thế hiện hành, giữ ID bài. Các bài đổi thế đặt lại tiến độ riêng của bài đó. |
| Kiểm Chrome và SQLite | Ở 1366 × 768, 320 × 568 và 844 × 390, ván cục bộ khác mốc dừng lúc mở. Vòng PvP đang chờ đáp dừng ở nhịp đồng bộ của chủ, khách và khán giả. Replay thiếu mốc hoặc khác mốc hiện Lỗi thời, chỉ còn nút xóa. Replay hiện hành mở sân được. |
| Luật chơi | Chrome ở cả ba kích thước hiện 20 mục, lật tới mục cuối và tìm được Khép Trận. Đã gỡ Định hướng phát triển theo mùa, Cân bằng và theo dõi meta, Banlist và toàn bộ dữ liệu cùng lối mở Ý tưởng trong Luật chơi, Thư viện và Quản lý dữ liệu. |
| Rà dấu Vương Lệnh và mã lệnh | Gỡ nhánh dành cho ván lưu cũ ở Quy Nguyên. Luật hiện hành vẫn giữ dấu công khai khi hồi quyền ra lệnh. Replay hiện hành từ chối mã lệnh ngoài tập đang dùng. Nhóm `rulings`, `replay`, `pvp`, `lienTran` và `web` đạt 138 ca. Hai ca Luật chơi đạt sau lần sửa lời Thiên Mệnh cuối. |
| `npm run test:game` | 34.807 chuyển trạng thái, bao phủ 188 mã trong bộ mô phỏng. Kiểm tra Ấn cuối, hồi Vương Uy, Quy Nguyên, quyền đáp, Lực thưởng và thông tin kín. |
| `npm run release` | Sau khi gỡ Ý tưởng, 798 ca đạt ở 41 tệp, tính cả một ca kiểm liên kết phiếu. Một lượt chạy song song trước đó chạm giới hạn thời gian ở ca Hợp Binh gặp Xung Phong. Đã cố định cách xếp màu cho ca Hợp Binh và chạy lại. Kiểm nội dung, biên dịch TypeScript, dựng web, Studio và Worker dry-run đều đạt. |
| `npm run league:vault -- LT-V` | 2.300 đội ghép, 6.900 quyết định hợp lệ ở ba mức khó. |
| `npm run league:levels -- --detail` | Mỗi cặp có 98 ván cùng thế mở và cách đổi bên. Easy/Normal từ 12/86 thành 12/85, có một ván TC–LT dở ở lượt 63 khi hết giới hạn. Trong 24 ván Liên Trận gặp bộ khác, Liên Trận từ 13 thắng, 11 thua thành 8 thắng, 15 thua, 1 dở. Bản đại tu đổi cách cấp Lực, ghép cặp và ưu tiên tìm nước. Easy/Hard đạt 4/92 với hai ván dở. Normal/Hard đạt 34/63 với một ván LH–TC dở ở lượt 65. Cả ba cặp đều không có ván hòa. |
| Ví dụ MP4 | Dựng bốn clip H.264 1280 × 720 ở `.build/combos/`. Kiểm trước và sau nhịp, cây Thăng Vị và huy hiệu trên 1280 × 720, 320 × 568 và 844 × 390, gồm kết quả Khép Trận khi Q còn 3 Ấn. |
| Chốt phiếu | Đối chiếu đủ 44 mã, sáu SVG và các liên kết trước khi xóa phiếu. Chạy riêng `documentation` sau khi xóa, cả sáu ca đạt. |

Nguồn bốn clip theo thứ tự [Đồng án](../studio/combo/examples/lien-tran/dong-an.json), [Nối lại](../studio/combo/examples/lien-tran/noi-lai.json), [Giữ bốn cầu](../studio/combo/examples/lien-tran/giu-bon-cau.json) và [Khép Trận](../studio/combo/examples/lien-tran/khep-tran.json). Dựng lại bằng `npm run combo:video` với đường dẫn JSON. Thời lượng lần này là 42,25 giây, 50,67 giây, 28 giây và 25,79 giây. Chưa thử D1 thật hoặc bản công khai.

### Thủ Thành · Vigilia và mốc luật 96

Giữ `TC-V`, `TC-L`, `TC-C`, `TC-S` theo thứ tự hiện hành. Nhân Vương giữ thế, Lính gác mở thế, Sứ thần tiếp Lực và Cung thủ chốt đòn. Thay hai nhánh rời của Vua bằng Trấn Vương → Liên Lũy Vương → Tam Môn Đế. Thêm ba Vô Song và sáu SVG. Bộ hiện có 44 mã, tính cả Chừa Bậc và Khóa Tam Môn. [Chiêu gốc](SKILLS.md#thủ-thành--tc) · [Chiêu Thăng Vị](SKILLS.md#thăng-vị--tv)

| Lần chạy | Kết quả |
|---|---|
| Cài và chạy Studio | `npm ci --ignore-scripts` ở gốc gặp khóa tệp `esbuild.exe` do Vite đang chạy. Cài theo lockfile ở thư mục xem thử đạt. Đã xác minh cùng tệp `esbuild.exe`, bổ sung các phụ thuộc thiếu và mở `npm run dev` với SQLite tạm ở cổng 5173. |
| Đối chứng trên cùng thế | Luật 95 cho quân ở ô 2 lùi 1 hoặc 2, cả khi đứng một mình. Mốc 96 yêu cầu bạn cùng hàng và lùi đúng 1. Tên Sát Mép phí 1 Lực và cần Cửa mở. Ca hai phe xác nhận Kháng Chỉ giữ ô và phần lộ, Hộ Giá Ấn cuối giữ Lực và dấu Uy. |
| `npm run content:check` và `npm run release` | 257 mã khớp nguồn và thẻ. 7 ca nội dung đạt. Lần dựng đầy đủ đạt 851 ca ở 42 tệp, gồm hai ghế và khán giả khi thắng Tam Môn. TypeScript, dựng web, Studio và Worker dry-run đều đạt. |
| `npm run test:game` | 32.433 chuyển trạng thái, phủ 214 mã trong mô phỏng. Thiên Mệnh và các ca riêng theo mã chạy trong `thuThanh.test.ts`. |
| Cùng mẫu `npm run league:levels -- --deck=TC --detail` | 78 ván mỗi lần, gồm cùng hạt giống và màu ở mỗi cặp. Trong 72 ván Thủ Thành gặp bộ khác, kết quả từ 47 thắng, 21 thua, 4 dở thành 29 thắng, 43 thua. Cả hai lần có 0 ván hòa. Chạy lại từng cặp độ khó sau chỉnh cuối, mọi kết quả và số lượt khớp. |
| Nhịp Thủ Thành trong mẫu AI | Lần khai Vương Lệnh giảm từ 1.038 xuống 300, số lần khai chiêu bắn có đích giảm từ 161 xuống 100, Hộ Giá tăng từ 8 lên 38. Điều kiện hàng và cửa bắn hẹp hơn. Mẫu chưa có ván thắng bằng Tam Môn. Thế Studio vẫn thắng ở cả hai phe khi giữ cửa suốt lượt địch. |
| `npm run league:vault` theo từng mã Vua | Phủ đủ bảy Vua, 16.100 đội ghép và 48.300 nước hợp lệ ở ba mức khó. Mỗi Vua chạy đúng thế của lượt quét chung, gồm 2.300 đội và 6.900 nước cho `TC-V`. |
| Chrome 1366 × 768, 320 × 568 và 844 × 390 | Đi tuyến bị chặn và tuyến Tam Môn trong Studio. Sáu SVG khớp giữa cây và tab Mô tả. Kiểm thẻ Hậu Tuyến, Luật Chuyển Ca và Khóa Tam Môn. Hai nhịp dùng Ấn có đúng số Ấn trên sân và không mở hộp chiêu. |
| API PvP trên SQLite tạm | Hai ghế cùng chốt Thủ Thành với màu đảo nhau, mở lượt bằng Q và vào ván mốc 96. Mỗi ghế thấy quân nhà. Khán giả giữ góc nhìn chỉ đọc và che quân cả hai phe ở màn mở lượt. |
| `npm run combo:video` | Năm MP4 H.264 1280 × 720 trong `.build/combos/thu-thanh/`. Thời lượng lần lượt 67,92 giây, 65,08 giây, 49,67 giây, 14,54 giây và 20,17 giây. |

Đã chuyển các cảnh Học chơi bị ảnh hưởng sang chiêu hợp lệ, giữ mã bài và mục tiêu luyện. Bài đổi nhánh dùng hai dạng của Triều Vương. Tiến độ của tám bài sửa thế bắt đầu lại theo phiên bản riêng của mỗi bài. Ca lưu ván, PvP và replay dùng mốc luật 96. Mốc cũ dừng ván giữa quyền đáp, giữ hai ghế và hiện nhãn **Lỗi thời** trong Tàng Ảnh Các.

Kịch bản năm clip lưu cùng Studio. [Phản đòn và Hộ Giá](../studio/combo/examples/thu-thanh/phan-don.json) · [Nối lại sau Kháng Chỉ](../studio/combo/examples/thu-thanh/noi-lai.json) · [Thiết Vệ](../studio/combo/examples/thu-thanh/thiet-ve.json) · [Giữ Tam Môn](../studio/combo/examples/thu-thanh/giu-thanh.json) · [Khóa Tam Môn](../studio/combo/examples/thu-thanh/khoa-tam-mon.json)

Xuất lại bằng `npm run combo:video -- studio/combo/examples/thu-thanh/khoa-tam-mon.json`. Trên sân, Kháng Chỉ trừ 1 Ấn ở phe đáp, Hộ Giá tách nhịp vượt mép, trừ Ấn và về gốc. Cảnh kết Tam Môn có đủ tám quân trên cầu và Q còn 3 Ấn. Phí 1 Lực của Tên Sát Mép và yêu cầu một Vô Song của Tam Môn dùng đúng thông số ban đầu. Chưa có chơi thử giữa người hay kiểm D1 thật.

Phiếu đã xóa sau khi đối chiếu 44 mã, sáu SVG và năm clip. Chạy lại kiểm tra tài liệu, cả sáu ca liên kết và lệnh đều đạt.

### Tên và màu Thăng Vị của Xung Phong và Liên Trận

Cả 12 dạng dùng biệt danh riêng. Tên và màu đi theo mã dạng trên sân, cây và replay. Hồ sơ hiển thị riêng bậc và giữ tên Latin trong Mô tả. Thánh Uy và Thần Uy tra theo mã dạng. Đợt này dùng luật 95. [Quy ước Thăng Vị](CONTENT.md#tên-và-hiệu-ứng-thăng-vị)

| Lần chạy | Kết quả |
|---|---|
| Đối chứng, cài và mở Studio | Tái hiện tên ghép trên cây và tên tách hai dòng trên sân ở hai thế `XP-THAN` và `LT-V-TD`. `npm ci --ignore-scripts` đạt, Vite và SQLite tạm chạy ở cổng 5181. |
| `npm run content:check` và các ca tập trung | Đạt 7 ca và khớp 240 chiêu. Nhóm hồ sơ, quyền đáp, bài học, hai bộ và clip đạt 315 ca. Lượt toàn kho đầu phát hiện bộ chọn Studio trùng đầu tên chiêu và kỳ vọng chữ cũ. Đã giới hạn bộ chọn và cập nhật các ca. |
| Chrome cục bộ | Đã lên Song Kích Vương và Tứ Kiều Đế ở 320 × 568, 390 × 844, 844 × 390 và 1366 × 768. So màu tên, chữ trên nhánh, bậc nhìn được trong hồ sơ và nhật ký. Replay Liên Trận đổi đúng tên theo nhịp. Kiểm nhịp xướng tên và ánh sáng tĩnh khi giảm chuyển động. |
| `npm run combo:video` | Xuất H.264 1280 × 720. Chrome mở được clip Lôi Đình Đế 33,79 giây và Tứ Kiều Đế 25,79 giây. |
| `npm run format`, `git diff --check` và `npm run release` | Đạt 798 ca unit và 34.807 chuyển trạng thái qua 188 mã. Dựng web, Studio và Worker dry-run đạt. Sau khi ghi báo cáo, chạy lại sáu ca kiểm tài liệu. |

Dùng các kịch bản [Lôi Đình Đế](../studio/combo/examples/xung-phong-thien-menh.json) và [Tứ Kiều Đế](../studio/combo/examples/lien-tran/khep-tran.json) để xuất lại. Chưa thử D1 thật hoặc bản công khai.

### Gỡ Hợp Binh

Mốc luật 97 gỡ `HB1`, bốn quân `HB1-QS/HV/DK/CK`, 17 chiêu và nhịp riêng chọn quân chịu Ly gián. Danh mục còn 28 quân và 240 chiêu tính cả các dạng. Bảng mã đội giữ vị trí đã phát của quân bị gỡ. Kho bỏ qua đội có quân thiếu và tiếp tục lưu được đội hợp lệ. Mã đã phát như `229`, `HH4Q` báo Hợp Binh đã rời danh mục. Thử gán màu sau khi nạp phòng chỉ vừa chốt đội Hợp Binh và thử khán giả đọc cùng mốc phòng. Cả hai ghế được giữ để chốt lại. Ván lưu và replay mốc 96 dùng cửa xử lý khác mốc.

Thay thành viên ở Nghênh tiễn, Tiếp vó, Chủ Vân Môn, Đồng sắc và Đổi đường. Giữ ID ải và mốc đã thắng. Hai bài dùng Cắm Cờ và Chuyền Lực để luyện lại đúng đèn, giữ mã bài và cập nhật phiên bản tiến độ của riêng hai bài đó. Dùng `npm run test:unit -- tests/unit/desk.test.ts tests/unit/pvp.test.ts tests/unit/replay.test.ts tests/unit/trials.test.ts tests/unit/learn.test.ts` để lặp lại.

| Lần chạy | Kết quả |
|---|---|
| `npm ci --ignore-scripts`, `npm run dev` | Cài thành công và mở Vite với SQLite tạm. |
| Nội dung trước và sau khi gỡ | Từ 8 mục, 32 quân và 257 chiêu còn 7 bộ, 28 quân và 240 chiêu. Sửa ca thử khi bỏ các nhịp của Ly gián. Giữ riêng các mã đã phát trong bộ giải mã. |
| `npm run content:check`, kiểm liên kết và TypeScript | 8 ca nội dung và 7 ca tài liệu đạt. Biên dịch TypeScript đạt. |
| `npm run test:unit` | 847 ca đạt ở 42 tệp. Lần chạy cùng mô phỏng chạm giới hạn ở ca đội ghép gặp Xung Phong. Ca đó qua khi chạy riêng, sau đó chạy lại toàn bộ với 2 worker. |
| `npm run test:game` | 30.544 chuyển trạng thái, phủ đủ 197 mã trong mẫu. Việc gỡ bốn Tướng làm mẫu ngẫu nhiên mất bốn cửa hiếm. Đã dựng lại ca Trả hàng, hai chiêu của Bút Son và Giữ Cầu bằng thế cố định. |
| Chrome cục bộ | Ở 320 × 568, 844 × 390 và 1366 × 768, tìm Hợp Binh trong Thư viện không ra kết quả. Đội hình vẫn có Tứ Sắc và trang không tràn ngang. |
| `npm run league:vault` theo `XP-V` và `LT-V` | Tổng cộng 2.660 đội ghép và 7.980 quyết định hợp lệ ở ba mức khó. Mẫu còn 21 Tướng để ghép, thay cho 25 trước khi gỡ. |
| `npm run build`, `npm run build:studio`, `npm run cf:build` | Dựng web, Studio và Worker dry-run đạt. PvP được kiểm với SQLite tạm. |

### Tứ Sắc · Vexillia và mốc luật 98

Đội chuẩn dùng `TS-V`, `TS-D`, `TS-X`, `TS-H`. Kỳ Vương nối đòn, Thợ dệt dời người giữ màu, Xạ kỳ ép Ấn, Kỳ vệ giữ thế. Khi che tên và hình, vẫn nhận ra đường đẩy địch A vào màu có người giữ rồi nối sang địch B khác, cùng lựa chọn giữa trả Lực đánh ngay và Thăng Vị. Dời A, B hoặc người giữ cuối cùng, chặn cú Nối, hoặc phá một màu nhà trước Thiên Mệnh để ngắt tuyến. [Luật chơi](../src/data/rulesData.json) · [Chỉ mục chiêu](SKILLS.md#tứ-sắc--ts)

Đế Lộ đi từ Kỳ Vương qua Tụ Kỳ Vương, Tán Kỳ Vương và Tứ Sắc Đế. Các Tướng lên Cẩm Kỳ, Liên Vũ và Hộ Sắc. Mức thiết kế của toàn dạng lần lượt là 175%, 230%, thắng bằng thế, và 200% cho mỗi Tướng so với TV0 của quân đó. Mỗi dạng có điều kiện, cách nạp Lực, cửa đáp và SVG riêng. Tiếng Cờ, Luật Hồi Kỳ và Khép Phổ dùng chung luật trận, lệnh xem trước và từng nhịp phát lại.

| Lần chạy | Kết quả |
|---|---|
| Đối chứng mốc 97 | Kiểm tra nội dung có 240 mã. Hai tệp Tứ Sắc và Studio đạt 51 ca. Lưu thế và hạt giống cho 78 ván so độ khó. |
| `npm ci --ignore-scripts` và `npm run dev` | Cài 130 gói theo lockfile. Vite phục vụ Studio và PvP dùng SQLite tạm. |
| `npm run content:check` | Đối chiếu 257 mã toàn game, trong đó 44 mã Tứ Sắc. Đạt 8 ca nội dung. Lượt đầu phát hiện ca thử còn ghép mã Thiên Mệnh theo số ô. Đã chuyển sang dùng `skillCode()`. |
| Ca luật, chọn đích và PvP | Hai phe đi đủ 44 mã và 6 dạng. Kiểm Kháng Chỉ vẫn mở Lộ, Chặn và Bơi né vẫn tiêu quyền Nối, Tiếng Cờ giữ lần cấp khi Vua đầy Lực, Bước gương và Luật Chuyển Ca, Hộ Giá, Quy Nguyên, tải lại và xuất replay. Hai ghế và khán giả xem dấu theo từng nhịp. |
| `npm run test:game` | Đạt 30.806 chuyển trạng thái và đủ 224 mã trong mẫu. Thêm thế cố định cho Lộ, Nối, Uy, Tuyệt Kỹ và Thiên Mệnh. |
| `npm run league:vault` | Chia theo từng Vua và từng đoạn của cùng danh sách thế. Đạt 9.310 đội ghép, 27.930 quyết định hợp lệ ở ba độ khó. Riêng `TS-V` đạt 1.330 đội và 3.990 quyết định. |
| `npm run format`, `git diff --check` và `npm run release` | Đạt 921 ca unit trong 42 tệp. Kiểm TypeScript, dựng web, Studio và Worker dry-run đều đạt. |
| Chrome 320 × 568, 844 × 390 và 1366 × 768 | Chọn hai đích và ô đáp, lùi từng bước chọn, kiểm dấu của từng phe và sáu SVG giữa cây và tab Mô tả. Lặp tuyến Kháng Chỉ và hoàn tác dấu trong Studio. |
| `npm run combo:video` | Ba MP4 H.264 1280 × 720. Thời lượng theo thứ tự bên dưới là 51,17 giây, 47,83 giây và 85,63 giây. Chrome đọc được đầu, giữa và cuối cả ba clip. Ca tự động đối chiếu thế mở, dấu và kết quả trong JSON với `legal` → `step`. |

Kịch bản lưu trong Studio. Dựng lại bằng `npm run combo:video` với đường dẫn JSON. [Chuyền cờ ép Ấn](../studio/combo/examples/tu-sac/chuyen-co.json) · [Đổi màu sau Kháng Chỉ](../studio/combo/examples/tu-sac/noi-lai.json) · [Khép Phổ](../studio/combo/examples/tu-sac/khep-pho.json)

`npm run league:levels -- --deck=TS --detail` dùng cùng 26 thế mỗi cặp độ khó, gồm hai ván Tứ Sắc tự đấu. So màu kín và thứ tự đội theo từng hạt giống. Kết quả tính cả hai lượt đổi bên.

| Cặp độ khó | Số ván thắng luật 97 → 98 | Tứ Sắc gặp bộ khác, số thắng–thua luật 97 → 98 |
|---|---|---|
| Dễ–Vừa | 1–25 → 2–24 | 13–11 → 14–10 |
| Dễ–Khó | 0–26 → 0–26 | 12–12 → 12–12 |
| Vừa–Khó | 11–15 → 6–19, một ván dở | 23–1 → 18–5, một ván dở |

Bản luật 98 có 0 ván hòa trong mẫu. Ván dở là Tứ Sắc–Liên Trận ở lượt 30 khi chạm giới hạn 460 hành động. Chạy Vừa–Khó theo từng ván với cùng thế và ngân sách để đếm 137 dấu, 35 lần khai Nối, 6 lần bị Kháng Chỉ và 13 lần Tiếng Cờ nạp Lực. Dấu đầu xuất hiện từ lượt 2 đến 16, trung vị lượt 7. Ghi 9 lần lên Tụ Kỳ Vương, 5 lần lên Tán Kỳ Vương và 64 lần lên các Tướng Vô Song. Đường Khép Phổ đạt trong thế kiểm soát. Mẫu tự đấu chưa ghi nhận Thiên Mệnh này.

Hai ca chạy đủ trận Đấu máy Tứ Sắc bằng luồng dự phòng đã qua ở mức Khó khi chạy riêng với giới hạn 180 giây. Khi chạy toàn kho cùng mô phỏng, hai ca chạm giới hạn 120 giây. Ca lặp trong bộ unit dùng mức Vừa để kiểm kết thúc, khôi phục và giữ kho đội. Mức Khó vẫn có mẫu độ khó, quét đội ghép, và các thế chiến thuật xác định.

Luật 98 dùng đòn Nối có cửa bị cắt và phải dàn lại màu. Mức Khó tìm nhiều nút hơn trong mẫu Dễ–Khó, trung bình từ 10.761 lên 12.962. Tỷ số phản ánh cả luật và chiến thuật AI cùng thay đổi. Giữ phí và giới hạn trong phiếu. Việc xác nhận cân bằng qua chơi giữa người, D1 thật và bản công khai còn mở.

Đã xóa phiếu sau khi chuyển kết quả vào báo cáo và giữ ba kịch bản có thể dựng lại. Sau khi xóa, sáu ca kiểm tra tài liệu và `git diff --check` đạt.

### Hồi Triều · Aestuaria và mốc luật 99

Đội chuẩn giữ thứ tự `HT-V`, `HT-N`, `HT-L`, `HT-H`. Triều Vương mở thế, Mỏ neo giữ mép, Hoa tiêu tiếp Lực, Thợ lặn phản công. Dây rút hoặc kéo một quân về ô 2 khi có quân khác đứng ở mép. Địch có thể chặn lúc dựng, đánh đứt một đầu dây hoặc đưa đích xuống dưới tầm. Người chơi chọn dùng Lực ép Ấn, giữ thế rút quân khỏi mép hoặc lên dạng. [Chỉ mục Hồi Triều](SKILLS.md#hồi-triều--ht) · [Luật chơi](../src/data/rulesData.json)

Triều Vương lên Hải Đăng Vương, Nghịch Triều Vương rồi Hồi Triều Đế. Ba Tướng lên Neo Trụ, Kình Lặn và Dẫn Tinh. Ngân sách thiết kế của cả dạng lần lượt là 175%, 230%, thắng bằng thế và 200% cho mỗi Vô Song so với quân gốc. Giữ ID và tên Latin của hai dạng Vua đã có. Sáu dạng có SVG riêng. Đóng Cửa Triều tự khai sau khi rút và kéo hai đầu về khác nhau qua Cú chính, giữ nguyên vị trí và Ấn.

| Lần chạy | Kết quả |
|---|---|
| Đối chứng từ `c473267` | Cài 130 gói bằng `npm ci --ignore-scripts` trong bản sao. `content:check` khớp 257 mã, Hồi Triều có 27. 88 ca luật và Studio đạt. Lưu 78 khai cuộc, màu và ghế để chạy lại trên mốc 99. |
| `npm ci --ignore-scripts` tại workspace | Cài đủ 130 gói sau khi phiên cục bộ khởi động lại. |
| `npm run dev -- --port 5185` | Mở Studio và dùng SQLite tạm. Cổng này để tách bản phát triển đang chạy ở 5173. |
| Ba thế so trước sau | **Dẫn Triều** vẫn đưa Mỏ neo lên ô 2 và nhận 1 Lực, quân đối diện giữ ô 0 thay vì bị đẩy lên 2. **Rút về ô 2** cho đích về 2 thay vì về gốc. **Kéo Thợ lặn** giữ kết quả hai quân ở 4 và 2, Thợ lặn giữ 2 Lực, lệnh kế và cửa đáp khớp mốc 98. |
| `npm run content:check` | Khớp 276 mã toàn game, trong đó 46 mã Hồi Triều. Tám ca nội dung đạt. Lần đầu thiếu vị trí Thiên Mệnh do mã khai báo qua hằng. Đã dùng khóa trực tiếp trong bảng chiêu để sinh chỉ mục. |
| Ca luật, chọn đích, PvP, lưu và phát lại | Đủ mã ở hai phe, có Lộ, Thăng Vị, Kháng Chỉ, Bơi né, Hộ Giá Ấn cuối, kéo đồng minh ghép, Nước Bù và Luật Đối Lưu. Đối chiếu các nhịp dây công khai ở hai ghế và khán giả, kiểm ID ẩn và nhập lại tệp Thiên Mệnh. |
| Học chơi đang có | Chuyển hai thế Che cờ sang chặn Sào Bờ. Bài Đổi nhánh dùng hai nhánh còn hiệu lực của Phục Bão. Ba bài đổi thế giữ ID và tăng phiên bản riêng để tải lại từ đầu bài. |
| Chrome 1366 × 768, 320 × 568 và 844 × 390 | So sáu SVG giữa cây và tab Mô tả, tên Latin, màu tên và hai thẻ Vua. Kiểm hai đầu dây, Kháng Chỉ và hoàn tác trong Studio. |
| `npm run combo:video` | Bốn clip H.264 1280 × 720 ở 24 fps. Thời lượng lần lượt 63,25, 44,33, 37,38 và 72,58 giây. Chrome đọc được đầu, giữa và cuối. Ca `comboVideo` đối chiếu các mốc trong JSON với `legal` → `step`. |
| `npm run league:vault` | Chia thành bảy lượt theo ID Vua để giữ nguyên mẫu và chạy đồng thời. Đạt 9.310 đội ghép, 27.930 quyết định hợp lệ ở ba độ khó. Riêng `HT-V` đạt 1.330 đội, 3.990 quyết định. |
| `npm run format`, `git diff --check` và `npm run release` | Lượt đầu phát hiện kiểu tuple của dây trong video và các kỳ vọng cũ về số dạng, số Lộ. Một ca Đấu máy chạm giới hạn khi chạy cùng mô phỏng. Sau chỉnh và chạy lại với hai worker kiểm thử, đạt 996 ca unit ở 42 tệp. `test:game` đạt 32.207 chuyển trạng thái, phủ đủ 253 mã trong mẫu. Dựng web, Studio và Worker dry-run đạt. |

Chạy `npm run combo:video -- studio/combo/examples/hoi-trieu/<tên>.json` để dựng lại từng clip. Bản xuất của đợt này ở `.build/combos/hoi-trieu/`. [Rút dây ép Ấn](../studio/combo/examples/hoi-trieu/rut-day.json) · [Dựng lại sau Kháng Chỉ](../studio/combo/examples/hoi-trieu/bi-chan.json) · [Kéo dây phản công](../studio/combo/examples/hoi-trieu/keo-day.json) · [Thiên Mệnh](../studio/combo/examples/hoi-trieu/thien-menh.json)

Trong 26 ván Dễ–Vừa, lượt đầu có Lực là 1–2. Ghi 35 dây gồm 26 dây rút và 9 dây kéo. Hai mươi hai phía Hồi Triều dựng được dây, lần đầu ở lượt 6–31, trung vị lượt 15. Có 12 dây đứt trong đợt, 9 chiêu khai bằng cách tháo dây, 1 lần lên Hải Đăng Vương và 25 lần lên Vô Song. Mẫu này chưa có Nước Bù hoặc Thiên Mệnh. Thế xác định đi từ mở màn đến Hộ Giá của đối phương ở lượt 5. Thế Đóng Cửa Triều đi hết hai đợt ở cả P và Q.

`npm run league:levels -- --deck=HT --detail` dùng cùng 26 ván cho mỗi cặp độ khó, gồm hai ván Hồi Triều tự đấu. Giữ nguyên hạt giống, đội, màu, ghế, ngân sách và giới hạn 460 hành động. Sau khi phiên chạy gián đoạn, ghép lại các ván Vừa–Khó đã lưu và chạy tiếp bốn ván còn thiếu.

| Cặp độ khó | Số thắng theo độ khó, luật 98 → 99 | Hồi Triều thắng–thua khi gặp bộ khác, luật 98 → 99 | Ván dở ở luật 99 |
|---|---|---|---|
| Dễ–Vừa | 3–23 → 1–25 | 15–9 → 11–13 | 0 |
| Dễ–Khó | 2–24 → 1–24 | 14–10 → 13–10 | 1 gặp Tứ Sắc, lượt 36 |
| Vừa–Khó | 9–17 → 10–14 | 17–7 → 11–11 | 2 gặp Liên Trận, lượt 57 và 58 |

Không có ván hòa trong mẫu. Số lượt trung bình tăng từ 19,5 lên 26,8 ở Dễ–Vừa và từ 28,1 lên 33,2 ở Vừa–Khó. Luật 99 bỏ cú đẩy kèm Dẫn Triều, còn Đòn Ngược cần thế hai đầu hoặc mốc lùi sát mép. Các ván Vừa–Khó ghi 51 dây, 17 dây đứt trong đợt, 15 lần khai có tháo dây, 7 lần lên Hải Đăng Vương và 2 lần nhận Nước Bù. Mẫu Vừa–Khó chưa lên Nghịch Triều Vương. Cả ba mức AI chọn Thiên Mệnh trong thế đủ điều kiện. Giữ phí và điều kiện đã chốt. Cân bằng giữa người chơi và D1 thật còn chờ kiểm.

Đã xóa phiếu và bản hình trùng sau khi so cả sáu SVG với nguồn chính thức. Sau khi xóa, 348 liên kết tệp, `git diff --check` và ca `hosting` đạt.

### Lam Hải · Pelagia và mốc luật 100

Đội chuẩn theo thứ tự `LH-V`, `LH-T1`, `LH-T2`, `LH-T3`. Hải Lưu Vương mở nước, Phao Tiêu nối Lực và mở Lướt, Ốc Ngọc chốt đòn qua cầu đối diện, Gác Bờ rút quân hoặc đổi sang mũi đánh thứ hai. Lướt dùng lượt Bơi né và đặt Vệt Triều ở ô đáp. Bơi né thật giữ ô, Lực và thân phận, rồi tạo vệt nếu đủ điều kiện. Địch có thể cắt trước khi lướt, đổi ô quân mang vệt hoặc chặn đòn đã tiêu vệt. Tiêu vệt giữ quyết định khai, kể cả khi địch Bơi né.

Tịnh Triều Vương `LH-F1` và Phá Đê Vương `LH-F2` nối thành một tuyến lên Hải Khẩu Đế `LH-V-TD`. Phao Dẫn Luồng `LH-T1-VS`, Ốc Triều Âm `LH-T2-VS` và Thạch Đê `LH-T3-VS` là ba Vô Song. Ngân sách thiết kế theo dạng là 100%, 175%, 230%, 200% cho Vô Song và thắng bằng thế cho Thiên Đế. Nước Lên Đèn nạp một lần mỗi lượt. Luật Dư Triều giữ vệt qua Cú chính. Vệt, Thánh Tính và Thần Luật dùng các ô huy hiệu trên quân. Vương Lệnh giữ màu Vua kín. Hộ Giá, dấu Uy và quyền Tuyệt Kỹ theo luật chung. [Chỉ mục chiêu](SKILLS.md#lam-hải--lh) · [Luật chơi](../src/data/rulesData.json)

| Lần chạy | Kết quả |
|---|---|
| Đối chứng luật 99 tại `293200a` | Cùng thế ép Ấn, Thả Phao đưa Phao Tiêu lên 3 Lực và Gác Bờ giữ ô 1. Chưa có Buộc Phao hay cửa Vệt Nước. Ở thế Án phí, P và Q bơi đều giữ ô 2, Lực và thân phận ẩn. |
| `npm ci --ignore-scripts`, `npm run dev`, `npm run content:check` | Cài 130 gói. Studio ở 5173 và PvP SQLite tạm. Luật 100 có 295 mã toàn game, trong đó 46 mã Lam Hải và 6 dạng. Tám ca kiểm tra nội dung đạt. |
| Luật, hồi, lưu và AI tại thế cố định | Thử đủ 46 mã và 6 nước lên dạng ở hai phe. Cùng thế mở, Lướt ép Ấn dùng Ấn cuối của địch. Nhánh giữ Lực lên Ốc Triều Âm rồi nạp lại 1 Lực. Kháng Chỉ Buộc Phao giữ Gác Bờ ở ô 1 và còn Bơi. Lướt sau Kéo Bão dùng chung quyền và đặt vệt được cho Tướng khác bộ. Ca từ khai cuộc lên Tịnh Triều Vương ở lượt 3 và nạp lại bằng Nối Triều đạt. AI cả ba mức chọn Khép Hải Khẩu ở thế đủ điều kiện. |
| Học chơi và Thí Luyện Đài | Chạy lại các bài Chiêu Sân và Lộ, Vương Lệnh và Vương Uy, Sân và thời tiết, bài dùng Lực. Các bước cũ còn đúng. Ải Đồi Dương dùng điểm chiến thuật Lam Hải cho Phao Tiêu trong đội ghép. |
| SQLite, PvP và replay | Qua API chạy Gọi Nước, Cú chính, Thả Phao và Buộc Phao ở hai ghế. Khán giả và ghế địch thấy vệt qua từng nhịp, thân phận quân giữ vệt vẫn ẩn. Ghế xác thực tải replay. Thử dừng ván luật 99, tải giữa quyền đáp, Kháng Chỉ, phát lại và nhập tệp Thiên Mệnh. |
| Chrome 1366 × 768, 320 × 568 và 844 × 390 | So sáu SVG và tên Latin giữa cây và tab Mô tả. Thử hoàn tác, Kháng Chỉ và các ô huy hiệu trên sân. Vòng xem ảnh phát hiện dòng thông tin Trạng thái bị chia vào hai cột của `dl` dùng chung. Đã sửa bố cục và kiểm lại đủ bốn hàng thông tin trên cả ba kích thước. |
| `npm run combo:video` | Sáu clip H.264 1280 × 720 ở 24 fps. Chrome đọc được đầu, giữa và cuối mỗi clip. Ca `comboVideo` đi các tuyến bằng `legal` → `step` và đối chiếu Lực, Ấn, lệnh, vệt và kết quả. |
| `npm run league:vault` theo bảy ID Vua | Dùng cùng tập đội ghép với mốc 99. Đạt 9.310 đội và 27.930 quyết định hợp lệ ở ba độ khó. Riêng `LH-V` có 1.330 đội và 3.990 quyết định. |
| `npm run format` và `npm run release` | Lượt đầu rà lại số Sân có Lộ, khả năng lên dạng của Tướng khác, nhịp ghi ván sau Bơi và liên kết SVG chuyển sang nguồn chính thức. Nhóm ca hồi quy đạt 158 ca sau khi sửa. Lượt cuối sau chỉnh Trạng thái đạt 1.089 ca, 32.733 chuyển trạng thái qua đủ 282 mã trong mẫu, dựng web, Studio và Worker dry-run. |

Chạy `npm run combo:video -- studio/combo/examples/lam-hai/<tên>.json` để xuất lại. Bản xuất ở `.build/combos/lam-hai/`. [Mở nước](../studio/combo/examples/lam-hai/mo-nuoc.json) · [Ép Ấn](../studio/combo/examples/lam-hai/luot-ep-an.json) · [Lên Vô Song](../studio/combo/examples/lam-hai/len-vo-song.json) · [Kháng Chỉ](../studio/combo/examples/lam-hai/bi-chan.json) · [Bơi né và phản đòn](../studio/combo/examples/lam-hai/boi-dap.json) · [Khép Hải Khẩu](../studio/combo/examples/lam-hai/thien-menh.json)

`npm run league:levels -- --deck=LH --detail` so 26 ván cho mỗi cặp độ khó trên đúng đội, màu, ghế, hạt giống và giới hạn 460 hành động. Mỗi cặp có hai ván Lam Hải tự đấu. Cả hai mốc đều không có ván hòa hoặc dở.

| Cặp độ khó | Số thắng theo độ khó, luật 99 → 100 | Lam Hải thắng–thua khi gặp bộ khác, luật 99 → 100 | Lượt trung bình, luật 99 → 100 |
|---|---|---|---|
| Dễ–Vừa | 2–24 → 2–24 | 10–14 → 10–14 | 25,6 → 25,0 |
| Dễ–Khó | 2–24 → 1–25 | 10–14 → 11–13 | 22,8 → 23,5 |
| Vừa–Khó | 7–19 → 11–15 | 8–16 → 5–19 | 31,8 → 28,8 |

Trong 26 ván Dễ–Vừa, cả 28 phía Lam Hải có Lực từ lượt 1–12, trung vị lượt 2. Ghi 36 vệt do Lướt, 15 do Bơi, 10 vệt được tiêu khi khai chiêu thường. Có một lần lên Tịnh Triều Vương và nhận Nước Lên Đèn. Vô Song và Thiên Mệnh xuất hiện trong các thế cố định. Lối đánh chủ động có mặt trong mẫu máy, còn tỷ số Vừa–Khó giảm. Giữ phí và điều kiện đã chốt để đối chiếu khi chơi giữa người. D1 thật và cân bằng giữa người chơi còn chờ kiểm.

Đã xóa phiếu sau khi đưa kết quả vào báo cáo. Giữ sáu kịch bản và SVG theo ID trong nguồn chính thức để dựng lại video. Sau khi xóa, 15 ca tài liệu, nội dung và hosting đạt. `git diff --check` sạch.
