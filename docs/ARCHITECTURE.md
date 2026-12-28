# Kiến trúc của Tiễn Vua

## Một ứng dụng cho PC và điện thoại

Vite dựng ứng dụng web tĩnh từ `index.html`. `src/main.ts` tải giao diện và gắn `src/App.vue`. Vue 3 quản lý menu, điều hướng, hộp thoại và thông báo. Mỗi màn hình là một component Vue với TypeScript strict. Giữ thứ tự CSS khi đổi giao diện. Hai bố cục dọc và ngang dùng chung trạng thái trận.

| Màn hình | Tệp dưới `src/views/` | Nơi xử lý chính dưới `src/` |
| --- | --- | --- |
| Thư viện | LibraryView.vue | `features/library/` chứa hồ sơ quân, so sánh, trình soạn dữ liệu |
| Sổ quân | RosterView.vue | `domain/catalog.ts` và `ui/Ability.vue` cung cấp thông tin quân và chiêu |
| Tra chiêu | SkillsView.vue | `ui/Finder.vue`, `ui/Picker.vue` cùng danh sách chiêu trong catalog |
| Ghép đội | DeskView.vue | `domain/desk.ts`, `domain/codes.ts` và `features/desk/` quản lý ID, mã đội, màu kín, Lực và Ấn |
| Đấu máy | DuelView.vue | `features/duel/` chứa thiết lập, bàn, điều khiển, lượt và hoạt ảnh |
| Học chơi | LearnView.vue | `features/learn/` chứa lộ trình, bài tập, phát lại và tiến độ |
| Bàn ghi | ManualView.vue | `features/manual/RecordBoard.vue` và `manual.ts` ghi ván, thông tin đã lộ và hoàn tác |
| Luật chơi | RulesView.vue | `data/rulesData.json` chứa quy tắc, từ khóa và ý tưởng dự kiến |

- `ui/MainNav.vue` dùng danh sách trang của `domain/navigation.ts`. Màn hình tối đa 980 px giữ bốn mục chính. Trang mới tự đưa vào Thêm. Bảng Thêm dùng `ui/Modal.vue`.
- `domain/navigation.ts` giữ trang đang mở và ngăn xếp hộp thoại. `ui/Modal.vue` dùng dialog của trình duyệt. `domain/storage.ts` đọc và ghi theo đường dẫn. `domain/types.ts` khai báo dữ liệu của bộ quân, bàn ghi và Ghép đội.
- `data/catalog.json` định nghĩa bộ và pack. `features/library/DataManager.vue` dùng `domain/catalog.ts` để kiểm tra dữ liệu người chơi nhập. Đấu máy chỉ nhận những quân đã có xử lý trong bộ luật.
- `features/formation/TeamVault.vue` quản lý kho, `SaveTeam.vue` lưu nhanh. Cả hai đi qua `savedTeams.ts` để ghi, kiểm tra tên và xử lý xung đột. Mỗi mục chỉ có `name` và `ids`. `domain/desk.ts` ưu tiên khóa `teams.v1` theo đường dẫn. Khi khóa này chưa có, đọc `desk.pairs` từ v39. Mảng rỗng là kho hợp lệ. Khi nhận sự kiện storage, chỉ đồng bộ kho. Bộ theo dõi bàn ghi bỏ qua thay đổi riêng của kho. Tên bản đang được chọn giữa nhiều bản trùng ID được nhớ trong phiên bằng WeakMap.
- Trình sửa trong kho cho phép ID trống ở giai đoạn chọn quân. Khi lưu, kiểm tra lại bốn ID khác nhau và một Vua. Mỗi thao tác quản lý chỉ tác động tới kho. Nạp vào phe hoặc cấu hình đấu luôn cần thao tác riêng. Dữ liệu ván và mã chia sẻ không thay đổi.
- `features/formation/TeamDraft.vue` dùng chung cho hai màn hình. Chỉ số slot âm mở thẻ đội, 0–3 mở vị trí tương ứng. `formation.ts` tạo danh sách từ danh mục hiện hành, tìm cả chiêu nhánh, giữ ID gốc. Mỗi lần xếp tạo một bản nháp chỉ có ID, chỉ số hàng và nguồn P/Q nếu có. `commitDesk` đối chiếu ID cũ khi xác nhận. Trong Đấu máy, kiểm tra quyền xem màu ở `sideColors` và lọc quân theo `E.cards`. Tải lõi trận khi vào Đấu máy hoặc Học chơi.
- `features/duel/DuelSetup.vue` tạo cấu hình. `match.ts` lập ván và tạo mô tả. `Arena.vue`, `Bank.vue`, `Chasm.vue` vẽ bàn. `Commands.vue` mô tả chiêu đang chờ phản ứng. `useMatch.ts` điều phối quyền hành động, máy, lưu ván, dừng và xem lại. `effects.ts` quản lý chuyển động và âm báo. Dùng chung sân và chuyển động với Học chơi.
- `features/duel/bot.ts` định nghĩa yêu cầu và kết quả của Worker. `bot.worker.ts` nhận dữ liệu đã che và trả về một hành động. Luôn kiểm tra mã yêu cầu và tính hợp lệ trước khi chơi.

