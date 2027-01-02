# Kiến trúc Tiễn Vua

[Chạy dự án](../README.md) · [Phát triển nội dung](CONTENT.md) · [Kiểm thử](QA.md)

## Màn hình

`index.html` hiển thị tiến trình khởi động. `src/boot.ts` nạp tài nguyên và các màn hình trong danh sách chuẩn bị, gồm Thí Luyện Đài và SVG bản đồ. `src/main.ts` gắn Vue và CSS. `src/domain/navigation.ts` quản lý trang, liên kết và hộp thoại. `src/App.vue` ánh xạ trang tới `src/views/`. `src/screens.ts` giữ màn hình đã nạp và tải bổ sung khi cần.

| Trang | View | Điểm sửa chính trong `src/` |
|---|---|---|
| Sảnh chính và bản đồ | `MenuView.vue` | `ui/MainNav.vue`, `domain/navigation.ts` |
| Thư viện | `LibraryView.vue` | `features/library/`, `domain/catalog.ts` |
| Sổ quân | `RosterView.vue` | `features/library/useFilters.ts`, `domain/origins.ts` |
| Tra chiêu | `SkillsView.vue` | `ui/SkillBook.vue`, `ui/SkyMap.vue`, `ui/FormComparison.vue` |
| Đội hình | `TeamsView.vue` | `features/formation/TeamVault.vue`, `TeamDraft.vue`, `savedTeams.ts` |
| Luật chơi | `RulesView.vue` | `data/rulesData.json` |
| Học chơi | `LearnView.vue` | `features/learn/course.ts`, `player.ts` |
| Thí Luyện Đài | `TrialsView.vue` | `features/trials/`, `core/trials/` |
| Đấu máy và Máy đấu máy | `DuelView.vue` | `features/duel/DuelSetup.vue`, `WatchSetup.vue`, `useMatch.ts` |
| Đấu người và Xem đấu | `PvpView.vue` | `features/pvp/Lobby.vue`, `useRoom.ts`, `protocol.ts` |
| Tàng Ảnh Các | `ReplayView.vue` | `features/replay/`, `features/duel/Arena.vue` |

Thí Luyện Đài dùng `DuelSetup.vue` để chọn đội, bốc phe và gán màu. Bảng đội đối thủ dùng chung `OpposingLineup.vue` với PvP.

Đặt thành phần theo tính năng trong `src/features/`, phần dùng chung trong `src/ui/`. Dùng `Modal.vue` cho hộp thoại và `features/library/LibraryDialog.vue` cho hồ sơ. Ưu tiên thao tác chạm trên màn dọc nhỏ, giữ chuột và bàn phím trên máy tính.

## Luồng một nước đi

1. `src/core/model.ts` định nghĩa trạng thái và hành động. `engine.ts` tạo bộ luật. Ở mỗi pha, lấy lựa chọn từ `legal` và chuyển đúng hành động đó cho `step`.
2. `skills/index.ts` đăng ký bảng theo bộ, pack và nhánh. `slots.ts` ánh xạ mã. `targets` xác định lựa chọn, `resolve` xử lý hiệu ứng sau trả phí. Dùng [chỉ mục chiêu](SKILLS.md) để tìm nơi sửa.
3. `orders.ts` quyết định Cú chính và lệnh tiếp theo. `promotion.ts` quyết định Thăng Vị. `repetition.ts` quản lý thế lặp. Bản ghi của ván hiện hành tái hiện diễn biến bằng cùng bộ luật.
4. Trong `src/features/duel/`, `targeting.ts` và `match.ts` chuyển lựa chọn hợp lệ thành đích và dự báo. `useMatch.ts` điều phối người, máy, phản ứng, lưu và phát lại. `Arena.vue`, `Bank.vue`, `Commands.vue` và `effects.ts` hiển thị từng nhịp.
5. Khi rời sân, dọn tác vụ bất đồng bộ. Khi tải lại, khôi phục đúng trạng thái đã chốt. Tách vị trí đã lộ trong lịch sử khỏi thân phận đang công khai.

