# Tiễn Vua · v49

[Mở bàn đấu](https://tien-vua.webreelworker.chatgpt.site/#dau-may) · [Thư viện và Ghép đội](https://tien-vua.webreelworker.chatgpt.site/)

Một trò chiến thuật giấu thân phận cho hai phe, bốn quân mỗi bên. Cùng một trang web tự xếp bàn ngang trên máy tính và dọc trên điện thoại. Chơi với máy hoặc dùng Ghép đội để ghi lại ván đang chơi trong Petit Planet.

Tám màn hình và các hộp thoại dùng Vue 3 với TypeScript ở chế độ nghiêm ngặt. Đấu máy và Học chơi tải theo nhu cầu. Lõi luật, ba AI chuyên bộ và AI linh hoạt, Worker, phòng thử, kiểm thử và lệnh phát hành đều dùng TypeScript. Python chỉ đóng gói và xác minh ZIP. Xem [bản đồ màn hình](docs/ARCHITECTURE.md) để tìm tệp cần sửa.

Trên điện thoại, chạm **Thêm** để vào Sổ quân, Tra chiêu, Bàn ghi hoặc Luật chơi.

## [Học chơi trên sân](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi)

Sáu chương gồm 41 bài, từ cú đẩy đầu tiên đến những thế cờ đặc biệt. Có thể tìm theo tên quân, luật hoặc chiêu. Thử [Hai lần Vạn mã](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/van-ma-kep) ở lượt 15 và [Dẫn chấn](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/dan-chan) khi hai quân nhập hàng muộn.

Hai bài [Khác hàng, cùng màu](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/trao-co) và [Ba lá cờ hồng](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/tam-ky) dùng đủ bốn chiêu của Chưởng kỳ.

- **Xem trên sân** mở đúng bàn Đấu máy. Chọn **Phát liên tục** hoặc **Từng bước**. Có thể tạm dừng, lùi một nhịp, đổi tốc độ, phát lại và chọn bước trên thanh tiến độ. Chạm ghi chú để xem đầy đủ lời giải.
- **Tự tập** dùng cùng thế cờ và đối thủ theo kịch bản. Chạm trực tiếp vào cầu, ô đáp, đích hoặc Vực để chơi. Có thể tắt chỉ dẫn. Một nước hợp lệ khác với lời giải sẽ giữ nguyên thế cờ để thử lại.
- Tiến độ xem và thực hành lưu riêng trên trình duyệt. Chỉ tính hoàn thành thực hành sau khi làm đúng tất cả các bước. Ván Đấu máy, Bàn ghi và Kho đội được giữ riêng.

## Chọn đội kín

1. Hai bên chọn độc lập một Vua và ba tướng. Chốt cả thứ tự ID rồi mới công khai đồng thời hai danh sách.
2. Bốc P/Q. P đi trước, Q chỉ một màu của P để mở màn. Trước khi chỉ màu, mỗi bên tự gán bốn màu kín.
3. **Đấu máy** mặc định chọn kín. Máy đã rút sẵn một đội trong ba bộ gốc hoặc các đội hợp lệ ở Kho. Chế độ **Đấu tập** giữ lựa chọn đối thủ, phe và màu tùy ý.
4. Trong **Bàn ghi** hoặc **Ghép đội**, bấm **Chọn đội kín** để chuyền máy hoặc nhập riêng từng mã cho chủ trò. Mã cũ cho biết danh sách, phe ghi trên mã chưa quyết định lượt. Sau khi bốc, chọn vai người ghi và gán màu hoặc giữ màu sau vách trên đảo. Tính năng dùng chung một thiết bị, không đồng bộ trực tuyến. Trên máy chủ trò, chỉ người ghi nên giữ máy khi cả hai bảng màu đã lưu.

Thử bài [Chốt đội](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/chot-doi) trước khi chơi. Muốn ghi trận đã xếp sẵn, dùng **Bắt đầu ván** trong Ghép đội.

## Kho đội

Mở **Kho đội** trong Ghép đội hoặc Đấu máy. Bấm **Tạo đội**, đặt tên rồi chọn Vua và ba tướng. Có thể mở thẻ **Đội hình** để bắt đầu từ một bộ có sẵn. Nhân bản một đội để thử cách phối quân khác. Chọn **Sửa** để đổi tên hoặc đổi quân. Kho cho phép hai bản có tên khác nhau giữ cùng bốn ID.

- Trong Ghép đội, **Xếp P** hoặc **Xếp Q** nạp đúng bốn vị trí đã lưu. Chỉnh sửa một đội trong kho không thay đổi ghi chú đang dùng.
- Trong Đấu máy, chọn **Dùng đội này** trước khi vào trận. Đội có quân chưa được lập trình hiệu ứng vẫn có thể quản lý trong kho và sử dụng ở Ghép đội.
- Dùng nút sao để lưu nhanh ở màn hình xếp thử, từng phe, trước trận hoặc trong Tùy chọn trận. Lưu bản xếp thử và Áp dụng là hai thao tác độc lập.
- Kho lưu tên và thứ tự ID gốc trên cùng trình duyệt, cùng địa chỉ web. Màu, Lực, Ấn, nhánh Thăng Vị và diễn biến ván nằm ngoài bản lưu. Xóa dữ liệu trang cũng xóa kho. Để mang một đội sang thiết bị khác, dùng mã P hoặc Q của Ghép đội rồi lưu lại.

## Xếp đội

Mở **Xếp đội** ở phe P hoặc Q trong Ghép đội, hoặc ở mục Đội của bạn trước trận Đấu máy. Chọn thẻ đội để xem trước cả bốn ID. Ở thẻ Pack, chọn một trong bốn bộ ba Hợp Binh theo tên tướng dự bị. Vua vẫn giữ đúng vị trí. Mã đội có Chưởng kỳ dài 4 ký tự, các mã 3 ký tự cũ vẫn giữ nguyên. Chạm một ID để thay riêng quân đó. Nếu tướng đã có trong đội, hai tướng đổi chỗ.

Tìm không dấu theo tên quân, mã, sở trường, bộ, chiêu hoặc nhánh Thăng Vị. Bấm hình quyển sách cạnh quân để đọc chiêu. Ví dụ, chọn ô Vua rồi tìm “thien bang dia liet” để mở đúng Vương Uy của Chấn Vương. Khi ghép vào đội, Vua vẫn ở dạng gốc.

Dùng mũi tên cong để hoàn tác từng bước. **Áp dụng** chốt đội, còn nút đóng hủy toàn bộ bản xếp thử. Đấu máy nhận đội đã lưu và đội P, Q có đủ hiệu ứng. Thay đổi trong Đấu máy chỉ áp dụng cho cấu hình ván mới.

## Hiệu ứng nhẹ

Trên màn hình rộng tối đa 980 px, Hiệu ứng nhẹ mặc định bật khi chưa có lựa chọn đã lưu. Vào Tùy chọn trận trên điện thoại hoặc dùng nút Nhẹ ở góc trên của sân trên PC để đổi. Game giữ đủ nhịp di chuyển, ra chiêu, rơi Vực và phản ứng. Tốc độ phát có nút riêng.

## Thao tác ngay trên sân

- Chạm bảng tên ở đầu cầu để xem hồ sơ và các nhánh Thăng Vị, kể cả khi quân đang sáng. Đóng hồ sơ để tiếp tục nước đang chọn. Bảng tên của quân địch chưa lộ chỉ mở đội hình công khai.
- Chạm quân cờ hoặc mặt cầu để mở lệnh hoặc chọn đích. Chạm biểu tượng khóa để xem điều kiện. Chạm lại quân hoặc dấu × để đóng bảng lệnh.
- Chạm chiêu, chọn các cầu sáng theo hướng dẫn rồi xác nhận. Số trên cầu ghi thứ tự chọn. Với một số chiêu, thứ tự quyết định ai lùi và ai bị đẩy. Dấu ngắm vàng chỉ ô dự kiến nếu chiêu thành công. Bấm **Lùi** để sửa đích hoặc **×** để hủy.
- Đẩy chính bằng cách chạm ô **+1**, **+2** hoặc **Rơi**. Đọc lệnh kế trước khi xác nhận. Chạm tên chiêu của máy đang chờ để xem hiệu ứng và cân nhắc Kháng Chỉ.
- Trên máy tính, phím 1–4 chọn cầu Vàng, Xanh nhạt, Xanh dương, Hồng. Khi cả hai phe đều chọn được cùng màu, giữ Shift để chọn phe kia. Backspace bỏ đích vừa chọn, Esc hủy. Sau khi chọn cầu cho cú chính, bấm 1 hoặc 2 để chọn khoảng đẩy.
- Chạm Nhường giữa Vực để chuyển quyền. Khi máy ra chiêu, chạm quân sáng nếu muốn phản đòn hoặc chọn Kháng Chỉ hay Cho qua tại Vực. Chạm quân trong Vực hoặc đã trục xuất ngay trên cầu cũ để xem các hành động hợp lệ.

## Thăng Vị trong trận

**TV★ đang ở giai đoạn ý tưởng.** TV★ không dùng Lực và chỉ có **Thiên Mệnh (TM)**. Chủ quân được khai ngay khi chuyển dạng. Chiêu này nằm ngoài L0–L3, không thể bị chặn và mang lại chiến thắng khi có hiệu lực. Sáu nhánh TV1 đang chơi giữ nguyên luật bên dưới.

Chạm Vua rồi **Thăng Vị**. Nếu đã đủ điều kiện, chọn nhánh sáng và xác nhận ngay cạnh Vua. Chạm **Xem hai nhánh** để đọc chi tiết. Dùng **Đối chiếu** để so cùng bậc giữa ba dạng. Khi đủ điều kiện trong lượt mình, mở **Thăng Vị** và xác nhận trước hoặc sau cú chính. Vua công khai, giữ ô và Ấn, đốt hết Lực và đổi cả năm chiêu. Đối thủ nhận quyền đáp.

**Thoái Vị khi Hộ Giá.** Nếu còn Ấn trước lúc vượt mép, Vua tiêu 1 Ấn, về TV0 ở ô 0, vẫn lộ và **giữ nguyên Lực**. Dấu đã dùng từng bậc và quyền VU của nhánh chuyển về TV0. Khi đến quyền trong lượt mình và đủ điều kiện, có thể dùng VU gốc nếu còn quyền, lên lại nhánh cũ hoặc chọn nhánh khác. Mỗi lần Thăng Vị vẫn tiêu toàn bộ Lực. Quy Nguyên vẫn về 0 Lực và hồi kỹ năng. Hết Ấn trước khi rơi thì thua ngay. Thử cùng thế cờ qua [Đổi nhánh](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/doi-nhanh) và [Giữ Lực](https://tien-vua.webreelworker.chatgpt.site/#hoc-choi/giu-luc).

| Bộ | TV1-A | TV1-B |
| --- | --- | --- |
| Xung Phong | Liệp Vương · 2 Lực · đuổi quân dẫn đầu | Chấn Vương · 3 Lực · đánh địch cùng hàng |
| Liên Trận | Đồng Kính Vương · 2 Lực · ghép cặp ngang | Nghịch Kính Vương · 3 Lực · tạo cặp có tổng ô là 4 |
| Thủ Thành | Trấn Vương · 2 Lực · che đồng minh | Cô Vương · 1 Lực · tận dụng cầu trống khi ít Ấn |

Đây là lượng Lực tối thiểu. Xem đầy đủ thế cờ trong Sổ quân. L0 sau TV là Chủ động, Ứng hoặc Chặn. Dấu đã dùng hồi khi sang lượt. Mỗi lần Thăng Vị thành công có một lượt dùng Vương Uy của nhánh mới, cần tích lại 3 Lực và đạt đúng thế.

Trong Bàn ghi, chọn **Thăng Vị** ở phe đến lượt, chọn màu Vua và xác nhận. Bàn ghi giữ ID gốc, tự xử lý phí, trạng thái lộ, chiêu và hồi chiêu. Hai người ghi tay hiệu ứng lên các cầu. Ghép đội và mã chia sẻ chỉ dùng dạng gốc.

## Lệnh đẩy từ v27

Khi hai bên đã nhường ở đợt trước cú chính, xét đúng phe và màu đang nhận lệnh. Nếu quân đó không thể đẩy, chỉ chọn trong các quân hợp lệ của phe đối diện quân đó. Nếu quân nhận lệnh đã Quy Nguyên kịp, đẩy đúng màu ban đầu.

| Cú chính | Lệnh cho lượt tới |
| --- | --- |
| Đáp trên cầu sau 1 bước | Màu ô đáp, phe người vừa đi |
| Đáp trên cầu sau 2 bước | Màu ô đáp, phe đối thủ của người vừa đi |
| Quân P rơi | Chọn màu phe Q |
| Quân Q rơi | Chọn màu phe P |

Chủ lượt vẫn luân phiên P và Q. Hộ Giá hay Quy Nguyên sau cú rơi không tạo ô đáp. Di chuyển bằng chiêu giữ nguyên lệnh. Trong Bàn ghi, ghi xong đợt chiêu rồi dùng nút **Đẩy chính**. Phần Ghép đội vẫn cho chỉnh tay tự do.

## L0 và Vương Lệnh

Ba bộ gốc và Hợp Binh có 16 quân, 67 ô và 70 chiêu gốc. Sáu nhánh TV1 thêm 30 chiêu, tổng cộng 100 chiêu. Thám mã, Người vẽ cầu và Quân sư có cả Sân và Lộ trong L0. Phán quan chỉ có Lộ. Các tướng còn lại dùng Sân. Tra chiêu hiển thị riêng cả hai hiệu ứng khi lọc L0.

Vua ẩn ra Vương Lệnh miễn phí một lần trong lượt của phe mình. Bị Kháng Chỉ vẫn tính đã ra lệnh. QN chính Vua đưa về TV0, hồi cả Vương Lệnh và Vương Uy. Có thể ra lệnh lại khi nhận quyền trong cùng lượt. Cú chính và QN Tướng giữ nguyên dấu lệnh. Tướng dùng Sân vẫn có thể dùng Lộ nếu bị Kháng Chỉ và còn đủ điều kiện khi đến quyền. Không còn thao tác tự lật quân.

## Đấu máy

Trong **Đấu tập**, chọn trực tiếp **Xung Phong**, **Liên Trận** hoặc **Thủ Thành** để gặp AI chuyên bộ. Để đổi đối thủ, bấm **Chọn từ Kho đội** dưới ba bộ rồi **Cho máy dùng**. AI linh hoạt điều khiển cả bốn quân của bản lưu, kể cả khi bạn lưu nguyên bộ gốc. Bấm một tên quân của máy để xem chiêu. Có thể dùng chung đội với máy để thử hai cách đánh.

Mỗi bên tự xếp màu. Máy trộn màu lại mỗi trận và chỉ nhận danh sách ID công khai cùng các thân phận đã biết của bạn. Bản lưu chỉ cần 1 Vua và 3 tướng khác nhau có hiệu ứng tự động. Đổi tên, sửa hoặc xóa đội trong kho không thay đổi trận đang chơi. Đấu lại giữ cả hai đội.

Chọn **Dễ**, **Vừa** hoặc **Khó**. Mỗi bộ vẫn có cách chọn nước riêng. Dễ phù hợp để tập nối chiêu. Vừa là mức mặc định khi thiết lập ván mới. Khó xét nhiều phương án và phản ứng hơn. Chơi lại giữ nguyên độ khó. Ván v24 đang dở tiếp tục ở mức Khó.

Vương Uy là luật chung trong mọi ván. Vua trên cầu cần đúng thế và 3 Lực trong lượt mình. Người chơi chọn khi nào khai. Quy Nguyên chính Vua sẽ cấp lại quyền dùng Vương Uy, với Lực về 0. Xem thêm ở Luật chơi.

## Gửi cho AI tiếp theo

Giữ nguyên ZIP và gửi kèm yêu cầu muốn sửa. Có thể dùng câu sau.

> Đọc AGENTS.md và README.md trước. Hãy làm tiếp từ mã nguồn Tiễn Vua trong ZIP, giữ luật và ván lưu hiện có. Thay đổi mình muốn là … Hãy tự kiểm thử trên màn hình dọc và ngang, trả lại ZIP dự án mới và cập nhật web khi có quyền triển khai.

Ván đấu, đội hình đang xếp và màu bí mật được giữ theo trình duyệt. Dùng cùng đường dẫn trên hai thiết bị không tự chuyển ván. Mã gửi cho đối thủ chỉ chuyển đội hình theo ID. JSON ở mục Dữ liệu dùng cho nội dung bộ quân và pack.

## Chạy dự án

Dùng Node.js 24 với npm và Python 3.12 cho bước đóng gói. Vite đọc cấu hình từ `vite.config.mts`. Không cần tài khoản, khóa API hay cơ sở dữ liệu để chạy tại máy.

```sh
npm ci --ignore-scripts
npm run dev
```

Mở địa chỉ Vite in ra. Các đường dẫn chính là `/`, `/#dau-may` và `/studio/`. Phòng thử dành cho người phát triển dùng dữ liệu giả lập và không có trong bản web công khai.

| Lệnh | Kết quả |
| --- | --- |
| `npm run format` | Định dạng các tệp Vue, TypeScript và cấu hình Vite |
| `npm run typecheck` | Kiểm tra kiểu trong cả mã và mẫu Vue |
| `npm run test:unit` | Vitest kiểm tra giao diện, mã đội, lưu ván, luật, máy và phòng thử |
| `npm run test:game` | Kiểm tra chuyển trạng thái, chiêu, thông tin bí mật và AI |
| `npm run league:vault` | Kiểm tra một quyết định mỗi mức cho 858 đội từ 16 quân, xen kẽ hai phe |
| `npm run league:levels` | Chạy 54 ván có đổi bên để so sánh ba mức khó với cách xếp màu cố định |
| `npm run skills` | Đối chiếu dữ liệu với mã xử lý, sinh lại [chỉ mục chiêu](docs/SKILLS.md) |
| `npm run build` | Sinh web hoàn chỉnh trong `dist/` |
| `npm run build:studio` | Dựng phòng thử riêng tại `.build/studio/` |
| `npm run verify` | Kiểm tra kiểu, dữ liệu, hai nhóm kiểm thử và cả hai bản dựng |
| `npm run release` | Chạy verify rồi tạo ZIP dự án có SHA256SUMS trong `artifacts/` |

## Đưa lên web

Bản ZIP đã có sẵn `dist/`. Có thể thử ngay bằng `python3 -m http.server 4173 --bind 127.0.0.1 --directory dist`. Mở `http://127.0.0.1:4173/`. Tệp `index.html` là điểm vào ứng dụng, cần máy chủ HTTP phục vụ cả thư mục.

Đối với máy chủ tĩnh, dùng `npm ci --ignore-scripts` rồi `npm run build` và chọn thư mục công bố `dist`. Triển khai trọn thư mục trong một lần. Dùng HTTPS, cho phép tải JavaScript module và Web Worker cùng nguồn. Giữ ổn định tên miền và đường dẫn gốc nếu muốn đọc lại dữ liệu đã lưu. Cho phép tải lại index khi đổi phiên bản. Các tệp có tên chứa hash trong `assets/` có thể lưu đệm lâu.

Bản bàn giao có mã nguồn và bản dựng, không kèm thông tin đăng nhập hoặc quyền sửa máy chủ cũ. Chỉ đưa nội dung `dist/` lên web. Xem [kiến trúc](docs/ARCHITECTURE.md), [quy trình kiểm tra](docs/QA.md), [thay đổi](CHANGELOG.md) và [giấy phép thành phần](public/THIRD-PARTY.txt).