## Chốt đội v48

- `DuelSetup` giữ lựa chọn riêng do `sealedBot` rút trước khi nhận danh sách người chơi. Chốt tạo bản sao bốn ID, tách khỏi Kho đội. Đấu tập dùng đường chọn thủ công. Sau khi công khai, chỉ bốc P/Q một lần, sau đó gán màu. Ván đấu dùng cùng `start` và phép che `visible`. Chơi lại ở chế độ kín mở một lần chọn mới.
- `BlindBoard` giữ tạm hai đội A/B trong bộ nhớ thành phần. Mỗi mã được giải độc lập. Chỉ sau khi bốc mới xếp lại theo P/Q. `beginBoard` sao chép ID và lọc màu theo vai, để nguyên Ghép đội, không ghi nháp vào lịch sử ván. Không có kết nối phòng mạng. Không coi màn hình che là bảo vệ trước người có quyền truy cập bộ nhớ máy chủ trò.
- `SealedLineups` và `SecretColors` dùng chung trong ba luồng. Bài tập mở màn dùng kết quả bốc định sẵn để khớp bố trí của sân tập, không lưu vào ván thật.

## Thêm bài học

1. Chọn chương trong `src/features/learn/basics.ts` hoặc `advanced.ts`. Dùng ID ổn định để bảo toàn tiến độ. `setup` đặt thế đầu và màu kín. `lead` tạo các sự kiện cần thiết trước quyết định đầu tiên.
2. Mỗi `doStep` mô tả một lựa chọn của học viên, mục tiêu, lời giải và các đáp trả định sẵn. `course.ts` tìm đúng một hành động qua `E.legal`, chạy `E.step` cho từng phe và giữ khung hình do lõi luật phát ra. Khi còn bước sau, đối thủ mặc định cho qua và nhường nếu hợp lệ. Ghi rõ phản ứng khác trong kịch bản.
3. `player.ts` phát từng khung, đánh dấu cầu và ô, kiểm tra hành động khi tự tập. `LessonRoom.vue` đặt điều khiển vào hai slot của `Arena.vue`. Chế độ học dùng cùng Bank, Chasm, FieldTray và effects. Chỉ trận thật tạo useMatch và Worker. `progress.ts` lưu `learn.v1` riêng theo đường dẫn.
4. Chạy `npx vitest run tests/unit/learn.test.ts` để kiểm tra kịch bản, giao diện chạm và khóa lưu. Khi thêm tệp mới nhớ cập nhật `tools/files.txt`.

## Lõi TypeScript

