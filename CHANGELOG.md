# Lịch sử phát hành

## Hạ tầng v86 · 30/12/2026

- Phát triển tại máy với Vite và D1 thật `tien-vua-dev`. Giữ chế độ SQLite tạm để chạy ngoại tuyến. Giữ nguyên luật chơi và định dạng ván lưu.
- Giao diện công khai ở [tien-vua.vercel.app](https://tien-vua.vercel.app/). Vercel chuyển tiếp API Đấu người sang Cloudflare Worker với D1 riêng `tien-vua-pvp`. Chuyển tên miền không tự mang theo Kho đội và ván cục bộ.
- Push `main` tự cập nhật Vercel và chạy GitHub Actions để kiểm thử, áp dụng SQL và triển khai Worker. [Hướng dẫn cập nhật](README.md#cập-nhật-bản-công-khai).

## 86.0.0 · 30/12/2026

- Thêm bộ **Tứ Sắc** của Vexillia, Valdoria, Aetheria. Kỳ Vương, Thợ dệt, Xạ kỳ, Kỳ vệ dùng màu ô dưới chân để phối hợp. Hai nhánh TV1 là Tụ Kỳ Vương và Tán Kỳ Vương. Thêm 27 chiêu.
- Chưởng kỳ chuyển quốc tịch sang Vexillia. Giữ nguyên mã HB1-CK, pack Hợp Binh, hiệu ứng và các đội đã lưu.
- Thêm phù hiệu và nền SVG, hai bài Hợp kỳ và Dệt đủ bốn màu, chọn đích Liên tiễn, lọc quốc gia, chiến thuật máy chuyên bộ và đội ghép. Đồng bộ luật máy chủ, đấu tập, Đấu người và phòng thử.
- Giữ định dạng 41.184 mã ngắn cũ. Các đội có quân Tứ Sắc sử dụng mã dài. Các tầng sau TV1 và Tướng Lộ chỉ có trong tài liệu thiết kế.

## 85.0.0 · 30/12/2026

- Tài liệu thiết kế bổ sung nguyên tắc kế thừa bản sắc chiến thuật cho bộ, pack, cây Thăng Vị và chỉnh chiêu. Thêm bài thử nhận diện khi che tên và hình vào phiếu kiểm tra. Mục này không thay đổi game.

- Giảm đúng 1 bước đẩy của Dư chấn, XP-B:3. Mỗi địch bị đẩy bằng số địch trong hàng lúc khai. Giữ phí 2, ngưỡng 3, quyền chặn và chuỗi Tách trận → Dẫn chấn → Dư chấn.
- Chia 100 mã chiêu vào bảy bảng. Tập trung chọn đích và hiệu ứng theo mã, chuẩn bị các ô chiêu khi tạo bộ luật, kiểm tra tự động và liên kết từ chỉ mục tới mã nguồn. Đấu máy, Quân sư, PvP và dự báo dùng chung luật.
- Lưu phiên bản cho bản ghi cục bộ và diễn biến PvP. Giữ công thức cũ khi phát lại. Dọn phông và SVG không dùng, kiểm tra mã thừa bằng TypeScript, đồng bộ liên kết mời theo phiên bản.
- Giữ nguyên các tầng TV mới ở tài liệu.

## 84.0.0 · 30/12/2026

- Chốt trần TV2 cho Vua và Tướng trong quy trình bộ và pack. Đế Lộ có sáu tầng, Tướng Lộ có hai tầng. Cập nhật ngân sách, điểm dừng chuyên hóa và ca kiểm tra thiết kế. Mục 1C rà 30 chiêu của sáu dạng TV1, có thử phương án cho Chấn Vương. Bản chơi giữ nguyên.

- Khôi phục biệt danh của 16 quân và 6 nhánh làm tên chính. Chỉ tab Mô tả hiện tên thật và tên Latin của dạng. Vẫn tìm được bằng tên Latin. Giữ ID, tên kỳ thủ, mã đội và luật cũ.
- Ghi chuẩn sức mạnh, Đế Lộ, nhánh chuyên hóa và cách Quy Nguyên về Vương TV0 để đổi đường. Tài liệu dùng Thánh Lệnh và Thánh Uy ở Thánh Vương, Thần Lệnh và Thần Uy ở Thần Vương. Dạng cuối là Thiên Đế, chiêu duy nhất là Thiên Mệnh. Chưa triển khai các cảnh giới mới vào game.
- Ghi Tướng Lộ và các nhánh chuyên hóa cho cả bộ lẫn pack. Mốc Vô Song 200% bao gồm Tuyệt Kỹ. Thay đổi này chỉ nằm trong tài liệu.
- Thêm quy trình điều chỉnh chiêu, phiếu so sánh trước và sau, kiểm tra chuỗi phản ứng, ván cũ và hoàn tác. Ví dụ thử phí Bám đuôi chỉ nằm trong tài liệu.

## 83.0.0 · 30/12/2026

- Thêm hướng dẫn tiếp quản theo từng bước trong docs/CONTENT.md, mẫu tạo bộ và pack, xem trước và nhập dữ liệu một lần. Rà mã chiêu, hồ sơ, xuất thân, AI, mã đội, Thăng Vị, máy và PvP khi phát hành.
- Gom nét SVG, tiểu sử và lời nhắc điều kiện theo ID. Đấu máy dùng cùng danh mục chính thức với máy chủ. Hộp xem chiêu nhận mọi pack. Bộ lọc nhánh và Phòng thử lấy thông tin từ dữ liệu.
- Mở rộng kiểm thử theo danh mục. Giữ nguyên 16 quân gốc, 6 nhánh, 100 chiêu, luật, mã đội và ván lưu.

## 82.0.0 · 30/12/2026

- Sửa lỗi chữ Đối chiếu bị ép vào cột 68 px. Điều kiện và hiệu ứng đều sử dụng trọn chiều ngang của thẻ.
- Thiết kế lại ba nút trong Mô tả với bầu trời, dãy núi và thành trì bằng SVG. Giữ khoảng trống giữa hình và chữ.
- Giữ thanh lật trang Vân Hải và đặt nổi giữa mép dưới trên điện thoại. Không trừ chiều cao của nội dung. Tự ẩn khi kéo và khi đến cuối.

## 81.0.0 · 30/12/2026

- Tab Mô tả trình bày quốc huy, xuất thân và lời giới thiệu theo chiều dọc. Chạm vào thế giới, khu vực hoặc quốc gia để đọc phần giới thiệu chung của từng địa danh.
- Ẩn hoặc hiện sơ đồ Thăng Vị trên PC và điện thoại. Giữ bậc chiêu, nhánh và tab đang đọc.
- Đối chiếu từng dạng Vua theo điều kiện khai, hiệu ứng và phí. Đặt cạnh nhau khi đủ chiều ngang.
- Căn giữa chữ trên các nút lọc Bộ và Pack, Vai trò, chừa khoảng trống hai bên.

## 80.0.0 · 30/12/2026

- Hồ sơ mở ở Kỹ năng. Xuất thân và lời giới thiệu chuyển sang Mô tả. Chuyển tab giữ nguyên bậc chiêu và dạng Vua.
- Đồng bộ bộ lọc theo bộ và pack, vai trò, loại chiêu, phí, yêu thích, thân phận và bậc chiêu với giao diện Vân Hải. Giữ nguyên bộ lọc xuất thân.
- Huy hiệu riêng cho các mục chọn. Danh sách dài chia hai cột khi đủ rộng. Phân biệt mục đã chọn và mục đang trỏ tới.
- Chỉnh ô tìm kiếm, nút xóa, thẻ chuyển mục, bộ chọn quân so sánh, tướng dự bị, trình tạo bộ và chọn lượt xem lại.

## 79.0.0 · 30/12/2026

- Áp dụng tên mới cho 16 quân và 6 dạng Thăng Vị. Đồng bộ mô tả chiêu, luật, bài học, phòng thử và lịch sử các ván cũ. Tên kỳ thủ, tên đội và mã quân được giữ nguyên.
- Thêm quốc gia, khu vực, thế giới và một câu giới thiệu trong hồ sơ quân. Các thẻ chiêu và giao diện đấu chỉ hiển thị thông tin chiến đấu.
- Lọc theo thế giới, khu vực hoặc quốc gia trong Thư viện, Sổ quân, Tra chiêu và Đội hình. Thành viên pack Hợp Binh được phân loại độc lập.

## 78.0.0 · 30/12/2026

- Tối ưu mở Đấu máy, Máy đấu máy và hồ sơ quân trong Đội hình. Chuyển tiêu điểm khỏi bản đồ trước khi đổi màn. Giữ nguyên SVG và trạng thái xếp đội khi tra quân.
- Đồng bộ thanh dưới sân Vân Hải cho Đấu máy, xem hai máy, đấu người và khán giả. Phân biệt gợi ý, hành động, chờ, xem lại, tạm dừng, phản ứng, xem nhanh kỹ năng và kết quả. Tách nội dung dài trên màn hình hẹp.
- Máy đấu máy trên điện thoại có thẻ P và Q để chuyển giữa hai máy. Luôn thấy tên đội, độ khó và nút bắt đầu xem ở phần thiết lập.
- Lật theo màn trong các trang dài, cửa sổ thông tin và danh sách xếp đội. Giữ thao tác vuốt và cuộn bằng chuột. Đồng bộ nút Luật phòng với Vân Hải, tăng kích thước biểu tượng về sảnh trên điện thoại.
- Xem số đo trong [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## 77.0.0 · 29/12/2026

- Giảm số phần tử cần tính lại kiểu khi chuyển màn, mở hồ sơ quân, thay đổi đội và tra chiêu. Đo bản đồ Thăng Vị sau khi cửa sổ đã mở.
- Chỉ dựng nội dung chương luật đang đọc. Giữ nguyên mục lục, tìm kiếm và liên kết đến bài học. Trì hoãn vẽ các thẻ đội và quân ở xa vùng nhìn thấy.
- Bảng đo trên PC và khung điện thoại mô phỏng nằm trong [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

## 76.0.0 · 29/12/2026

- Dùng chung các lớp SVG của huy hiệu quân, chòm sao, vòng trang trí và biểu tượng trên bản đồ. Khi mở các cửa sổ lớn ngoài trận, chỉ tạm dừng đèn lồng và đom đóm đang chạy.
- Nút sảnh phản hồi ngay khi nhấn. Trình duyệt có thể cuộn dọc trong lúc nhận thao tác vuốt thẻ. Kéo bảng chi tiết quân chỉ di chuyển bảng một lần mỗi khung hình.
- Tạo chỉ mục tìm kiếm đội hình khi cần và dùng lại khi chuyển mục. Chọn tướng chỉ cập nhật các thẻ thay đổi.

## 75.0.0 · 29/12/2026

- Thẻ Cú chính ở Đấu máy và PvP chia Ô đáp và Lệnh kế thành hai cột. Cảnh báo Ấn và Hộ Giá nằm riêng bên dưới. Trên thẻ hẹp, nhãn nằm trên giá trị để tránh chữ chen nhau.

## 74.0.0 · 29/12/2026

- Dùng chung thẻ Vân Hải cho chiêu và các lệnh cần xác nhận ở khay dưới sân. Cú chính hiện quân, các ô có thể đến, lệnh kế và cảnh báo ngay trong quá trình chọn ở Đấu máy và PvP.
- Nút Rơi có biểu tượng vực bằng SVG và viền vàng vát góc. Lựa chọn trên cầu và trong khay cùng đổi sang đỏ son khi chọn rơi. Tiễn Vua dùng vương miện riêng.
- Học chơi bỏ các đường gạch nối. Số bài, tên, nút tập và hàng cuối được căn giữa. Dãy chương trên điện thoại có khoảng trống hai đầu để chọn chương đầu và cuối ở giữa màn hình.
- Màn đầu game theo dõi tiến độ nạp chín trang, sân Vân Hải, mã máy, phông chữ và SVG. Dùng lại tài nguyên giữa các màn và bỏ lớp chờ lặp khi vào trận đã sẵn sàng.
- Thêm kiểm thử tải chậm, lỗi ảnh, chuyển trang sau khi nạp, chọn bước và bảo vệ thân phận ẩn.

## 73.0.0 · 29/12/2026

- Đấu máy và PvP dùng thẻ chiêu Vân Hải ngay từ lúc chọn. Thẻ cập nhật theo đích, vai trò và số bước, giữ bí mật quân ẩn khi mở chi tiết, lùi đích và hủy.
- Căn giữa thanh lượt, tiêu đề các trang, bản đồ, trình xếp đội và Thăng Vị trên di động. Chừa chỗ cho cụm nút và vùng khuyết màn hình.
- Đưa Quân sư sang Worker với phương án tính chia nhỏ khi cần. Tái sử dụng danh sách đích và chỉ mục tìm kiếm, giảm cập nhật nền khi mở bản đồ, xem quân hoặc chờ PvP. Giữ nguyên đồ họa SVG, luật và độ khó.

## 72.0.0 · 29/12/2026

- Dùng chung thẻ chiêu Vân Hải khi khai chiêu, chờ đáp, thi triển, chặn và xem lại trong Đấu máy lẫn PvP. Giữ riêng các thông báo di chuyển, tiêu Lực và kết quả.
- Thêm tóm tắt hiệu ứng cho 70 chiêu gốc và 30 chiêu Thăng Vị. Trên màn hẹp, tóm tắt nằm dưới tên chiêu và đích. Phân biệt các quân chịu hiệu ứng khác nhau. Chạm thẻ để đọc đầy đủ.

## 71.0.0 · 29/12/2026

- Đấu máy và PvP báo rõ việc bạn có thể làm và cập nhật theo từng bước chọn nước. Khi chờ máy, sân cũng phân biệt cú chính, đáp chiêu, chọn quân chịu đẩy và trao Lực.
- Thanh chiêu có phù hiệu, tên người tung và mũi tên tới đích. Chạm để đọc chi tiết trước khi phản ứng. Giữ kín danh tính quân ẩn theo góc nhìn mỗi ghế.
- Giữ góc khung Vân Hải khi rê chuột trên các nút trong trận, khi xếp đội và khi xem quân.

## 70.0.0 · 29/12/2026

- Sảnh chính có la bàn mở trực tiếp bản đồ, bỏ dải điều hướng dưới. Giữ kích thước nền SVG cố định khi kéo và phóng. Bản đồ thu nhỏ chỉ vẽ đường bờ và các mốc.
- Bàn xếp đội có bốn phù hiệu, xem chiêu trước khi chọn quân. Đồng bộ hồ sơ, lệnh trong trận, menu, biểu cảm và nút chọn đội với sân Vân Hải. Sửa chữ xác nhận bị đảo khi cầm ngang.
- PvP báo riêng từng bước chờ theo quyền quyết định công khai. Giữ chiêu đang chờ trên sân để đọc lại và ưu tiên thông báo tạm dừng, kết nối, hòa, kết quả.

## 69.0.0 · 29/12/2026

- Thống nhất nền tối Vân Hải từ màn tải đến các khu trong game. Thay thanh chuyển trang bên trong bằng la bàn và bản đồ SVG có chín địa điểm, kéo, phóng và định vị lại.
- Đổi khung tên, cách chọn bài, đọc luật và lật trang trong Sổ quân, Tra chiêu. Giữ nguyên lối trở về từ Đội hình.
- Thêm Quân sư tùy chọn trong Đấu máy và PvP. Quạt ngọc mở lời giải thích, viền xanh ngọc hướng dẫn thao tác. Kỳ thủ tự quyết từng nước, kể cả phản ứng.

## 68.0.0 · 29/12/2026

- Vào thẳng Sảnh chính Vân Hải. Chọn chế độ chơi, tiếp tục ván đấu máy hoặc vào năm khu chức năng. Thư viện có đường dẫn riêng.
- Vẽ phong cảnh, bàn cờ, vương miện, đèn lồng, khung nút, biểu tượng và 16 phù hiệu bằng SVG. Giảm chuyển động theo cài đặt thiết bị.
- Dùng chung thanh tiêu đề, lối về sảnh và thanh điều hướng. Cuộn bên trong từng màn, giữ vị trí khi sang Đội hình rồi quay lại. Cập nhật màn tải, sảnh PvP, chuẩn bị, sân, kết quả, bài học và hộp thoại.
- Thêm bộ sưu tập thẻ quân. Giữ Chiêu gốc và Bảng chiêu, thu gọn bộ lọc trên màn hẹp. Giữ nguyên luật, dữ liệu đội, ván đã lưu và đường dẫn mời.

## 67.0.0 · 29/12/2026

- Thống nhất tiêu đề Đấu máy, Máy đấu máy và Quản lý đội hình với Sổ quân. Trên màn hình hẹp, đặt nút thao tác ngang tiêu đề và giữ phần mô tả ở hàng dưới.
- Thêm nút bật và thoát toàn màn hình trên thanh điều hướng, sảnh PvP, sân đấu và bài học. Nút trong Tùy chọn trận đồng bộ khi người chơi thoát bằng phím Esc hoặc cử chỉ.
- Thêm biểu tượng và cấu hình mở Tiễn Vua từ màn hình chính. Khi trình duyệt từ chối yêu cầu, hiện hướng dẫn theo thiết bị và giữ nguyên ván.

## 66.0.0 · 29/12/2026

- Đội hình thay Ghép đội và bỏ Bàn ghi khỏi ứng dụng. Tách quản lý khỏi khâu chọn đội trong đấu máy, máy đấu máy và PvP. Có thể trở về đúng màn đang chuẩn bị cùng lựa chọn cũ hoặc đội mới.
- Xem Thăng Vị từ hồ sơ quân. Bỏ danh sách sáu dạng trùng lặp. Dùng nhãn tím VL cùng bộ lọc riêng cho Vương Lệnh.
- Biểu cảm bám vào phe gửi theo góc nhìn từng người. Hai kỳ thủ và khán giả có thể hiện cùng lúc. Bỏ bảng gửi lặp ở sảnh và vẽ lại Hí hí, He he!, Vỗ tay, Đỉnh quá.
- Đồng bộ trạng thái rê chuột của thương hiệu Tiễn Vua. Xếp bảng chiêu thành hai cột khi màn hình thấp và ngang, giữ nút dùng chiêu cùng hàng chọn bậc trong hồ sơ trên sân.

## 65.0.0 · 29/12/2026

- Mở toàn cảnh 2D từ hồ sơ quân. Chọn huy hiệu để xem bảng bên phải trên PC hoặc bảng kéo từ dưới trên điện thoại.
- Thêm huy hiệu riêng và bốn nút chiêu cho 13 Tướng chưa có nhánh. Giữ nguyên điều kiện và thao tác xác nhận Thăng Vị.
- Thẻ điều kiện có viền mảnh đều bốn cạnh, hiển thị ngưỡng Lực, thế cờ và trạng thái khi có quyền kiểm tra.

## 64.0.0 · 29/12/2026

- Thêm 24 biểu cảm vương miện, nâng tổng số lên 32. Chọn theo bốn nhóm ở sảnh và trên sân. Giữ thời gian chờ 4 giây và lọc biểu cảm mới cho các thẻ cũ đang mở.
- Chỉnh khoảng cách giữa nhãn, viền và các nhóm nút ở Thư viện, Học chơi, Sổ quân, Tra chiêu, Luật chơi, Ghép đội, Bàn ghi, Đấu máy và Đấu người. Cải thiện độ tương phản của tên quân trong giao diện sáng.
- Tách đèn thành hàng riêng khi Bàn ghi quá hẹp. Căn lại bộ chọn đội, Kho đội, thẻ Thăng Vị, tên người chơi và bảng tùy chọn trận trên điện thoại.
- Giữ nguyên luật đấu, dữ liệu phòng và các đội đã lưu.

## 63.0.0 · 29/12/2026

- Khách tự rời sảnh sẽ trả ghế và thu hồi mã K cũ. Chủ phòng nhận mã K mới, giữ bản nháp đội và khán giả tiếp tục theo dõi bằng mã X. Chỉ chủ phòng có nút Đóng phòng.
- Thêm tám biểu cảm gửi nhanh ngay dưới tên hai kỳ thủ cho cả phòng. Xóa biểu cảm của ghế vừa rời để tránh gán nhầm cho người vào sau.
- Yêu cầu tên kỳ thủ trong cùng bước tạo hoặc vào phòng, kể cả khi mở link đấu. Khách rời phòng trở về ô nhập mã. Mở lại cùng link sẽ kiểm tra lại mã khi vào.
- Giữ nguyên luật đấu, kết quả ván đã kết thúc và dữ liệu phòng hiện có.

## 62.0.0 · 29/12/2026

- Thêm quyền Mời ra trước khi cả hai sẵn sàng. Khách mất ghế và chủ phòng nhận mã K mới. Sảnh giữ bản nháp đội của chủ, mở lại chốt đội và đặt lại khâu gán màu.
- Chủ phòng có thể đổi mã K khi ghế trống. Mã cũ hết hiệu lực ngay cả khi người khác đang nhận ghế. Mã X và khán đài không đổi.
- Trên màn hình tối đa 980 px, chuyển Đấu người lên thanh chính và Ghép đội vào Thêm. Giữ giao diện máy tính.
- Thêm 0005_room_keys.sql và 0006_import_keys.sql để giữ mã mời v61 và theo dõi các lần đổi mã.

## 61.0.0 · 29/12/2026

- Tách mã kỳ thủ K và mã khán giả X. Có thể mời người xem trước khi đủ hai kỳ thủ. Mã K ẩn mặc định, mỗi loại có nút chép mã và liên kết riêng.
- Kiểm tra lời mời trên máy chủ. Không gửi mã K cho khán giả, người đã nhận ghế hay trong dữ liệu ván. Dùng 0004_invitations.sql trước khi cập nhật dịch vụ.
- Giữ ghế và liên kết xem của phòng cũ. Mã cũ không cấp ghế mới. Chủ phòng tải lại sảnh để nhận mã K nếu còn ghế.

## 60.0.0 · 29/12/2026

- Thêm Xem đấu bằng mã hoặc liên kết. Khán đài có thể chờ trong sảnh, theo dõi trực tiếp, xem lại và tiếp tục theo hai người qua ván sau.
- Lọc danh tính cả hai phe cho khán giả trên máy chủ, gồm danh sách quân, chiêu đang chờ, hoạt ảnh, nhật ký và kết quả.
- Tám biểu cảm SVG, thông báo theo phe và khán giả, hiển thị số người xem, ẩn thông báo và hạn chế gửi liên tục. Trên màn hẹp, tốc độ vẫn chỉnh được trong Tùy chọn trận.
- Bổ sung các tệp SQL 0002 và 0003 cho trạng thái khán giả và biểu cảm. Giữ nguyên các phòng v59.

## 59.0.0 · 29/12/2026

- Mở Đấu người trên sân Vân Hải. Hai người dùng mã phòng sáu ký tự hoặc liên kết mời, chốt đội kín, bốc P/Q, gán màu riêng và sẵn sàng.
- Cho phép lấy đội trong Kho, chọn bộ hoặc ghép đội với quân chính thức. Dùng chung lõi luật, sân, cây Thăng Vị, diễn biến, hiệu ứng và âm thanh của Đấu máy.
- Máy chủ xác minh từng nước, giữ riêng hai góc nhìn và xử lý thao tác tới cùng lúc. Trình duyệt nhớ ghế gần nhất. Có báo mất kết nối, trở lại trận, nhận thua, hòa theo thỏa thuận, hòa lặp thế và tái đấu.
- Thêm Worker, hai tệp SQL, trình chạy phòng cục bộ và kiểm thử PvP. Các chế độ cục bộ giữ dữ liệu cũ.

## 58.0.0 · 29/12/2026

- Mở cây Thăng Vị 2D khi xem hồ sơ Vua hoặc chọn dạng. Có thể kéo từ nền hay huy hiệu, thu phóng, đến nhánh đang xem và thu vừa toàn cây. Đường sáng nối các nhánh cha đến dạng được chọn.
- Đọc chiêu, đối chiếu và xác nhận trên cùng màn hình. Học chơi đánh dấu nhánh cần chọn. Bàn ghi hiển thị màu Vua và kiểm tra lại theo cầu đang chọn. Màn dọc có chế độ ẩn cây.
- Bố cục nhận nhiều tầng từ quan hệ cha con. Giữ ba Vua, sáu nhánh TV1 và luật của v57.

## 57.0.0 · 28/12/2026

- Máy tự diễn cú Tiễn Vua trong Đấu máy, Máy đấu máy và khi xem lại. Màu vương miện theo phe đẩy. Cảnh tự chuyển sang cú rơi và kết quả, không chờ người xem xác nhận.
- Tách bảng xem nhanh khỏi phần cập nhật bàn. Rê lướt qua cầu sẽ bỏ qua việc mở chiêu, dừng trên cầu để đọc. Bàn phím và chạm vẫn phản hồi ngay.
- Tách nền tĩnh Vân Hải khỏi vùng thao tác. Khi mở bảng chiêu, chỉ cập nhật dãy cầu liên quan và bỏ lần đo lặp lại do trình duyệt thông báo kích thước ban đầu. Giữ các hiệu ứng, dữ liệu ván, luật và thuật toán máy.

## 56.0.0 · 28/12/2026

- Thêm hộp Tiễn Vua trên bàn người đấu máy khi cú chính chỉ có đúng một nước đẩy Vua hết Ấn xuống Vực. Tách tự tiễn và tiễn đối phương, có thể quay lại xem sân. Kỹ năng hạ Vua không gọi hộp này.
- Hiển thị hiệu ứng theo từng nhịp trong Đấu máy, Máy đấu máy, phát lại và Học chơi. Tách rơi Vực, Trục xuất, Quy Nguyên, Hộ Giá, Thăng Vị và Thoái Vị. Phân biệt hồi chiêu với nhận Lực, hồi Ấn với Hộ Giá và Kháng Chỉ với kỹ năng chặn.
- Dùng chung nét quân cờ và bìa, giảm hiệu ứng nền, nén phông chữ và chỉ dựng chi tiết chiêu đang mở. Giữ luật, dữ liệu ván lưu và chiến thuật máy.

## 55.0.0 · 28/12/2026

- Đồng bộ Vân Hải ở tám màn hình, thanh điều hướng, bộ lọc và hộp thoại. Trang đầu có đường vào trận đang chơi, Máy đấu máy, Học chơi, Ghép đội và Bàn ghi đang mở. Mỗi bộ và pack có bìa SVG riêng.
- Trên điện thoại, dùng chung cảnh núi và lầu dưới trăng, quân ngọc, mặt cầu, đèn lồng và hiệu ứng của PC. Giữ bố cục chạm theo hướng màn hình. Đổi giữa Vân Hải và sân cổ điển ngay trong trận. Học chơi đọc cùng lựa chọn Hiệu ứng nhẹ.
- Cầu gãy và xoáy nước cho Vực, cổng phong ấn và xích cho Trục xuất. Bàn ghi dùng cùng biểu tượng. Xem trước Quy Nguyên hiện lại ô gốc. Không đổi luật, AI, dữ liệu đội hoặc định dạng ván lưu.

## 54.0.0 · 28/12/2026

- Đồng bộ phong cách Vân Hải trong trận, từ bảng chiêu, hồ sơ và Thăng Vị đến chọn đích, phản ứng, phát lại, trợ giúp và kết quả. Giữ điều khiển bàn dọc và bàn ngang.
- Thêm vị trí, màu và Lực vào bảng đội hình cho những quân đã biết. Hiển thị Ấn của hai phe ở màn kết trận. Phân biệt các sự kiện P và Q trong Diễn biến.
- Chia Cách chơi thành bảy mục có thể mở riêng, thêm nút trở lại Tùy chọn trận. Nạp kiểu hiển thị các bảng trong trận cùng giao diện chính. Luật, AI và định dạng lưu ván giữ nguyên.

## 53.0.0 · 28/12/2026

- Thiết kế lại Tùy chọn trận. Hiện hai phe, ba Ấn từng bên và lượt, chọn tốc độ trực tiếp, công tắc âm và hiệu ứng nhẹ, nhóm tiện ích theo chế độ và tách nút Rời sân.
- Đưa bảng màu Vân Hải lên điện thoại. Dải Vực dọc dùng cùng tranh SVG tĩnh với Tùy chọn trận. Giữ kích thước vùng chạm, quân cờ và chế độ nhẹ. Không đổi luật hoặc thuật toán AI.

## 52.0.0 · 28/12/2026

- Thêm sân Vân Hải và sảnh trên PC, tám cầu có màu ô cố định, quân cờ có đế, Vực giữa hai cụm cầu, nút toàn màn hình và tùy chọn sân cổ điển.
- Rê hoặc đưa tiêu điểm lên quân đã biết để đọc nhanh chiêu. Bảng thi triển và bảng xem nhanh chọn cùng một biến thể chiêu.
- Thêm màn tải cho cả điện thoại và PC. Tách riêng phần đồ họa PC, giữ nguyên sân dọc, luật, ván lưu và AI.

## 51.0.0 · 28/12/2026

- Thêm Máy đấu máy. Chọn hai cấu hình AI độc lập, dùng đội gốc hoặc Kho đội, đổi phe, bốc đội và tái đấu.
- Quản lý riêng ván khán giả. Đọc cả hai bên hoặc chỉ xem thông tin công khai, tạm dừng, bước qua ranh giới giữa hai hành động, mở Diễn biến khi đang xem và trở lại đúng nhịp.
- Giữ luật và thuật toán AI của v50. Hai máy xử lý quyền của mình, phản ứng và lặp thế mà không cần người bấm.

## 50.0.0 · 28/12/2026

- Đấu máy gom lượt, quyền, lệnh và chiêu đang chờ ở đầu sân. Nút nhường cho biết bước tiếp. Cầu nhận lệnh vẫn có dấu khi mở bảng chiêu.
- Đặt ô đáp và lệnh kế cạnh xác nhận. Giữ chỗ nút khi chọn đích, ghi thứ tự và vai trò trên cầu. Chạm lại không xóa đích.
- Hiện lý do khóa chiêu, các cách đáp hợp lệ và cảnh báo dùng Ấn cuối. Bổ sung nút loa cùng thời gian đọc tối thiểu cho các nhịp quan trọng.
- Xem lại từ lượt hoặc từng nước, tiến lùi từng nhịp và trở về ván. Các nước trước v50 giữ nhật ký chữ. Luật và thuật toán AI giữ nguyên.

## 49.0.0 · 28/12/2026

- Sửa quy ước, Luật chơi và Sổ ý tưởng về TV★. TV★ không dùng Lực. Chiêu duy nhất là Thiên Mệnh (TM), nằm ngoài L0–L3, được khai ngay và không thể bị chặn. Chỉ xét thắng khi chiêu có hiệu lực. Chưa mở nhánh TV★ trong trận.

## 48.0.0 · 28/12/2026

- Hộ Giá luôn giữ Lực. Khi Thoái Vị, Vua về TV0 và giữ dấu đã dùng cùng quyền VU của nhánh. Xét lại thế cờ để dùng chiêu hoặc Thăng Vị mới. Đồng bộ dự báo, hoạt ảnh, AI, luật và Bàn ghi. Quy Nguyên vẫn đưa Lực về 0.
- Chọn đội kín trước khi bốc P/Q và gán màu. Đấu máy giấu đối thủ đến khi chốt cả hai danh sách. Đấu tập giữ quyền tự chọn. Bàn ghi có thể nhận riêng hai mã hoặc chuyền máy để chốt. Không thay đổi các mã cũ và chế độ thử tự do trong Ghép đội.
- Thêm ba bài tập chốt đội, đổi nhánh và dùng Vạn mã với Lực giữ lại. Bài Vạn mã kép vẫn bắt đầu lần Thoái Vị ở 0 Lực do vừa tiêu hết Lực để lên Chấn Vương.

## 47.0.0 · 28/12/2026

- Giữ quyền Vương Uy chưa dùng khi Thoái Vị và cho phép Dẫn chấn ghép hàng muộn. Làm rõ điều kiện Mưa tên, thứ tự chọn đích, xử lý từng vế, vượt mép, vào Vực và chiêu Rơi.
- Tuyệt lộ xét từng đoạn lùi ngay lúc khai, kể cả sau đòn có thể kết liễu Vua. Đoạn hậu tự đẩy mở Kề gót. Tách lịch sử Vương Lệnh công khai khỏi quyền hồi lệnh sau Quy Nguyên.
- Cho yêu cầu hòa từ lần thứ ba trùng thế đầu lượt. Máy yêu cầu ở lần thứ tư của cùng thế. Bàn ghi hỗ trợ hòa theo thỏa thuận. Ván v46 còn dang dở bắt đầu đếm từ đầu lượt tiếp theo.
- Bàn ghi giữ kín màu Vua đã xác nhận, yêu cầu trao hết Lực thưởng trước khi đẩy chính hoặc qua lượt, phân biệt loại dịch chuyển và kiểm tra thế cờ trước khi trả phí. Chủ trò vẫn xác nhận mục tiêu và cửa Chặn.
- Thêm chương Thế cờ đặc biệt với sáu bài xem và tự tập trên sân Đấu máy.

## 46.0.0 · 28/12/2026

- Thêm Chưởng kỳ (HB1-CK), tướng Hợp Binh thứ tư. Dựng cờ, Trao cờ, Đoạt kỳ và Tam kỳ dùng màu lót cố định. Cập nhật Đấu máy, AI Kho đội, Bàn ghi, Sổ quân, Tra chiêu và luật.
- Xếp nhanh một trong bốn bộ ba của pack, giữ nguyên vị trí Vua. Đội có Chưởng kỳ dùng mã 4 ký tự. Mã cũ và đội đã lưu vẫn dùng được.
- Thêm hai bài thực hành trong Học chơi, gồm Khác hàng, cùng màu và Ba lá cờ hồng.

## 45.0.0 · 28/12/2026

- Giữ nguyên màu nền và vạch màu của từng ô khi quân đi qua, dừng lại hay nhận lệnh trong Đấu máy và Học chơi. Dùng viền cho ô có thể đẩy và ô dự kiến.
- Bàn ghi đánh dấu vị trí hiện tại bằng khung viền. Luật lấy màu lệnh và dữ liệu ván giữ nguyên.

## 44.0.0 · 28/12/2026

- Thu gọn thanh điều hướng ở màn hình rộng tối đa 980 px. Giữ Thư viện, Học chơi, Ghép đội và Đấu máy. Mở Thêm để chọn Sổ quân, Tra chiêu, Bàn ghi hoặc Luật chơi.
- Đánh dấu mục đang xem trong bảng Thêm. Giữ tám mục ở màn hình rộng và ẩn thanh khi vào sân.

## 43.0.0 · 28/12/2026

- Thêm Học chơi với 30 bài ở 5 chương. Cả luật lẫn combo dùng chung bàn, chuyển động và lõi Đấu máy. Xem liên tục, tiến lùi từng nhịp, đọc chú thích và tự tập trên sân.
- Đánh dấu cầu, ô đẩy, Vực, chiêu, thứ tự đích, Lực và Ấn theo từng tình huống. Tìm bài theo quân, luật hoặc chiêu. Lưu tiến độ xem và thực hành trên thiết bị.
- Chuyển các gợi ý phối quân vào lộ trình. Bỏ phần mẹo rải rác khỏi các màn tra cứu và xếp đội. Giữ nguyên luật, AI và dữ liệu ván.

## 42.0.0 · 28/12/2026

- Đấu máy trên điện thoại dùng trọn chiều cao hiển thị. Đưa bàn lên sát mép trên và giữ hàng nút lượt dưới vùng camera.
- Ẩn thanh điều hướng chính ngay khi vào Đấu máy, kể cả lúc xoay ngang. Khi tên đội dài, thu gọn tên để mức khó và số Ấn vẫn nằm trên một hàng.

## 41.0.0 · 28/12/2026

- Chọn đội cho máy từ Kho đội, xem bốn quân và tra chiêu trước trận. Cho phép đấu cùng đội. Cả ba mức khó đều dùng được. Mỗi trận giữ tên và bốn ID, kể cả khi sửa kho.
- AI linh hoạt tính theo quân trên sân. Vừa và Khó tìm thêm nước mở chiêu cho đồng đội và xét phản ứng đối phương. Ba AI chuyên bộ tiếp tục dùng chiến thuật riêng.
- Thêm kiểm tra phối chiêu, Kháng Chỉ, Hộ Giá, hai phe, Worker, đấu lại và lệnh kiểm tra 660 tổ hợp quân.

## 40.0.0 · 28/12/2026

- Dùng chung Kho đội giữa Ghép đội và Đấu máy. Có thể tạo từ bốn ô trống, ghép từ bộ có sẵn, đặt tên, sửa, nhân bản, tìm kiếm, đổi thứ tự hiển thị và xác nhận xóa.
- Lưu nhanh từ từng phe, bản xếp thử và đội người chơi trước hoặc trong trận. Đọc lại các đội đã lưu ở v39. Đồng bộ thay đổi kho giữa các thẻ cùng trang.
- Giữ riêng thứ tự ID và tên đội. Khi dùng trong Đấu máy, chỉ những đội đã đủ hiệu ứng mới vào cấu hình trận. Luật và AI giữ nguyên.

## 39.0.0 · 28/12/2026

- Xếp đội toàn màn hình trong Ghép đội và Đấu máy. Chọn nhanh theo bộ, pack ba tướng, đội lưu hoặc từng ID. Cho phép hoàn tác đến khi áp dụng.
- Lọc theo bộ hoặc yêu thích. Tìm không dấu theo mã, tên, sở trường và tên chiêu, kể cả nhánh Thăng Vị. Xem hồ sơ ngay tại kết quả.
- Ghép đội giữ Lực và màu theo quân còn lại. Quân thay riêng được giữ cầu kín của vị trí nếu cầu chưa có chủ, bỏ dấu quan sát cũ và về 0 Lực. Giữ Ấn của phe.
- Giữ nguyên luật, AI, định dạng mã và ván lưu.

## 38.0.0 · 28/12/2026

- Đấu máy tách bảng tên xem hồ sơ khỏi mặt cầu thực hiện hành động. Chạm tên quân địch chưa lộ chỉ mở danh sách công khai.
- Mở rồi đóng hồ sơ giữ nguyên bảng lệnh, thứ tự đích, khoảng đẩy và quyền phản ứng. Khung xác nhận ưu tiên chừa chỗ cho bảng tên khi có thể.
- Giữ nguyên luật và AI.

## 37.0.0 · 28/12/2026

- Thanh cuộn của hộp thoại bắt đầu dưới tiêu đề. Nút Đóng và Trở lại luôn ở trên cùng khi đọc nội dung dài.
- Mỗi hộp thoại giữ vị trí đọc riêng. Đổi sang mục mới trong cùng hộp thoại sẽ đưa nội dung về đầu. Cuộn đến mép không làm trang phía sau di chuyển.

## 36.0.0 · 28/12/2026

- Thoái Vị đưa Vua về TV0 với 0 Lực ngay khi Hộ Giá cứu Vua đã Thăng Vị. Vua vốn ở TV0 vẫn giữ Lực. Cả hai đều lộ và giữ dấu chiêu đã dùng.
- Dự báo cú đẩy, diễn biến Đấu máy, Bàn ghi và Luật chơi cùng hiển thị kết quả mới. Quy Nguyên giữ nguyên cách hồi kỹ năng.
- Kiểm tra cả sáu nhánh, chiêu đẩy rơi, Ấn cuối, hoàn tác và trường hợp thế cờ vẫn đủ điều kiện để lên Chấn Vương sau khi tích lại Lực.

## 35.0.0 · 28/12/2026

- Vua đã Thăng Vị được Hộ Giá cứu khi rơi Vực sẽ thoái vị về TV0. Vua vẫn lộ, về ô 0, giữ Lực, dấu đã dùng theo bậc và trạng thái Vương Uy.
- Đấu máy dự báo thoái vị trước khi đẩy chính và phát nhịp thoái vị khi Vua về gốc. Bàn ghi cập nhật bộ chiêu gốc và hỗ trợ hoàn tác.
- Đồng bộ luật, trợ giúp và kiểm thử cả sáu nhánh, Ấn cuối, Kháng Chỉ, Quy Nguyên và ván lưu.

## 34.0.0 · 28/12/2026

- Đấu máy dùng chung một mặt sân trên PC và điện thoại. Bỏ cột lệnh, khay chiêu cố định và danh sách thao tác dự phòng.
- Chạm quân để xem chiêu tại chỗ, chọn đích trên cầu và xác nhận cạnh đích. Đặt Nhường, Kháng Chỉ và Cho qua tại Vực. Các thao tác chọn đích, Thăng Vị, Quy Nguyên và Tiễn tướng đều dùng các hành động hợp lệ của lõi luật.
- Cập nhật trợ giúp, kiểm thử thao tác và cách hiển thị trên màn hình ngang, dọc. Giữ luật, AI, tốc độ phát, ván lưu và các chế độ ghi thủ công.

## 33.0.0 · 28/12/2026

- Đặt nút Rơi trong Vực chung theo đúng thứ tự cầu ở cả hai góc nhìn. Từ ô 3, +1 ở ô 4 và +2 Rơi ở Vực. Từ ô 4, +1 Rơi nằm trong Vực. Dự báo rơi do kỹ năng chỉ hiện nhãn. Giữ bước xác nhận trước khi đẩy.

## 32.0.0 · 28/12/2026

- Khôi phục gạch chân ở mục đang chọn, nhánh Thăng Vị, cấp chiêu, hàng quân và danh sách kỹ năng. Giữ khoảng đệm quanh nền khi rê chuột và hiệu ứng nhẹ của v31.

## 31.0.0 · 28/12/2026

- Giữ chiều cao sân khi chọn đích và chạy hoạt ảnh trên điện thoại. Dùng lại quân khi di chuyển, chỉ cập nhật cầu đổi trạng thái và dọn đúng các hiệu ứng vừa phát.
- Thêm Hiệu ứng nhẹ trong trận. Tùy chọn được lưu trên thiết bị. Luật, tốc độ mặc định và ba mức khó giữ nguyên.
- Tách bộ lọc khỏi Thăng Vị, căn lại nền khi trỏ vào tên quân, bỏ sọc trang trí một bên và điều chỉnh phần điều kiện Thăng Vị.

## 30.0.0 · 27/12/2026

- Sửa thẻ Hợp Binh trong Thư viện. Bìa chiếm trọn chiều ngang của thẻ ở mọi kích thước, danh sách quân và thanh thao tác nằm bên dưới. Bộ quân và pack dùng chung bố cục.
- Tăng độ tương phản của chữ trên bìa, sửa kích thước huy hiệu trên điện thoại, căn đều chân thẻ và giữ các nút Xem pack, Thế phối hợp.

## 29.0.0 · 27/12/2026

- Chọn nguồn và đích trên tám cầu, xem trước ô đến, cú rơi, lệnh sau và phí Kháng Chỉ. Cho phép thay đích hoặc hủy trước khi thực hiện.
- Thêm thanh chiêu theo quân. Mở TV từ Vua và so chiêu cùng bậc giữa TV0, TV1-A, TV1-B. Tra cứu theo nhánh, L0–L3 và VU.
- Bố trí lại thư viện, lối trở về ván lưu và giao diện PC, điện thoại. Lần mở đầu dùng giao diện tối, giữ lựa chọn giao diện đã lưu.
- Giữ luật, dữ liệu kỹ năng, ba chiến thuật máy và định dạng ván lưu của v28.

## 28.0.0 · 27/12/2026

- Mở hai nhánh TV1 cho mỗi Vua với 30 chiêu. Chọn nhánh theo thế cờ, trả hết Lực và công khai Vua. Hộ Giá giữ nguyên dạng. L0 sau TV là chiêu thường.
- QN chính Vua đưa về TV0, ẩn, 0 Lực và hồi Vương Lệnh lẫn Vương Uy, kể cả khi lệnh trước bị chặn trong cùng lượt. Kháng Chỉ vẫn làm mất lần ra lệnh đó.
- Dùng chung điều kiện TV trong Đấu máy, Bàn ghi và Phòng thử. Ghi nhận nhánh trong ván lưu, hoạt ảnh, phát lại và hoàn tác của Bàn ghi. Giữ mã chia sẻ đội hình từ các bản trước.
- AI đánh giá thế riêng của sáu nhánh ở cả ba mức khó. Bổ sung tra cứu theo tên nhánh, sáu thế cờ mẫu và kiểm thử riêng cho 30 chiêu.

## 27.0.0 · 27/12/2026

- Khi đến cú chính mà quân nhận lệnh không thể đẩy, chỉ chọn màu thuộc phe đối diện quân đó. Giữ màu gốc suốt đợt chiêu để Quy Nguyên kịp có thể phục hồi đích.
- Cú chính làm quân rơi thì lệnh kế thuộc phe đối diện quân rơi, kể cả sau Hộ Giá. Đấu máy, dự báo nước đi, Bàn ghi, bảng kín trong ván và phòng thử dùng chung cách tính.
- Máy nhận ra các màu vắng mặt cho cùng nhóm đích và ưu tiên thử nước khác khi thế cờ lặp. Giữ 3 mức khó, chi phí, kỹ năng và điều kiện thắng.
- Khôi phục phe từ dấu cú chính hoặc nhật ký ván cũ. Nếu thiếu cả hai, hỏi phe quân rơi trước khi tiếp tục.

## 26.0.0 · 27/12/2026

- Bỏ Tự Lộ. Chuyển Lộ về L0, thêm L0 kép cho Thám mã, Người vẽ cầu, Quân sư. Phán quan chuyển sang Lộ. L1 mới lần lượt là Rút cờ, Lệch nhịp, Chia rẽ.
- Vương Lệnh thay chiêu Ấn. Xé hàng đẩy 1 bước, Song kích cần cặp ngoài gốc, Rút quân cho lùi 1 hoặc 2 bước. Vua còn ẩn trên cầu dùng một lần trong lượt mình, kể cả khi hết Ấn. Kháng Chỉ chặn được và không hoàn lệnh.
- Đồng bộ Đấu máy, Bàn ghi, tra cứu, CSV, nhập bộ, phòng thử, lưu ván và các ví dụ. Cả ba bot dùng luật mới và nhận biết nước đẩy lặp. Giữ ba mức khó, Vương Uy và mã đội cũ.

## 25.0.0 · 27/12/2026

- Chuyển lõi luật, thuật toán máy, mô phỏng và script Node sang TypeScript strict. Bỏ khai báo kiểu tách rời. Bổ sung kiểu hành động và góc nhìn riêng của AI.
- Thêm Dễ, Vừa và Khó cho Xung Phong, Liên Trận, Thủ Thành. Độ khó được lưu theo ván. Khó giữ chiến lược cũ, Vừa là mặc định của màn thiết lập.
- Bỏ công tắc Vương Uy ở Đấu máy và Ghép đội. VU có trong mọi ván, kể cả ván đang lưu. Giữ nguyên điều kiện, phí, giới hạn dùng và cách hồi bằng Quy Nguyên Vua.
- Cập nhật hồ sơ, Bàn ghi, luật và ví dụ Hợp Binh. Kiểm tra ván v24 đang phản đòn, đối chiếu quyết định của máy và bổ sung lệnh mô phỏng độ khó.

## 24.0.0 · 27/12/2026

- Chuyển cả bảy màn hình, hộp thoại, bảng chọn và trình soạn bộ quân sang Vue 3 và TypeScript strict. Gỡ lớp tương thích, bộ dựng HTML bằng chuỗi và các hàm điều khiển toàn cục.
- Tách thành phần giao diện dùng chung, dữ liệu và chức năng theo màn hình. Tải Đấu máy theo nhu cầu, định kiểu giao tiếp Worker, dọn hoạt ảnh khi rời trận.
- Giữ URL, định dạng ván lưu, mã đội, 15 quân, 63 chiêu và ba chiến thuật máy. Tách ví dụ phối hợp Hợp Binh thành JSON.
- Bổ sung kiểm tra Vue, lưu ván giữa hoạt ảnh, thông tin ẩn, mã đội và máy. Cập nhật hướng dẫn tiếp quản, danh sách tệp phát hành và định dạng mã.

## 23.0.0 · 27/12/2026

- Dùng chung một ứng dụng web cho PC và điện thoại. Vue 3, TypeScript và Vite quản lý khung ứng dụng, tài nguyên có phiên bản và bản dựng.
- Tách engine, AI, Web Worker, dữ liệu quân, luật và giao diện. Duy trì các màn hình cũ qua bộ điều khiển tương thích.
- Giữ ba bộ gốc, Hợp Binh, 15 quân, 63 chiêu, mã đội 3 ký tự và khóa lưu của trang hiện tại. Mục Dữ liệu sao lưu bộ quân bằng JSON.
- Thêm Phòng thử, chỉ mục chiêu, kiểm thử và quy trình CI.
- Chưa bổ sung phòng trực tuyến, đồng bộ thiết bị hoặc cơ chế Thăng Vị trong trận.
