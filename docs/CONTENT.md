# Quy trình phát triển bộ, pack và chiêu

[Thiết kế](#1-chốt-thiết-kế-một-lần) · [Thăng Vị](#1a-sức-mạnh-thăng-vị) · [Chỉnh chiêu](#1b-điều-chỉnh-chiêu-đã-có) · [Nhập dữ liệu](#2-nhập-dữ-liệu-hồ-sơ-và-đồ-họa) · [Cập nhật mã](#3-nối-luật-giao-diện-và-ai-sau-khi-nhập) · [Kiểm tra](#4-kiểm-tra-trước-khi-bàn-giao)

**Thiết kế** kết thúc ở phiếu, thế cờ và quyết định còn mở. **Triển khai** đi từ ID đến luật, giao diện, AI, PvP và kiểm thử. Dùng [danh mục](../src/data/catalog.json), [dữ liệu nhánh](../src/data/promotions.json) và [chỉ mục chiêu](SKILLS.md) để tra từng quân.

## Bắt đầu trong một phút

1. [Cài dự án](../README.md#phát-triển-trên-máy) và chạy `npm run content:check`. Đọc phần liên quan trong [luật](../src/data/rulesData.json).
2. Chọn tất cả dòng phù hợp trong bảng dưới. Tìm ID quân, dạng và chiêu ở `src`, `server`, `studio` và `tests`. Ghi danh sách mã bị ảnh hưởng, gồm cả hàm dùng chung và nhánh phụ thuộc.
3. Chốt thiết kế theo mục 1. Khi triển khai, tạo nháp cho bộ hoặc pack mới theo mục 2. Với ID đã nhập, sửa trực tiếp nguồn chính và tiếp tục mục 3.

### Rà phần dễ sót

| Việc | Chốt khi bắt đầu | Xác minh sau lần chỉnh cuối |
|---|---|---|
| Bộ | Bốn ID, quốc gia, cách tạo thế, nguồn Lực đầu tiên, cách phá thế | Từ khai cuộc đi được tới thế đặc trưng, thử hai phe với AI đúng bộ |
| Pack và xuất thân | ID quân, nguồn phát hành, quốc gia từng quân | Lọc riêng từng trường, thử dự bị, ghép lẻ, lưu đội và đấu máy |
| Thăng Vị | Dạng gốc, cha, điều kiện, quyền kế thừa, điểm dừng | Đạt nhánh từ thế hợp lệ, thử Hộ Giá, Thoái Vị, Quy Nguyên, dùng lại quyền và phát lại |
| Chỉnh chiêu | Một thế phải đổi, một thế phải giữ, các nơi dùng chung hàm | So cùng đầu vào, thử phản công, đội ghép, tải ván và hoàn tác |

## 1. Chốt thiết kế một lần

| Thành phần | Bộ hoàn chỉnh | Pack |
|---|---|---|
| Đội | Vua ở vị trí 1, ba tướng khác nhau ở 2–4, cùng một quốc gia | Gán quốc gia cho từng quân. Có thể cùng nước hoặc nhiều nước |
| Lối chơi | Một ý tưởng chính, cách tạo thế, cách kết thúc và cách đối phương phá thế | Mỗi quân giải quyết nhu cầu gì, ghép với quân nào, dễ lạm dụng ở đâu |
| Kho đội | Dùng ngay cả bộ, đồng thời cho ghép lẻ | Tạo nhanh với 3 tướng hoặc 4 tướng chọn 1 dự bị. Kích thước khác dùng ghép lẻ |
| AI | Thêm chiến thuật riêng vào `profiles` cho đúng bốn quân | Dùng `custom`, thử phối hợp trong Kho đội |
| Thăng Vị | Vẽ Đế Lộ của Vua và từng Tướng Lộ | Vẽ Tướng Lộ riêng cho mỗi Tướng |

### Nguyên tắc kế thừa bản sắc chiến thuật

> Quân này thường tạo [thế cờ] bằng [thao tác đặc trưng], rồi tận dụng [thế đó] để [giành lợi thế]. Đối thủ có thể [phá thế].

Điền một câu cho mỗi quân ở TV0. Ghi vai trò từng chiêu trong việc tạo, giữ, tận dụng hoặc khôi phục thế. Mỗi đường chính phát triển sở trường này. Nhánh chuyên hóa có thể đổi vai. Che tên và hình, ghi thao tác giúp nhận ra quân và lý do chọn nhánh.

### Thiết kế từng chiêu

Cho từng chiêu, chốt **thời điểm → điều kiện → ngưỡng và phí Lực → nguồn → mục tiêu theo thứ tự → quyền đáp → kết quả → hồi chiêu**. Ghi một thế dùng được, một thế gần đúng nhưng bị khóa và kết quả dự kiến. Nếu hai mục tiêu có vai trò khác nhau, ghi chính xác vai trò từng lượt chạm.

## 1A. Sức mạnh Thăng Vị

Dùng bảng này khi thiết kế. Chỉ đưa vào dữ liệu chơi được các cơ chế được giao triển khai. Lấy trọn bộ chiêu TV0 của từng quân làm mốc 100%. So cả dạng theo độ ổn định, chi phí, khả năng nối chiêu, quyền đổi luật, cửa đáp và rủi ro khi mất thế.

| Cảnh giới | Dạng đầu | TV1 | TV2 | Quyền của dạng |
|---|---|---|---|---|
| Vương | 100% | 120% | 150% | Vương Lệnh khi Vua gốc còn ẩn. Vương Uy theo dạng |
| Thánh Vương | 175% | 195% | 215% | Thánh Lệnh, Thánh Uy, Thánh Luật ở mọi tầng |
| Thần Vương | 230% | 245% | 260% | Thần Lệnh, Thần Uy, Thần Luật ở mọi tầng |
| Thiên Đế (TV★) | ∞ | — | — | Thiên Mệnh |
| Tướng | 100% | 130% | 165% | L0–L3 |
| Vô Song | 200% | — | — | L0–L3 và Tuyệt Kỹ |

TV2 là trần Thăng Vị. Các nhánh cùng tầng, cùng cảnh giới của một quân có cùng ngân sách. TV1 đào sâu một quyết định của TV0. TV2 nối các chiêu thành cách phối hợp hoàn chỉnh.

### Đế Lộ và nhánh chuyên hóa

Mỗi Vua có ít nhất một đường đến Thiên Đế trong cùng trận. Mỗi cảnh giới đi qua một cặp TV1 → TV2 có đường nối lên bậc kế, tổng cộng sáu tầng. Thánh Luật điều chỉnh luật nền từ bản thân tới đồng minh rồi quyền đáp. Thần Luật thay Thánh Luật bằng quy tắc riêng. Ghi sự kiện, phạm vi, ưu tiên, thời hạn, số lần và cách chặn vòng lặp.

### Thiên Đế và Thiên Mệnh

Chỉ cuối Đế Lộ ở Thần Vương TV2 mới mở Thiên Đế. Khi công khai, Thiên Đế chỉ có Thiên Mệnh. Chủ quân được khai ngay trước khi chuyển quyền, miễn phí, thắng ngay khi có hiệu lực. Đối thủ có thể phá thế trước thời điểm lên Thiên Đế.

### Tướng Lộ và nhánh chuyên hóa

Mỗi Tướng trong bộ hoặc pack có ít nhất một đường TV0 → TV1 → TV2 → Vô Song. Theo dõi tiến trình từng quân độc lập.

Với cả hai loại đường, nhánh chuyên hóa dừng ở TV1 hoặc TV2. Đường hội tụ chỉ cần một nhánh cha hợp lệ. Muốn đổi đường, Quy Nguyên chính quân đó về TV0 ban đầu và đi lại. Ghi điểm rẽ, tầng dừng và phí đổi đường bằng nhãn chữ và SVG trên bản đồ.

### Tuyệt Kỹ của Vô Song

Mỗi Tướng đạt Vô Song có một Tuyệt Kỹ riêng, tính trong ngân sách 200%. Đủ điều kiện thì trả 3 Lực. Dùng một lần mỗi lần đạt Vô Song. Hồi Lực giữ dấu đã dùng. Quy Nguyên xóa dạng và quyền. Chỉ chiêu ghi rõ khắc chế Tuyệt Kỹ mới chặn được. Giữ luật nền và điều kiện thắng thông thường. Thử với nhiều Tướng Vô Song cùng phe.

### Phiếu thiết kế một nhánh

- Ghi ID gốc, ID dạng, cảnh giới, tầng, nhánh cha và con, đường đi, điểm dừng, nguồn Lực, Ấn, thế cờ, thời điểm mở sớm nhất và cách đổi đường.
- Ghi quyết định kế thừa từ TV0, lựa chọn mới, dấu hiệu nhận diện, lợi ích khi tiếp tục hoặc dừng, ngân sách cả dạng và đối sách.
- Mô tả từng chiêu theo [trình tự khai](#thiết-kế-từng-chiêu), kể cả Tuyệt Kỹ nếu có. Ghi cách xử lý đích mất điều kiện, bị chặn, xung đột quyền và chuỗi lặp.

## 1B. Điều chỉnh chiêu đã có

1. Tìm mã bằng `git grep -n -F 'ID:b' -- src server studio tests`, thay `ID:b` bằng mã thật. Đối chiếu mô tả, điều kiện, chọn đích, kết quả và điểm AI để xác định nguyên nhân.
2. Tạo ca tái hiện trong `/studio/` hoặc `tests/unit/`. Cố định đội, màu, vị trí, Lực, Ấn, nhánh, dấu đã dùng, quyền, pha, thứ tự đích và hạt giống. Chọn một thế phải đổi và một thế phải giữ.
3. Thay từng yếu tố. So trước và sau theo cùng tiêu chí dưới đây. Thử cả hai phe.

| Thế | Quan sát trước và sau |
|---|---|
| Bất lợi | Thiếu 1 Lực, mất đích, sai thời điểm, địch phá điều kiện. Ghi lý do khóa và lựa chọn còn lại |
| Bình thường | Số dịp khai, ngưỡng mở, phí thực trả, vị trí, Lực còn lại và quyền kế tiếp |
| Lý tưởng | Đội ghép mạnh nhất, độ dài chuỗi, số Ấn và phản ứng tốt nhất của đối thủ |
| Sát biên | Ô 0, mép 4, vừa rơi, Vực, trục xuất, Hộ Giá khi còn 1 Ấn, Vua rơi lúc hết Ấn, đích thay đổi sau khi khai |
| Hồi và lặp | Giảm rồi cấp lại Lực, lộ lại, đổi dạng và QN. Theo dõi tài nguyên, cờ đã dùng và quyền đáp qua từng lần nối |

**Phiếu điều chỉnh** ghi mã, chẩn đoán, bản sắc cần giữ, thay đổi và lý do chọn, kết quả từng thế, đối sách, ảnh hưởng tới nhánh và đội ghép, khả năng tải ván và cách hoàn tác. Khi được giao sửa, đồng bộ các phần liên quan trong mục 2–4.

## 2. Nhập dữ liệu, hồ sơ và đồ họa

Chỉ tạo một bản nháp cho mỗi bộ hoặc pack mới. Thay `ID` bằng mã đã chốt. Điền `drafts/<ID>.json`, giữ danh sách mã từ `preview` để đối chiếu sau triển khai.

| Mục đích | Lệnh | Kết quả |
|---|---|---|
| Bộ mới | `npm run content -- new deck ID 2` | Một Vua, ba Tướng. Số cuối là số nhánh của Vua, mặc định 0 |
| Pack mới | `npm run content -- new pack ID 4` | Số cuối là số Tướng, mặc định 4 |
| Rà nháp | `npm run content -- preview ID` | Kiểm tra dữ liệu ghép thử, in mã từng chiêu |
| Nhập một lần | `npm run content -- apply ID` | Ghi ba nguồn chính dưới đây |

| Phần | Tệp sau khi nhập | Cần điền |
|---|---|---|
| `book` | `src/data/catalog.json` | `id, kind, name, style, tagline, members`. Mỗi quân có `id, name, king, role, skills` |
| `forms` | `src/data/promotions.json` | `id, base, set, tag, name, king, role, min, condition, skills`. `parent` chỉ dùng khi cây thực sự có nhánh cha |
| `identities` | `src/data/identities.json` | Khóa theo đúng ID. Quân gốc có `realName, country, bio, mark, needs`. Tướng và nhánh có `emblem`. Nhánh có `formName` và kế thừa tên thật, xuất thân của quân gốc |

- ID chính thức bắt đầu bằng A–Z, tiếp theo là chữ hoa, số, gạch nối hoặc gạch dưới. Giữ ID riêng cho từng bộ, quân và nhánh. Khi chỉnh mã mẫu, đồng bộ khóa hồ sơ và tham chiếu.
- `name` là biệt danh xuyên suốt thẻ, lời nhắc, bài học, sân và nhật ký. Mở mặc định tab Kỹ năng. Tab Mô tả hiện `realName` và `formName` Latin, xuất thân và `bio` một câu. Tìm kiếm hỗ trợ tên Latin. Khi đổi tên, giữ ID, tên đội và kỳ thủ, kiểm tra `src/core/historyNames.ts`.
- Địa danh dùng tên Latin. Khai báo một lần ở `realms` trong `src/domain/origins.ts` theo thế giới → khu vực → quốc gia. Mỗi nơi cần tên và mô tả. Quốc gia có `crest` thuộc `modes` và `paint` dạng `#RRGGBB`. Chọn `style` từ `modes` trong `src/domain/bookRules.ts`.
- `mark` là dữ liệu đường SVG `d` khung 32×32. `emblem` dùng khung 96×96 của bản đồ 2D. Vua gốc có thể dùng biểu tượng vương miện chung. Chỉ dùng SVG. Kiểm tra bằng mắt để tránh trùng hình, thiếu nét hoặc cắt viền.
- `needs` chứa một lời nhắc cho mỗi ô theo thứ tự. Thêm `revealNeed` cho chiêu Lộ ghép. Mô tả điều kiện còn thiếu dựa trên dữ liệu người chơi được phép thấy.

### Ô chiêu và mã xử lý

| Quân | Ô 0 | Ô 1–3 | Ô 4 |
|---|---|---|---|
| Vua gốc | `I` hiển thị VL, phí 0 | `X U C V R` | `B` hiển thị VU, phí 3 |
| Tướng gốc | `A S N` hoặc `L` | `X U C V R` | — |
| Vua TV1 | `X U C`, phí 0 | `X U C V R` | `B` riêng của nhánh |

- Mỗi chiêu có `type, name, brief, text, cost`. `brief` phục vụ sân đấu. Viết `text` đủ rõ để xác định ai làm gì, đích nào, bao nhiêu bước và trường hợp hết hiệu lực. Kiểm tra lại các giá trị mặc định của mẫu. Chỉ thêm `when, why, trigger, blocksBP` khi có cơ chế tương ứng.
- `X` chủ động, `U` ứng, `C` chặn, `V` Vực tự trục xuất, `R` vừa rơi. Phí Lực là số nguyên từ 0 đến bậc, tối đa 3. Ngưỡng mở chiêu và phí trả có thể khác nhau. `V` phí 0. Chỉ `N` hoặc `C` có thể dùng `blocksBP` khi thiết kế cho phép khắc chế Vương Uy.
- `A/S/N` là các kiểu Sân. Có thể đặt chiêu Lộ phí 0, loại `L` trong `skills[0].reveal` của tướng có Sân. Dùng mã `ID:0L` riêng. Một chiêu Lộ đứng độc lập tại ô 0 vẫn dùng `ID:0`.

Đếm số chiêu bằng số ô gốc cộng `reveal` và toàn bộ ô của các nhánh. Đối chiếu với `npm run skills`.

## 3. Nối luật, giao diện và AI sau khi nhập

`apply` chỉ ghi dữ liệu. Làm theo thứ tự dưới đây cho từng mã. Khi chỉnh một phần, rà các nơi nhận dữ liệu và chỉ sửa nơi có hành vi hoặc thông tin thay đổi.

### Đăng ký chiêu

1. Tìm mã trong [SKILLS.md](SKILLS.md). Đặt xử lý tại bảng tương ứng ở `src/core/skills/`. Tạo `deck…ts`, `promotion…ts` hoặc `pack…ts` khi cần. Dùng `satisfies SkillTable` và đăng ký ở `index.ts`.
2. Mỗi mã có đúng một cặp `targets` và `resolve`. `targets` chỉ đọc trạng thái. `add(a, hits)` tách thứ tự chọn khỏi quân bị đẩy, `one` tạo lựa chọn đơn, `push` chọn một đích đẩy. Dùng `chooseVictim` khi đối thủ chọn nạn nhân trước quyền chặn.
3. `resolve` thực hiện hiệu ứng sau trả phí. Dùng `move`, `push`, `multi`, `force` và `steal` để giữ cùng cách xử lý Hộ Giá, lộ, hồi và phát lại. Chia sẻ hàm qua `shared.ts` khi cả luật lẫn thứ tự xử lý giống nhau. Giữ quy tắc quyền, thời điểm, Ấn và Lực chung trong `engine.ts`.
4. Giữ thứ tự ô và `0L` trong `slots.ts`. Lấy hành động từ `legal` rồi gọi `step`. Kiểm tra lại đích khi giải quyết, thứ tự hiệu ứng, giới hạn và nhật ký.
5. Khi đổi kết quả nước đi, xác định mốc luật trong `skills/types.ts` và giữ cách phát lại trong `core/replay.ts`. Đấu máy ghi mốc trong lượt, PvP ghi theo hành động. Máy chủ chọn luật áp dụng. Thử lượt có nhiều mốc và tải lại giữa phản ứng.

### Các điểm tích hợp

| Phần | Nơi làm việc | Dấu hiệu hoàn tất |
|---|---|---|
| Cơ chế chung | `src/core/model.ts`, `engine.ts`, `orders.ts`, `repetition.ts`, `src/data/rulesData.json` | Nếu đổi luật nền, đồng bộ trạng thái, thời điểm, lệnh, thế lặp và hướng dẫn. Dùng cùng quy tắc cho máy và PvP |
| Thăng Vị nếu có | `src/core/promotion.ts`, `studio/scenarios.ts`, `tests/unit/promotion.test.ts` | Viết `qualifies`, thế cờ thật cho từng nhánh, ca trước và sau từng chiêu. Kiểm tra ngưỡng, tiêu Lực, trạng thái lộ, giữ Ấn, VU, Hộ Giá và Quy Nguyên. Bộ lọc đọc `tag` dạng `TV1-A`, `TV1-B`… |
| Chọn đích | `src/features/duel/targeting.ts`, `match.ts`, `Commands.vue` | Rà `profiles`, `orderedRoles`, lời nhắc và vai trò mục tiêu, `aimOptions`, `landings`, `caption` và `specificCaption`. Thử chọn ngược, đổi ý, hủy, chọn lại. Hiện đúng tên, nguồn, đích, phí và kết quả dự kiến trước khi xác nhận |
| Trên sân | `prompts.ts`, `FieldTray.vue`, `Arena.vue`, `Bank.vue`, `Chasm.vue`, `effects.ts` | Kiểm tra thẻ, chờ, phản ứng, nhịp hoạt ảnh và phát lại. Giữ kín lựa chọn của đối thủ đến khi chốt |
| Hồ sơ và kho | `src/features/library/`, `src/features/formation/`, `src/ui/SkillBook.vue`, `SkyMap.vue`, `Insignia.vue` | Lọc theo tên, nguồn, vai, địa danh, bậc, phí. Mở đúng quân từ danh sách và sân. Thử 2D, Đối chiếu, toàn cảnh, dự bị và lưu đội |
| Học chơi | `src/features/learn/course.ts`, `basics.ts`, `advanced.ts`, `rulings.ts` | Khi có bài học liên quan, chạy lại từng bước bằng nước hợp lệ, kiểm tra lời nhắc và điều kiện hoàn thành |
| Chiến thuật bộ | `src/core/strategies.ts`, `ai.ts` | Thêm ID bộ vào `profiles`, cài `width`, `depth`, `extend`, `shape`, `plan` trong `createProfiles`. Xác nhận máy nhận đúng bốn quân và biết tạo, phá thế |
| Đội ghép và pack | `src/core/adaptive.ts`, `src/features/formation/` | Thử `custom` với đội ghép, quân dự bị và tổ hợp có khả năng nối chiêu liên tục |
| Đấu máy và gợi ý | `src/features/duel/bot.ts`, `bot.worker.ts`, `advisor.ts`, `useMatch.ts`, `watch.ts` | Chỉ cấp `visible` cho máy. Thử ba độ khó, hai ghế, máy đấu máy, rút kín, Kho đội và dự phòng khi Worker lỗi. Kiểm tra mọi gợi ý thuộc tập nước hợp lệ |
| PvP và lưu | `server/game.ts`, `src/features/pvp/`, `src/domain/codes.ts` | Chốt đội hai ghế, kiểm quyền và đích tại máy chủ. Thử kết nối lại, góc nhìn khán giả và phát lại. Giữ nguyên bảng mã ngắn, dùng mã dài để mở rộng |
| Kiểm thử | `tests/unit/`, `tests/mobile-coverage.ts`, `studio/scenarios.ts` | Bổ sung thế có thể tái hiện và kỳ vọng cụ thể cho từng mã. Rà bộ lọc, số lượng, danh sách chiến thuật và cặp đấu trong mẫu AI |

## 4. Kiểm tra trước khi bàn giao

- **Thiết kế** · So dấu hiệu nhận diện TV0, điểm rẽ, giới hạn từng nhánh và cách QN. Thử ít nhất một đường khả thi đến đích cuối cho mỗi quân. Kiểm tra phí, Lực, Ấn và thế cờ trên cùng đường đi.
- **Từng mã** · So danh sách ID với `npm run content:check` và [chỉ mục sinh từ mã](SKILLS.md). Với mỗi mã kể cả `0L` và Thăng Vị, kiểm tra kết quả cụ thể khi đủ điều kiện, khi mất đích và khi đối thủ can thiệp. Đối chiếu phạm vi kịch bản tự động với danh sách mã.
- **Phối hợp** · Thử từ khai cuộc tới thế đặc trưng, đội thuần và đội ghép, đổi phe, đòn nối mạnh nhất và cách phá. Khi thêm quân, kiểm tra cả cách chọn đội của bài so AI. Cố định cặp so sánh bằng ID.
- **Giao diện và dữ liệu kín** · Thử dọc hẹp, ngang và PC. So góc nhìn từng ghế và khán giả khi ẩn, lộ, ẩn lại và phát lại. Kiểm tra Vương Lệnh giữ kín thân phận.
- **Lệnh** · Chọn [nhóm kiểm thử theo tính năng](QA.md#chọn-ca-kiểm-thử). Chạy `npm run league:vault` khi thêm quân hoặc chỉnh đội ghép, `npm run league:levels` khi thay chiến lược. Sau thay đổi cuối, chạy lại ca liên quan trên cùng thế.

## 5. Bàn giao

### Sau mỗi đợt

1. So yêu cầu, ID và kết quả với [bảng rà](#rà-phần-dễ-sót). Phân biệt phần thiết kế, phần chơi được và phần đã kiểm tra.
2. Khi phát hiện điểm dễ sót, sửa ngay mục hướng dẫn liên quan. Ghi dấu hiệu, cách xử lý và một ca có thể lặp lại. Đặt kịch bản tự động vào `tests/`, thao tác thủ công vào [QA](QA.md).
3. Kiểm tra liên kết, lệnh và chỉ mục. Khi sửa mã, chạy `npm run format` rồi `npm run release`. Khi được giao xuất bản, theo [quy trình triển khai](../README.md#cập-nhật-bản-công-khai).
4. Trong báo cáo bàn giao, ghi **ID và phạm vi · thay đổi và đối sách · ca đã chạy và kết quả lần cuối · việc còn mở và bước tiếp theo · đường dẫn đã kiểm tra nếu có**.