| Tệp dưới `src/core/` | Trách nhiệm |
| --- | --- |
| model.ts | Kiểu của quân, hành động, trạng thái trận, ảnh hoạt họa và góc nhìn đã che |
| engine.ts | Tạo trận, chiếu góc nhìn, sinh hành động hợp lệ, trả phí và thi triển chiêu |
| strategies.ts | Ba chiến thuật. Xung Phong ưu tiên truy kích, Liên Trận ghép hàng, Thủ Thành lùi và phản đòn |
| adaptive.ts | Đánh giá đội tùy chọn, dò cơ hội nối chiêu qua quân khác bằng bộ luật chung |
| ai.ts | Dựng các cách bố trí khớp thông tin đã biết, đánh giá, xếp nước và tìm kiếm có cắt tỉa alpha-beta |
| difficulty.ts | Danh sách mức, tên tiếng Việt, lời giải thích, mức mặc định và kiểm tra dữ liệu nạp lại |

`Action` là kiểu hợp phân biệt theo `kind`. Nước đẩy chính phải có quân và số bước 1 hoặc 2. Khai chiêu cần mã, chỉ số chiêu, quân khai, các đích và danh sách quân bị đẩy. Chỉ chiêu dạng `CastAction` được đặt vào `pending`. `Engine` lấy kiểu trực tiếp từ `createArena`.

`Masked` có dấu nhận diện chỉ tồn tại khi kiểm tra kiểu. `visible` chịu trách nhiệm xóa ID đối phương chưa lộ trước khi trả về góc nhìn này. Không ép kiểu trạng thái đầy đủ để qua bước kiểm tra. Khi máy dựng thế giả định, chỉ ID từ danh sách công khai và ID từng thấy được dùng để điền vị trí còn trống. Sau đó mới có thể tính một nước theo luật chung.

## Chiến thuật và độ khó

Ba giá trị `Profile` vẫn ứng với ba bộ chuyên. `BotProfile` bổ sung `custom` cho mọi lựa chọn từ Kho đội. `Setup.opponent` chỉ nhận bản sao tên và ID. Khi vào trận, `Match.botName` dùng để hiển thị, còn `s.teams[1-me]` giữ danh sách gốc kể cả khi xóa đội hoặc đấu lại. Tên đội và dữ liệu Kho đội không được gửi cho AI.

AI linh hoạt chấm đội hình theo từng quân còn trên cầu, thế hàng, dấu di chuyển, cơ hội dùng Lực và Thăng Vị. Ở Vừa và Khó, trước khi thu hẹp danh sách, `partnerPlays` dựng tình huống đối phương cho qua và nhường nếu hợp lệ. Máy tìm chiêu mới mở của đồng đội qua `legal`, đo kết quả qua `step` và giảm trọng số khi có thể bị chặn. Máy chỉ lấy một vòng phân bố ID ẩn cho bước này. Tìm kiếm chính xét cả các phản ứng và mỗi lần nhận quyền máy tính lại.

Mỗi chiến thuật chấm thế trận bằng `shape`, chấm ưu tiên nước bằng `plan` và chọn nhánh đáng tính tiếp bằng `extend`. Độ khó không đổi tài nguyên, quân ẩn, luật hay phí.

- **Dễ** lấy mẫu các hoán vị quân ẩn, đánh giá kết quả ngay sau một hành động và giả định chiêu được cho qua. Máy chọn trong tối đa ba nước gần điểm tốt nhất theo dữ liệu lượt công khai. Nếu có nước thắng chắc, máy chọn nước tốt nhất.
- **Vừa** tính đáp trả ngắn, độ sâu cơ sở 2, ưu tiên bốn ứng viên và giữ phương án nhường. Giới hạn effort ở 0,16.
- **Khó** dùng tìm kiếm theo từng độ sâu. Độ sâu cơ sở 6 cho Xung Phong và Liên Trận, 7 cho Thủ Thành khi đủ ngân sách. Chuỗi phản ứng, thế nguy và nhánh đặc trưng có thể kéo dài phép tính. Điện thoại và nhánh dự phòng có thể giảm ngân sách để tránh giật.

