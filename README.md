# Tiễn Vua · v86

[Sảnh chính](https://tien-vua.webreelworker.chatgpt.site/?v=86) · [Đấu người](https://tien-vua.webreelworker.chatgpt.site/?v=86#pvp) · [Khán đài](https://tien-vua.webreelworker.chatgpt.site/?v=86#pvp/xem/) · [Máy đấu máy](https://tien-vua.webreelworker.chatgpt.site/#may-dau-may) · [Mở bàn đấu](https://tien-vua.webreelworker.chatgpt.site/#dau-may) · [Đội hình](https://tien-vua.webreelworker.chatgpt.site/?v=86#doi-hinh)

Một trò chiến thuật giấu thân phận cho hai phe, bốn quân mỗi bên. Cùng một trang web tự xếp bàn ngang trên máy tính và dọc trên điện thoại. Quản lý đội hình trên trình duyệt rồi chọn đội để đấu máy hoặc chơi trực tuyến với bạn.

Chín màn hình và các hộp thoại dùng Vue 3 với TypeScript ở chế độ nghiêm ngặt. Đấu máy, Đấu người và Học chơi được chuẩn bị ngay khi mở game. Lõi luật, bốn AI chuyên bộ và AI linh hoạt, Worker, phòng thử, kiểm thử và lệnh phát hành đều dùng TypeScript. Python chỉ đóng gói và xác minh ZIP. Xem [bản đồ màn hình](docs/ARCHITECTURE.md) để tìm tệp cần sửa.

## Tứ Sắc · v86

[Thử ngay Nhuộm cờ → Hợp kỳ](https://tien-vua.webreelworker.chatgpt.site/?v=86#hoc-choi/hop-ky) hoặc [thử đường lên Tán Kỳ Vương](https://tien-vua.webreelworker.chatgpt.site/?v=86#hoc-choi/tan-ky). Chọn **Tứ Sắc** ở Đội hình để dùng cả bộ. Theo dõi màu ô lót dưới chân từng quân. Dùng **Thợ dệt** để ghép màu, **Kỳ vệ** để chặn chiêu, **Xạ kỳ** để nối hai đích qua màu ô đáp. **Kỳ Vương** có thể gom quân để tập kích hoặc trải đủ bốn màu để đánh nhiều cầu.

Lọc Vexillia để xem cả bốn quân và **Chưởng kỳ**. Chưởng kỳ tiếp tục thuộc pack Hợp Binh với cùng ID và bộ chiêu. Đội đã lưu giữ nguyên. [Hồ sơ thiết kế](docs/CONTENT.md#1d-tứ-sắc-và-vexillia) · [Chỉ mục chiêu](docs/SKILLS.md).

## Thay đổi trong v85

Dư chấn của Chấn Vương đẩy mỗi địch số bước bằng số địch trong hàng lúc khai. Hàng hai địch đẩy 2 bước, hàng ba địch đẩy 3 bước. Giữ điều kiện, phí và quyền chặn. Ván ghi trước v85 vẫn phát theo luật cũ. Các cảnh giới cao hơn chưa đưa vào trận.

## Thêm bộ, pack hoặc điều chỉnh chiêu

Tra [chỉ mục chiêu](docs/SKILLS.md) để đến đúng phần chọn đích và thi triển trong một tệp. [Kiến trúc](docs/ARCHITECTURE.md) mô tả cách tổ chức bộ, pack, nhánh TV và phát lại. Bản dựng kiểm tra khai báo, tham số bỏ quên và đối chiếu mã chiêu với các thẻ.

Mở [quy trình chung](docs/CONTENT.md), [nguyên tắc kế thừa bản sắc chiến thuật](docs/CONTENT.md#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật), [quy chuẩn Thăng Vị](docs/CONTENT.md#1a-sức-mạnh-thăng-vị) và [cách điều chỉnh chiêu](docs/CONTENT.md#1b-điều-chỉnh-chiêu-đã-có) để lấy mẫu cho AI, cách tạo bản nháp và danh sách kiểm tra. Chạy `npm run content:check` để rà danh mục hiện có. Mỗi lần `npm run release` đều kiểm tra nội dung trước khi đóng gói.

## Tên quân và bộ lọc xuất thân

Biệt danh là tên chính trên sân, trong Học chơi và ở các danh sách. Mở **Hồ sơ quân → Mô tả** để xem tên thật. Ví dụ Bá Vương có tên thật là Aurelius. Khi chọn Liệp Vương, Mô tả còn ghi tên dạng Aurelius Venator. Vẫn có thể tìm quân theo tên Latin.

Trong **Sổ quân** hoặc **Tra chiêu**, mở **Bộ lọc** rồi chọn **Xuất thân**. Chọn cả thế giới Aetheria, khu vực Valdoria hoặc một quốc gia. Thẻ hồ sơ quân có một câu giới thiệu riêng. Dạng Thăng Vị giữ xuất thân của Vua gốc.

Trong **Thư viện**, bộ hoặc pack có ít nhất một quân thuộc nơi đã chọn sẽ hiện đầy đủ. Trong **Đội hình**, chọn **Từng quân** để lọc từng thành viên của cả bộ lẫn pack. Khi lọc đội đã lưu, kết quả giữ mọi đội có ít nhất một quân phù hợp. Có thể tự do phối đội giữa các quốc gia.

## Vào game và chọn Cú chính

Thanh đầu game cho biết bao nhiêu phần đã sẵn sàng. Lần đầu có thể mất thêm thời gian để tải trước đồ họa SVG, phông chữ, sân đấu, các màn chơi và mã của máy. Trình duyệt có thể dùng lại các tệp còn trong bộ đệm cho lần mở sau. Nếu mạng chậm, game có thể mở sảnh trong khi tài nguyên phụ tải tiếp.

Ở Đấu máy và Đấu người, chạm quân nhận Cú chính để so sánh ô đáp. Chạm **+1**, **+2** hoặc ô trên cầu để xem lệnh kế và hậu quả nếu rơi Vực. Chạm thẻ để xem hướng dẫn, sau đó bấm **Đẩy** để xác nhận.

## Xem trước chiêu

Trong Đấu máy và Đấu người, chọn chiêu để hiện thẻ ở cạnh dưới sân. Thẻ cho biết tên, quân ra chiêu, phí và đích. Với Tách trận, chọn lần lượt quân lùi và quân bị đẩy. Với Rút quân, chọn quân rồi chọn cự ly. Chạm thẻ để đọc chi tiết, dùng **Lùi đích** để sửa hoặc **Hủy** để dừng. Chỉ **Thi triển** hoặc **Khai VU** mới gửi lệnh.

## Sảnh chính

- Chọn **Đấu người**, **Đấu máy**, **Học chơi** hoặc **Máy đấu máy**. Nếu còn ván đấu máy đang chơi, nút **Vào lại trận** ghi cả lượt hiện tại. Trên PC, nhấn Tab đến một mục trong sảnh, dùng phím mũi tên để di chuyển và Enter để chọn.
- Chạm la bàn **Bản đồ Vân Hải** hoặc nhấn **M** để đến Đội hình, Sổ quân, Thư viện, Tra chiêu và Luật chơi. Chạm vương miện để về sảnh. Chạm công trình để đến nơi, kéo để di chuyển, dùng hai ngón hoặc nút ± để thu phóng. Bấm tâm ngắm để tìm lại vị trí hiện tại. Khi dùng bàn phím, nhấn mũi tên để đi giữa các địa điểm, Enter để mở và Esc để đóng.
- **Sổ quân** có ba cách xem gồm Thẻ quân, Chiêu gốc và Bảng chiêu. Chạm phù hiệu để mở hồ sơ hoặc chọn **Tạo đội** để xếp quân đó vào đội mới. Trên màn hẹp, dùng **Bộ lọc** ở Sổ quân và Tra chiêu. Số bên cạnh cho biết còn bao nhiêu điều kiện đang áp dụng.

## Quân sư cho người mới

- Bật **Quân sư** trước khi Đấu máy, tạo hoặc vào phòng Đấu người, hoặc vào **Tùy chọn trận** trên sân. Mặc định tắt. Lựa chọn được nhớ trên trình duyệt này cho cả hai chế độ.
- Đến quyền của bạn, chạm dòng có quạt ngọc để đọc lý do đề xuất. Viền xanh ngọc chỉ quân, đích hoặc phản ứng được gợi ý. Bạn vẫn tự chọn và xác nhận nước đi như thường.
- Quân sư dùng AI Dễ, xét tác động trước mắt. Có thể bỏ sót combo, phản đòn hoặc diễn biến về sau. Người xem, ván hai máy và bài học có giao diện riêng.

## Toàn màn hình

- Bấm biểu tượng bốn góc trên thanh điều hướng, trong sảnh hoặc trên sân. Bấm lại để thu nhỏ. Trên PC có thể dùng **Esc**. Trong ván, **Tùy chọn trận** cũng có nút **Toàn màn hình** và nút âm thanh, kể cả khi màn hình hẹp.
- Nếu trình duyệt trong ứng dụng từ chối yêu cầu, mở liên kết bằng trình duyệt chính. Trên iPhone, dùng **Safari → Chia sẻ → Thêm vào Màn hình chính**, bật tùy chọn mở dưới dạng ứng dụng web nếu có rồi mở từ biểu tượng Tiễn Vua. Trên Android, chọn cài đặt hoặc thêm vào màn hình chính trong menu trình duyệt. Thanh hệ thống có thể vẫn hiện tùy thiết bị.
- Biểu tượng trên màn hình chính mở Sảnh chính. Dùng liên kết mời ban đầu để vào phòng cụ thể.

## Khán đài và biểu cảm

- Mở **Đấu người → Xem đấu** rồi nhập **mã khán giả (X)**, hoặc mở liên kết xem từ nút mặt cười. Có thể vào trước khi hai người sẵn sàng. Khán giả không chiếm ghế, không chọn nước, không biết đội hình kín, không bỏ phiếu hòa hay tái đấu. Khi hai người tái đấu, khán giả tự theo sang ván mới.
- Có thể chia sẻ mã X ngay khi tạo phòng. Chỉ người có mã K mới nhận được ghế trống. Phòng từ v60 trở về trước vẫn xem được bằng mã cũ. Nếu còn ghế, chủ phòng tải lại trang để nhận mã K riêng.
- Khán giả chỉ thấy tên của quân đang lộ. Quân Quy Nguyên ẩn lại. Khi xem lại, mỗi nhịp hiện đúng thông tin công khai ở thời điểm đó. Kết quả cuối cùng không mở thêm quân ẩn cho khán giả.
- Nút **mặt cười** trên thanh trên cùng mở 32 biểu cảm trong bốn nhóm, số khán giả, liên kết xem và tùy chọn ẩn. Chạm hình để gửi cho phòng. Mỗi người được gửi một lần trong 4 giây. Nhóm đang chọn được giữ từ sảnh vào sân.
- Trên sân, biểu cảm của bạn xuất hiện ở bảng tên phe mình và biểu cảm đối thủ ở bảng tên phe kia. Hai bên có thể hiện đồng thời. Biểu cảm của khán giả xuất hiện riêng giữa sân.
- Khán giả có thể tạm dừng và xem lại tại chỗ. Mở Tùy chọn trận để rời khán đài. Mất kết nối không làm dừng ván của hai kỳ thủ. Số người xem có thể mất đến khoảng 35 giây để cập nhật khi đóng thẻ đột ngột.

## Đấu người online

1. Vào **Đấu người** từ Sảnh chính, chọn **Tạo phòng**, nhập **Tên kỳ thủ** rồi bấm **Tạo phòng riêng**. Gửi riêng **mã kỳ thủ (K)** gồm 6 ký tự hoặc **link đấu** cho bạn đấu. Mã K được che sẵn. Chạm biểu tượng mắt để hiện. Người đầu tiên nhập mã K sẽ nhận ghế thứ hai. Mỗi người nên dùng thiết bị hoặc hồ sơ trình duyệt riêng.
2. Bạn đấu mở link đấu hoặc chọn **Nhập mã** và điền mã K. Nhập **Tên kỳ thủ** ngay tại đây rồi bấm **Vào phòng**. Hai bên cần tên từ 1 đến 20 ký tự. Tên được giữ khi nối lại và tái đấu. Mỗi bên chọn một bộ có sẵn hoặc đội đã lưu. Mở **Quản lý đội hình** để tạo hoặc sửa đội trước khi chốt. Chốt xong cả hai mới thấy danh sách nhau.
3. Hệ thống bốc P và Q. Gán màu riêng trên từng máy, chọn **Sẵn sàng**. Q chỉ cầu của P để mở màn. P đi trước. Đọc quyền trên đỉnh sân, chạm cầu để đi hoặc đáp chiêu.
4. Mở **Tùy chọn trận** để đề nghị hòa khi hết phản ứng, nhận thua hoặc rời sân mà giữ ghế. Nước mới hủy đề nghị hòa. Khi lặp thế, một người có thể yêu cầu hòa. Cả hai phải đồng ý mới đi tiếp. Tạm dừng chỉ dừng hoạt ảnh trên máy mình.
5. Khi ván kết thúc, cả hai bấm **Tái đấu** để chọn đội và bốc lại trong cùng phòng. Trong sảnh, khách bấm **Rời phòng** để trả ghế. Chủ phòng và khán giả vẫn ở lại. Chỉ chủ phòng có nút **Đóng phòng**.

### Đọc lượt trong Đấu máy và PvP

Nhìn dòng trên cùng để biết ai đang chọn nước. **Bạn · Chen chiêu** báo bạn có thể dùng chiêu trong lượt bên kia. **Bạn · Đẩy chính** báo đã đến bước đẩy. Khi bạn chọn lệnh, dòng này chuyển sang chọn đích, chọn bước hoặc xác nhận. Hủy chọn để quay về bước trước.

**Máy · Cú chính** và **Đối thủ · Cú chính** báo bên kia đang tính cú đẩy. **Đáp chiêu** báo họ đang cân nhắc cách phản ứng. Khi khai chiêu, chờ đáp hoặc thi triển, thanh dưới sân cho biết cấp, tên chiêu, người tung, mục tiêu và hiệu ứng chính. Với nhiều đích, xem màu cầu hoặc vai trò của từng quân. Chạm thanh để đọc đủ điều kiện và hiệu ứng, kể cả khi xem lại. Quân chưa lộ vẫn hiện **Quân ẩn** với đối phương.

### Quyền chủ phòng

- Khi khách tự rời trước trận, mã K và link đấu cũ hết hiệu lực ngay. Chủ phòng nhận mã K mới, giữ đội hình dưới dạng nháp và có thể mời người khác. Mã X cùng link xem vẫn dùng được. Nếu muốn giữ ghế, chọn **Về Thư viện**.
- Khi chưa có đối thủ, bấm **Đổi mã K** để thu hồi mã và link đấu cũ. Nếu đã chốt đội, bạn vẫn giữ đội đã chốt.
- Khi có đối thủ, bấm **Mời ra** rồi xác nhận tên kỳ thủ. Thao tác này thu hồi ghế, tự đổi mã K và mở lại phần chọn đội. Chủ phòng giữ đội hình dưới dạng bản nháp trên màn hình hiện tại. Ván mới bốc lại P/Q và gán màu lại sau khi hai người chốt đội.
- Có thể mời ra trước khi cả hai sẵn sàng, kể cả khi chuẩn bị tái đấu. Trong ván, không thể mời ra hay đổi mã. Mã X và khán giả vẫn giữ nguyên. Người đã bị mời ra cần mã K mới để đấu lại.

Nếu mất mạng, giữ thẻ mở để tự kết nối lại hoặc chọn **Vào lại** trên trình duyệt cũ. Thẻ đang mở giữ ghế của nó, trình duyệt lưu ghế gần nhất. Giữ dữ liệu trang và đừng chia sẻ hồ sơ trình duyệt. Cả hai mã đều không thể lấy lại ghế đã có người. Không tự xử thua khi mất kết nối. Phòng hết hạn sau 24 giờ kể từ thay đổi cuối cùng, kể cả khi vẫn mở trang.

## Cú Tiễn Vua

Khi đến lượt bạn đẩy chính và nước duy nhất là đẩy Vua đã hết Ấn xuống Vực, game mở hộp **Tiễn Vua**. Vương miện vàng báo bạn sắp thắng. Vương miện nứt trên nền đỏ báo bạn phải tự tiễn Vua. Chọn **Xem lại sân** để kiểm tra. Chạm nút ở Vực hoặc chính quân nhận lệnh để mở lại. Chỉ nút xác nhận mới thực hiện cú đẩy. Hộp này không xuất hiện khi Vua bị hạ do kỹ năng, khi xem lại hoặc khi hai máy tự đấu.

Khi máy đi nước đó, cảnh **Tiễn Vua** tự chạy trước cú rơi. Vương miện nứt trên nền đỏ báo máy tự tiễn Vua của mình. Vương miện vàng báo máy tiễn Vua đối thủ. Khi xem hai máy đấu, dòng trên ghi máy P hoặc Q đang đẩy, dòng dưới cho biết Vua thuộc phe nào. Bạn có thể tạm dừng, xem từng nhịp hoặc phát lại lượt kết thúc trong **Diễn biến**.

## Đọc bàn và xem lại trận

Chạm quân để mở bảng chiêu hoặc chạm tên để xem hồ sơ, chi phí và các nhánh Thăng Vị. Chạm tên đội để xem từng quân theo số 1–4. Bảng đội hình chỉ nối thân phận với màu, ô và Lực khi người xem đã biết quân đó. Mở **Diễn biến** để chọn lượt và xem lại các nước của hai phe. Khi kết trận, bảng kết quả hiển thị số lượt và Ấn còn lại.

## Tùy chọn trận

Mở menu ở góc trên bên trái sân để xem hai phe, Ấn và lượt. Chọn ngay ×1, ×1,6 hoặc ×2,5. Có thể bật âm và hiệu ứng nhẹ độc lập. Khi xem hai máy, có thể đổi giữa xem cả tám quân và xem thông tin công khai.

## Sân Vân Hải

Đấu máy, Đấu người, Máy đấu máy và Học chơi dùng chung sân Vân Hải. Trên điện thoại, chạm tên để xem hồ sơ và chạm mặt cầu để ra lệnh. Trên màn hình ngang từ 981 × 560 px có chuột hoặc bàn rê, rê lên cầu của quân đã biết để xem chiêu ở chân sân. Chiêu đang dùng được sáng vàng. Khi cần xác nhận hoặc phản ứng, bảng lệnh được ưu tiên.

Nút **Nhẹ** giảm hiệu ứng. Trong **Tùy chọn trận**, chọn **Đổi sang sân cổ điển** để chuyển ngay và ghi nhớ trên thiết bị. Cầu gãy với xoáy nước xanh đánh dấu quân ở Vực. Cổng đỏ có xích là quân bị Trục xuất. Khi xem trước Quy Nguyên, cầu hiển thị lại năm ô và đánh dấu ô về gốc. Hủy chọn để trở về trạng thái trước đó. Khi mở game, bốn màu cầu lần lượt sáng trong lúc tải. Chuyển cảnh vào trận tôn trọng cài đặt giảm chuyển động của hệ điều hành.

## [Học chơi trên sân](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi)

Sáu chương gồm 41 bài, từ cú đẩy đầu tiên đến những thế cờ đặc biệt. Có thể tìm theo tên quân, luật hoặc chiêu. Thử [Hai lần Vạn mã](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/van-ma-kep) ở lượt 15 và [Dẫn chấn](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/dan-chan) khi hai quân nhập hàng muộn.

Hai bài [Khác hàng, cùng màu](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/trao-co) và [Ba lá cờ hồng](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/tam-ky) dùng đủ bốn chiêu của Chưởng kỳ.

- **Xem trên sân** mở đúng bàn Đấu máy. Chọn **Phát liên tục** hoặc **Từng bước**. Có thể tạm dừng, lùi một nhịp, đổi tốc độ, phát lại và chọn bước trên thanh tiến độ. Chạm ghi chú để xem đầy đủ lời giải.
- **Tự tập** dùng cùng thế cờ và đối thủ theo kịch bản. Chạm trực tiếp vào cầu, ô đáp, đích hoặc Vực để chơi. Có thể tắt chỉ dẫn. Một nước hợp lệ khác với lời giải sẽ giữ nguyên thế cờ để thử lại.
- Tiến độ xem và thực hành lưu riêng trên trình duyệt. Chỉ tính hoàn thành thực hành sau khi làm đúng tất cả các bước. Ván Đấu máy và kho đội được giữ riêng.

## Chọn đội kín

1. Hai bên chọn độc lập một Vua và ba tướng. Chốt cả thứ tự ID rồi mới công khai đồng thời hai danh sách.
2. Bốc P/Q. P đi trước, Q chỉ một màu của P để mở màn. Trước khi chỉ màu, mỗi bên tự gán bốn màu kín.
3. **Đấu máy** mặc định chọn kín. Máy đã rút sẵn một đội trong bốn bộ chính thức hoặc các đội hợp lệ ở Kho. Chế độ **Đấu tập** giữ lựa chọn đối thủ, phe và màu tùy ý.

Thử bài [Chốt đội](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/chot-doi) trước khi chơi.

## Đội hình

- Mở **Bản đồ Vân Hải → Đội hình**. Chạm một trong bốn phù hiệu để chọn vị trí cần thay. Chạm biểu tượng sách trên thẻ quân để đọc chiêu trước khi chọn. Chọn **Tạo đội** để bắt đầu từ đầu hoặc chọn một trong bốn bộ có sẵn làm mẫu. Đặt tên, chọn một Vua và ba Tướng khác nhau rồi lưu. Tìm, sao chép, sửa tên, đổi quân và xóa đội ngay ở đây.
- Khi chuẩn bị **Đấu máy** hay **Đấu người**, dùng **Chọn đội** để chọn bộ gốc hoặc đội đã lưu. Muốn sửa, bấm **Quản lý đội hình**. Bấm **Chọn và quay lại** trên thẻ đội để nạp đội cho bên đang chọn. Nút **Quay lại** ở đầu trang giữ lựa chọn cũ. Ghế PvP được giữ trong lúc chuyển trang. Người chơi vẫn phải tự chốt.
- Đội đã lưu giữ tên và bốn ID trên cùng trình duyệt. Màu kín, Lực, Ấn, Thăng Vị và diễn biến ván được lưu riêng. Chỉ đội có đủ bốn quân đã có hiệu ứng tự động mới được dùng để đấu.
- Trong **Sổ quân**, mở hồ sơ từng quân để xem bản đồ Thăng Vị 2D. Nhãn tím **VL** và bộ lọc VL dành riêng cho Vương Lệnh của Vua gốc. **L0** giữ màu ngọc.

## Hiệu ứng nhẹ

Điện thoại và PC mặc định hiển thị đầy đủ hiệu ứng. Lựa chọn Hiệu ứng nhẹ đã lưu vẫn áp dụng khi mở trận và Học chơi. Vào Tùy chọn trận trên điện thoại hoặc dùng nút Nhẹ ở góc trên của sân trên PC để đổi. Game giữ đủ nhịp di chuyển, ra chiêu, rơi Vực và phản ứng. Tốc độ phát có nút riêng.

## Máy đấu máy

Chọn **Máy đấu máy** từ Sảnh chính, Đấu máy hoặc Tùy chọn trận. Chọn riêng cho từng phe một trong bốn bộ chính thức hoặc đội trong Kho, sau đó chọn mức Dễ, Vừa hoặc Khó. Có thể cho hai máy dùng cùng đội. **Đổi phe** hoán đổi cả đội lẫn độ khó. **Bốc đội** rút độc lập từ các đội hợp lệ và giữ mức khó từng phe.

Bấm **Bắt đầu xem**. Hai máy tự trộn màu, Q chỉ màu của P, P đi trước. Khán giả mặc định thấy cả tám quân. Trong Tùy chọn trận, chọn **Chỉ xem thông tin công khai** nếu muốn tự đoán các quân ẩn. Dùng nút tạm dừng, Từng bước, tốc độ và loa ngay trên sân. Bấm Diễn biến để xem lại nước đã đi. Thoát xem lại để trở về đúng nhịp đang phát.

Hai máy tiếp tục khi thế đầu lượt lặp lần ba, nhận hòa ở lần bốn. Sau trận, chọn **Xem tái đấu** để giữ cặp đấu và trộn lại màu. Trình duyệt giữ riêng một ván hai máy và một ván người đấu máy. Mở lại chế độ và bấm **Xem tiếp** để tiếp tục.

## Thao tác ngay trên sân

- Đọc lượt, quyền và lệnh ở đầu sân. Cầu nhận lệnh có dấu vàng ghi phe và màu. Chạm tên quân để xem hồ sơ, chạm quân cờ để mở lệnh. Bên cạnh chiêu khóa có lý do ngắn. Chạm vào chiêu để đọc điều kiện.
- Chạm ô **+1**, **+2** hoặc **Rơi** để xem ô đáp và lệnh kế trước khi đẩy. Dự báo chỉ xét cú chính và thông tin đã biết. Nút giữa Vực ghi **Nhường quyền** khi chuyển quyền, **Đẩy chính** khi khép đợt trước và **Sang lượt** khi khép đợt sau.
- Chọn các cầu sáng theo vai trò, ví dụ **1 · Lùi**, **2 · Đẩy**. Đích duy nhất được chọn sẵn. Chạm lại không bỏ chọn. **Lùi đích** sửa đích vừa chọn, **Hủy** bỏ thao tác. Khi phản ứng, xem chiêu, đích và các cách đáp hợp lệ dưới sân. Đọc cảnh báo Ấn cuối trước khi xác nhận.
- Mở **Diễn biến** rồi chạm số lượt để xem từ lượt đó. Muốn chọn một nước, chọn lượt trong danh sách rồi chạm vào nước ấy. Có thể lùi, bước tiếp, phát liên tục và thoát về ván. Nhật ký giữ 250 mục gần nhất trên trình duyệt. Chỉ những nước được ghi từ v50 mới có hoạt ảnh. Nút loa nằm cạnh tốc độ phát.
- Trên máy tính, phím 1–4 chọn cầu Vàng, Xanh nhạt, Xanh dương, Hồng. Khi cả hai phe đều chọn được cùng màu, giữ Shift để chọn phe kia. Backspace bỏ đích vừa chọn, Esc hủy. Sau khi chọn cầu cho cú chính, bấm 1 hoặc 2 để chọn khoảng đẩy.
- Chạm quân trong Vực hoặc đã trục xuất ngay trên cầu cũ để xem các hành động hợp lệ.

## Thăng Vị trong trận

**Trần thiết kế của cả Vua và Tướng là TV2.** [Bảng sức mạnh](docs/CONTENT.md#chuẩn-sức-mạnh-của-từng-quân) dùng mốc TV0 của từng quân. [Rà soát ba Vua](docs/CONTENT.md#1c-rà-soát-tv1-của-ba-vua) ghi kết quả thử 6 dạng TV1 và kết quả thay đổi Dư chấn.

**Vô Song là dạng cuối của Tướng trong thiết kế tương lai.** Mỗi Tướng trong bộ hoặc pack có một hoặc nhiều [Tướng Lộ](docs/CONTENT.md#tướng-lộ-và-nhánh-chuyên-hóa). Một đường đi từ TV0 (100%) qua TV1 (130%) và TV2 (165%) tới Vô Song (200%) là đủ. Mức 200% đã bao gồm Tuyệt Kỹ. Nhánh chuyên hóa có thể kết thúc ngay tại TV1 hoặc TV2 và không mở Tuyệt Kỹ. Muốn đổi đường phải Quy Nguyên chính Tướng đó về TV0. Các cơ chế này chưa có trong bản chơi v85.

**Thiên Đế (TV★) là dạng cuối trong thiết kế tương lai.** Mỗi Vua có ít nhất một [Đế Lộ](docs/CONTENT.md#đế-lộ-và-nhánh-chuyên-hóa) xuyên qua Vương, Thánh Vương và Thần Vương để đạt Thiên Đế trong cùng trận. Mỗi cảnh giới đi một đường TV1 → TV2, tổng cộng sáu tầng. Nhánh chuyên hóa dừng tại TV1 hoặc TV2, không tự lên bậc mới. Muốn chủ động đổi đường phải Quy Nguyên chính Vua về Vương TV0 và đi lại từ đầu. Mọi tầng Thánh Vương dùng Thánh Lệnh và Thánh Uy. Mọi tầng Thần Vương dùng Thần Lệnh và Thần Uy. Thiên Đế không dùng Lực và chỉ có **Thiên Mệnh (TM)**. Chủ quân được khai ngay khi chuyển dạng. Chiêu này nằm ngoài L0–L3, không thể bị chặn và mang lại chiến thắng khi có hiệu lực. Sáu nhánh TV1 đang chơi giữ nguyên luật bên dưới.

Chạm Vua rồi chọn **Thăng Vị** để mở cây. Chạm một huy hiệu để xem điều kiện, L0–L3 và Vương Uy. Nhánh có ổ khóa vẫn xem được. **Hiện tại** đánh dấu dạng đang chơi. Dùng **Đối chiếu** để so chiêu cùng bậc. Chỉ nút **Thăng Vị thành…** mới xác nhận đổi dạng. Vua công khai, giữ ô và Ấn, đốt hết Lực và đổi cả năm chiêu. Đối thủ nhận quyền đáp.

Chọn **Toàn cảnh 2D** (nút **2D** trên màn hẹp) rồi chạm huy hiệu. Thông tin mở bên phải trên máy tính và từ dưới lên trên điện thoại. Với quân chưa có nhánh, chọn trực tiếp L0–L3 để đọc chiêu. Bấm dấu × của bảng, chạm nền hoặc kéo thanh trên cùng của bảng xuống để đóng. **Thu gọn** trở về chế độ xem chung. Trên màn dọc, **Ẩn bản đồ** dành thêm chỗ đọc chiêu.

Kéo bản đồ bằng chuột hoặc một ngón tay. Lăn chuột, chụm hay tách hai ngón hoặc bấm −/+ trong toàn cảnh để thu phóng. Nút tâm ngắm đưa quân đang xem về giữa, nút mũi tên tròn căn vừa bản đồ. Khi bản đồ có tiêu điểm, dùng các phím mũi tên, dấu −/+ hoặc Home.

**Thoái Vị khi Hộ Giá.** Nếu còn Ấn trước lúc vượt mép, Vua tiêu 1 Ấn, về TV0 ở ô 0, vẫn lộ và **giữ nguyên Lực**. Dấu đã dùng từng bậc và quyền VU của nhánh chuyển về TV0. Khi đến quyền trong lượt mình và đủ điều kiện, có thể dùng VU gốc nếu còn quyền, lên lại nhánh cũ hoặc chọn nhánh khác. Mỗi lần Thăng Vị vẫn tiêu toàn bộ Lực. Quy Nguyên vẫn về 0 Lực và hồi kỹ năng. Hết Ấn trước khi rơi thì thua ngay. Thử cùng thế cờ qua [Đổi nhánh](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/doi-nhanh) và [Giữ Lực](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/giu-luc).

| Bộ | TV1-A | TV1-B |
| --- | --- | --- |
| Xung Phong | Liệp Vương · 2 Lực · đuổi quân dẫn đầu | Chấn Vương · 3 Lực · đánh địch cùng hàng |
| Liên Trận | Đồng Kính Vương · 2 Lực · ghép cặp ngang | Nghịch Kính Vương · 3 Lực · tạo cặp có tổng ô là 4 |
| Thủ Thành | Trấn Vương · 2 Lực · che đồng minh | Cô Vương · 1 Lực · tận dụng cầu trống khi ít Ấn |
| Tứ Sắc | Tụ Kỳ Vương · 2 Lực · Vua, một bạn và một địch cùng màu ô | Tán Kỳ Vương · 3 Lực · bốn màu ô và ít nhất hai quân ngoài gốc |

Đây là lượng Lực tối thiểu. Xem đầy đủ thế cờ trong Sổ quân. L0 sau TV là Chủ động, Ứng hoặc Chặn. Dấu đã dùng hồi khi sang lượt. Mỗi lần Thăng Vị thành công có một lượt dùng Vương Uy của nhánh mới, cần tích lại 3 Lực và đạt đúng thế.

## Lệnh đẩy từ v27

Khi hai bên đã nhường ở đợt trước cú chính, xét đúng phe và màu đang nhận lệnh. Nếu quân đó không thể đẩy, chỉ chọn trong các quân hợp lệ của phe đối diện quân đó. Nếu quân nhận lệnh đã Quy Nguyên kịp, đẩy đúng màu ban đầu.

| Cú chính | Lệnh cho lượt tới |
| --- | --- |
| Đáp trên cầu sau 1 bước | Màu ô đáp, phe người vừa đi |
| Đáp trên cầu sau 2 bước | Màu ô đáp, phe đối thủ của người vừa đi |
| Quân P rơi | Chọn màu phe Q |
| Quân Q rơi | Chọn màu phe P |

Chủ lượt vẫn luân phiên P và Q. Hộ Giá hay Quy Nguyên sau cú rơi không tạo ô đáp. Di chuyển bằng chiêu giữ nguyên lệnh.

## L0 và VL · Vương Lệnh

Bốn bộ và Hợp Binh có 20 quân, 84 ô và 87 chiêu gốc. Tám nhánh TV1 thêm 40 chiêu, tổng cộng 127 chiêu. Thám mã, Người vẽ cầu và Quân sư có cả Sân và Lộ trong L0. Phán quan chỉ có Lộ. Các tướng còn lại dùng Sân. Tra chiêu hiển thị riêng cả hai hiệu ứng khi lọc L0.

Vua ẩn ra Vương Lệnh miễn phí một lần trong lượt của phe mình. Bị Kháng Chỉ vẫn tính đã ra lệnh. QN chính Vua đưa về TV0, hồi cả Vương Lệnh và Vương Uy. Có thể ra lệnh lại khi nhận quyền trong cùng lượt. Cú chính và QN Tướng giữ nguyên dấu lệnh. Tướng dùng Sân vẫn có thể dùng Lộ nếu bị Kháng Chỉ và còn đủ điều kiện khi đến quyền. Không còn thao tác tự lật quân.

## Đấu máy

Trong **Đấu tập**, chọn trực tiếp **Xung Phong**, **Liên Trận**, **Thủ Thành** hoặc **Tứ Sắc** để gặp AI chuyên bộ. Để đổi đối thủ, bấm **Chọn từ Kho đội** dưới bốn bộ rồi **Cho máy dùng**. AI linh hoạt điều khiển cả bốn quân của bản lưu, kể cả khi bạn lưu nguyên bộ gốc. Bấm một tên quân của máy để xem chiêu. Có thể dùng chung đội với máy để thử hai cách đánh.

Mỗi bên tự xếp màu. Máy trộn màu lại mỗi trận và chỉ nhận danh sách ID công khai cùng các thân phận đã biết của bạn. Bản lưu chỉ cần 1 Vua và 3 tướng khác nhau có hiệu ứng tự động. Đổi tên, sửa hoặc xóa đội trong kho không thay đổi trận đang chơi. Đấu lại giữ cả hai đội.

Chọn **Dễ**, **Vừa** hoặc **Khó**. Mỗi bộ vẫn có cách chọn nước riêng. Dễ phù hợp để tập nối chiêu. Vừa là mức mặc định khi thiết lập ván mới. Khó xét nhiều phương án và phản ứng hơn. Chơi lại giữ nguyên độ khó. Ván v24 đang dở tiếp tục ở mức Khó.

Vương Uy là luật chung trong mọi ván. Vua trên cầu cần đúng thế và 3 Lực trong lượt mình. Người chơi chọn khi nào khai. Quy Nguyên chính Vua sẽ cấp lại quyền dùng Vương Uy, với Lực về 0. Xem thêm ở Luật chơi.

## Gửi cho AI tiếp theo

Giữ nguyên ZIP và gửi kèm yêu cầu muốn sửa. Có thể dùng câu sau.

> Đọc AGENTS.md và README.md trước. Nếu thêm bộ, pack, quân hoặc chiêu, làm theo docs/CONTENT.md. Hãy làm tiếp từ mã nguồn Tiễn Vua trong ZIP, giữ luật và ván lưu hiện có. Thay đổi mình muốn là … Hãy tự kiểm thử trên màn hình dọc và ngang, trả lại ZIP dự án mới và cập nhật web khi có quyền triển khai.

Ngoài Đấu người, ván đấu, đội hình đang xếp và màu bí mật được giữ theo trình duyệt. Dùng cùng đường dẫn trên hai thiết bị không tự chuyển ván. Mã gửi cho đối thủ chỉ chuyển đội hình theo ID. JSON ở mục Dữ liệu dùng cho nội dung bộ quân và pack.

## Chạy dự án

Dùng Node.js 24 với npm và Python 3.12 cho bước đóng gói. Vite đọc cấu hình từ `vite.config.mts`. Không cần tài khoản, khóa API hay cơ sở dữ liệu để chạy tại máy.

```sh
npm ci --ignore-scripts
npm run dev
```

Mở địa chỉ Vite in ra. Các đường dẫn chính là `/`, `/#dau-may`, `/#pvp` và `/studio/`. Phòng thử dành cho người phát triển dùng dữ liệu giả lập và không có trong bản web công khai.

| Lệnh | Kết quả |
| --- | --- |
| `npm run format` | Định dạng các tệp Vue, TypeScript và cấu hình Vite |
| `npm run typecheck` | Kiểm tra kiểu trong cả mã và mẫu Vue |
| `npm run test:unit` | Vitest kiểm tra giao diện, mã đội, lưu ván, luật, máy và phòng thử |
| `npm run test:game` | Kiểm tra chuyển trạng thái, chiêu, thông tin bí mật và AI |
| `npm run league:vault` | Kiểm tra một quyết định mỗi mức cho 2.240 đội từ 20 quân, xen kẽ hai phe |
| `npm run league:levels` | Chạy 54 ván có đổi bên để so sánh ba mức khó với cách xếp màu cố định |
| `npm run content -- check` | Thống kê quân, nhánh, quốc gia và chiêu theo từng bộ hoặc pack, kiểm tra hồ sơ và danh sách chiến thuật |
| `npm run content:check` | Rà dữ liệu, mã xử lý chiêu và các kiểm thử tích hợp nội dung |
| `npm run skills` | Đối chiếu dữ liệu với mã xử lý, sinh lại [chỉ mục chiêu](docs/SKILLS.md) |
| `npm run build` | Dựng giao diện trong `.build/web` và Worker trong `dist/server` |
| `npm run build:studio` | Dựng phòng thử riêng tại `.build/studio/` |
| `npm run verify` | Kiểm tra kiểu, dữ liệu, hai nhóm kiểm thử và cả hai bản dựng |
| `npm run release` | Chạy verify rồi tạo ZIP dự án có SHA256SUMS trong `artifacts/` |

## Triển khai và kiểm thử phòng

- Khi phát triển, `npm run dev` khởi tạo SQLite trong bộ nhớ với các lệnh SQL ở `drizzle/`. Dùng hai hồ sơ trình duyệt để thử PvP. Dừng Vite sẽ xóa các phòng thử.
- Bản công khai dùng một Cloudflare Worker. Điểm vào là `dist/server/index.js` dạng module ES, chứa cả giao diện và API. Gắn cơ sở dữ liệu D1 tên `DB`, chạy các tệp `drizzle/*.sql` theo thứ tự và phục vụ qua HTTPS ở gốc tên miền. Dùng chung nguồn cho ứng dụng và `POST /api/pvp`. Không cho bộ nhớ đệm lưu phản hồi trận.
- ZIP có thêm giao diện trong `dist/client/` để thử riêng các chế độ cục bộ qua máy chủ HTTP tĩnh. PvP cần Worker và D1 hoặc môi trường Vite ở trên. Bản bàn giao không kèm dữ liệu phòng, khóa hay quyền quản trị.
- Giữ tên miền và đường dẫn khi thay phiên bản để giữ Kho đội, tùy chọn và ván cục bộ. Đọc [kiến trúc](docs/ARCHITECTURE.md) và [kiểm thử](docs/QA.md) trước khi phát hành.
