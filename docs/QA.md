# Kiểm tra và phát hành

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
- Vào Học chơi và Đấu máy, kiểm tra không có thanh che sân. Máy tính vẫn có 8 mục trực tiếp.

## Học chơi v43

- Mở #hoc-choi và thử cả ánh sáng lẫn tối. Kiểm tra tìm kiếm không dấu, đổi chương, quay về, tải lại sau khi tập dở. Theo dõi riêng số bài xem và số bài tập xong.
- Bài Bốn cầu, một Vua kiểm tra góc Q, nhường và đẩy của P. Bài 5 kiểm tra +2 Rơi ở Vực, Ấn cuối và ô 4. Lùi từng nhịp, đổi tốc độ, tạm dừng và mở ghi chú giữa lúc phát.
- Tự tập, chọn sai, tắt chỉ dẫn, chọn lại. Kiểm tra Kháng Chỉ, trao Lực, Quy Nguyên, chọn kín và hai cách dùng Lực sau Thoái Vị.
- Vào và rời bài khi đang chạy. Mở lại ván máy, Kho đội, Ghép đội và Bàn ghi. Kiểm tra không có đồng hồ, hiệu ứng hay thay đổi dữ liệu ván từ bài học.

## Mép trên Đấu máy v42

- Dùng khung dọc 320 × 568, 390 × 844 và 480 × 1150, xoay ngang 844 × 390. Mở Đấu máy từ thanh điều hướng, từ liên kết trực tiếp và từ một ván đang lưu.
- Ở màn chọn đội chỉ có một thanh tiêu đề riêng. Trong trận, đo mép trên của `.dv-board` ở 0 px. Thử đội tên dài, kiểm tra Ấn và mức khó nằm gọn trên một hàng. Mở Tùy chọn trận, chọn Ván mới, Trở lại trận và Rời sân. Thanh điều hướng phải trở lại khi rời Đấu máy.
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

- Thử cả sáu nhánh. Đẩy Vua từ ô 3 thêm hai bước với 1 Ấn còn lại. Dự báo TV0 và số Lực giữ lại phải xuất hiện trước khi xác nhận. Khi phát lại, kiểm tra lần lượt nhịp rơi, tiêu Ấn và thoái vị. Vua về ô 0, vẫn lộ, giữ nguyên Lực và dấu đã dùng theo bậc. Kiểm tra VU đã dùng và chưa dùng.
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
| match.test.ts | Tải lại giữa nước đi, phát lại, ván tự động từ hai phe với ba chiến thuật qua nhánh dự phòng |
| orders.test.ts | 32 trường hợp rơi, đích không hợp lệ, Quy Nguyên hai thời điểm, Hộ Giá, kỹ năng, AI ba cấp, nút Bàn ghi và di chuyển ván cũ |
| engine.test.ts | Thế cờ cố định, thứ tự hành động, Ấn, hồi chiêu và góc nhìn của máy |
| worker.test.ts | Khởi tạo bộ xử lý, dùng lại dữ liệu và trả đúng lượt tính |
| strength.test.ts | So sánh xếp hạng v28, ba mức khó, dữ liệu ẩn, Worker và kiểu hành động |
| promotion.test.ts | Điều kiện, chuyển dạng, 30 chiêu, VU, Hộ Giá, QN, lưu ván và hoàn tác |
| studio.test.ts | Thao tác trong phòng thử |

`tests/mobile-coverage.ts` gọi trực tiếp engine và AI với hạt giống cố định. Bài thử kiểm tra chuyển trạng thái và độ phủ mã chiêu. Dùng `npm run league` riêng khi nghiên cứu AI. Số lượt mô phỏng không chứng minh cân bằng thi đấu. Cần dùng trình duyệt để kiểm tra hiển thị và Worker thực.

## Tái hiện so sánh độ khó

Chạy `npm run league:levels` để so sánh từng cặp độ khó. Dùng hạt giống 9993, chín cặp bộ theo thứ tự P/Q và hai cách gán mức khó trên cùng bàn cho mỗi cặp. Mỗi ván kết thúc khi có người thắng. Ngưỡng kiểm tra cho từng cặp được mô tả bên dưới. Số liệu in ra theo thứ tự `levels`, số trận thắng theo từng bộ nằm trong `byDeck` theo thứ tự XP, LT, TC. Đây là mô phỏng máy với máy ở ngân sách chuẩn.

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

1. Mở `/` ở màn hình ngang. Kiểm tra giao diện sáng, tối, menu, lọc, tên quân và xem chi tiết kỹ năng. Tải lại trang để kiểm tra lưu lựa chọn.
2. Trong Ghép đội, đổi ID, màu, Lực và Ấn. Gửi mã P và Q cho phiên khác. Kiểm tra đúng phe, thứ tự, không lộ màu. Chủ trò nhận cả hai mã. Theo dõi màu quan sát mà không cần bắt đầu ván.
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
