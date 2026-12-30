# Kiến trúc của Tiễn Vua

## Luật chiêu từ v85

| Việc | Nơi xử lý |
|---|---|
| Tìm chiêu | `docs/SKILLS.md` sinh từ danh mục và bảng đăng ký. Liên kết tới mã trong tệp của bộ, pack hoặc nhóm TV |
| Viết chiêu | `src/core/skills/deck*.ts`, `pack*.ts` và `promotion*.ts`. Mỗi mã có `targets` và `resolve` trong cùng mục. Quy tắc dùng lại ở `shared.ts` |
| Đăng ký | `skills/index.ts` ghép các bảng, từ chối mã trùng. `skills/slots.ts` ghép ô chiêu với hàm chọn đích khi khởi tạo. Thứ tự theo dữ liệu, độc lập thứ tự tệp |
| Điều phối | `engine.ts` xét quyền và thời điểm, ngưỡng Lực, công khai, trả phí, Hộ Giá và kết thúc ván. Hàm của từng mã dùng giao diện `skills/types.ts` |
| Chọn đích | `features/duel/targeting.ts` dùng một hồ sơ cho vai trò và lời nhắc. Hàm `landings` dùng cùng `step` với PvP, AI và Đấu máy |
| Phát lại | `core/replay.ts` chọn phiên bản dựa trên bản ghi. Máy dùng các mốc `revisions` trong từng lượt, PvP đánh dấu từng sự kiện. Mặc định v84 cho bản ghi chưa có phiên bản. Lệnh từ khách luôn được đối chiếu với luật hiện tại |

`targets` không trả phí, không thay đổi quân. `a` giữ thứ tự đích đã chọn và `hits` giữ những quân bị nhắm đẩy. Hai danh sách có thể khác nhau. Ví dụ Dư chấn đếm `hits` đúng một lần khi xử lý, đẩy lần lượt theo màu. Tách phần phát lại của luật cũ khỏi đường đi nước mới. Khi sửa kết quả, thêm ca cho cả hai phiên bản.

## Nội dung bộ và pack

Đọc [quy trình ra bộ và pack](CONTENT.md). `tools/content.ts` dùng `tools/contentData.ts` để tạo, kiểm tra và nhập bản nháp. Quy tắc ô chiêu ở `src/domain/bookRules.ts` dùng chung cho dữ liệu chính thức và dữ liệu do người chơi nhập. Chỉ nguồn chính thức ở `src/data/catalog.json` được đưa vào máy và PvP.

Hồ sơ, nét SVG và gợi ý khóa ở `src/data/identities.json` dùng chung ID với danh mục và nhánh. `src/domain/origins.ts` ánh xạ về địa danh. `src/domain/identities.ts` cung cấp dữ liệu cho Insignia, SkyMap và prompts. Khi thêm nhánh, bộ lọc lấy tag từ dữ liệu và Phòng thử lấy mã bộ từ trường set.

## Tải đầu game và lệnh trên sân v74

- `src/boot.ts` tải `main`, phông chữ, mã Worker, đồ họa và các phần tách riêng qua `src/screens.ts`. Chỉ tải định nghĩa màn hình, chưa tạo phòng, vào ghế hay chạy máy. `src/preload.ts` chạy tối đa 10 tác vụ song song, giữ ảnh đã giải mã theo URL và bỏ mục lỗi để lần sau có thể thử lại.
- Phần trăm dựa trên số tác vụ đã xử lý và lần gắn ứng dụng. Mốc 100% chỉ xuất hiện sau khi tất cả đều thành công. Từ khi có mã chính, đợi tối đa 16 giây cho phần phụ, sau đó cho vào game và để phần chậm tiếp tục tải. Khi mã chính lỗi, hiện nút tải lại.
- Vite gắn mã nội dung vào tên tệp trong /assets/. Máy chủ cho phép bộ đệm trình duyệt giữ các tệp đó tối đa một năm. Trình duyệt có thể thu hồi bộ nhớ sớm hơn. HTML và dữ liệu phòng PvP luôn tách khỏi bộ đệm tài nguyên.
- `CommandCard.vue` dùng chung khung hiển thị và cách che quân. `Commands.vue` cung cấp chiêu còn `OrderPreview.vue` hiển thị lệnh ở khay. `FieldTray.vue` dùng chung khoảng đẩy giữa nút bước và ô trên bàn, dự báo qua `forecastMove`. Chỉ nút xác nhận mới phát lệnh.

## Thẻ trước xác nhận và hiệu năng v73

- FieldTray truyền đường chọn từ Arena sang Commands. Thuộc tính draft giữ các đích đã chạm hoặc được luật xác định duy nhất. Khi đường chọn chưa hoàn tất, không đọc đích giả định từ ứng viên đầu. Trước khi gửi, giữ đúng đối tượng Action của danh sách hợp lệ.
- Quân sư chỉ gửi góc nhìn đã che vào Worker riêng khi có nhiều lựa chọn. Bot trả thứ tự khóa theo mức Dễ. Chỉ gợi ý hành động vẫn thuộc danh sách của ghế hiện tại. Khi Worker lỗi, dùng lại bộ tính chia nhỏ và hủy công việc cũ khi đổi quyền.
- Chỉ mục tìm kiếm tạo khi có truy vấn và làm mới khi thay nguồn. Học chơi tính lời nhắc mà bỏ qua bước thu khung hình khi tra cứu. Máy chủ chỉ lưu lại byte của tài nguyên đóng gói trong vòng đời tiến trình. Phản hồi phòng luôn đi qua API riêng.