Cả Worker và nhánh dự phòng gọi cùng hàm sinh `search`. Worker chạy đến kết quả bằng `think`. Khi Worker không chạy được, `useMatch` thực hiện từng phần ngắn. `difficulty` thuộc ván, còn `effort` là ngân sách tính cho mỗi quyết định. Không lưu thông tin tốc độ thiết bị vào mức khó.

## Trạng thái trận

`createArena(books)` tạo bộ luật dùng chung cho web, máy, mô phỏng và phòng thử. ID quân trong đội khác chỉ số cầu. Tại `men[i]`, phép chia nguyên `i / 4` cho phe, phần dư cho màu theo thứ tự Vàng, Xanh nhạt, Xanh dương, Hồng. Vị trí `p` từ 0 đến 4 trên cầu, 5 trong Vực, 6 trục xuất. `n` là Lực, `f` là đang lộ, `known` là đã biết, `used` là các bit đánh dấu chiêu đã dùng.

- `who` là chủ lượt, `at` là bên có quyền hành động. Q chỉ định quân mở màn cho P. Sau đó `pre`, `move` và `post` lần lượt là đợt trước, cú chính và đợt sau. Chỉ cú chính thay đổi lệnh. Một bước chỉ vào phe chủ lượt, hai bước chỉ vào phe kia. Nếu rơi thì dùng phe đối diện quân rơi cho lệnh kế, kể cả sau Hộ Giá hay Quy Nguyên.
- `src/core/orders.ts` là nơi tính lệnh cho cả hai chế độ. `nextCommand` nhận ô đích tuyệt đối trước khi xử lý cứu Vua. `cmd` của Đấu máy và `q` của Bàn ghi dùng −1 lúc mở màn, 0–7 cho màu cố định, 10 và 11 cho chọn màu phe P và Q sau cú rơi. Không dùng 10 hoặc 11 để truy cập mảng quân. Dùng `orderLabel` để hiển thị.
- `resolveCommand` chỉ tính lệnh có hiệu lực theo khả năng đẩy tại thời điểm xét. Giữ màu gốc trong đợt chiêu. `pushTargets` liệt kê đích cho Đấu máy và AI, `canPush` kiểm tra từng nước đi ở cả hai chế độ. Tại cú chính, lệnh màu có đích không hợp lệ chỉ mở các màu hợp lệ của phe đối diện. Cả hai Vua còn trên cầu trong ván đang chơi.
- Khi đọc dữ liệu cũ, −1 giữa ván máy hoặc 8 trên Bàn ghi là lệnh sau cú rơi. Dùng phe của quân bị đẩy trong cú chính gần nhất. Nếu lịch sử thiếu, hỏi phe đã rơi. Không suy đoán từ quân trong Vực vì kỹ năng cũng có thể làm quân rơi.
- Luôn gọi `legal(s)` lại khi trạng thái đổi, nhất là sau kháng, trục xuất, chọn mục tiêu hoặc cấp Lực. Gửi một đối tượng hợp lệ vào `step(s, action, history, record)`. Không tạo nước đi từ chuỗi văn bản trên thẻ. Kiểm tra kết quả `won` trước khi hỏi hành động tiếp theo.
- Một lần step có thể sinh nhiều ảnh trạng thái. Callback record cấp từng mốc cùng nhãn, mục tiêu, hiệu ứng và vị trí cũ. `useMatch.ts` phát các mốc theo thứ tự. Khi đang phát, bản lưu giữ trạng thái trước nước đi và `playing`. Khi kết thúc mới ghi kết quả và bỏ `playing`. Phát lại để xem chỉ thay đổi hình hiển thị. Đổi màn hình hay mở lại trận phải huỷ lượt tính cũ và tránh áp dụng cùng kết quả hai lần.
- AI nhận `visible(s, at)`. Chỉ các quân đối phương đã biết có ID. Máy suy luận trong các cách bố trí phù hợp, dùng tiêu chí theo chiến thuật đã chọn. Worker được dùng lại, bộ dữ liệu gửi lúc khởi tạo. Có đường chạy theo từng phần trên luồng chính. Không đưa nguồn trạng thái thật vào hàm đánh giá.