Hiệu ứng sân là trạng thái công khai theo phe, có nguồn phe tạo, phạm vi, lượt hết hạn và dấu đã dùng. `src/core/fieldEffects.ts` cung cấp `terrainOf(state, side)` cho luật và huy hiệu của từng phe. Hiệu ứng đổi sân áp dụng sau cùng quyết định loại sân hiện tại. Sau khi hết hạn, dùng hiệu ứng còn hiệu lực hoặc Cầu Mây. Thẻ, dự báo, bản ghi và SVG đọc cùng trạng thái.

Thời tiết dùng một `State.weather` công khai cho toàn sân. `src/core/weather.ts` mặc định về Trời Quang khi ván hiện hành chưa có hiệu ứng thời tiết. `weatherOf(state)` dùng trong luật, AI và huy hiệu trên thanh đầu bàn. Chiêu đổi thời tiết bằng `setWeather`, hoặc `callStorm` và `pullStorm` để xử lý số nhịp và quyền của từng phe. `stormReadyTurn` là lượt mở lại quyền gọi sau khi bão tan. Hạn này chạy theo lượt đấu và xuất hiện trong thẻ Gọi Bão, Dựng Phong Kỳ qua `lockHint`. Bộ luật chạy `onTurnStart` trước khi ghi thế lặp và so số lượt hồi còn lại. Replay lưu ID, trạng thái bão và lượt gọi lại theo từng nhịp. `WeatherAnnouncement.vue` tự đóng sau khi báo thời tiết lúc vào sân hoặc lúc ID đổi.

`passiveOf` trong `src/core/passives.ts` tra bị động bằng ID quân gốc. Bão dùng kết quả đó trước khi xô các cầu. Hồ sơ dùng cùng ID sau khi màn hình đã xác định thân phận người xem được phép tra.

Với Liên Trận, `lienTran.ts` dùng vị trí công khai để xét cặp ngang, Bước gương và mốc đầu lượt của Khép Trận. `engine.ts` ghi ô đáp và cặp trước Cú chính cho Chêm trụ, rồi xét Dư âm. Khép Trận tự khai lúc lên Thiên Đế và ghi lý do thắng vào nhật ký, PvP và replay.

Với Thủ Thành, `thuThanh.ts` dùng chung vị trí công khai để xét Cửa gác, tầm bắn, Thăng Vị và Luật Chuyển Ca. Bộ luật ghi mốc rút và mốc bị địch đẩy theo lần đổi ô thực tế. Sau chiêu nhà, Hậu Tuyến xét các mốc vừa tạo để cấp Lực tối đa một lần mỗi phe mỗi lượt. Mốc Tam Môn xét từ đầu lượt địch, mất ngay khi một cửa bị phá dù được dựng lại. `legal` và `step` dùng cùng tập Cú chính. Mốc công khai và kết quả Khóa Tam Môn đi cùng trạng thái PvP và từng nhịp replay.