## Trạng thái sân và điều hướng

- `playerDecision` trong `features/duel/prompts.ts` chỉ nhận các nước hợp lệ của ghế đang chơi. `Arena.vue` dùng bước chọn cục bộ để hiển thị việc cần làm tiếp. Đấu máy và PvP dùng chung hai hàm mô tả lượt.
- `Arena.vue` ưu tiên chiêu của nhịp hiện tại khi khai, thi triển, chặn và phát lại. Khi người chơi đang quyết định, thẻ dùng chiêu chờ đáp. `Commands.vue` gọi `identity` theo góc nhìn từng ghế, giữ vai trò các đích và xử lý riêng Vương Lệnh công khai. `spell.css` bố trí theo chiều rộng còn lại sau các nút đáp.
- Mỗi chiêu có `brief` để tóm tắt trên sân, kể cả nhánh Lộ và Thăng Vị. Khi thêm chiêu, cập nhật trường này ngay cạnh tên trong dữ liệu. Hộp chi tiết vẫn đọc `text` đầy đủ. `npm run skills` kiểm tra tất cả các nhánh.
- `features/duel/prompts.ts` dùng `rivalDecision` để mô tả bước công khai. Ưu tiên `ask` trước `phase`. Dùng `at` để xác định người đang quyết định vì quyền có thể chuyển giữa lượt của `who`. Không gửi trạng thái trỏ, lựa chọn tạm hay tính nước đi của đối thủ.
- `ui/MainNav.vue` giữ kích thước lớp địa hình khi đổi tỉ lệ. Tọa độ con trỏ được gom bằng requestAnimationFrame. Bản thu nhỏ dùng `coasts.svg` với cùng hệ tọa độ. Không đặt hiệu ứng mờ trên toàn sân phía dưới.
- `css/imperial.css` định dạng la bàn, bàn xếp đội, hồ sơ và lệnh. Nút phủ thẻ đội phải trong suốt để đọc nội dung. Giữ vùng chạm theo kích thước sân và viền hướng dẫn Quân sư.

## Thanh tiêu đề và toàn màn hình

- `App.vue` đặt tiêu đề màn hình tại `.game-hud .hud-title`. Sảnh chính có logo riêng. PvP dùng thanh công cụ riêng để giữ chỗ cho ghế và biểu cảm. Khi có `body.in-match`, sân đấu quản lý toàn bộ vùng chơi.
- `src/css/realm.css` định bố cục theo chiều cao khả dụng, vùng an toàn, màn ngang, dọc, độ sáng và giảm chuyển động. Chỉ phần nội dung `#main` cuộn. Đọc và khôi phục bằng `stageY()` và `scrollStage()` trong `domain/navigation.ts`.
- Đường dẫn gốc mở Sảnh chính. `#thu-vien`, `#so-quan`, `#tra-chieu` và `#luat-choi` đi thẳng vào màn tương ứng. Các liên kết cũ tới phòng, đội hình, bài học và trận máy giữ nguyên.
- `ui/Banner.vue` ghép phong cảnh và bàn cờ từ `imperial-valley.svg` và `throne.svg`. `ui/Relic.vue` vẽ biểu tượng menu. `ui/Insignia.vue` vẽ phù hiệu theo ID đã biết. Chỉ hiển thị danh tính quân khi người xem được phép biết.
- `src/ui/FullscreenButton.vue` gửi yêu cầu trực tiếp từ lần bấm trên phần tử gốc để cả hộp thoại Teleport vẫn ở trong vùng toàn màn hình. Mỗi nút đọc trạng thái của tài liệu, theo dõi sự kiện chuẩn và WebKit, hủy bộ hẹn giờ và gỡ sự kiện khi rời trang. Cả hai nút trong và ngoài menu dùng chung thành phần.
- `public/tien-vua.webmanifest` dùng đường dẫn gốc tương đối, không kèm mã phòng. Khi đổi tài nguyên cài đặt, cập nhật loại tệp của Worker trong `tools/buildOnline.ts` và danh sách đóng gói trong `tools/files.txt`, `tools/package.py`.

## Hiệu ứng và cú Tiễn Vua

- `core/model.ts` khai báo Effect và EffectDetail. Trình ghi nhận chi tiết công khai về hoán vị, cướp Lực, hồi chiêu, Hộ Giá và hồi Ấn ngay khi tính nước. Không suy luận từ chuỗi nhật ký. Thông tin này chỉ tồn tại ở nhịp trình diễn.
- `effects.ts` lấy tọa độ trước khi ghi DOM và thu hồi hoạt ảnh ở cuối nhịp. `ceremony.ts` vẽ các biến đổi lớn, `accents.ts` vẽ các nhịp còn lại. Chuyển động dùng Web Animations, có thể tạm dừng. Vương Lệnh chỉ vẽ trên đích công khai. Bật Nhẹ để bỏ tia phụ, dùng tùy chọn giảm chuyển động của hệ điều hành để giữ dấu tĩnh.
- `forcedFarewell` nhận toàn bộ danh sách nước hợp lệ trong pha đẩy chính. Chỉ kiểm tra Vua sau khi danh sách thu hẹp còn một nước duy nhất và phe bị đẩy không còn Ấn. Tại thời điểm này không thể chọn nước khác. Không gọi hàm trong phần dự báo có lựa chọn. `Farewell.vue` xin xác nhận khi người chơi đi và chỉ hiển thị thông báo khi máy đi. Kết quả do lõi luật quyết định. Hàm play vẫn xác minh nước qua lõi luật. Xem lại dựng lại nhịp cuối từ lịch sử mà không hỏi xác nhận.