## Các bất biến của luật

1. Còn 1 Ấn trước lúc Vua rơi vẫn được Hộ Giá. Trừ 1 rồi về gốc, vẫn lộ. Vua vốn ở TV0 giữ Lực. Vua có nhánh sẽ thoái vị về TV0 và giữ nguyên Lực. Chỉ thua khi Vua rơi lúc đã hết Ấn. Kháng Chỉ có thể dùng Ấn cuối nhưng không chặn Vương Uy.
2. Ngưỡng Lực và phí Lực là hai giá trị riêng. Mất rồi nhận lại đúng mốc sẽ hồi chiêu tương ứng. Ghi từng thay đổi, tránh gộp thành một số dư cuối. Không vì hồi Lực mà biến quân đã lộ thành ẩn.
3. Quy Nguyên tốn 1 Ấn. Đưa quân về ô 0 trên cầu cũ, đặt lại Lực, dấu dùng và trạng thái lộ. Không xoá trí nhớ của đối thủ. Vua được đặt lại Vương Uy. Kiểm tra lại các sự kiện còn hiệu lực của quân khác trong đợt.
4. Hộ Giá, Quy Nguyên, trục xuất và rơi là các sự kiện khác nhau. Chi tiết xem `src/data/rulesData.json`. Nếu mã và luật lệch nhau, ghi lại thế cờ cụ thể và sửa kèm kiểm thử.
5. Vương Uy có trong mọi ván. Dùng 3 Lực khi đúng điều kiện, một lần ở dạng hiện tại. Dấu `ult` độc lập với các bit `used`. Không đặt lại `ult` khi sang lượt hoặc tích lại Lực.

## Điều khiển trên sân từ v34

- `Arena.vue` lưu quân đang chọn, chuỗi đích và khoảng đẩy trong Vue. `Bank.vue` tách hai nút trên mỗi cầu. Bảng tên phát `info` để mở hồ sơ qua kiểm tra `known`. Mặt cầu phát `inspect` hoặc `step` để thao tác. Đóng hồ sơ giữ nguyên các lựa chọn đang chờ. `FieldTray.vue` hiện chiêu theo quân, xác nhận, hủy và phản ứng. `Commands.vue` chỉ hiện chiêu đang chờ và không suy ra vị trí Vua ẩn. `Chasm.vue` dành vùng giữa cho nút Rơi và phản ứng. Khung thao tác đặt theo vị trí quân, đích và khoảng trống. Chỉ đo lại khi chọn, đổi đích hoặc đổi kích thước, không đo liên tục khi phát hoạt ảnh.
- `targeting.ts` lọc lựa chọn do `legal` trả về. Luôn chuyển chính đối tượng hợp lệ cho `useMatch.play`. Tách thứ tự bấm khỏi thứ tự giải quyết các cặp đối xứng. Với chiêu có vai trò khác nhau, rà `ordered` và `roleHint` khi thêm mã mới.
- Dự báo chạy trên bản sao với quân địch chưa biết được thay bằng tướng thường. Dấu rơi dừng ở mép vực, không dự đoán Ấn hoặc danh tính. Bỏ dự báo khi còn chờ địch chọn đích. Không ghi diễn biến, phát âm hoặc gọi máy trong lúc chọn. Đổi danh sách hợp lệ thì xóa lựa chọn cũ.
- `SkillBook.vue` tra chiêu theo dạng và bậc, nhận hàm kiểm tra tùy ngữ cảnh. `court.css` chứa giao diện chung, `battle.css` điều chỉnh sân theo chiều rộng. Giữ quân cờ và ký hiệu hiện có, không cần ảnh chân dung.

