# Hướng dẫn tiếp quản Tiễn Vua

Người thiết kế muốn tập trung vào luật, chiến thuật và trải nghiệm. Hãy tự xử lý code, kiểm tra và đóng gói. Trả lời bằng tiếng Việt dễ hiểu. Khi giao phiên bản mới, gửi đường dẫn web đã kiểm tra nếu có quyền xuất bản và ZIP dự án đầy đủ. Giữ một web thích ứng cho PC và điện thoại. Không quay về quy trình phát hành HTML độc lập.

## Khi ra bộ, pack, nhánh mới hoặc điều chỉnh chiêu

**Đọc [docs/CONTENT.md](docs/CONTENT.md) trước khi sửa.** Đây là quy trình dùng chung cho thiết kế, nhập dữ liệu, luật, giao diện, AI, PvP, kiểm thử và bàn giao. Dùng ID để tìm phần đã làm, tránh nhập lại. Đừng chỉ thêm thẻ rồi báo đã chơi được.

**Mỗi đợt tạo bộ, pack, Thăng Vị hoặc chỉnh chiêu** · Chọn các dòng trong [bảng rà phần dễ sót](docs/CONTENT.md#rà-phần-dễ-sót) ngay khi bắt đầu. Trước khi giao, làm bước [sau mỗi đợt](docs/CONTENT.md#sau-mỗi-đợt). Nếu phát hiện lỗi hoặc cách làm giúp người sau tránh bỏ sót, tự cập nhật đúng bước trong quy trình, kèm ca kiểm tra có thể lặp lại. Ghi phần còn mở và lần kiểm tra cuối. Không cần chờ người thiết kế nhắc.

- **Bản sắc chiến thuật** · Đọc [nguyên tắc kế thừa](docs/CONTENT.md#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật) khi tạo bộ, pack, nhánh hoặc chỉnh chiêu. Ghi lối chơi TV0 của từng quân. Mọi Đế Lộ và Tướng Lộ phát triển sở trường đó đến giới hạn. Nhánh chuyên hóa có thể đổi vai. Khi che tên và hình, phải chỉ ra dấu hiệu nhận ra quân qua cách chơi. Ghi kết quả vào phiếu nhánh hoặc phiếu trước và sau ở mục 1B.
- **Thiết kế** · Theo [mục 1A](docs/CONTENT.md#1a-sức-mạnh-thăng-vị) để so ngân sách sức mạnh và quyền tác động vào luật. Mỗi Vua luôn có ít nhất một [Đế Lộ](docs/CONTENT.md#đế-lộ-và-nhánh-chuyên-hóa) tới Thiên Đế. Trần TV2 cho cả Vua và Tướng. Mỗi cảnh giới chỉ cần một đường TV1 → TV2 có nối sang bậc kế. Đế Lộ có sáu tầng trong cùng trận. Vương 100/120/150%, Thánh Vương 175/195/215%, Thần Vương 230/245/260%. Nhánh chuyên hóa có thể dừng ở TV1 hoặc TV2, cùng ngân sách với nhánh ngang tầng. Muốn chủ động đổi đường phải QN chính Vua về Vương TV0 và đi lại từ đầu. Các cảnh giới mới chỉ thuộc tài liệu thiết kế. Thánh Vương và mọi tầng của cảnh giới này dùng Thánh Lệnh, Thánh Uy. Thần Vương và mọi tầng tương ứng dùng Thần Lệnh, Thần Uy. Dạng cuối Thiên Đế (TV★) chỉ có Thiên Mệnh. Nếu chỉ được giao thiết kế thì dừng ở tài liệu, không tự triển khai. Khi sửa chiêu, theo [mục 1B](docs/CONTENT.md#1b-điều-chỉnh-chiêu-đã-có) để chẩn đoán, so sánh trước và sau, kiểm tra khả năng phản công, ván lưu và cách hoàn tác.
- **Tướng trong bộ và pack** · Thiết kế riêng [Tướng Lộ](docs/CONTENT.md#tướng-lộ-và-nhánh-chuyên-hóa) cho mỗi Tướng. TV0 100% → TV1 130% → TV2 165% → Vô Song 200% đã tính cả [Tuyệt Kỹ](docs/CONTENT.md#tuyệt-kỹ-của-vô-song). Nhánh chuyên hóa có thể dừng ở TV1 hoặc TV2, không có TK. QN chính Tướng về TV0 để đổi đường. Dùng phiếu thiết kế, chỉ đưa nhánh Tướng hoặc TK vào dữ liệu khi được giao triển khai.
- **Rà TV1** · [Mục 1C](docs/CONTENT.md#1c-rà-soát-tv1-của-ba-vua) có kết quả cho sáu dạng Vua. Mốc 120% áp dụng cho cả bộ chiêu. Chỉ phương án B của Dư chấn được duyệt và áp dụng trong v85. Hàng có bao nhiêu địch thì đẩy mỗi địch bấy nhiêu bước. Không áp dụng lại mức giảm.
- **Tên quân** · Dùng biệt danh cũ làm tên chính, kể cả các nhánh. Tên thật Latin và tên Latin của dạng chỉ hiển thị trong Mô tả. Địa danh vẫn dùng tên Latin. Giữ nguyên ID, tên đội và kỳ thủ.
- Chạy `npm run content:check` để rà hiện trạng. Khi thêm cả bộ hoặc pack mới, tạo đúng một bản nháp bằng `npm run content -- new deck ID 2` (số cuối là số nhánh, bỏ nếu không có) hoặc `npm run content -- new pack ID 4` (số cuối là số tướng). Dùng `preview ID` rồi `apply ID` theo hướng dẫn. Khi mã đã tồn tại, sửa nguồn chính và giữ ID.
- Mỗi mã kể cả `0L` và Thăng Vị cần luật, chọn đích, thẻ thông tin, AI và ca kiểm thử. Đối chiếu đủ mã với `docs/SKILLS.md` do công cụ tạo. Kiểm tra các mục thủ công theo hướng dẫn, nêu rõ phần chưa thử.
- Khi phát hành phiên bản game, cập nhật `tools/files.txt`, phiên bản, ghi chú và chạy `npm run release`. Bàn giao theo mẫu cuối quy trình. Không đưa bản nháp, bí mật hay dữ liệu người chơi vào ZIP.

## Bắt đầu

1. Đọc README.md, docs/ARCHITECTURE.md và phần liên quan trong src/data/rulesData.json. Đọc danh mục chính thức hiện hành từ src/data/catalog.json và src/data/promotions.json. Các bản thử 100 quân, Bom và quy ước B0–B3 đã cũ.
2. Chạy `npm ci --ignore-scripts` rồi `npm run dev`. Giữ thay đổi cục bộ của người dùng. Sửa ở src, server, drizzle, studio hoặc tools. Vite sẽ ghi đè dist.
3. Tái hiện lỗi hoặc thế cờ trước. Dùng `/studio/` để thử nước hợp lệ với thế cờ giả, xem hai góc nhìn, hoàn tác và xuất dữ liệu tái hiện. Bổ sung ca kiểm thử khi thay đổi hành vi.
4. Chạy `npm run release` trước khi bàn giao. Đọc docs/QA.md. Ghi rõ phần chưa thể xác minh. Không tuyên bố đã đo FPS thiết bị thật, cân bằng, FTK hay sức mạnh tuyệt đối từ bài kiểm tra hồi quy.

## Làm việc với giao diện

- Đọc bảng màn hình trong docs/ARCHITECTURE.md. Đặt màn hình ở src/views, thành phần theo tính năng ở src/features và thành phần dùng lại ở src/ui. Giữ template Vue và TypeScript strict. Để Vue cập nhật DOM từ trạng thái, không đưa bộ điều khiển lên window hoặc dựng giao diện từ chuỗi HTML.
- Để thêm màn hình, khai báo tên ở src/domain/navigation.ts và gắn component trong src/App.vue. Để thêm hộp thoại, kiểm tra src/ui/Modal.vue và src/features/library/LibraryDialog.vue. Dùng npm run format sau khi sửa Vue hoặc TypeScript.
- Luồng Đấu máy nằm ở src/features/duel/useMatch.ts. Giữ cùng kiểu thông điệp cho bot.ts và bot.worker.ts. Khi rời màn hình, dọn đồng hồ, hiệu ứng và Worker. Thử tải lại khi đang phát một nước. Không đọc DOM để suy ra trạng thái trận.

## Hợp đồng cần giữ

- Chỉ cấp mã K cho chủ phòng khi còn ghế. Mã X và mã cũ không cấp ghế mới. Liên kết xem chỉ dùng mã công khai.
- Xem đấu dùng góc nhìn công khai riêng tại máy chủ, luôn che ID của quân chưa lộ ở cả hai bên và mọi nhịp, kể cả khi đã có kết quả. Không cho phép điều khiển trận hoặc ghi đè ghế PvP khi xem. Thay đổi biểu cảm, hiện diện và số người xem không được tăng phiên bản ván.

- Đội hình quản lý kho đội dùng chung. Bàn ghi và Ghép đội cũ chỉ còn trong bộ kiểm thử tương thích `tests/legacy/`. Giữ bộ đọc mã đội và các ca thử, không đưa giao diện cũ vào bản dựng.
- Mặc định Vua ở vị trí số 1, ba tướng ở 2–4. Số trên sân khác ID nội dung. Không đổi thứ tự hoặc kích thước bảng mã ngắn hiện tại trong src/domain/codes.ts. Nếu mở rộng, giữ bộ giải cũ và thêm phiên bản mới hoặc dùng mã dài.
- Phòng thử và Đấu máy dùng dữ liệu tách biệt. Giữ các khóa localStorage, hoặc viết chuyển đổi và kiểm tra bằng dữ liệu cũ. Với các chế độ cục bộ, không gửi màu hoặc ván lên mạng. Chỉ trong Đấu người, hai ghế gửi màu cho trọng tài tại /api/pvp. Kiểm tra quyền và nước đi trên máy chủ. Chỉ trả góc nhìn đúng ghế ở từng nhịp, kể cả khi xem lại. Không đưa mã xác thực, bản ghi phòng hoặc màu kín vào URL, nhật ký hay tệp chia sẻ.
- `src/core/engine.ts` điều phối trận. Đăng ký chiêu ở `src/core/skills/index.ts`, đặt `targets` và `resolve` cạnh nhau trong bảng của bộ, pack hoặc nhóm TV. Đọc mục 3 trong quy trình và kiểm tra phát lại ở `src/core/replay.ts` khi đổi kết quả. Lấy lựa chọn bằng legal rồi gọi step. Không duy trì luật thứ hai ở Vue hoặc AI. Chỉ chuyển visible(state, side) vào AI. Giữ sự khác nhau giữa thân phận đang lộ và thân phận đã từng thấy.
- Hành động của máy và chuỗi hiệu ứng phải xem được từng nhịp. Giữ tạm dừng, phát lại, lựa chọn phản ứng, hỗ trợ chạm và đường dự phòng khi Worker lỗi. Ưu tiên màn hình dọc nhỏ. Không dựng lại bàn cờ mỗi khung hình.
- Tám nhánh TV1 của bốn Vua đã chơi được. Đọc [Tứ Sắc và Vexillia](docs/CONTENT.md#1d-tứ-sắc-và-vexillia) cho hai nhánh của Kỳ Vương. Chưởng kỳ vẫn là HB1-CK trong Hợp Binh. Dữ liệu ở src/data/promotions.json. Giữ ID quân gốc và lưu mã nhánh riêng. Tướng Lộ, Vô Song, Tuyệt Kỹ, TV2, Thánh Vương, Thần Vương, Thiên Đế (TV★), mùa và banlist vẫn là định hướng. Chỉ triển khai khi người thiết kế yêu cầu. Không tự đổi phí, cơ chế thắng hay chèn combo thắng ngay vì muốn tạo ví dụ.

## Đấu máy và ván lưu

- Mọi quân đều tuân theo cùng bộ luật ở ba mức khó. Vương Uy có trong mọi ván. Giữ dấu ult của từng phe khi lưu, phát lại và Hộ Giá. Quy Nguyên Vua mới cấp lại quyền dùng ở dạng gốc. Không dùng lại cờ vu, allow hoặc allowBP của v24 để khóa chiêu.
- Khi sửa độ khó, kiểm tra cả Worker và nhánh tính trên luồng chính. Truyền đúng difficulty ở hai nơi. Mặc định menu ván mới là normal. Ván cũ thiếu trường này dùng hard. Không thay đổi effort để giả lập ván dễ ở giao diện.
- Chỉnh AI Kho đội trong src/core/adaptive.ts. Giữ custom tách khỏi ID của các bộ chính thức và chạy npm run league:vault khi thay đổi. Chỉnh chiến thuật từng bộ trong src/core/strategies.ts, cách tìm nước trong src/core/ai.ts, giao diện mức khó trong src/core/difficulty.ts. Bộ máy phải nhận đúng bốn quân của chiến thuật. Thêm chiến thuật mới thì cập nhật danh sách profiles, mô tả và kiểm thử.
- Các script Node dùng đuôi .ts rõ ràng cho import nội bộ. Giữ TypeScript strict và erasableSyntaxOnly. Chạy npm run league:levels nếu thay đổi chiến lược. Khi chủ ý đổi cách tính ở Khó hãy ghi lý do và kiểm tra sai khác với các mẫu v24 trước khi đổi kết quả kỳ vọng.