- Khi phát nhịp đẩy do máy quyết định, `useMatch.advance` đặt `herald` trên bản sao của nhịp order nếu nhịp tiếp theo là cú rơi đã đánh dấu `farewell`. So phe của quân đích với `actor` để chọn màu cho cả thông báo và cú rơi. Không thêm nước, sửa ván lưu hay ghi nhịp giả vào nhật ký.
- `Readout.vue` theo dõi cầu đang xem. Chỉ đọc `peekState.lane` trong thành phần này để di chuột không làm mới toàn bộ Arena. `FieldTray` giữ tọa độ tại phần tử bảng lệnh và vẫn đo lại khi thay đích hoặc đổi bố cục.

## Tùy chọn trận và Vân Hải trên màn hình nhỏ

- `features/duel/DuelOptions.vue` dùng `Modal` chung và nhận các giá trị đã mở từ `useMatch` qua Arena. Dùng `playSpeeds` và `setSpeed` cho cả phím đổi tốc độ và bộ chọn trực tiếp, giữ khóa lưu hiện tại.
- `duelOptions.css` chỉ thay đổi hộp thoại chứa menu trận. `pocketCourt.css` chỉ áp dụng đến 980 px, không thay đổi bố cục bàn. Bàn cổ điển dùng dải cảnh tĩnh `assets/van-hai-river.svg`. Sân Vân Hải dùng `desktop/court.css` cho phong cảnh, chất liệu và quân cờ chung, `desktop/compact.css` cho khổ hẹp hoặc cảm ứng. `wide` chỉ bật cách bố trí PC, bảng xem nhanh và nút toàn màn hình trên đầu sân.
- `zones.css` và `ui/ZoneMark.vue` dùng trong Arena. Năm ô trong DOM luôn giữ đúng hình học khi quân rời cầu. Khi có ô đáp, gỡ lớp phủ vùng trước khi hiển thị ô dự kiến.
- `css/vanHai.css` dùng bảng màu tối duy nhất. `css/palace.css` vẽ khung chung và địa danh, `ui/useFolio.ts` chia trang theo kích thước màn hình. `css/harbor.css` định bố cục Thư viện, `ui/Banner.vue` và `ui/Cover.vue` vẽ phong cảnh và bìa. Dùng ảnh SVG tĩnh để các bìa lặp lại dùng chung tài nguyên.

## Sân Vân Hải và màn tải

- `index.html` chứa hình vương miện, kiểu hiển thị và màn khởi động trước khi Vue chạy. `src/ui/LoadingScreen.vue` dùng chung biểu tượng và kiểu này khi Suspense chờ màn hình, hoặc khi lớp chuyển cảnh vào trận tự mờ. Không dùng đồng hồ giả tiến độ.
- `features/duel/useCourt.ts` kiểm tra khổ màn hình và thiết bị trỏ. Tải động `desktop/kit.ts` cùng CSS trên cả điện thoại và PC khi chọn Vân Hải. `App.vue` bắt đầu tải song song với màn đấu, chờ phần đồ họa tùy chọn tối đa 120 ms. Nếu tải chậm, bàn chuẩn hoạt động trước. Lựa chọn `classic-pc` lưu độc lập với ván.
- `Arena.vue` vẫn sở hữu bàn, nhịp và lệnh. Khi đổi sân chỉ thay lớp trang trí và hình quân trong `Bank.vue`. `desktop/Backdrop.vue` và `src/assets/van-hai.svg` không bắt sự kiện. Không thêm vòng lặp vẽ toàn sân. Các quân dùng chung một bộ định nghĩa trong `desktop/TokenSymbols.vue` với tiền tố riêng theo sân.
- Kiểm tra `known(s, viewer, i)` trước khi dựng `desktop/Readout.vue`. Cả bảng xem nhanh và `FieldTray.vue` dùng `quickSkills.ts`. Chỉ đánh dấu khả dụng cho bên người chơi đang có quyền. Phản ứng, chọn đích, thông báo hoạt ảnh và chú thích bài học luôn được ưu tiên.

## Hai máy và một người xem

Đường dẫn #may-dau-may dùng DuelView với WatchSetup. Đổi chế độ sẽ tháo Arena và dọn Worker cũ. watch.ts tạo trận với ghế gần là P và nearBot, ghế xa là Q dùng các trường bot hiện có. Trận người chơi không có nearBot. pilotAt lấy cấu hình theo s.at, kể cả lúc chen ngang. Worker và nhánh dự phòng đều nhận E.visible(s, s.at), hồ sơ và mức khó của ghế đó. Người xem không có quyền hành động.

Chỉ dùng ALL_PIECES và PUBLIC_ONLY trong lớp hiển thị. Trạng thái lộ và dấu đã thấy của engine không thay đổi. Trận người chơi dùng duel.v1, trận xem dùng duel.spectator.v1. Lưu hành động đang phát trước khi chạy hiệu ứng. Chỉ ghi nhật ký khi hoàn tất hành động. Khi xem lại giữa một hoạt ảnh, useMatch giữ riêng hoạt ảnh đang phát và con trỏ để phục hồi sau đó.

## Bảng lệnh và nhật ký Đấu máy

Trong src/features/duel, prompts.ts tạo nhãn theo trạng thái công khai và mô tả lý do khóa. Khi thêm kỹ năng, cập nhật gợi ý điều kiện, vai trò chọn đích trong targeting.ts và kiểm thử tương ứng. Chỉ E.legal cấp quyền hành động. FieldTray.vue dùng thanh xác nhận cố định cho Đấu máy, giữ vị trí theo hướng dẫn ở Học chơi.