## Thăng Vị từ v28

- `src/data/promotions.json` chứa sáu nhánh và 30 chiêu. `src/core/promotion.ts` tra cứu theo mã và xét thế cờ. Dữ liệu thẻ gốc, số màu, bảng mã đội và chiến thuật máy vẫn dùng `id` gốc. Tên và bộ chiêu hiện hành theo `Man.form` hoặc `ManualGame.forms[i]`. Thiếu trường là TV0.
- `legal` sinh `promote` khi đúng lượt và quyền, trước hoặc sau cú chính. `step` kiểm lại điều kiện, lật không phát Lộ, đốt toàn bộ Lực, thay dạng và xóa dấu của bộ cũ. Giao quyền cho đối thủ ngay, không mở cửa Kháng Chỉ. Từ v48, khi Hộ Giá cứu Vua có nhánh, lõi chỉ bỏ `form` trong nhịp `demote`. Bàn ghi đặt `forms[i]` về `null`. Giữ nguyên `n` và `lv[i]` tại lúc rơi. Giữ trạng thái lộ, dấu dùng chiêu theo bậc và VU. Khi tích Lực trở lại, áp dụng quy tắc hồi chiêu theo bậc như thường lệ. QN xóa dạng, hồi lệnh và VU gốc, giữ ký ức về quân từng thấy.
- `castSkill` đọc theo mã nhánh lúc khai. Bit 0 của `used` dành cho L0 thường của TV1. `fallen` giữ sự kiện rơi của tướng trong Vực khi cơ hội Rơi đã dùng. `pushed` phân biệt bị đẩy với tiến do đặt ô. Đẩy một đích bằng chiêu vẫn dùng `hit` cho Quân sư.
- `SkillBook.vue` dùng cho Sổ quân, Đấu máy và Bàn ghi. Bàn ghi kiểm thế TV bằng `promotionError`. Với chiêu nhánh, `formEvent` dựng trạng thái từ phần công khai để hỏi `legal`. Người chơi xác nhận phản ứng Chặn, chọn đích và ghi tay chuyển động. Nếu chưa biết màu của Vua đã ra lệnh thì người ghi xác nhận vai trò khi QN. Mã đội không mang màu hay nhánh.
- Muốn thêm nhánh, cập nhật dữ liệu, điều kiện, `legal`, `resolve`, cách định giá ở `ai.ts`, mô tả đích và thế mẫu. Kiểm tra cả hai phe, cửa cho đối thủ phản ứng, hồi chiêu và bảo mật. Xem `tests/unit/promotion.test.ts`.

## Mở đầu và thông tin kín từ v26

- Trên thẻ TV0, `skills[0]` là Sân (A, S, N), Lộ (L) hoặc Vương Lệnh (I). Có thể gắn một chiêu Lộ phí 0 vào `skills[0].reveal` của Sân. Tên mã phụ là `ID:0L`, chỉ số `b` vẫn bằng 0. Đọc thẻ đang khai bằng `castSkill`. L1–L3 không chứa Sân, Lộ hoặc Vương Lệnh.
- `l` là cơ hội Lộ trong đợt. Lật trên cầu khi bị ép hoặc khai chiêu sẽ mở cơ hội, kể cả chiêu bị chặn. Rơi, hết đợt và Quy Nguyên xóa cơ hội. Tăng Lực chỉ hồi L1–L3.
- Vương Lệnh dùng `i = -1`. Đọc Vua từ `casterId` trong danh sách công khai. Không gắn chỉ số cầu nguồn vào phản ứng, dữ liệu máy, hoạt ảnh hay nhật ký. Đích thật ở `a`. Khoảng lùi Rút quân là `distance`. Đánh dấu `orders` khi khai, kể cả khi bị chặn. Xóa lúc đổi lượt, QN chính Vua hoặc thay cả bộ chiêu khi TV. Bàn ghi theo dõi lệnh riêng cho phe, không đòi mở bảng kín.
- `recent` giữ tối đa 24 cú chính cùng thế cờ công khai, không có danh tính. Dấu lặp từ v27 dựa vào các đích hợp lệ thay vì mã màu đã vắng. Máy giảm ưu tiên nước vừa đi lặp và vẫn ưu tiên thắng ngay. Không áp giới hạn cho người chơi. Thủ Thành có thể Kháng Chỉ để cắt chuỗi Rút quân kéo dài.