Với Tứ Sắc, `tuSac.ts` dùng vị trí để xét màu giữ, dấu chuyền và Luật Hồi Kỳ. `engine.ts` tiêu dấu khi khai Nối, ghi màu cho Khép Phổ và xét Tiếng Cờ sau khi đích B thực sự bị đẩy. Hạn dấu và quyền Nối theo đợt. Hạn Tiếng Cờ và mốc Khép Phổ theo lượt. Dự báo lệnh lấy cùng đích chịu đẩy với Cú chính. `projectRelay` lọc dấu theo ghế và khán giả trước khi gửi trạng thái và từng nhịp PvP. Replay lưu dấu cùng ô và trạng thái lộ để sân áp dụng lại quyền xem. [Ca Tứ Sắc](QA.md#thử-luật-và-ván-lưu)

Với Hồi Triều, `hoiTrieu.ts` giữ hai đầu dây theo cầu, cách về và lần dựng của mỗi phe trong đợt. `engine.ts` xóa dây khi một đầu đổi ô hoặc Quy Nguyên, tiêu dây ở lúc khai đòn dùng dây và cấp Nước Bù sau khi chiêu dựng giải quyết. `mainCommand` dùng cùng kết quả Luật Đối Lưu cho Cú chính và dự báo. Mốc dây rút trước Cú chính và Tướng thực sự rơi do Cú chính dùng để xét Đóng Cửa Triều. Ván lưu, từng nhịp PvP và replay mang hai cầu công khai, với thân phận theo quyền của người xem. [Ca Hồi Triều](QA.md#thử-luật-và-ván-lưu)

Với Lam Hải, `fieldEffects.ts` giữ lượt Bơi dùng chung cho Lướt. `lamHai.ts` giữ Vệt Triều theo cầu, ô, cách tạo và đợt. `engine.ts` chỉ cấp Nước Lên Đèn sau khi giải quyết chiêu và dùng dấu theo phe để giới hạn một lần mỗi lượt. Dư Triều giữ vệt trước Cú chính, rồi bỏ vệt trên cầu thực sự đổi ô. Ván lưu, PvP và replay giữ vệt công khai theo từng nhịp. Huy hiệu lấy từ `publicPieceEffects` và dùng cùng cụm ô với Thánh Tính và Thần Luật. [Ca Lam Hải](QA.md#thử-luật-và-ván-lưu)

## Máy và Quân sư

- `src/core/ai.ts` tìm nước, `difficulty.ts` chọn mức khó. `strategies.ts` giữ `profiles` của bộ chính thức, nhận đúng bốn quân. `adaptive.ts` đánh giá đội ghép `custom`.
- `bot.ts` và `bot.worker.ts` dùng chung thông điệp và đường tính dự phòng. Máy, Quân sư và mỗi bên trong Máy đấu máy chỉ nhận góc nhìn `visible(state, side)` của mình.
- Ván mới chọn `normal`. Khi dữ liệu thiếu `difficulty`, dùng `hard`. `effort` điều khiển ngân sách tính toán. Mọi mức khó dùng cùng luật và Vương Uy.
- Thí Luyện Đài dùng mã trận để tìm đội trong `core/trials/encounters.ts` và kế hoạch riêng trong `plans.ts`. Worker và luồng dự phòng chạy cùng `searchTrial` từ góc nhìn đã che. Thêm đảo cùng một cụm trận và các mốc mở theo chiến thuật cần luyện.

## Lưu trữ và quyền riêng tư

| Phạm vi | Hợp đồng |
|---|---|
| Đội hình | `domain/desk.ts` chỉ giữ yêu thích và kho đội. Mỗi đội gồm tên và bốn ID có thứ tự. Khi thiếu kho riêng, đọc danh sách từ `desk`. Danh sách trống là lựa chọn hợp lệ. Kiểm tra xung đột tab và dung lượng trước khi thay kho. |
| Mã đội | Vua mặc định số 1, các Tướng số 2–4. Số trên sân và ID nội dung độc lập. Giữ thứ tự, kích thước và cách giải bảng mã ngắn trong `domain/codes.ts`. Dùng mã dài khi ID nằm ngoài bảng. |
| Ván tại máy | `domain/storage.ts` tách dữ liệu theo đường dẫn. Giữ khóa lưu riêng của người chơi, Máy đấu máy và Phòng thử. Ván và màu kín lưu trên máy. Mốc thời gian và `rulesRevision` lưu cùng ván. Bản lưu thiếu mốc luật hoặc khác mốc hiện hành bị bỏ khi mở. Duy trì `ult` từng phe qua Hộ Giá, lưu và phát lại. Quy Nguyên chính Vua cấp lại quyền ở dạng gốc. |
| Thí Luyện Đài | Lưu ván và chiến thắng theo ID trận. Mỗi chiến thắng có khóa riêng để hai tab hoàn thành hai trận cùng lúc. Tàng Ảnh Các nhận replay của đài khi ván kết thúc. |
| Đấu người | Chỉ hai ghế gửi màu tới `/api/pvp`. Máy chủ xác thực vé, lượt, quyền, đích và trạng thái phòng. Thời lượng lấy từ mốc bắt đầu và kết thúc của vòng đấu trên máy chủ. Mã K cấp ghế và chỉ gửi cho chủ phòng khi còn chỗ. Mã X dùng để xem. Khi gặp ván khác mốc luật, máy chủ dừng vòng đấu, giữ ghế và thông báo ở cả bàn chơi lẫn khán đài. |
| Khán giả | Dùng phiên chỉ đọc riêng. Máy chủ che ID quân ẩn của cả hai phe ở mọi nhịp trong phòng, kể cả kết quả và phát lại ở sân trực tuyến. Biểu cảm, hiện diện và lượng người xem độc lập với tiến trình ván. |
| Tàng Ảnh Các | IndexedDB theo địa chỉ giữ danh mục và diễn biến riêng. PvP chỉ giao bản ghi đầy đủ đội và màu cho hai ghế đã xác thực khi ván có kết quả. Trình xem dùng bàn Vân Hải ở chế độ chỉ đọc. ID replay giữ nguyên khi tải lại, nối lại hoặc nhập lại. Replay thiếu mốc hoặc khác mốc hiện hành hiện nhãn **Lỗi thời** và bị khóa phát, xuất. |
| Dữ liệu chia sẻ | Liên kết khán giả chỉ mang mã công khai. Tệp replay xuất từ Tàng Ảnh Các chỉ chứa thông tin ván đã kết thúc và các thế cờ cần thiết để phát lại. Vé xác thực, mã phòng và dữ liệu phòng nằm ngoài tệp. |

Khi một quân rời danh mục, mã ngắn giữ nguyên vị trí của ID đó và báo đội đã hết hiệu lực. Kho đội dùng cùng bộ lọc hợp lệ khi tải, đồng bộ và so thay đổi từ tab khác. Phòng PvP đã chốt ID không còn hợp lệ quay về chọn đội và giữ ghế, kể cả trước khi tạo ván. [Ca gỡ Hợp Binh](QA.md#gỡ-hợp-binh)

## Ứng dụng Windows và Android

[`apps/build.mjs`](../apps/build.mjs) dựng Vite ở chế độ `game` vào `apps/web/`. Electron đóng gói thư mục này trong ASAR. Capacitor đồng bộ vào tài sản Android. Hai ứng dụng dùng biểu tượng trong `public/` và lấy số phát hành từ `package.json` ở gốc.

[`transport.ts`](../src/features/pvp/transport.ts) giữ liên kết mời trỏ tới web công khai. Trên Windows, [Electron](../apps/main.cjs) phục vụ tài nguyên từ `tienvua://game/` và chuyển riêng `POST /api/pvp` đến máy chủ. Android gửi lệnh qua Capacitor HTTP. Trình duyệt dùng API cùng nguồn.

## Máy chủ và môi trường

Vite chuyển `/api/pvp` tới `server/api.ts`. `server/local.ts` cung cấp SQLite và `server/cloudflare.ts` kết nối D1 phát triển. Trên web công khai, Vercel chuyển cùng đường dẫn tới `server/worker.ts` với binding `DB`. `server/game.ts` xử lý trận, `server/social.ts` xử lý tương tác phòng. Thêm migration SQL theo thứ tự trong `drizzle/` và kiểm tra bằng D1 phát triển trước khi triển khai.

`studio/` dùng thế cờ giả để kiểm tra luật. `tools/checkBuild.ts` kiểm tra danh sách tệp web công khai và Worker của máy.