recording.ts lưu một mốc mỗi lượt và khóa hành động, kể cả nhường. Mốc giữ thông tin đã biết tại thời điểm đó, bỏ ID vì thứ tự quân theo cầu không đổi trong trận. TurnLog.vue mở lượt hoặc vị trí từ history.beat. useMatch.ts phát lại trên bản sao bằng E.legal và E.step, tách khỏi máy và ván thật. Giữ mốc từ lượt sớm nhất còn trong 250 mục nhật ký. Nếu thay đổi luật hoặc actionKey, bảo đảm nhật ký cũ vẫn đọc được bằng chữ.

## Một ứng dụng cho PC và điện thoại

Vite dựng ứng dụng web tĩnh từ `index.html`. `src/boot.ts` điều phối việc tải trước và gọi `mountGame` trong `src/main.ts` để gắn `src/App.vue`. Vue 3 quản lý menu, điều hướng, hộp thoại và thông báo. Mỗi màn hình là một component Vue với TypeScript strict. Giữ thứ tự CSS khi đổi giao diện. Hai bố cục dọc và ngang dùng chung trạng thái trận.

| Màn hình | Tệp dưới `src/views/` | Nơi xử lý chính dưới `src/` |
| --- | --- | --- |
| Sảnh chính | MenuView.vue | Chọn chế độ, hiển thị lượt của ván máy chưa kết thúc, điều hướng bằng phím mũi tên |
| Thư viện | LibraryView.vue | `features/library/` chứa hồ sơ quân, so sánh, trình soạn dữ liệu |
| Sổ quân | RosterView.vue | `domain/catalog.ts` và `ui/Ability.vue` cung cấp thông tin quân và chiêu |
| Tra chiêu | SkillsView.vue | `ui/Finder.vue`, `ui/Picker.vue` cùng danh sách chiêu trong catalog |
| Đội hình | TeamsView.vue | `features/formation/TeamVault.vue`, `TeamDraft.vue` và `domain/desk.ts` quản lý kho dùng chung |
| Đấu người | PvpView.vue | `features/pvp/` giữ ghế và sảnh, `features/duel/Arena.vue` trình diễn nước từ máy chủ |
| Đấu máy | DuelView.vue | `features/duel/` chứa thiết lập, bàn, điều khiển, lượt và hoạt ảnh |
| Học chơi | LearnView.vue | `features/learn/` chứa lộ trình, bài tập, phát lại và tiến độ |
| Luật chơi | RulesView.vue | `data/rulesData.json` chứa quy tắc, từ khóa và ý tưởng dự kiến |

- `features/duel/advisor.ts` chỉ chuyển `E.visible` vào trình tìm kiếm một nước ở mức Dễ. Đối chiếu thứ hạng với chính danh sách hợp lệ của ghế qua `actionKey`. Chỉ trả đề xuất cho `Arena.vue`, không gọi chức năng đánh quân. Hủy tính khi đổi lượt, ngắt kết nối, tắt hỗ trợ hoặc rời màn.
- `ui/MainNav.vue` dùng danh sách trang của `domain/navigation.ts`. La bàn mở bản đồ `assets/van-hai-map.svg`. Các mốc trong `terrain` dùng hệ tọa độ 1440 × 900. Khi đổi vị trí kiến trúc cần đổi cả điểm chạm và kiểm tra di chuyển bằng bàn phím.
- `domain/navigation.ts` giữ trang đang mở và ngăn xếp hộp thoại. `ui/Modal.vue` dùng dialog của trình duyệt. `domain/storage.ts` đọc và ghi theo đường dẫn. `domain/types.ts` khai báo dữ liệu của bộ quân, đội đã lưu và các kiểu cũ.
- `data/catalog.json` định nghĩa bộ và pack. `features/library/DataManager.vue` dùng `domain/catalog.ts` để kiểm tra dữ liệu người chơi nhập. Đấu máy chỉ nhận những quân đã có xử lý trong bộ luật.
- `features/formation/TeamVault.vue` dùng chế độ manager tại #doi-hinh và chế độ chọn trong các màn chuẩn bị đấu. Kho đi qua `savedTeams.ts` để ghi, kiểm tra tên và xử lý xung đột. Mỗi mục chỉ có `name` và `ids`. `domain/desk.ts` ưu tiên khóa `teams.v1` theo đường dẫn. Khi khóa này chưa có, đọc `desk.pairs` từ v39. Mảng rỗng là kho hợp lệ. Khi nhận sự kiện storage, chỉ đồng bộ kho. Bộ theo dõi bàn ghi bỏ qua thay đổi riêng của kho. Tên bản đang được chọn giữa nhiều bản trùng ID được nhớ trong phiên bằng WeakMap.
- Trình sửa trong kho cho phép ID trống ở giai đoạn chọn quân. Khi lưu, kiểm tra lại bốn ID khác nhau và một Vua. Mỗi thao tác quản lý chỉ tác động tới kho. Nạp vào phe hoặc cấu hình đấu luôn cần thao tác riêng. Dữ liệu ván và mã chia sẻ không thay đổi.
- `features/formation/TeamDraft.vue` là trình soạn trong Đội hình. `formation.ts` tìm quân và chiêu nhánh theo ID gốc. `manageTeams` ghi nhớ màn hình gọi, vị trí cuộn và hàm áp dụng trong bộ nhớ. `App.vue` giữ nguyên màn đã gọi trong khi hiển thị trang quản lý. `returnToSetup` trả trang và chỉ chuyển bản sao đội khi người chơi chọn. Không ghi thông tin ghế, tên hoặc màu vào đường dẫn.
- Dùng `bname(b, skill)` và `rankColor(b, skill)` để phân biệt VL (loại I) với L0. Mã kỹ năng, phí và cấu trúc bộ quân giữ nguyên.
- `features/duel/DuelSetup.vue` tạo cấu hình. `match.ts` lập ván và tạo mô tả. `Arena.vue`, `Bank.vue`, `Chasm.vue` vẽ bàn. `Commands.vue` mô tả chiêu đang chờ phản ứng. `useMatch.ts` điều phối quyền hành động, máy, lưu ván, dừng và xem lại. `effects.ts` quản lý chuyển động và âm báo. Dùng chung sân và chuyển động với Học chơi.
- `features/duel/bot.ts` định nghĩa yêu cầu và kết quả của Worker. `bot.worker.ts` nhận dữ liệu đã che và trả về một hành động. Luôn kiểm tra mã yêu cầu và tính hợp lệ trước khi chơi.

