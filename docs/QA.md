# Kiểm tra và phát hành

## V86 · Tứ Sắc

- Chạy `npm run test:unit -- tests/unit/tuSac.test.ts tests/unit/promotion.test.ts tests/unit/web.test.ts`. Thử 17 chiêu gốc, 10 chiêu TV1, việc chọn màu, khả năng chặn, mã đội, thứ tự đích, dự báo, máy và phát lại PvP.
- Mở Vexillia trong bộ lọc. Kiểm tra năm quân, gồm bốn quân TS và Chưởng kỳ của Hợp Binh. Đối chiếu hai nhánh trên cây Kỳ Vương. Kiểm tra trang cuối của danh sách quân và chiêu.
- Trên cả hai ghế, thử [thế Tứ Sắc](CONTENT.md#1d-tứ-sắc-và-vexillia) rồi đổi ánh xạ quân và cầu. Bấm Liên tiễn, chọn sai thứ tự hai đích rồi chọn lại và Kháng Chỉ. Thử chặn chiêu nhiều đích bằng Che cờ và Giữ sắc.
- Chơi thử bố cục dọc hẹp và ngang với bốn bộ, nút Kho đội và bốn quốc gia. Kiểm tra bản SVG, không để tiêu đề đè hình hoặc che nút. Tách việc thử thiết bị thật khỏi kết quả kiểm thử mã.

## V85 · Dư chấn và bảng luật theo bộ

Chạy `npm run skills` và `npm run test:unit -- tests/unit/skillRegistry.test.ts`. Sau đó chạy `npm run release` cho toàn dự án.

| Ca thử | Kết quả |
|---|---|
| Thẻ chiêu và bảng luật | Mỗi ID có đúng một định nghĩa, kể cả 0L và nhánh TV. Bắt được bảng trùng, thiếu và thẻ mồ côi |
| Hai địch ở ô 1, ba địch ở ô 1 | Kết quả lần lượt ở ô 3 và ô 4. Tính theo kích thước hàng khi khai |
| Sát mép, Hộ Giá | Hộ Giá đích đầu không làm giảm số bước của các đích còn lại. Kiểm tra dự báo, trả phí 2 Lực ở ngưỡng L3 và bị Kháng Chỉ |
| Mất sự kiện | Tướng đã rời Vực, không vừa rơi hoặc không còn hàng hai địch thì chiêu khóa |
| Chuỗi Chấn Vương | Trong 625 bố trí, 412 thế đủ điều kiện, 30 thế nối được ba chiêu, 12 thế đẩy ba quân vượt mép |
| Bản ghi tại máy và PvP | Thiếu phiên bản thì phát lại đúng công thức v84. Ghi thêm trong cùng lượt phải giữ khóa cũ. Kiểm tra cả góc khán giả và quyền chơi hiện tại |

## Rà thiết kế tương lai, chưa áp dụng vào trận

Đối chiếu [Đế Lộ và nhánh chuyên hóa](CONTENT.md#đế-lộ-và-nhánh-chuyên-hóa) trên bản thiết kế của từng Vua. Khi được giao triển khai mới chuyển các tình huống này thành ca kiểm thử game.

| Tình huống | Kết quả cần đạt |
|---|---|
| Lần theo cây từ Vương TV0 | Có ít nhất một Đế Lộ đi được đến Thiên Đế trong cùng trận. Các điều kiện trên đường không loại trừ nhau |
| Đếm tầng trên Đế Lộ | Ba cặp TV1 → TV2 trong cùng trận. Không yêu cầu đi nhánh song song. Không có tầng TV thường nào cao hơn TV2 |
| So ngân sách gốc, TV1, TV2 | Vương 100% → 120% → 150%, Thánh Vương 175% → 195% → 215%, Thần Vương 230% → 245% → 260%. Không cộng thêm đặc quyền ngoài ngân sách |
| Rút gọn cây cũ | Mỗi bước có điều kiện khả thi, không tham chiếu tầng đã bỏ, không nhận gộp hai bộ chiêu. Đối thủ có cơ hội phá thế trước TV★ |
| Hai TV2 cùng cảnh giới, chỉ một dạng có đường lên bậc mới | Chỉ dạng có đường nối được lên. TV2 chuyên hóa của Thần Vương không mở Thiên Mệnh |
| Nhánh chuyên hóa kết thúc tại TV1 hoặc TV2 | Vẫn dùng được chiêu của dạng đó. Không tự sinh đường đi tiếp. Ghi rõ sở trường và đối sách, giữ ngân sách cùng tầng |
| Hai nhánh cha hội tụ | Đi từ một nhánh cha hợp lệ là đủ. Không cộng số lần TV hay thu thập các nhánh song song |
| Đòi chuyển ngang, lùi tầng, nhảy tới nhánh rời hoặc QN một Tướng | Vua không được đổi đường theo các cách đó |
| QN chính Vua từ nhánh chuyên hóa ở Thánh Vương hoặc Thần Vương | Về Vương TV0, mất tiến trình TV, phải đủ lại từng điều kiện. Không giữ mốc cảnh giới hoặc quay về ngã rẽ cũ |
| Chọn nhánh có điểm dừng ở tầng sau | Trước khi xác nhận đã nhận biết dấu SVG, tầng kết thúc và hệ quả QN trên cả PC và điện thoại |

- Xem [kết quả rà TV1](CONTENT.md#1c-rà-soát-tv1-của-ba-vua). Chỉ phương án B của Dư chấn được áp dụng từ v85. Các tầng cao hơn vẫn là thiết kế.
- Kiểm tra tên của cả dạng đầu và các tầng TV1–TV2. Thánh Vương có Thánh Lệnh, Thánh Uy và Thánh Luật. Thần Vương có Thần Lệnh, Thần Uy và Thần Luật. Thiên Đế (TV★) chỉ có Thiên Mệnh. Bản chơi v85 chưa áp dụng những tên tương lai này.

### Rà Tướng Lộ và Tuyệt Kỹ trên phiếu thiết kế

Đọc [Tướng Lộ](CONTENT.md#tướng-lộ-và-nhánh-chuyên-hóa) và [quy định Tuyệt Kỹ](CONTENT.md#tuyệt-kỹ-của-vô-song). Đối chiếu cả Tướng trong bộ và Tướng từ pack. Đây là các tình huống dự kiến khi thiết kế, chưa phải ca chạy trên v84.

| Tình huống | Kết quả cần đạt |
|---|---|
| Lần theo cây riêng của từng Tướng | Có ít nhất một đường liên tục từ TV0 qua TV1 rồi TV2 đến Vô Song. Không cần đi các nhánh khác hay chờ Vua thăng cảnh giới |
| Kiểm tra mốc từng dạng | 100% → 130% → 165% → 200%. Vô Song chỉ có L0–L3 và một TK trong cùng ngân sách 200% |
| So hai TV2 có và không có đường lên Vô Song | Cùng 165%. Chỉ đường còn nối mới đến được Vô Song. Mọi điểm dừng chuyên hóa ở TV1–TV2 đều có lý do chiến thuật, dấu nhận biết và cảnh báo mất đường lên Vô Song |
| Muốn đi lại từ nhánh chuyên hóa | Không đổi ngang hoặc lùi tầng. QN đúng Tướng mới về TV0 và phải đi lại từ đầu. Giữ tiến trình của các quân khác |
| Vô Song có 2 Lực, sau đó có 3 Lực và đúng thế | Lúc đầu chưa khai được. Khi đủ điều kiện, khai TK trả 3 Lực. Kháng Chỉ thông thường không chặn được. Thử riêng chiêu ghi rõ khắc chế TK |
| Đã dùng TK, sau đó nhận lại 3 Lực | Không có lần dùng thứ hai trong cùng lần đạt Vô Song. QN rồi lên lại Vô Song mới có một quyền mới. Thử vòng lặp tạo Lực và QN |
| Cả ba Tướng cùng phe đạt Vô Song | Theo dõi TK riêng. Dùng hoặc QN một Tướng không tiêu hay cấp lại quyền TK của hai Tướng khác |
| Đối phương đạt Thiên Đế | TK không can thiệp Thiên Mệnh, không sửa luật nền, không tạo chiến thắng vô điều kiện |

## Kiểm tra bản sắc khi tạo quân hoặc chỉnh chiêu

Đọc [nguyên tắc kế thừa bản sắc chiến thuật](CONTENT.md#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật). Đây là phần đánh giá thiết kế. Ghi rõ kết quả tự đối chiếu và phản hồi thực tế nếu có.

| Tình huống | Dấu hiệu đạt |
|---|---|
| Bộ và pack, kể cả đội ghép | Mỗi quân có một cách tạo và tận dụng thế cờ. Giải thích được từng chiêu phục vụ cách chơi ấy ra sao |
| Nhiều Đế Lộ hoặc Tướng Lộ | Lần theo từng đường, nhận ra lựa chọn đặc trưng của TV0 phát triển qua các tầng và trong Thánh Luật, Thần Luật hoặc Tuyệt Kỹ. Với Thiên Đế xét đường đạt đích, giữ nguyên Thiên Mệnh |
| Nhánh chuyên hóa | Nêu được vai trò mới, thao tác liên hệ với gốc, đối sách và điểm dừng. Kiểm tra không nối lại đường chính sau điểm rẽ chuyên hóa |
| Che tên và hình | Dựa vào chuỗi hành động và cách ra quyết định để nhận ra quân gốc. Nếu chỉ nhận ra nhờ tên chiêu, xem lại thiết kế |
| Sửa chiêu | Dùng cùng thế cờ trước và sau. Kiểm tra quyết định cốt lõi, chuỗi đặc trưng, phản ứng của đối thủ và các nhánh bị ảnh hưởng. Không dùng riêng mốc phần trăm để kết luận |

## Điều chỉnh chiêu và hiển thị tên

- Theo [mục 1B của quy trình](CONTENT.md#1b-điều-chỉnh-chiêu-đã-có) để lưu thế cờ gốc, kiểm tra phí, hồi, chuỗi phản ứng, ván lưu và so sánh trước, sau.
- Tìm bằng biệt danh và tên thật. Kiểm tra chỉ Mô tả hiện tên thật và tên dạng. Đối chiếu nhật ký từ v79–v83, bí mật Vương Lệnh và tên ghế tự đặt.

## Phát hành bộ, pack và Thăng Vị

Làm theo [quy trình và bảng kiểm nội dung](CONTENT.md). Lệnh `npm run content:check` kiểm tra dữ liệu chính thức và tích hợp. `npm run release` chạy lại các bước này trong bộ kiểm tra đầy đủ. Dùng `tests/unit/content.test.ts` cho hợp đồng dữ liệu và thêm ca theo thế cờ vào nhóm luật tương ứng.

### Các lỗi dễ lặp lại khi mở rộng danh mục

Dùng [bảng rà theo loại việc](CONTENT.md#rà-phần-dễ-sót) để chọn ca. Sau khi sửa, [ghi lại bài học](CONTENT.md#sau-mỗi-đợt) ở đúng bước trong quy trình.

| Dấu hiệu | Cách kiểm tra và kết quả cần thấy |
|---|---|
| Thêm bộ làm sai bài so AI đời cũ | So cặp đối thủ trước khi so điểm. Ở v86, thêm TS cuối danh sách làm đối thủ kế tiếp của TC đổi từ XP thành TS nếu lấy theo vòng. `strength.test.ts` giữ đúng cặp của v28. Các bài cho bản hiện tại vẫn duyệt hết `profiles` |
| Máy bị báo kẹt giữa ván | Kiểm tra lượt, trạng thái, nước hợp lệ và lịch sử có tiến triển. Trong `match.test.ts`, đếm chuyển trạng thái riêng với nhịp hẹn giờ khi máy chia nhỏ việc tính. Giữ giới hạn chờ cho một nước và giới hạn cả ván |
| Bộ hoặc quốc gia cuối không chọn được | Thử cả danh sách đã lọc và chưa lọc, bàn phím và chạm. Mở chọn bộ trong Đấu tập, hai ghế Máy đấu máy, Kho đội, Đội hình và PvP. Chú ý nút Kho đội nằm cạnh các bộ và trang cuối trên màn hẹp |
| Dùng được trong thế dựng sẵn nhưng không thấy khi đấu | Ghi riêng số cơ hội đủ điều kiện, số lần máy chọn và số lần có hiệu lực. Nếu thiếu số liệu, ghi chưa đo. Dựng một đường từ thế bình thường đến lúc khai. Nếu máy có lựa chọn hợp lệ mà bỏ qua, so các nước thay thế và tài nguyên còn lại trước khi đề xuất tăng sức mạnh |
| Chọn đúng quân nhưng sai hiệu ứng | Thử hai đích cùng vai đổi thứ tự và hai đích khác vai đảo thứ tự. So `a` với `hits`, ô đáp, phí, Lực sau giải quyết, khi bị chặn và khi phát lại từ hai ghế, khán giả. Với màu ô, thử gốc và mép cùng màu, ô khác hàng, quân ở Vực và quân trục xuất |
| Đổi bộ lọc làm mất quân trong pack | Thử giao của quốc gia và bộ hoặc pack. Trong dữ liệu v86, Vexillia có năm quân gốc, chọn thêm TS còn bốn, chọn HB1 còn Chưởng kỳ. Hai dạng TV1 kế thừa quốc gia của Vua và không làm tăng số quân gốc |

## Nạp game và Cú chính v74

- Chạy các kiểm thử boot, preload và controls. Đối chiếu lúc đủ tài nguyên, lỗi SVG và tải quá 16 giây. Trường hợp tải chậm chỉ được gắn ứng dụng một lần. Kiểm tra chuyển qua chín trang và bảo đảm chuẩn bị trang PvP chưa vào phòng.
- Thử Cú chính trong Đấu máy và PvP trước khi chọn bước, sau khi chọn +1 hoặc +2, khi mở hướng dẫn và hủy. Kiểm tra tên quân ẩn, ô đáp, cảnh báo Vực, Ấn cuối và bên nhận lệnh. Mở chi tiết và đổi bước phải giữ nguyên trạng thái ván.
- Kiểm tra nút Rơi ở mép cầu 3 và 4. Chọn +2 Rơi, đổi sang +1 rồi hủy. Kiểm tra Ấn, nút đỏ son, nhịp dự báo và cảnh xác nhận Tiễn Vua khi không còn Ấn. Thử hướng dẫn ở Học chơi.
- Học chơi ở chiều rộng 320, 360, 390 và 412 px. Kiểm tra vị trí số bài, tiêu đề, nút tập, cả hàng cuối thiếu ô và ba vị trí đầu, giữa, cuối khi đổi chương. Tìm kiếm rồi xóa, kiểm tra không có gạch nối hay tràn ngang ngoài dãy chọn chương.
- Khi đo trên thiết bị thật, so lần mở đầu với lần dùng lại cùng tài nguyên. Kiểm tra chuyển trang, mở chiêu ở màn dọc hẹp và khi xoay ngang. Ghi riêng thời gian chờ mạng và thời gian dựng khung hình.

## Xem trước và bố cục v73

- Thử ở 320 × 568, 360 × 780, 390 × 844, 412 × 915 và khi xoay ngang. Đối chiếu thanh trên của từng trang với tâm màn hình. Khi vào sân, so vị trí dòng lượt trước và sau khi nút Hủy thay nhóm nút xem lại. Kiểm tra tốc độ ×1,6 và ×2,5 nằm trên một dòng.
- Ở cả hai chế độ, chọn Chấm son, Tách trận, Rút quân và Dựng khiên. Khi chưa chọn đủ đích, kiểm tra lời nhắc và trạng thái vô hiệu của nút xác nhận. Mở chi tiết, đóng, lùi đích rồi hủy. Quân ẩn phía đối thủ phải tiếp tục được che. Thử Vương Uy có nhiều đích.
- So kết quả gợi ý với danh sách hợp lệ khi Worker chạy và khi không khả dụng. Bật tắt Quân sư, đổi quyền, rời sân giữa chừng. Kiểm tra tìm kiếm không dấu sau khi thay bộ và nội dung gợi ý của 41 bài.
- Mô phỏng kích thước chỉ giúp kiểm tra bố cục. Đo khung hình, vùng khuyết thật, bộ gõ và thao tác chạm dài trên thiết bị đích khi có máy.

## Thẻ chiêu v72

- Kiểm tra thẻ trước lúc đáp, khi cho qua, khi dùng chiêu chặn và khi xem lại. Thử Vạn mã với cả hai chế độ vì chiêu này thi triển ngay. Kiểm tra Dựng khiên đang chặn Phá thế để tránh hiển thị nhầm chiêu.
- Đối chiếu tên, cấp, màu, hiệu ứng, số bước Rút quân, hai vai trò của Tách trận và quân được chỉ định sau Ly gián. Thử một chiêu Lộ và một chiêu của Vua Thăng Vị. Kiểm tra Vương Lệnh từ khán đài.
- Thử thẻ có bốn đích khi xoay ngang và màn hẹp. Kiểm tra gợi ý Quân sư, thao tác mở và đóng chi tiết cùng các nút đáp.

## Lời nhắc và thanh chiêu v71

- Đổi giữa hai ghế và Đấu máy. Kiểm tra chọn màu, ra chiêu, chen chiêu, nhường, đẩy, xác nhận rồi hủy. Thử hết Ấn và còn 1 Ấn khi bị đáp chiêu. Bật và tắt Quân sư.
- Với Chấm son nhắm Phán quan đang ẩn, kiểm tra tên quân chỉ xuất hiện ở phía chủ quân. Thử mở và đóng chi tiết, kiểm tra nút đáp chiêu và trạng thái đang chờ. Thử cả nhiều mục tiêu và nhiều phản ứng trên màn hẹp, ngang và PC.
- Rê chuột trên nút Kháng Chỉ, Xem chiêu, Toàn cảnh và nút xếp đội. Kiểm tra góc khung SVG trước và sau khi rê.

## La bàn, xếp đội và chỉ báo PvP v70

- Mở bản đồ từ sảnh bằng la bàn và phím M. Phóng ba nấc, kiểm tra chiều rộng nền giữ nguyên. Kéo từ nhãn, thả rồi chạm lại để đi. Khi gần trọn bản đồ, kiểm tra bản thu nhỏ không che Luật chơi.
- Tạo từ mẫu, nạp đội khác và kiểm tra tên bốn quân trước khi đổi. Thử thẻ Vua, Tướng, xem chiêu, đổi vị trí, hủy, lưu. Đối chiếu ở màn 320 px, ngang 622 px và laptop.
- Kiểm tra Đấu máy, hai ghế PvP, chọn đáp chiêu và hủy, tạm dừng, phát lại, nhường quyền và xác nhận. Phân biệt cú chính với đáp chiêu, chọn đích Ly gián, trao Lực và chen chiêu. Kiểm tra không có chỉ dẫn cho ghế kia khi mất mạng hoặc khi vào khán đài.

## Vân Hải và Quân sư v69

- Thử lại với khóa `tv.theme` cũ và hệ điều hành ở chế độ sáng. Kiểm tra từ màn tải tới bản đồ, khung tên, nút toàn màn hình và bảng chọn.
- Mở la bàn từ nhiều địa điểm. Kiểm tra kéo, thu phóng, chạm công trình, bản đồ thu nhỏ, phím M, mũi tên và Esc. Gõ m vào tìm kiếm mà không mở bản đồ. Lật trang Sổ quân và Tra chiêu khi lọc, thay đổi chiều màn hình.
- Bật Quân sư ở Đấu máy, chơi Q, chạm lời gợi ý. Chọn khác gợi ý rồi xác nhận. Thử lại trong PvP cả hai ghế, bao gồm lượt phản ứng. Kiểm tra không tự đi, không lộ màu ẩn và gợi ý cũ biến mất khi đổi quyền. Tắt ngay trên sân rồi mở lại. Kiểm tra khán giả, hai máy, tạm dừng và xem lại không có đề xuất.

## Sảnh chính và giao diện Vân Hải v68

- Mở đường dẫn gốc khi có và chưa có ván lưu. Thử cả chín nút, phím mũi tên và Enter. Đối chiếu lượt khi vào lại ván. Kiểm tra biểu tượng vương miện ở mỗi màn và liên kết mời K, X trong phiên riêng.
- Kiểm tra ở 320 × 568, 390 × 844, 592 × 334 và trên PC. Chuyển sáng, tối, giảm chuyển động, toàn màn hình và đổi hướng. Kiểm tra lề an toàn, chữ Tiễn Vua, đáy bàn, dải biểu tượng và vùng cuộn. Kiểm tra lại thanh hệ thống trên thiết bị thật.
- Trong Sổ quân, thử tìm, yêu thích, mở hồ sơ, Tạo đội và cả ba cách xem. Mở và thu bộ lọc ở Tra chiêu, kiểm tra số điều kiện, lọc VL và Đặt lại. Trở về màn chuẩn bị từ Đội hình và kiểm tra vị trí cuộn, ghế, đội và độ khó.
- Kiểm tra bàn đấu che quân của đối phương, vị trí biểu cảm, trình đơn trận và thao tác xem lại. Đối chiếu SVG trong bản dựng sản xuất với bản phát triển.

## Thanh tiêu đề và toàn màn hình v67

- So sánh Đấu máy, Máy đấu máy, Quản lý đội hình với Sổ quân tại 320, 360, 390, 806, 981 và 1352 px. Kiểm tra độ tương phản, lề, đường phân cách, nút tạo đội, nút trở lại trận và thanh điều hướng.
- Mở và thu nhỏ từ trang chính, sảnh, sân đấu, Tùy chọn trận và Học chơi. Kiểm tra khi đổi hướng, thoát bằng Esc hoặc cử chỉ, bật giao diện cổ điển và mở hộp thoại quân. Đối chiếu lượt, lựa chọn và ghế trước và sau khi chuyển.
- Thử trên trình duyệt cho phép và từ chối toàn màn hình. Khi bị chặn, kiểm tra hướng dẫn, đóng hộp thoại và thử lại. Kiểm tra biểu tượng mở từ màn hình chính, liên kết mời và vùng an toàn cạnh camera trên thiết bị thật.
- Mô phỏng API chuẩn, WebKit, từ chối và thiếu hỗ trợ trong `tests/unit/court.test.ts`. Việc ẩn thanh hệ thống phụ thuộc trình duyệt và cần thử riêng trên thiết bị.

## Đội hình, VL và biểu cảm v66

- Thử tạo, sao chép, sửa, tìm và xóa một đội. Từ Đấu máy và Đấu người, sang Đội hình rồi quay lại với và không chọn đội. Kiểm tra đội đang chỉnh, độ khó, màu, ghế và yêu cầu chốt.
- Trong Sổ quân, mở Thăng Vị của Vua và Tướng. Tách VL tím của bốn Vua gốc khỏi bộ lọc L0, giữ chiêu nhánh và VU.
- Từ sảnh kiểm tra chỉ một nút mở bảng 32 biểu cảm và thời gian chờ. Đối chiếu Hí hí, He he!, Vỗ tay và Đỉnh quá ở cỡ nhỏ.
- Rê chuột lên thương hiệu ở trang chính và trong sảnh. Mở bảng chiêu từ cả hai phía sân, kiểm tra Vua có đủ 5 bậc ở màn dọc và ngang. Đọc chiêu dài và kiểm tra nút dùng chiêu còn trong tầm bấm.
- Cho hai ghế cùng gửi, đổi bên đi trước và xem bằng khán giả. Kiểm tra cả ba vị trí, thời gian tắt độc lập, ẩn biểu cảm, không phát lại biểu cảm của ván trước. Chạy tests/unit/lobby.test.ts và tests/unit/web.test.ts.

## Bản đồ 2D v65

- Mở toàn cảnh, chọn Vua, nhánh khóa, nhánh đủ điều kiện và chiêu Tướng. Chỉ xác nhận mới thực hiện hành động. Đóng bảng bằng dấu ×, chạm nền, Esc hoặc kéo thanh trên điện thoại. Kiểm tra mức zoom khi đóng.
- Xem lại thẻ điều kiện với 1–3 Lực. Viền bốn cạnh có cùng độ dày. Kiểm tra tên dài trên màn hẹp.

## Biểu cảm và khoảng cách v64

- Kiểm tra bốn nhóm tại sảnh và trong bảng biểu cảm của cả ba vai. Chọn biểu cảm cuối mỗi nhóm, đối chiếu hình và nhãn bên nhận, đổi nhóm trong lúc chờ. Khi ẩn thông báo, danh sách gần đây vẫn cập nhật. Thẻ cũ chỉ nhận tám hình ban đầu.
- Thử màn dọc từ 320 px, màn ngang, máy tính bảng và laptop. Xem tên dài 20 ký tự, hai mã mời, nút thao tác và lưới chọn bộ. Ở Bàn ghi hẹp, sáu vị trí phải luôn nằm cùng hàng, đèn nằm bên dưới.
- Kiểm tra hai chế độ sáng và tối của thư viện, hồ sơ quân, chi tiết chiêu, bảng so sánh và bộ lọc. Kiểm tra viền tiêu điểm khi mở thẻ Thăng Vị và Xếp đội, khoảng cách khi chọn cầu, mở Tùy chọn trận và xem hai máy đấu.

## Sảnh PvP v63

- Tạo phòng và vào bằng mã K hoặc link đấu. Thử tên rỗng, khoảng trắng, 20 ký tự và tên tiếng Việt. Kiểm tra tên khi gán màu, tái đấu và nối lại. Không yêu cầu tên khi lên khán đài.
- Mở ba phiên, gửi biểu cảm nhanh từ từng vai trước khi chốt đội và lúc gán màu. Kiểm tra thời gian chờ 4 giây dùng chung với nút mặt cười. Thử nút ẩn và xác minh biểu cảm của khách cũ không mang tên người mới.
- Cho khách tự rời khi chọn đội, gán màu và chuẩn bị tái đấu. Chủ phòng giữ đội nháp, nhận mã K mới, khán giả giữ mã X và ở nguyên phòng. Thử lại link K cũ trong chính thẻ đã rời, sau đó nhận ghế bằng mã mới. Kiểm tra hủy thao tác, Về Thư viện, mất mạng, đóng phòng bằng tài khoản chủ và rời cùng lúc với xác nhận sẵn sàng cuối.

## Quản lý phòng v62

- Thử đổi mã khi ghế trống, hủy thao tác và nhập lại mã cũ. Xác minh chỉ mã mới được nhận ghế. Giữ nguyên mã X và trạng thái chọn đội của chủ.
- Mở ba phiên, thử mời ra ở bước chốt đội và gán màu. Kiểm tra khách bị đưa về sảnh, không nối lại bằng vé cũ. Đối thủ mới dùng K mới. Kiểm tra người xem vẫn theo dõi phòng cũ. Thử mời ra đồng thời với sẵn sàng cuối, thao tác dùng phiên bản cũ và các yêu cầu của khách hoặc người xem.
- Vào trận rồi thử quyền quản lý. Thử lại sau khi hai bên cùng chọn tái đấu. Trên màn 320 và 390 px, kiểm tra Đấu người nằm trên thanh chính và Ghép đội nằm trong Thêm.

## Mã mời v61

- Tạo phòng và kiểm tra hai mã 6 ký tự. K được che sẵn. Kiểm tra chép từng mã, link đấu và link xem trên máy tính và màn dọc. Sảnh, thanh địa chỉ và menu biểu cảm của khán giả chỉ có mã xem.
- Vào xem bằng X trước khi đủ người. Thử nhập X vào ô kỳ thủ, gọi join bằng X và đổi tiền tố thành K. Cả ba đều phải thất bại. Dùng K đúng để hai khách tranh ghế, chỉ một người được nhận. Tải lại cả ba phiên.
- Thử phòng cũ có mã bắt đầu bằng K. Giữ nguyên quyền xem, chặn nhận ghế bằng mã cũ và cho phép chủ phòng nhận mã K mới. Đóng phòng và kiểm tra mã K đã bị xóa.

## Khán giả v60

- Vào bằng mã khi phòng chỉ có chủ. Xác nhận người thứ hai vẫn vào chơi được. Thử liên kết xem, tải lại và thoát. Lặp lại trên điện thoại ở chiều dọc.
- Cho Giáo úy khai So giáo rồi Cho qua. Quan sát lần lượt 0, 1 và 2 quân hiện tên từ khán đài. Chạy lại bằng Kháng Chỉ. Thử QN, Thăng Vị, Vương Lệnh, nhận thua, hòa và xem lại. Kiểm tra cả danh sách đội và nội dung trả về ở từng nhịp. Không có nút chấp nhận hòa, tái đấu, lưu đội hoặc mở tất cả quân trên khán đài.
- Cho ba phiên gửi biểu cảm. Xem tên phe, số khán giả, chặn gửi nhanh, tắt hiển thị, tin cũ sau tái đấu, rời khán đài khi đang có phản ứng. Kiểm tra lượt, Ấn, đích đã chọn và mã phiên trận không đổi.

## Phòng hai người v59

- Mở hai hồ sơ trình duyệt. Tạo phòng, thử liên kết và nhập mã. Thử người thứ ba, sai mã, hai bên chốt đồng thời, đổi màu, quay lại khi đang chọn đội. Không hiện đội trước khi cả hai chốt.
- Xem hai phía trong một ván, di chuyển, khai chiêu, dùng Kháng Chỉ, QN, TV. So khớp lệnh, quyền, Ấn và Lực sau khi phát hết hai hàng đợi. Thử xem lại, tạm dừng, tải lại và nối lại giữa phản ứng. Kiểm tra các nhịp chưa lộ luôn ẩn đúng ID.
- Thử gửi lặp, sai ghế, sai lượt, nước trước khi tái đấu. Thử hòa, từ chối, rút hòa, nhận thua và tái đấu đồng thời. Kiểm tra Thư viện, lưu Đấu máy và Bàn ghi vẫn độc lập.
- Dùng hai phiên trên bản công khai sau khi chạy các tệp SQL. Không lấy bản tĩnh để kiểm tra PvP.

## Cây Thăng Vị v58

- Thử kéo từ cả nền lẫn huy hiệu. Thả tay không được chọn nhầm nhánh hoặc tiêu Lực. Phóng quanh con trỏ, thử chụm hai ngón, hủy cử chỉ, kéo khi đã phóng, định vị, thu toàn cây và dùng bàn phím. Thử ẩn rồi hiện cây khi đọc chiêu trên màn nhỏ.
- Chạm nhánh khóa, kiểm tra điều kiện, so VU, đóng rồi mở lại và xác nhận nhánh hợp lệ. Theo dõi duy nhất một lần đổi dạng, còn 0 Lực, giữ nguyên Ấn, đúng quyền. Thử trong bài học và đổi màu Vua trên Bàn ghi. Hãy kiểm tra cả Vua đã thăng, người xem và quân địch chưa lộ.
- Thử cây bất đối xứng có nhiều nhánh con trong dữ liệu kiểm thử. Kiểm tra đường về gốc và khoảng cách cùng tầng. Dữ liệu phát hành chỉ có TV0 và TV1.

## Máy tiễn Vua và hiệu năng sân v57

- Thử máy P và Q tự đẩy Vua của mình, sau đó đẩy Vua địch. Kiểm tra đỏ khi tự tiễn, vàng khi tiễn đối thủ, đúng phe nhận kết quả và chỉ một nước trong lịch sử. Mở Diễn biến, phát lại, tiến, lùi rồi thoát. Thử cả hai tốc độ nhanh và chế độ Nhẹ.
- Dừng chuột trên quân đã biết để đọc chiêu. Rê nhanh qua các cầu, di chuyển bàn phím giữa các quân và đổi bố cục. Kiểm tra không còn bảng chiêu cũ và không lộ quân đang ẩn. Đóng mở bảng chiêu, thử chạm ô +1, +2 và tên quân khi quay ngang hoặc dọc.
- So sánh với v56 trên cùng trình duyệt bằng các lượt đo xen kẽ. Đếm số lần cập nhật Arena khi rê 32 lần qua bốn cầu, số lần cập nhật Bank khi mở và đóng lệnh 30 lần. Theo dõi riêng thời gian dựng khung thực tế trên điện thoại.

## Hiệu ứng v56

- Đặt lần lượt Vua P và Q ở ô 4 với lệnh cố định và 0 Ấn khi P đẩy chính. Kiểm tra cảnh báo, quay lại sân, mở lại, xác nhận đúng một lần và xem lại. Thử khi còn 1 Ấn, ở ô 3, được chọn màu khác, hoặc khi Vua chết do kỹ năng. Không được có hộp thoại trong các trường hợp sau.
- Thử tạm dừng giữa xoáy nước, đổi tốc độ, đi từng nhịp, xem lại, thoát trận và mở Học chơi. Kiểm tra huy hiệu không còn sót và tia Vương Lệnh không trỏ về vị trí Vua. Kiểm tra lại ở chế độ Nhẹ và khi hệ điều hành giảm chuyển động.
- Khi đo tải, đổi luân phiên phiên bản trước và bản mới trên cùng kích thước. Đếm các phần tử con khi Thư viện, Tra chiêu và sân mở xong. Tách thời gian xử lý giao diện khỏi thời gian vẽ khung hình trên thiết bị thật.

## Vân Hải trên mọi màn hình v55

- Đổi sáng, tối, tự động. Mở từng bìa, lọc bộ, mở Kho đội rồi trở lại Thư viện. Kiểm tra thanh Thêm và đường vào lại ván ở màn 320 px khi đã có cả Bàn ghi và ván máy.
- Thử sân dọc 320 × 610, 360 × 700, 390 × 811, 393 × 852 và ngang 844 × 390, 992 × 727. Mở, đóng bảng chiêu. Chọn Vạn mã ở thế XP-B, nhắm hai cầu, kiểm tra cả hai dấu rơi và đường sáng nằm đúng cầu. Tách đích +1 trên ô 4 khỏi +2 ở Vực.
- So sánh biểu tượng của quân ở Vực và Trục xuất trên hai phe với Bàn ghi. Chọn Quy Nguyên và hủy, kiểm tra Ấn cùng trạng thái trước và sau. Thử đổi sân cổ điển trong lúc đang xem máy và khi đang chơi. Thử lại với Hiệu ứng nhẹ.
- Trên điện thoại thật, thử nhiều chuỗi chiêu, xoay máy và theo dõi độ trễ chạm, thời gian mỗi khung hình, nhiệt độ. Kết quả dựng khung trong trình duyệt chỉ kiểm tra được bố cục và thao tác.

## Các bảng trong sân v54

- Trong một ván mới, mở đội địch và đội nhà, kiểm tra màu, ô và Lực chỉ xuất hiện cùng tên đã biết. Kiểm tra cả khi chuyển góc nhìn ở Máy đấu máy.
- Thử hồ sơ có đủ Lực Thăng Vị, chọn chiêu rồi đổi mục tiêu, mở Cách chơi và trở về menu. Kiểm tra khung dọc 324 × 650, khung ngang 997 × 724, chiều cao 390 px và nhãn Kháng Chỉ khi còn 1 Ấn.
- Mở Diễn biến từ kết quả, chọn lượt, thử từng nhịp và trở lại. Kiểm tra số lượt và số Ấn theo từng phe. Khi thử riêng Arena, gắn trực tiếp dưới main giống cây thành phần của App.vue để sân chiếm đủ chiều cao.

## Tùy chọn trận v53

- Mở menu khi chơi và khi xem hai máy. Thử kích thước 320 × 610, 400 × 822, 860 × 390, 1001 × 700. Kiểm tra nhãn hai đội, số Ấn, nút đóng, tạm dừng, các tiện ích, rời sân và đường trở về.
- Chọn thẳng ×2,5, tắt âm và bật Nhẹ. Đối chiếu thanh điều khiển, đóng rồi mở lại. Trên mobile, kiểm tra chọn đích rơi ở Vực và màu từng ô. Đảm bảo menu khán giả chỉ hiển thị tên đội, không tiết lộ quân theo màu khi bật chế độ công khai.

## Sân Vân Hải và màn tải v52

- Mở mới trang trên điện thoại và máy tính. Thử tải chậm, giảm chuyển động và tắt hiệu ứng. Kiểm tra không có lớp phủ chặn thao tác sau khi vào trận.
- Thử chiều ngang 1000 × 610 và 1320 × 800, chiều dọc 320 × 610. Đổi kích thước giữa ván rồi chuyển sân ngay trong menu. Kiểm tra vị trí quân, thứ tự ô, các đích rơi, Ấn và màu đường lót.
- Thử rê chuột trên Vua nhà, quân địch chưa lộ, khi chọn đích và lúc máy khai chiêu. Thử khóa góc nhìn khán giả. Kiểm tra mốc bài học và các thao tác Bước, Dừng, Tiếp tục.
- `tests/unit/court.test.ts` kiểm tra thay đổi khổ màn, giữ bí mật, đổi sân và đóng chuyển cảnh.

## Xem hai máy thi đấu v51

- Mở #may-dau-may, cấu hình P và Q khác mức, đổi phe, xem đội của từng máy và thử cả hai dùng cùng đội trong Kho. Đổi tên đội trong Kho không làm đổi bản chốt. Kiểm tra trộn lại màu khi tái đấu.
- Q chọn màu đầu. Kiểm tra máy nhận đúng quyền ở cả đợt trước, cú chính, chen ngang và đợt sau. Mở hồ sơ ở cả hai bên. Chuyển giữa xem đủ quân và thông tin công khai. Quan sát cả hai chế độ đều không có nút ra lệnh cho quân.
- Dừng rồi bước qua ranh giới hai hành động, xem lại lượt trước, thoát và tiếp tục. Tải lại khi đang chạy hoạt ảnh. Từ thiết lập chọn Xem tiếp. Đối chiếu ván người đấu máy trước và sau.
- tests/unit/spectator.test.ts kiểm tra yêu cầu của hai máy, dữ liệu đã che, lưu và phục hồi, lặp thế, Kho đội, phát lại và trận trọn vẹn ở nhánh dự phòng.

## Điều khiển trên sân và xem lại v50

- Mở bảng của một quân khác khi có lệnh cố định. Kiểm tra dấu phe và màu vẫn rõ. Thử nhường lần đầu và lần thứ hai ở cả hai đợt. So sánh ô đáp và lệnh kế cho cả +1, +2, rơi Vực, Vua mất Ấn cuối và trường hợp chưa biết thân phận.
- Thử Tách trận, chạm lại từng cầu rồi lùi đích. Thử đích duy nhất, chiêu có hai cự ly, thẻ khóa và phản ứng có nhiều chiêu Chặn. Ở chiều dọc 320–390 px, kiểm tra thanh xác nhận không che cầu. Kháng Chỉ bằng Ấn cuối phải báo trước lúc xác nhận.
- Trong Diễn biến, chọn từ một lượt rồi một nước cụ thể, tiến lùi, phát liên tục, tắt âm, đóng khi đang phát. So ván lưu, góc nhìn quân ẩn và Ấn trước và sau khi xem. Kiểm tra nhật ký v49 chỉ có chữ. Ở ×2,5 đọc Hộ Giá, Thoái Vị và đổi lệnh sau rơi.
- tests/unit/controls.test.ts đối chiếu từng nhịp với 153 thao tác của ván hai lần Vạn mã và kiểm tra khi chỉ phát lại từ lượt 15.

## Chiêu duy nhất của TV★ v49

- Tìm “tối thượng” trong Luật chơi rồi mở Ý tưởng mở rộng. Kiểm tra cả hai nơi đều ghi TV★ không dùng Lực, chỉ có Thiên Mệnh (TM) nằm ngoài L0–L3. Được khai ngay và không thể bị chặn. Chỉ xét thắng khi chiêu có hiệu lực. TV★ vẫn là dự kiến, chưa có trong danh sách nhánh chơi được.

## Chốt đội và Thoái Vị v48

- Chạy `npm run test:unit -- tests/unit/season48.test.ts`. Chọn kín trong Đấu máy. Chưa chốt thì ẩn đội máy, phe và màu. Sau khi chốt chỉ thấy hai danh sách. Sau khi bốc mới hiện bảng đổi màu. Kiểm tra đủ các mức khó và đường Đấu tập.
- Chuyền máy và nhập mã ở Bàn ghi. Thử hai mã cùng phe, một đội có Chưởng kỳ. Trước khi người B chốt, danh sách A và mã nhập không còn trên màn hình. Kiểm tra vai người ghi, đổi màu, che bảng, hủy giữa chừng và ván cũ. Không để dữ liệu này sửa danh sách Ghép đội.
- Sáu nhánh, cả hai phe, 0 đến 3 Lực, cả hai trạng thái VU. Thử thoái vị rồi dùng VU, chọn lại nhánh cũ hoặc nhánh khác. Đối chiếu QN Vua, thử Ấn cuối và khi đã hết Ấn. Bài chốt đội, đổi nhánh và giữ Lực đều dùng sân tập.

## Phân xử và hai combo v47

- Chạy `npm run test:unit -- tests/unit/rulings.test.ts`. Đối chiếu 153 thao tác của ván v46 trong `tests/fixtures/v47-van-ma.json`. Vạn mã phải hợp lệ ở thao tác 130 và 152 của lượt 15. Vua chưa Quy Nguyên. Ở ván này, ngay trước khi vượt mép Vua còn 0 Lực do vừa Thăng Vị. Hộ Giá đưa Vua về TV0, giữ 0 Lực, giữ quyền VU của nhánh chưa dùng.
- Trên Bàn ghi thử Dẫn chấn sau Móc giáp và Dụ binh. Kiểm tra khi quân làm mốc đã đi tiếp. Thử đẩy chính và qua lượt khi còn Lực thưởng. Đóng rồi mở lại, thử hoàn tác và kiểm tra góc nhìn đối thủ sau QN Vua ẩn.
- Tại Học chơi, mở chương Thế cờ đặc biệt. Phát liên tục, lùi bước và tự tập. Thử Tuyệt lộ khi hết Ấn, đổi chỗ rồi lùi về cùng ô, Kề gót sau tự đẩy và kích hoạt Vạn mã lần hai.
- Thử hai Nhân Vương lặp thế. Lần ba được chọn tiếp tục. Lần bốn máy yêu cầu hòa. Kiểm tra cả khi đến lượt máy, tải lại và ván v46 thiếu lịch sử. Chỉ đếm lúc mở lượt, trước hành động đầu tiên.

## Chưởng kỳ v46

- Mở pack Hợp Binh ở Thư viện và thẻ Pack trong Xếp đội. Kiểm tra đủ bốn bộ ba với cùng Vua. Đổi tướng dự bị và kiểm tra thứ tự ID, Ấn, Lực và màu đã gán.
- Đối chiếu mã cũ, mã có Chưởng kỳ, hai mã dán liền hoặc cách nhau và mã 4 ký tự bị thiếu ký tự cuối. Thử đội có Chưởng kỳ cho cả người và máy.
- Thử #hoc-choi/trao-co và #hoc-choi/tam-ky. Đoạt kỳ ở 2 Lực hồi L2 khi cướp thành công. Ở 3 Lực, đèn thứ hai vẫn sáng nên L2 vẫn đánh dấu đã dùng. Kháng Chỉ giữ nguyên phí đã trả.
- Tam kỳ cần đủ ba đích. Kiểm tra một cầu trống, Hộ vệ chặn cả đòn, chi phí, hiệu ứng và hồi chiêu ở Bàn ghi.

## Màu ô v45

- Ở cả bàn ngang và dọc, mở #hoc-choi/mau-lenh. Theo dõi Q Vàng từ ô 1 sang ô 2 rồi dùng Vương Lệnh. So sánh nền và vạch lót của cả hai ô lúc dự báo, khi dừng, lúc đi tiếp và khi lùi nhịp. Ô 2 luôn xanh dương.
- Trong Đấu máy, chọn rồi hủy +1 và +2. Kiểm tra viền báo đích, màu quân, vạch màu ô và lệnh kế tiếp. Ở Bàn ghi, đổi vị trí và kiểm tra chỉ viền chọn đi theo quân.

## Điều hướng v44

- Kiểm tra thanh dưới ở 320, 390 và 805 px. Năm nút trên một hàng, tên không xuống dòng. Thử xoay ngang ở 844 px và chuyển sang màn rộng hơn 980 px khi bảng đang mở.
- Chạm Thêm, mở từng mục phụ, kiểm tra dấu chọn, đóng bằng nút, chạm bên ngoài hoặc Escape. Mở rồi đóng bảng phải giữ nguyên vị trí cuộn và nội dung đang nhập.
- Vào Học chơi và Đấu máy, kiểm tra không có thanh che sân. Máy tính vẫn có 9 mục trực tiếp.

## Học chơi v43

- Mở #hoc-choi và thử cả ánh sáng lẫn tối. Kiểm tra tìm kiếm không dấu, đổi chương, quay về, tải lại sau khi tập dở. Theo dõi riêng số bài xem và số bài tập xong.
- Bài Bốn cầu, một Vua kiểm tra góc Q, nhường và đẩy của P. Bài 5 kiểm tra +2 Rơi ở Vực, Ấn cuối và ô 4. Lùi từng nhịp, đổi tốc độ, tạm dừng và mở ghi chú giữa lúc phát.
- Tự tập, chọn sai, tắt chỉ dẫn, chọn lại. Kiểm tra Kháng Chỉ, trao Lực, Quy Nguyên, chọn kín và hai cách dùng Lực sau Thoái Vị.
- Vào và rời bài khi đang chạy. Mở lại ván máy, Kho đội, Ghép đội và Bàn ghi. Kiểm tra không có đồng hồ, hiệu ứng hay thay đổi dữ liệu ván từ bài học.

## Mép trên Đấu máy v42

- Dùng khung dọc 320 × 568, 390 × 844 và 480 × 1150, xoay ngang 844 × 390. Mở Đấu máy từ thanh điều hướng, từ liên kết trực tiếp và từ một ván đang lưu.
- Màn chọn đội dùng thanh điều hướng và tiêu đề chung. Trong trận, đo mép trên của `.dv-board` ở 0 px. Thử đội tên dài, kiểm tra Ấn và mức khó nằm gọn trên một hàng. Mở Tùy chọn trận, chọn Ván mới, Trở lại trận và Rời sân. Thanh điều hướng phải trở lại khi rời Đấu máy.
- Trên thiết bị có phần khuyết, kiểm tra các nút lượt nằm dưới camera. Thử cả khi cuộn thanh địa chỉ vào và ra, cùng chế độ toàn màn hình nếu có.

## Đội của máy v41

- Kiểm tra cả hai phe P và Q. Chọn một đội từ Kho đội cho máy. Xem chiêu từng quân, đổi về bộ chuyên, chọn lại đội đã lưu, rồi chọn cùng đội cho mình. Tên, độ khó, màu riêng và số ID phải đúng, kể cả khi Vua ở ID khác số 1. Mở trận, tải lại, sửa hoặc xóa đội trong kho rồi đấu lại.
- Trong `tests/unit/adaptive.test.ts`, năm thế cờ hai chiêu kiểm tra riêng Vừa và Khó. Cả hai chiêu phải do AI chọn. Kiểm tra thêm Hộ Giá và Kháng Chỉ. Xác nhận cùng góc nhìn sẽ cho cùng quyết định khi hoán đổi vị trí hai địch chưa biết.
- `npm run league:vault` thử một thế cho mỗi tổ hợp 1 Vua và 3 tướng, đổi bên xen kẽ. Kiểm tra cả ba mức ở ngân sách 0,4. Mỗi quyết định phải xuất hiện trong `legal` và thực thi được bằng `step`. Phép thử không đo tỉ lệ thắng hay độ mạnh của từng đội.

## Kho đội v40

- Tạo từ bốn ô trống, thử chọn tướng trước Vua. Kiểm tra Lưu đội chỉ bật khi có tên và đủ bốn quân hợp lệ. Lưu. Nhân bản, đổi một vị trí, tìm tên không dấu rồi xếp cho Q. Đối chiếu thứ tự và đội gốc.
- Lưu từ Đấu máy, mở lại bằng Ghép đội, sau đó làm chiều ngược lại. Khi sửa bản lưu, kiểm tra ghi chú, cấu hình trận, độ khó, màu kín và ván đang chơi. Kiểm tra đội có quân nhập ngoài bị chặn khi nạp vào Đấu máy.
- Mở hai thẻ cùng địa chỉ. Tạo, đổi tên rồi xóa ở một thẻ. Kiểm tra thẻ kia chỉ cập nhật kho. Tải lại sau khi xóa đội cuối cùng và thử dữ liệu cũ v39.
- Thử trùng tên, nhân bản cùng ID, xác nhận thay và xóa, hủy, thiếu dung lượng. Kiểm tra trên màn hình 320 px, 390 px và PC.

## Xếp đội v39

- Thử P, Q, chủ trò. Đổi ID của Vua, gán màu kín, ghi màu đã lộ và bật vài đèn. Thử pack, đổi hai tướng, mở chiêu, hoàn tác rồi đóng. Đối chiếu toàn bộ ghi chú. Sau đó áp dụng và kiểm tra quân còn lại giữ Lực, không trùng màu, Ấn không đổi.
- Trên dọc 320 × 568, 390 × 844 và ngang 844 × 390, kiểm tra cuộn riêng danh sách, hàng lọc khi tràn, đổi ID, tìm không dấu, mở hồ sơ rồi đóng. Kiểm tra cả bàn phím trên PC.
- Thử kho có hơn 24 quân cùng vai. Tìm chiêu của quân ở cuối trước khi bấm Xem thêm. Đội tự nhập có quân chưa lập trình chỉ xuất hiện ở Ghép đội. Thử chọn đội đã lưu, P và Q trong Đấu máy, kiểm tra lại cầu kín, độ khó và đối thủ trước khi vào trận.

## Hồ sơ trên cầu v38

- Chạm tên quân sáng rồi đóng, kiểm tra bảng lệnh chưa mở. Chạm quân cờ để mở lệnh, đọc hồ sơ quân khác rồi quay lại. Bảng lệnh cũ vẫn mở.
- Khi đang ngắm hai đích Vạn mã, thử bảng tên quân đã lộ và quân ẩn. Kiểm tra thứ tự đích và thông tin công khai. Thử lại khi đã chọn +2 Rơi và trong lúc chờ Kháng Chỉ.
- Kiểm tra bảng tên và mặt cầu là hai nút riêng với bàn phím, chuột và cảm ứng. Thử chạm cả tên, dòng Lực và màu cầu.

## Cuộn hộp thoại v37

- Mở một bộ quân rồi mở hồ sơ Vua, chọn nhánh và cuộn tới cuối. Tiêu đề, gạch chân, Trở lại và Đóng phải đứng yên. Thanh cuộn chỉ nằm dưới tiêu đề.
- Dùng Trở lại để kiểm tra vị trí đọc của bộ quân, sau đó đóng để kiểm tra vị trí trang. Thử thêm một hộp thoại ngắn và bộ chọn trong So sánh.

## Thoái Vị v48

- Thử cả tám nhánh. Đẩy Vua từ ô 3 thêm hai bước với 1 Ấn còn lại. Dự báo TV0 và số Lực giữ lại phải xuất hiện trước khi xác nhận. Khi phát lại, kiểm tra lần lượt nhịp rơi, tiêu Ấn và thoái vị. Vua về ô 0, vẫn lộ, giữ nguyên Lực và dấu đã dùng theo bậc. Kiểm tra VU đã dùng và chưa dùng.
- Giữ nguyên thế Chấn Vương, cho Vua đang có 3 Lực rơi. Xác nhận có thể Thăng Vị lại ngay khi đến quyền trong lượt mình. Kiểm tra riêng Hộ Giá cho Vua vốn ở TV0, Lực phải giữ nguyên.
- Thử chiêu đẩy rơi, Kháng Chỉ chặn cú đẩy, Vua đã ở TV0 và Vua hết Ấn. Chỉ Hộ Giá cứu Vua đã Thăng Vị mới phát nhịp thoái vị. Kiểm tra Bàn ghi, hoàn tác và tải ván đã lưu.

## Điều khiển trong sân v34

- Thử các khổ dọc 320 × 568, 360 × 740, 390 × 844, 430 × 932 và 768 × 1024. Thử ngang 844 × 390, 720 × 360, 1024 × 768, 1366 × 768 và 1536 × 864. Kiểm tra cả hai phe. Cột lệnh, khay rời và danh sách lệnh không còn xuất hiện.
- Ở thế XP-B, chạm Vua, chọn L0, chạm một cầu sáng, lùi một đích rồi chọn cầu khác. Chỉ xác nhận mới thi triển. Mở Vạn mã, chọn hai cầu 6 và 7, kiểm tra hai dự báo rơi và vùng chạm. Trở về thế XP-B để thử Thăng Vị, xem nhánh, hủy và chọn lại.
- Từ ô 3, thử lần lượt +1 và +2 Rơi. Khung xác nhận phải chừa các ô đích. Thử Quy Nguyên trên cầu trục xuất. Thử Kháng Chỉ với Ấn cuối. Trước khi chốt, mở chi tiết và xoay thiết bị. Kiểm tra Nhường và Cho qua ở giữa Vực.
- Thử tạm dừng, tiếp tục, xem lại và bấm Từng bước ngay trong trận. Thử mở một ván đang lưu từ phiên bản trước.

## Đích rơi v33

- Mở thế Hộ Giá, đặt quân cầu được chỉ định vào ô 3. Đối chiếu +1 tại ô 4 và +2 Rơi tại Vực. Chọn lần lượt hai vị trí, kiểm tra phần dự báo và xác nhận một lần. Đặt lại ở ô 4, kiểm tra +1 Rơi. Đổi phía người chơi và thử khi được chọn nhiều cầu.

## Gạch chân v32

- Kiểm tra gạch dưới của mục đang chọn trên thanh điều hướng, bộ lọc Thư viện trên điện thoại, nhánh Thăng Vị và cấp chiêu. Rê chuột và dùng Tab qua từng hàng quân. Gạch dưới đổi màu, hai đầu thụt vào ngang với nội dung. Hàng không dịch chuyển, nền vẫn có khoảng đệm. Kiểm tra đường phân cách các dòng kỹ năng ở cả hai giao diện sáng và tối.

## Kiểm tra thẻ trong Thư viện

- Xem Tất cả và Pack ở chiều rộng 320, 365, 366, 390, 660, 661, 965, 966, 1180, 1181, 1366 và 1920 px. Trước đây, CSS từ 966 px chia riêng thẻ pack thành hai cột khiến tên Hợp Binh bị cắt.
- Bìa phải rộng bằng lòng thẻ. Chữ nằm trong bìa. Nếu hiện danh sách tướng, danh sách nằm dưới bìa. Kiểm tra các nút Xem pack và Thế phối hợp, rồi trở về Tất cả.

## Kiểm tra bàn đấu v29

1. Thử ở chiều rộng 320, 390, 412 px và màn hình ngang. Chọn Q và chạm màu của P. Hủy và chọn lại trước khi chốt.
2. Thử đẩy từ ô 3, đổi +1 sang +2 Rơi. Đọc phe nhận lệnh và kiểm tra số Ấn chưa đổi trước khi xác nhận.
3. Thử Tách trận. Đổi hai đích bằng nút Lùi và kiểm tra hai dấu ngắm đổi theo. Mở chiêu của máy khi bị tấn công. Hủy Kháng Chỉ trước khi tiêu Ấn.
4. Kiểm tra lọc nhánh trong Tra chiêu, so VU ở cả ba dạng. Đối chiếu chiêu trong trận rồi đóng mà không đổi thế cờ.

## Phạm vi tự động

`npm run verify` đối chiếu mã chiêu, kiểm tra kiểu, chạy Vitest và kiểm tra chuyển trạng thái bằng Node, rồi dựng web và phòng thử. TypeScript kiểm tra trực tiếp mã luật, thuật toán, giao tiếp Worker và script Node.

| Tệp trong `tests/unit/` | Phạm vi |
| --- | --- |
| targeting.test.ts | Chọn cặp theo vai trò hoặc đảo thứ tự, đổi độ lùi, dự báo rơi khi Vua ẩn và khi đã biết |
| web.test.ts | Gắn Vue trong happy-dom, chuyển trang, mở hồ sơ và so sánh, nhập mã, sửa pack, vào trận |
| desk.test.ts | Kiểm tra mã ngắn, màu riêng, thứ tự ID, Lực, Ấn, hoàn tác và Quy Nguyên |
| match.test.ts | Tải lại giữa nước đi, phát lại, ván tự động từ hai phe với từng bộ trong `profiles` và đội ghép qua nhánh dự phòng |
| orders.test.ts | 32 trường hợp rơi, đích không hợp lệ, Quy Nguyên hai thời điểm, Hộ Giá, kỹ năng, AI ba cấp, nút Bàn ghi và di chuyển ván cũ |
| engine.test.ts | Thế cờ cố định, thứ tự hành động, Ấn, hồi chiêu và góc nhìn của máy |
| worker.test.ts | Khởi tạo bộ xử lý, dùng lại dữ liệu và trả đúng lượt tính |
| strength.test.ts | So sánh xếp hạng v28, ba mức khó, dữ liệu ẩn, Worker và kiểu hành động |
| promotion.test.ts | Điều kiện, chuyển dạng, từng chiêu TV1, VU, Hộ Giá, QN, lưu ván và hoàn tác |
| tuSac.test.ts | Hiệu ứng Tứ Sắc, chọn đích, chặn, dữ liệu kín, đội ghép Chưởng kỳ, điều kiện màu ô và phát lại PvP |
| studio.test.ts | Thao tác trong phòng thử |

`tests/mobile-coverage.ts` gọi trực tiếp engine và AI với hạt giống cố định. Bài thử kiểm tra chuyển trạng thái và độ phủ mã chiêu. Dùng `npm run league` riêng khi nghiên cứu AI. Số lượt mô phỏng không chứng minh cân bằng thi đấu. Cần dùng trình duyệt để kiểm tra hiển thị và Worker thực.

## Tái hiện so sánh độ khó

Chạy `npm run league:levels` để so sánh từng cặp độ khó. Dùng hạt giống 9993. Với N bộ trong `profiles`, có N × N cặp P/Q kể cả hai phe trùng bộ. Giữ cùng bàn, đổi mức khó giữa hai máy. Ba cặp độ khó cho tổng cộng 6 × N² ván. V86 có 4 bộ, 16 cặp P/Q, 32 ván cho mỗi cặp độ khó, tổng cộng 96 ván. Đọc `wins` theo `levels` và `byDeck` theo đúng thứ tự `profiles` lúc chạy, ở v86 là XP, LT, TC, TS. Phép thử này so độ khó. Để đánh giá thay đổi một chiêu, so hai bản với cùng đối thủ, mức máy và bố trí ban đầu theo mục 1B.

Chạy `npm run league:vault` riêng để rà đội ghép. Với K Vua và T Tướng gốc, số đội là K × T × (T − 1) × (T − 2) / 6. Ở v86, 4 Vua và 16 Tướng cho 2.240 đội. Mỗi đội thử một quyết định ở mỗi mức, tổng 6.720 quyết định. Đây là số nước được thử, chưa phải số ván hoàn chỉnh.

Ở v28, cả 54 ván kết thúc trong giới hạn. Vừa thắng Dễ 14/18, Khó thắng Dễ 18/18 và Khó thắng Vừa 15/18. Một ván Thủ Thành đối đầu Thủ Thành kết thúc ở lượt 126. Mẫu này chỉ dùng kiểm tra hồi quy. `v28-ai.json` giữ nguyên sáu nước chọn đầu tiên của mẫu v26. Số trạng thái tính thay đổi ở năm thế vì có thêm nhánh hợp lệ và QN hồi lệnh.

Ở v27, cả 54 ván có kết quả. Vừa thắng Dễ 18/18, Khó thắng Dễ 17/18 và Khó thắng Vừa 14/18. Hai ván Thủ Thành gặp Thủ Thành vượt 460 thao tác, kết thúc ở lượt 122 và 68. Các số này chỉ áp dụng cho hạt giống và ngân sách tính trên. Sáu thế dùng để kiểm thử mức Khó cho kết quả giống v26 nên giữ nguyên mẫu.

`v26-ai.json` ghi thứ tự, điểm và số trạng thái của sáu thế cờ từ hai phe. Cả sáu thay đổi so với v24 vì ba Vương Lệnh miễn phí, Lộ chuyển về L0, ba L1 mới và ưu tiên giữ Vua ẩn. Thử cả hai phía khi đổi màu Vua, so sánh khung hình công khai, dữ liệu máy, lệnh chờ và giao diện phản ứng. Bài thử ở `opening.test.ts`.

Giữ giới hạn kiểm tra 460 thao tác ở các cặp thông thường. Hai đội Thủ Thành có thể dùng Rút quân miễn phí liên tục qua nhiều lượt. Ghi cảnh báo khi vượt 460 và tiếp tục tối đa 1.000 thao tác riêng cho cặp này. Đây là ngưỡng dừng mô phỏng. Luật chơi không tự xử hòa.

Hai mẫu trong `tests/fixtures/` được tạo từ lõi v24 với dữ liệu giả. `v24-ai.json` giữ điểm, thứ tự nước và số trạng thái đã tính cho hai phe của từng bộ. `v24-duel.json` giữ một ván giữa phản đòn. Các mẫu này giúp phát hiện đổi hành vi ngoài ý muốn khi cập nhật lõi.

## Thử lệnh đẩy

1. Trong phòng thử, chọn **Quân nhận lệnh ở Vực**. Nhường hai lần và kiểm tra chỉ có quân Q. Hoàn tác về đợt trước, Quy Nguyên quân P đang ở Vực rồi nhường. Chỉ đúng màu P ban đầu được đẩy.
2. Chọn **Ấn cuối**. Đẩy Vua Q xuống Vực. Kiểm tra nhịp báo chọn màu phe P sau khi Vua Q về gốc. Phát lại, tải lại và đối chiếu số Ấn cùng lệnh.
3. Trên Bàn ghi, thử rơi từ cả hai phe, bằng cả cú chính và thao tác ghi chiêu. Xem lại các nút sau QN, hoàn tác và sang lượt. Ghép đội vẫn tự do gán màu.

## Thử trước khi giao

1. Mở `/` ở màn hình ngang. Kiểm tra nền tối Vân Hải, la bàn, bộ lọc, tên quân và chi tiết kỹ năng. Tải lại trang để kiểm tra cài đặt Quân sư.
2. Trong Đội hình, lưu một đội rồi quay lại Đấu máy hoặc Đấu người để chọn. Kiểm tra đúng thứ tự quân và thông tin được giữ kín.
3. Từ `/#dau-may` thử một ván trước và sau khi điều chỉnh. Kiểm tra mức Vừa mặc định, đổi độ khó, chọn màu, nhường quyền, phản ứng máy, dừng, xem lại và tiếp tục. Xác nhận VU luôn hiện và tải lại vẫn giữ mức đã chọn. Tải lại lúc đang chọn Kháng Chỉ. Không tự đánh thay quyết định của người chơi.
4. Ở khung 350 × 720 và 390 × 844 kiểm tra tám cầu, tên, Ấn, lệnh và vùng thao tác. Đổi sang PC ngang. Nếu chỉnh hiệu năng, báo thiết bị, trình duyệt, số lần đo và điều kiện đo. Kiểm tra máy thật khi có thể.
5. Dùng `/studio/` khi phát triển. Với Ấn cuối, đẩy Vua rơi rồi kiểm tra vẫn còn ván. Với QN, kiểm tra trạng thái làm mới. Thử chặn, cho qua và hoàn tác. Khi xuất thế cờ, dùng dữ liệu giả vì tệp chứa cả hai phía.

## Kiểm tra TV1

Trong Phòng thử chọn từng thế TV. Mở nhánh, kiểm tra 0 Lực, Vua lộ, còn đủ Ấn, không còn lệnh cũ và đối thủ nhận quyền. Trên điện thoại thử xác nhận, phát lại, mở bảng chiêu và đổi cách cầm máy. Trên Bàn ghi kiểm tra QN Vua sau Kháng Chỉ, hoàn tác và thử QN Tướng để so sánh. Với Cô Vương, chỉ hoàn tất VU sau khi đã ghi từng lần rơi của địch.

## Kiểm tra gói

Chạy `npm run release`. Giải nén vào thư mục trống, kiểm tra `sha256sum -c SHA256SUMS` ở Linux trước khi sửa nội dung. Chạy lại `npm ci --ignore-scripts` và `npm run build` từ thư mục vừa giải nén. So sánh dist, kể cả tệp Worker. GitHub Actions có sẵn quy trình kiểm tra khi đưa mã lên kho riêng, không tự công bố website.

Khi cập nhật máy chủ, chỉ chuyển dist sau khi kiểm tra xong. Tải URL công khai và thử mở Đấu máy. Giữ bản phát hành trước cho trường hợp cần quay lại. Nếu sau này đổi định dạng dữ liệu lưu, chuẩn bị kế hoạch đọc cả dữ liệu cũ và mới trước khi phát hành.

## Kiểm tra v31

- Kiểm tra khoảng cách giữa Thăng Vị và bộ lọc, rê chuột lên Bá Vương và mở điều kiện của hai nhánh ở chế độ sáng và tối.
- Tại 390 × 844, chọn Vạn mã, chọn hai đích, lùi, chọn lại và xác nhận. So sánh chiều cao sân khi nhắm, khi phát từng nhịp và khi trở lại quyền điều khiển. Kiểm tra tương tự ở khổ ngang 844 × 390.
- Bật và tắt Hiệu ứng nhẹ, vào lại ván, kiểm tra lựa chọn đã lưu và thử xem lại hoạt ảnh. Kiểm tra cả trạng thái quân ẩn, rơi Vực và chuyển lượt.
