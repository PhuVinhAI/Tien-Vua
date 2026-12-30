# Hướng dẫn tiếp quản Tiễn Vua

Trả lời bằng tiếng Việt dễ hiểu. Tự sửa mã và kiểm thử tại máy để người thiết kế tập trung vào luật, chiến thuật và trải nghiệm. Giữ một web thích ứng cho PC và điện thoại. Viết tài liệu ngắn, chỉ nêu cách làm hiện hành.

## Khi ra bộ, pack, nhánh mới hoặc điều chỉnh chiêu

**Đọc [docs/CONTENT.md](docs/CONTENT.md) trước khi sửa.** Dùng ID để tìm phần đã làm. Nếu chỉ được giao thiết kế, dừng ở tài liệu.

Chọn các dòng trong [bảng rà phần dễ sót](docs/CONTENT.md#rà-phần-dễ-sót) khi bắt đầu. Làm bước [sau mỗi đợt](docs/CONTENT.md#sau-mỗi-đợt) trước khi giao. Tự cập nhật đúng bước nếu có bài học mới, kèm ca kiểm tra lặp lại, kết quả cuối và việc còn mở.

- [Bản sắc chiến thuật](docs/CONTENT.md#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật) · Ghi lối chơi TV0 và cách nhận ra từng quân khi che tên, hình. Đế Lộ và Tướng Lộ phát triển sở trường đó. Nhánh chuyên hóa có thể đổi vai. Ghi vào phiếu nhánh hoặc phiếu trước và sau.
- [Thiết kế 1A](docs/CONTENT.md#1a-sức-mạnh-thăng-vị) · So ngân sách và quyền tác động vào luật. Mỗi Vua có ít nhất một [Đế Lộ](docs/CONTENT.md#đế-lộ-và-nhánh-chuyên-hóa) qua sáu tầng trong trận tới Thiên Đế. Vương 100/120/150%, Thánh Vương 175/195/215% dùng Thánh Lệnh và Thánh Uy, Thần Vương 230/245/260% dùng Thần Lệnh và Thần Uy. Thiên Đế (TV★) chỉ có Thiên Mệnh. Mỗi cảnh giới cần một đường TV1 → TV2 nối lên bậc kế.
- Mỗi Tướng có [Tướng Lộ](docs/CONTENT.md#tướng-lộ-và-nhánh-chuyên-hóa) TV0 100% → TV1 130% → TV2 165% → Vô Song 200% gồm [Tuyệt Kỹ](docs/CONTENT.md#tuyệt-kỹ-của-vô-song). TK dành riêng cho Vô Song. Cả Vua và Tướng có trần TV2. Nhánh chuyên hóa dừng ở TV1 hoặc TV2 với ngân sách ngang tầng. Đổi đường bằng QN chính quân đó về TV0 rồi đi lại.
- [Chỉnh chiêu 1B](docs/CONTENT.md#1b-điều-chỉnh-chiêu-đã-có) · Chẩn đoán, so trước và sau, thử phản công, ván lưu và hoàn tác. [Rà TV1](docs/CONTENT.md#1c-rà-soát-tv1-của-ba-vua) áp dụng 120% cho cả bộ chiêu. Dư chấn đã áp dụng phương án B từ v85, mỗi địch bị đẩy số bước bằng số địch trong hàng khi khai.
- Dùng biệt danh làm tên chính cả ở nhánh. Tên thật và tên dạng Latin chỉ hiện trong Mô tả. Địa danh dùng tên Latin. Giữ ID, tên đội và kỳ thủ.
- Chạy `npm run content:check`. Bộ hoặc pack mới tạo đúng một nháp bằng `npm run content -- new deck ID 2` hoặc `npm run content -- new pack ID 4`, rồi `preview ID`, `apply ID` theo [mẫu](docs/CONTENT.md#bắt-đầu-trong-một-phút). Mã đã có thì sửa tại nguồn.
- Mỗi mã, kể cả `0L` và Thăng Vị, cần luật, chọn đích, thẻ, AI và kiểm thử. Đối chiếu `docs/SKILLS.md` và thử thủ công theo quy trình.
- Khi ra phiên bản game, cập nhật số phiên bản, ghi chú và bàn giao theo mẫu cuối quy trình. Chỉ giữ bản nháp, bí mật và cấu hình tài khoản trên máy.

## Bắt đầu

1. Đọc phần liên quan trong README.md, docs/ARCHITECTURE.md và `src/data/{rulesData,catalog,promotions}.json`.
2. Cài bằng `npm ci --ignore-scripts`. Chạy `npm run dev:cf` với [D1 thật](README.md#kết-nối-cloudflare) `tien-vua-dev` ở cổng 5174 hoặc `npm run dev` với SQLite tạm ở 5173. Giữ thay đổi của người dùng. Sửa nguồn, Vite sinh `dist/`.
3. Tái hiện lỗi trước. Dùng `/studio/` với thế cờ giả để thử nước hợp lệ, hai góc nhìn, hoàn tác và xuất dữ liệu tái hiện. Thêm kiểm thử khi đổi hành vi.
4. Đọc [QA](docs/QA.md), chạy `npm run release` trước khi giao và nêu phần chưa xác minh. Đo FPS trên thiết bị thật, cân bằng, FTK và sức mạnh bằng các bài thử riêng.
5. Push lên `main` tự [phát hành web và PvP](README.md#cập-nhật-bản-công-khai). Khi được giao push, kiểm tra cả Vercel lẫn GitHub Actions rồi gửi đường dẫn đã thử.

## Làm việc với giao diện

- Theo bảng màn hình trong `docs/ARCHITECTURE.md`. Đặt màn hình ở `src/views`, tính năng ở `src/features`, thành phần chung ở `src/ui`. Dùng template Vue, TypeScript strict và kết xuất DOM từ trạng thái. Giữ bộ điều khiển trong module.
- Khai báo màn hình ở `src/domain/navigation.ts` và gắn trong `src/App.vue`. Tham khảo `src/ui/Modal.vue` và `src/features/library/LibraryDialog.vue` khi thêm hộp thoại. Chạy `npm run format` sau khi sửa Vue hoặc TypeScript.
- Đấu máy lấy trạng thái từ `src/features/duel/useMatch.ts`. Giữ cùng kiểu thông điệp cho `bot.ts` và `bot.worker.ts`. Dọn đồng hồ, hiệu ứng và Worker khi rời màn hình. Thử tải lại giữa một nước.

## Hợp đồng cần giữ

- Chỉ mã K cấp ghế mới. Chỉ gửi K cho chủ phòng khi còn ghế. Liên kết xem dùng mã công khai.
- Khán giả dùng phiên riêng, chỉ xem. Máy chủ che ID quân ẩn ở cả hai phe trong từng nhịp và kết quả. Giữ nguyên ghế PvP. Biểu cảm, hiện diện và số khán giả độc lập với phiên bản ván.

- Đội hình quản lý kho đội dùng chung. Giữ bộ đọc mã đội và các ca tương thích trong `tests/legacy/`.
- Mặc định Vua ở số 1, Tướng ở 2–4. Số trên sân khác ID nội dung. Giữ thứ tự và kích thước bảng mã ngắn trong `src/domain/codes.ts`. Mở rộng bằng phiên bản mới hoặc mã dài, giữ bộ giải cũ.
- Tách dữ liệu Phòng thử và Đấu máy. Giữ khóa localStorage hoặc chuyển đổi và thử dữ liệu cũ. Ván và màu cục bộ ở trên máy. Chỉ hai ghế PvP gửi màu tới `/api/pvp`. Máy chủ kiểm tra quyền, nước đi và lọc từng nhịp theo ghế, kể cả phát lại. Loại vé, bản ghi phòng và màu kín khỏi URL, nhật ký và tệp chia sẻ.
- `src/core/engine.ts` là nguồn luật chung cho Vue, AI và PvP. Dùng `legal` rồi `step`. Đăng ký tại `src/core/skills/index.ts`, đặt `targets` cạnh `resolve` trong bảng bộ, pack hoặc nhóm TV. Theo mục 3 và kiểm tra `src/core/replay.ts` khi đổi kết quả. AI chỉ nhận `visible(state, side)`. Phân biệt đang lộ với từng thấy.
- Phát nước máy và hiệu ứng từng nhịp. Giữ tạm dừng, phát lại, phản ứng, cảm ứng và dự phòng khi Worker lỗi. Ưu tiên màn dọc nhỏ và tái sử dụng bàn cờ qua các khung hình.
- Bốn Vua có tám nhánh TV1. Giữ ID gốc và lưu mã nhánh riêng. Xem [Tứ Sắc](docs/CONTENT.md#1d-tứ-sắc-và-vexillia) cho Kỳ Vương. Chưởng kỳ là HB1-CK trong Hợp Binh. Chỉ triển khai nhánh Tướng, TV2, cảnh giới mới, mùa, banlist hoặc thay đổi phí, điều kiện thắng khi được giao.

## Đấu máy và ván lưu

- Ba mức khó dùng chung luật và Vương Uy. Giữ `ult` từng phe khi lưu, phát lại và Hộ Giá. Chỉ QN chính Vua mới cấp lại quyền dùng ở dạng gốc.
- Truyền và kiểm tra `difficulty` ở Worker lẫn luồng chính. Menu ván mới dùng `normal`, ván cũ thiếu trường dùng `hard`. `effort` là ngân sách tính toán riêng.
- Trong `src/core/`, chỉnh Kho đội ở `adaptive.ts`, tách `custom` khỏi ID chính thức và chạy `npm run league:vault`. Chiến thuật bộ ở `strategies.ts`, tìm nước ở `ai.ts`, mức khó ở `difficulty.ts`. Truyền đúng bốn quân. Thêm chiến thuật thì cập nhật `profiles`, mô tả và kiểm thử.
- Script Node dùng đuôi `.ts` cho import nội bộ và `erasableSyntaxOnly`. Chạy `npm run league:levels` khi đổi chiến lược. Nếu đổi cách tính ở Khó, ghi lý do và so với mẫu v24 trước khi sửa kỳ vọng.