## Chốt đội v48

- `DuelSetup` giữ lựa chọn riêng do `sealedBot` rút trước khi nhận danh sách người chơi. Chốt tạo bản sao bốn ID, tách khỏi Kho đội. Đấu tập dùng đường chọn thủ công. Sau khi công khai, chỉ bốc P/Q một lần, sau đó gán màu. Ván đấu dùng cùng `start` và phép che `visible`. Chơi lại ở chế độ kín mở một lần chọn mới.
- Màn thủ công cũ chỉ phục vụ kiểm thử hồi quy trong `tests/legacy/`. Ứng dụng không đăng ký hai màn này. Các khóa lưu cũ vẫn được giữ.
- `SealedLineups` và `SecretColors` dùng trong các luồng chuẩn bị. Bài tập mở màn dùng kết quả bốc định sẵn để khớp bố trí của sân tập, không lưu vào ván thật.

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

Bốn giá trị `Profile` ứng với bốn bộ chuyên. `signalStrategy.ts` chấm thế màu ô cho Tứ Sắc, dùng chung hàm `signalValue` với đội ghép. `BotProfile` bổ sung `custom` cho mọi lựa chọn từ Kho đội. `Setup.opponent` chỉ nhận bản sao tên và ID. Khi vào trận, `Match.botName` dùng để hiển thị, còn `s.teams[1-me]` giữ danh sách gốc kể cả khi xóa đội hoặc đấu lại. Tên đội và dữ liệu Kho đội không được gửi cho AI.

AI linh hoạt chấm đội hình theo từng quân còn trên cầu, thế hàng, dấu di chuyển, cơ hội dùng Lực và Thăng Vị. Ở Vừa và Khó, trước khi thu hẹp danh sách, `partnerPlays` dựng tình huống đối phương cho qua và nhường nếu hợp lệ. Máy tìm chiêu mới mở của đồng đội qua `legal`, đo kết quả qua `step` và giảm trọng số khi có thể bị chặn. Máy chỉ lấy một vòng phân bố ID ẩn cho bước này. Tìm kiếm chính xét cả các phản ứng và mỗi lần nhận quyền máy tính lại.

Mỗi chiến thuật chấm thế trận bằng `shape`, chấm ưu tiên nước bằng `plan` và chọn nhánh đáng tính tiếp bằng `extend`. Độ khó không đổi tài nguyên, quân ẩn, luật hay phí.

- **Dễ** lấy mẫu các hoán vị quân ẩn, đánh giá kết quả ngay sau một hành động và giả định chiêu được cho qua. Máy chọn trong tối đa ba nước gần điểm tốt nhất theo dữ liệu lượt công khai. Nếu có nước thắng chắc, máy chọn nước tốt nhất.
- **Vừa** tính đáp trả ngắn, độ sâu cơ sở 2, ưu tiên bốn ứng viên và giữ phương án nhường. Giới hạn effort ở 0,16.
- **Khó** dùng tìm kiếm theo từng độ sâu. Độ sâu cơ sở 6 cho Xung Phong và Liên Trận, 7 cho Thủ Thành khi đủ ngân sách. Chuỗi phản ứng, thế nguy và nhánh đặc trưng có thể kéo dài phép tính. Điện thoại và nhánh dự phòng có thể giảm ngân sách để tránh giật.

Cả Worker và nhánh dự phòng gọi cùng hàm sinh `search`. Worker chạy đến kết quả bằng `think`. Khi Worker không chạy được, `useMatch` thực hiện từng phần ngắn. `difficulty` thuộc ván, còn `effort` là ngân sách tính cho mỗi quyết định. Không lưu thông tin tốc độ thiết bị vào mức khó.

## Trạng thái trận

`createArena(books)` tạo bộ luật dùng chung cho web, máy, mô phỏng và phòng thử. ID quân trong đội khác chỉ số cầu. Tại `men[i]`, phép chia nguyên `i / 4` cho phe, phần dư cho màu theo thứ tự Vàng, Xanh nhạt, Xanh dương, Hồng. Vị trí `p` từ 0 đến 4 trên cầu, 5 trong Vực, 6 trục xuất. `n` là Lực, `f` là đang lộ, `known` là đã biết, `used` là các bit đánh dấu chiêu đã dùng.