## Dữ liệu và ranh giới triển khai

- `restoreMatch` đọc ván cũ từ `duel.v1`. Thiếu `difficulty` thì dùng `hard`, loại bỏ cờ `vu`, giữ `ult` và phần phí đã trả. Từ v26, đổi các chiêu Lộ đang chờ sang `:0L` và thay nguồn lệnh Vua cũ bằng -1. Lệnh đang chờ thi triển theo hiệu ứng mới. Bỏ con trỏ phát lại nếu chiêu cũ đã bị thay thế. Bộ tự tạo không hợp lệ được giữ trong bản sao `additions-legacy` để tải về. Bàn ghi bỏ tùy chọn `allow` khi mở lại hoặc hoàn tác. Ghép đội bỏ `allowBP`. Không ghi đè ván đang chơi khi chỉ mở thiết lập ván mới.

- `TienVua.hub.v1.<pathname>.` là tiền tố localStorage. Các khóa quan trọng gồm `desk`, `duel.v1`, `additions`, `duel-speed` và `duel-silent`. Chế độ màu dùng `tv.theme`. Giữ nguyên origin và pathname khi thay web. Hash `#dau-may` không đổi tiền tố.
- `tileColor` trong `src/core/orders.ts` xác định màu lót trên cả hai sân, cho lệnh đi chính, Chưởng kỳ và máy. Ô 0 và 4 trùng màu nên `flagSquare` chọn ô 4 khi Dựng cờ. Chỉ so màu giữa những quân còn trên cầu.
- Hợp Binh là pack 4 tướng. `reserves` liệt kê các tướng có thể cho dự bị. Xếp nhanh giữ vị trí Vua, thêm đúng ba ID. Đội cũ trong Kho đội và các bài học cũ tiếp tục dùng nguyên thứ tự.
- Web hiện chạy ở thiết bị người chơi. Không có tài khoản, máy chủ trận, ghép phòng hoặc đồng bộ đám mây. Mã đội mã hoá phe và thứ tự bốn ID công khai. Bảng 3 ký tự cũ giữ nguyên. Đội có HB1-CK dùng 4 ký tự với tiền tố nằm ngoài 15.840 mã cũ mỗi phe. Đội tự thêm vẫn dùng mã dài. Màu do mỗi bên giữ riêng. Bản thân bộ nhớ trình duyệt không phải vùng bảo mật khi hai người dùng chung thiết bị.
- Chỉ `dist/` được phát hành. Phòng thử `studio/` dùng chính engine, có thể nhìn cả hai phía và xuất thế cờ giả. Không chép phòng thử, nội dung localStorage hoặc dữ liệu cá nhân vào bản công khai.

## Hiển thị bàn đấu

Bank.vue dùng v-memo theo từng cầu. Khi thêm dữ liệu hiển thị hoặc điều kiện chọn, cập nhật cả mảng phụ thuộc của cầu. Ô có quân dùng khóa piece trong từng hàng để giữ SVG qua bước di chuyển. effects.ts quản lý các phần tử tạm của mỗi nhịp. Tùy chọn duel-lite chỉ thay đổi phần trang trí và được lưu riêng với ván.