- `who` là chủ lượt, `at` là bên có quyền hành động. Q chỉ định quân mở màn cho P. Sau đó `pre`, `move` và `post` lần lượt là đợt trước, cú chính và đợt sau. Chỉ cú chính thay đổi lệnh. Một bước chỉ vào phe chủ lượt, hai bước chỉ vào phe kia. Nếu rơi thì dùng phe đối diện quân rơi cho lệnh kế, kể cả sau Hộ Giá hay Quy Nguyên.
- `src/core/orders.ts` là nơi tính lệnh cho cả hai chế độ. `nextCommand` nhận ô đích tuyệt đối trước khi xử lý cứu Vua. `cmd` của máy và PvP dùng −1 lúc mở màn, 0–7 cho màu cố định, 10 và 11 cho chọn màu phe P và Q sau cú rơi. Không dùng 10 hoặc 11 để truy cập mảng quân. Dùng `orderLabel` để hiển thị.
- `resolveCommand` chỉ tính lệnh có hiệu lực theo khả năng đẩy tại thời điểm xét. Giữ màu gốc trong đợt chiêu. `pushTargets` liệt kê đích cho Đấu máy và AI, `canPush` kiểm tra từng nước đi ở cả hai chế độ. Tại cú chính, lệnh màu có đích không hợp lệ chỉ mở các màu hợp lệ của phe đối diện. Cả hai Vua còn trên cầu trong ván đang chơi.
- Khi đọc dữ liệu cũ, −1 giữa ván máy là lệnh sau cú rơi. Dùng phe của quân bị đẩy trong cú chính gần nhất. Nếu lịch sử thiếu, hỏi phe đã rơi. Không suy đoán từ quân trong Vực vì kỹ năng cũng có thể làm quân rơi.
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

## Bản đồ Thăng Vị từ v58

- Mở `Modal` ở chế độ `atlas` cùng `SkillBook`. Truyền mã dạng hiện tại qua `id`, mã xem trước qua `startForm`. Chỉ truyền `check` và xử lý `promote` khi được phép đổi dạng. Kiểm tra lại hành động ở thời điểm xác nhận. Hồ sơ địch đã biết và chế độ quan sát chỉ cho xem.
- `SkyMap.vue` nhận quân gốc trước rồi đến các dạng chung trường `base`. Khai báo `parent` bằng mã dạng cha trực tiếp. Khi bỏ trống, nhánh nối về gốc. Đừng dùng tên hoặc số trong `tag` để suy ra quan hệ. Thêm đường SVG theo mã vào `emblem` để có huy hiệu riêng. Quân chưa có nhánh dùng một gốc với các nút chiêu riêng. Các nút này chỉ đổi bậc đang đọc.
- `skyView.ts` lưu kiểu xem riêng của từng hộp thoại. Trạng thái toàn cảnh giữ nguyên camera khi đóng bảng. Bảng thông tin và các nút của nơi mở hồ sơ cùng nằm trong `SkillBook`.
- `treeLayout.ts` duyệt theo từng cây con, dành một cột cho mỗi lá và đặt cha giữa hai con ngoài cùng. Đơn vị tọa độ là một phần nghìn chiều rộng hoặc chiều cao vùng nhìn. Cây mở rộng theo số lá và độ sâu. Kiểm thử cây mẫu trong `tests/unit/court.test.ts`. Dữ liệu mẫu không nạp vào game.
- `useTreeCamera.ts` quản lý con trỏ và tỷ lệ riêng từng cửa sổ. Cả đường và huy hiệu dùng chung một lớp biến đổi. Giữ nút điều hướng và nút xác nhận ngoài lớp này. `royal.css` chỉ chia vùng nhìn và trang trí. Việc thêm nhánh vào sơ đồ chưa định nghĩa nước đi TV2. Khi có luật mới cần cập nhật cả các chỗ hiện chỉ cho phép đi từ TV0.

## Thăng Vị từ v28

- `src/data/promotions.json` chứa tám nhánh và 40 chiêu. `src/core/promotion.ts` tra cứu theo mã và xét thế cờ. Dữ liệu thẻ gốc, số màu, bảng mã đội và chiến thuật máy vẫn dùng `id` gốc. Tên và bộ chiêu hiện hành theo `Man.form`. Thiếu trường là TV0.
- `legal` sinh `promote` khi đúng lượt và quyền, trước hoặc sau cú chính. `step` kiểm lại điều kiện, lật không phát Lộ, đốt toàn bộ Lực, thay dạng và xóa dấu của bộ cũ. Giao quyền cho đối thủ ngay, không mở cửa Kháng Chỉ. Từ v48, khi Hộ Giá cứu Vua có nhánh, lõi chỉ bỏ `form` trong nhịp `demote`. Giữ nguyên `n` tại lúc rơi. Giữ trạng thái lộ, dấu dùng chiêu theo bậc và VU. Khi tích Lực trở lại, áp dụng quy tắc hồi chiêu theo bậc như thường lệ. QN xóa dạng, hồi lệnh và VU gốc, giữ ký ức về quân từng thấy.
- `castSkill` đọc theo mã nhánh lúc khai. Bit 0 của `used` dành cho L0 thường của TV1. `fallen` giữ sự kiện rơi của tướng trong Vực khi cơ hội Rơi đã dùng. `pushed` phân biệt bị đẩy với tiến do đặt ô. Đẩy một đích bằng chiêu vẫn dùng `hit` cho Quân sư.
- `SkillBook.vue` và `SkyMap.vue` mở cây 2D ngay từ hồ sơ quân. Các Tướng chưa có nhánh vẫn có nút gốc và chiêu. Chỉ gửi yêu cầu Thăng Vị khi người chơi xác nhận trên sân.
- Muốn thêm nhánh, cập nhật dữ liệu, điều kiện, `legal`, `resolve`, cách định giá ở `ai.ts`, mô tả đích và thế mẫu. Kiểm tra cả hai phe, cửa cho đối thủ phản ứng, hồi chiêu và bảo mật. Xem `tests/unit/promotion.test.ts`.

## Mở đầu và thông tin kín từ v26

- Trên thẻ TV0, `skills[0]` là Sân (A, S, N), Lộ (L) hoặc Vương Lệnh (I). Có thể gắn một chiêu Lộ phí 0 vào `skills[0].reveal` của Sân. Tên mã phụ là `ID:0L`, chỉ số `b` vẫn bằng 0. Đọc thẻ đang khai bằng `castSkill`. L1–L3 không chứa Sân, Lộ hoặc Vương Lệnh.
- `l` là cơ hội Lộ trong đợt. Lật trên cầu khi bị ép hoặc khai chiêu sẽ mở cơ hội, kể cả chiêu bị chặn. Rơi, hết đợt và Quy Nguyên xóa cơ hội. Tăng Lực chỉ hồi L1–L3.
- Vương Lệnh dùng `i = -1`. Đọc Vua từ `casterId` trong danh sách công khai. Không gắn chỉ số cầu nguồn vào phản ứng, dữ liệu máy, hoạt ảnh hay nhật ký. Đích thật ở `a`. Khoảng lùi Rút quân là `distance`. Đánh dấu `orders` khi khai, kể cả khi bị chặn. Xóa lúc đổi lượt, QN chính Vua hoặc thay cả bộ chiêu khi TV. Bàn ghi theo dõi lệnh riêng cho phe, không đòi mở bảng kín.
- `recent` giữ tối đa 24 cú chính cùng thế cờ công khai, không có danh tính. Dấu lặp từ v27 dựa vào các đích hợp lệ thay vì mã màu đã vắng. Máy giảm ưu tiên nước vừa đi lặp và vẫn ưu tiên thắng ngay. Không áp giới hạn cho người chơi. Thủ Thành có thể Kháng Chỉ để cắt chuỗi Rút quân kéo dài.

## Dữ liệu và ranh giới triển khai

- `restoreMatch` đọc ván cũ từ `duel.v1`. Thiếu `difficulty` thì dùng `hard`, loại bỏ cờ `vu`, giữ `ult` và phần phí đã trả. Từ v26, đổi các chiêu Lộ đang chờ sang `:0L` và thay nguồn lệnh Vua cũ bằng -1. Lệnh đang chờ thi triển theo hiệu ứng mới. Bỏ con trỏ phát lại nếu chiêu cũ đã bị thay thế. Bộ tự tạo không hợp lệ được giữ trong bản sao `additions-legacy` để tải về. Bàn ghi bỏ tùy chọn `allow` khi mở lại hoặc hoàn tác. Ghép đội bỏ `allowBP`. Không ghi đè ván đang chơi khi chỉ mở thiết lập ván mới.

- `TienVua.hub.v1.<pathname>.` là tiền tố localStorage. Các khóa quan trọng gồm `desk`, `duel.v1`, `additions`, `duel-speed` và `duel-silent`. Game bỏ qua khóa `tv.theme` cũ. `duel-advisor` lưu cài đặt Quân sư chỉ trên trình duyệt. Giữ nguyên origin và pathname khi thay web. Hash `#dau-may` không đổi tiền tố.
- `tileColor` trong `src/core/orders.ts` xác định màu lót trên cả hai sân, cho lệnh đi chính, Chưởng kỳ, Tứ Sắc và máy. `tileFormation.ts` chỉ đếm ô 0–4, xét cụm màu và độ phủ để dùng cùng quy tắc trong chiêu, Thăng Vị và AI. Ô 0 và 4 trùng màu nên `flagSquare` chọn ô 4 khi Dựng cờ. Chỉ so màu giữa những quân còn trên cầu.
- Hợp Binh là pack 4 tướng. `reserves` liệt kê các tướng có thể cho dự bị. Xếp nhanh giữ vị trí Vua, thêm đúng ba ID. Đội cũ trong Kho đội và các bài học cũ tiếp tục dùng nguyên thứ tự.
- Ngoài Đấu người, ván được lưu trên thiết bị. Không yêu cầu tài khoản. Mã đội mã hoá phe và thứ tự bốn ID công khai. Bảng 3 ký tự cũ giữ nguyên. Đội có HB1-CK dùng 4 ký tự với tiền tố nằm ngoài 15.840 mã cũ mỗi phe. Đội tự thêm vẫn dùng mã dài. Màu do mỗi bên giữ riêng. Bản thân bộ nhớ trình duyệt không phải vùng bảo mật khi hai người dùng chung thiết bị.
- Chỉ `dist/` được phát hành. Phòng thử `studio/` dùng chính engine, có thể nhìn cả hai phía và xuất thế cờ giả. Không chép phòng thử, nội dung localStorage hoặc dữ liệu cá nhân vào bản công khai.

## Hiển thị bàn đấu

Bank.vue dùng v-memo theo từng cầu. Khi thêm dữ liệu hiển thị hoặc điều kiện chọn, cập nhật cả mảng phụ thuộc của cầu. Ô có quân dùng khóa piece trong từng hàng để giữ SVG qua bước di chuyển. effects.ts quản lý các phần tử tạm của mỗi nhịp. Tùy chọn duel-lite chỉ thay đổi phần trang trí và được lưu riêng với ván.
## Đấu người

- `server/api.ts` xử lý POST JSON cùng nguồn tại `/api/pvp`. Phòng mới có mã xem X và mã mời K tạo ngẫu nhiên riêng. Giữ nguyên mã cũ cho phiên xem và nối lại. Mã K nằm trong bảng tv_room_keys (0005), tách khỏi dữ liệu trận. Tệp 0006 nhập các mã từ tv_invitations của v61 vào phiên bản 0. Chỉ gửi playCode cho chủ phòng khi còn ghế. Lệnh join bắt buộc tra mã K, đối chiếu chủ và ghi ghế bằng kiểm tra phiên bản. Khi mất phản hồi, read bằng mã K vẫn cần đúng vé ghế. Sau khi vào, cả hai ghế dùng mã xem và vé riêng. Mỗi ghế dùng một chuỗi ngẫu nhiên riêng do trình duyệt sinh, máy chủ giữ bản băm. Cột rev chống ghi đè khi hai yêu cầu cùng đến. Kiểm tra số ván, thứ tự nước, phe và danh sách hợp lệ trước khi áp dụng. Mỗi thay đổi gia hạn 24 giờ. Phòng hết hạn bị từ chối và được dọn theo lô khi có phòng mới.
- Chỉ chủ phòng được dùng `kick` khi có khách và `rotate` khi ghế trống, trước khi khởi tạo trận. Kiểm tra vòng, phiên bản và ghế trước khi ghi. Tăng `inviteVersion` trong cùng lần ghi với thu hồi ghế. Đối chiếu lại mỗi lần thử nhận ghế nếu có ghi đồng thời. Mã cũ giữ chỗ cho đến khi xóa phòng và không thể nhận ghế. Không trả `lastRemoved` hay mã K cho khách và khán giả.
- Trong sảnh, lệnh `leave` của khách đi cùng luồng thu hồi ghế với `kick`. Chỉ lệnh của chủ được xóa phòng. Khi nhận cập nhật ghế trống, chủ lấy mã K mới theo phiên bản và mở lại bản nháp đội tại máy. Giữ mã X và hiện diện khán giả. Tên được xác thực khi tạo hoặc nhận ghế. `replaceRoomHash` thay đường dẫn nội bộ, `roomVisit` giúp tách lần mở lại link mời khỏi lần vào phòng trước đó.
- `server/game.ts` dùng createArena với bộ quân chính thức. Trình duyệt chỉ gửi khóa hành động. Không nhận trạng thái bàn hay kết quả tự khai. Giữ tối đa 32 hành động để nối lại và 180 dòng diễn biến. Chiếu riêng trạng thái, các nhịp và quyền chọn cho đúng ghế. Không gửi ID chưa biết của địch khi ván đang diễn ra. Chỉ hiện đủ quân ở kết quả.
- `useRoom.ts` lưu vé gần nhất trong tv.private.pvp59, tách biệt khỏi chức năng xuất dữ liệu. Kiểm tra thay đổi khoảng 1,15 giây trên sân hoặc 1,65 giây tại sảnh, thưa hơn khi tab ẩn. Khi không có thay đổi chỉ cập nhật hiện diện. Hết 35 giây không thấy đối thủ, hiện cảnh báo, không xử thua.
- `useMatch.ts` nhận kết quả đã lọc qua hàng đợi hoạt ảnh, giữ tối đa 240 hành động trong phiên xem. Không gọi bot, tự tính nước từ quân ẩn hay ghi đè ván đấu máy. Cây Thăng Vị và các chỉ báo được dùng chung.
## Khán đài và biểu cảm

- `Social.vue` đặt biểu cảm của kỳ thủ vào từng `.dv-bankhead` bằng Teleport. Ghế của người xem được so với ghế gửi, khán giả nhìn từ phía P. Thông báo khán giả nằm trong `.dv-field`. Mỗi vị trí có bộ đếm giờ độc lập. Sảnh chỉ mở `EmotePicker` từ nút trên thanh điều hướng.

- `protocol.ts` giữ thứ tự mã của 32 biểu cảm theo bốn nhóm. Chỉ thêm mã ở cuối để giữ tương thích. `EmotePicker.vue` dùng chung nhóm đang chọn và thời gian chờ của `useRoom` giữa sảnh và bảng trên sân. Máy chủ lọc theo `faceCount` trước khi trả các sự kiện. Thẻ cũ thiếu trường này nhận tối đa tám loại đầu tiên.

- `#pvp/xem/` nhận mã, `#pvp/xem/XABCDE` nối vào khán đài. Một phiên xem có vé tạm riêng, dùng lệnh watch và unwatch. API xác định nguồn biểu cảm bằng vé. Hai ghế thật vẫn được xác thực riêng. Xem đấu không làm mới thời hạn của phòng.
- `server/game.ts` dựng góc nhìn -1, loại cả hai danh sách riêng, mảng màu, nước hợp lệ, tín hiệu Tiễn Vua sớm, thông tin Vương Lệnh của Vua ẩn và các ID chưa lộ. Giữ trạng thái theo từng nhịp. Không dùng cơ chế xem toàn bộ của Máy đấu máy.
- `server/social.ts` giữ một dòng tạm cho mỗi người trong tv_social, tách biệt với tv_rooms. Dấu thời gian của máy chủ điều khiển hạn gửi 4 giây. Đếm lượt xem còn hoạt động trong 35 giây, lấy tối đa tám biểu cảm mới nhất từ những người khác nhau trong một phút. Trình duyệt chỉ hiển thị biểu cảm của ván hiện tại và giữ tùy chọn tắt hiển thị trong tv.social.mute. Khi tạo phòng, dọn các dòng quá hạn theo đợt.
