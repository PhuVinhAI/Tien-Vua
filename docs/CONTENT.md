# Quy trình phát triển bộ, pack và chiêu

[Thiết kế](#1-từ-chiến-thuật-đến-chiêu) · [Thăng Vị](#1a-sức-mạnh-thăng-vị) · [Chỉnh chiêu](#1b-điều-chỉnh-chiêu-đã-có) · [Nhập dữ liệu](#2-nhập-dữ-liệu-hồ-sơ-và-đồ-họa) · [Cập nhật mã](#3-nối-luật-giao-diện-và-ai-sau-khi-nhập) · [Mô phỏng và chỉnh](#4-mô-phỏng-và-chỉnh-thiết-kế) · [Bàn giao](#5-bàn-giao)

**Chiến thuật → khung combo → vai trò → thiết kế chiêu → đưa vào game → mô phỏng và chơi thử → xem lại và chỉnh.** Quay lại khung combo khi kết quả cho thấy cần đổi lối chơi hoặc vai trò. Phiếu thiết kế ghi cả những quyết định còn mở. Triển khai bắt đầu khi cơ chế cụ thể được giao.

## Bắt đầu trong một phút

1. Chọn các dòng phù hợp trong bảng dưới. Đọc phần liên quan trong [Luật chơi](../src/data/rulesData.json). Tra quân và chiêu trong [danh mục](../src/data/catalog.json), [dữ liệu nhánh](../src/data/promotions.json) và [chỉ mục chiêu](SKILLS.md).
2. Lập khung combo rồi viết chiêu theo mục 1. Với nội dung đã có, tìm ID ở `src`, `server`, `studio` và `tests`. Ghi cả hàm dùng chung và nhánh phụ thuộc. Chọn thế để so trước và sau.
3. Khi triển khai, [cài dự án](../README.md#phát-triển-trên-máy) và chạy `npm run content:check`. Tạo nháp theo mục 2 nếu là bộ hoặc pack mới. Với ID đã nhập, sửa tại nguồn chính. Nối luật, giao diện và AI theo mục 3. Chỉ làm bài [Học chơi](#học-chơi-theo-yêu-cầu) khi người dùng giao riêng.
4. Chạy mô phỏng, xem các lượt quyền và thử lại sau mỗi lần chỉnh theo mục 4. Ghi kết quả khi bàn giao.

### Rà phần dễ sót

| Việc | Chốt khi bắt đầu | Xác minh sau lần chỉnh cuối |
|---|---|---|
| Bộ | Bốn ID, quốc gia, thế đặc trưng, nguồn Lực đầu tiên, đòn khai thác và cách phá thế | Từ khai cuộc tới thế đặc trưng, thử đường bị ngắt và đổi phe với AI đúng bộ |
| Pack và xuất thân | Khoảng trống của đội gốc, Tướng bị thay, vai trò mới, ID, nguồn phát hành và quốc gia | So đội gốc với đội thay một Tướng, thử ghép chéo, dự bị, bộ lọc và lưu đội |
| Thăng Vị | Dạng gốc, cha, điều kiện, cách nạp lại, quyền kế thừa, điểm dừng | Đạt nhánh từ thế hợp lệ, thử Hộ Giá, Thoái Vị, Quy Nguyên, dùng lại quyền và phát lại |
| Thời tiết hoặc bị động mới | Phạm vi, lúc hiệu lực, thời hạn, phòng thủ và điều gì công khai | Thử hai phe, đội ghép, sang lượt, tải lại và mọi góc nhìn PvP |
| Chỉnh chiêu | Mắt xích gặp vấn đề, một thế phải đổi, một thế phải giữ, các nơi dùng chung hàm | So cùng đầu vào, thử phản công, đội ghép, tải ván và hoàn tác |

## 1. Từ chiến thuật đến chiêu

Viết một câu về quyết định mà lối chơi muốn tạo ra. Mô tả vòng chơi từ lấy vị trí hoặc sự kiện để mở chiêu, tích và chuyển Lực, khai thác thế để ép Ấn hoặc loại quân, rồi dựng lại thế nếu ván còn tiếp. Ghi thao tác đặc trưng mà người chơi nhận ra khi che tên và hình.

| Thành phần | Bộ hoàn chỉnh | Pack |
|---|---|---|
| Đội | Vua ở vị trí 1, ba tướng khác nhau ở 2–4, cùng một quốc gia | Gán quốc gia cho từng quân. Có thể cùng nước hoặc nhiều nước |
| Lối chơi | Ghi tuyến chính, cách đổi hướng và cách đối phương phá thế | Bắt đầu từ một đội gốc cụ thể. Chọn khoảng trống cần lấp như mở ổn định hơn, nối sau khi bị chặn, mở đường chốt khác, phòng thủ hoặc ghép chéo |
| Đánh đổi | Ghi vị trí, Lực, Ấn hoặc thân phận phải lộ khi chọn từng hướng | Ghi Tướng bị thay, vai trò mất đi và tương tác mạnh nhất với quân đã có |
| Kho đội | Dùng ngay cả bộ, đồng thời cho ghép lẻ | Tạo nhanh với 3 tướng hoặc 4 tướng chọn 1 dự bị. Kích thước khác dùng ghép lẻ |
| AI | Thêm chiến thuật riêng vào `profiles` cho đúng bốn quân | Dùng `custom`, thử phối hợp trong Kho đội |
| Thăng Vị | Vẽ Đế Lộ của Vua và từng Tướng Lộ | Vẽ Tướng Lộ riêng cho mỗi Tướng |

### Dựng khung combo

Ghi các vai trò và thế cờ trước khi đặt tên chiêu, chốt số bước hoặc phí cụ thể. Một quân có thể đảm nhiệm nhiều vai trò. Ghi các nguồn thay thế để người chơi có nhiều cách đi từ thế mở tới đòn chốt.

| Vai trò | Cần ghi trong phiếu |
|---|---|
| Mở thế | Quân nào mở được từ ván mới. Lệnh màu, cú chính và lựa chọn của địch tạo điều kiện gì. Lực đầu tiên đến từ đâu |
| Tạo và nối thế | Hàng, màu ô, thân phận hoặc mốc hành động nào cần giữ. Ai cấp Lực, ai cần Lực. Các nhịp nằm trong cùng đợt hay qua lượt khác |
| Khai thác | Đòn đơn, đòn nhiều đích, ép Ấn, đẩy Vua hoặc phục hồi mang lại gì. Ghi mức đầu tư dự kiến và phần thế cờ còn lại |
| Đáp và đổi hướng | Đối thủ có quyền ở đâu. Ghi ít nhất một tình huống chiêu bị chặn hoặc mất đích và nước còn dùng được sau đó |

Ví dụ, Thủ Thành dùng **quân nhà lùi → giữ mốc lùi → phản công vào địch ngoài gốc**. Tới bước viết chiêu, Rút quân là một nguồn mở Tên đáp. Đổi gác cũng tạo được mốc lùi khi có hai quân nhà khác hàng. Nếu mất mốc, Cung thủ đủ Lực có thể chọn Tên dài. Đội ghép Hộ vệ dùng Nghênh cứu để tạo mốc lùi và phải tính vai trò của Tướng được thay. [Các ca thử đội ghép](../tests/unit/adaptive.test.ts)

Khi có ý tưởng chiêu trước, đặt nó vào một vai trò và thử xem nó mở ra chiến thuật nào. Giữ chỗ cho các cách phối hợp ngoài tuyến dự kiến. Cập nhật khung khi một tương tác mới làm thay đổi lựa chọn trên bàn. [Design Skeleton](https://magic.wizards.com/en/news/making-magic/nuts-bolts-design-skeleton-2010-02-15) · [Living in Synergy](https://magic.wizards.com/en/news/making-magic/living-synergy-2013-02-25)

### Nguyên tắc kế thừa bản sắc chiến thuật

> Quân này thường tạo [thế cờ] bằng [thao tác đặc trưng], rồi tận dụng [thế đó] để [giành lợi thế]. Đối thủ có thể [phá thế].

Điền một câu cho mỗi quân ở TV0. Mỗi đường chính phát triển sở trường này. Nhánh chuyên hóa có thể đổi vai. Ghi lý do chọn lên nhánh, giữ TV0 hoặc đổi đường, kể cả thời gian nạp Lực sau chuyển dạng và cách đối phương phá thế.

### Thiết kế từng chiêu

Ghi vai trò của từng chiêu trong khung và giá trị khi dùng riêng hoặc ghép với quân khác. Chốt **thời điểm → điều kiện → ngưỡng và phí Lực → nguồn → mục tiêu theo thứ tự → quyền đáp → kết quả → hồi chiêu**. Ghi một thế dùng được, một thế gần đúng bị khóa và kết quả dự kiến khi bị đối thủ đáp. Nếu hai mục tiêu có vai trò khác nhau, ghi chính xác vai trò từng lượt chạm.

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

TV2 là tầng cao nhất trong mỗi cảnh giới có chia tầng. Các nhánh cùng tầng, cùng cảnh giới của một quân có cùng ngân sách. TV1 đào sâu một quyết định của TV0. TV2 nối các chiêu thành cách phối hợp hoàn chỉnh.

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

1. Xác định mắt xích cần đổi trong khung combo và quyết định muốn thấy sau khi chỉnh. Tìm mã bằng `git grep -n -F 'ID:b' -- src server studio tests`, thay `ID:b` bằng mã thật. Đối chiếu mô tả, điều kiện, chọn đích, kết quả và điểm AI để xác định nguyên nhân.
2. Tạo ca tái hiện trong `/studio/` hoặc `tests/unit/`. Cố định đội, màu, vị trí, Lực, Ấn, nhánh, dấu đã dùng, quyền, pha, thứ tự đích và hạt giống. Chọn một thế phải đổi và một thế phải giữ.
3. Dùng các trường hợp dưới đây để [so trước sau trên cùng thế](#4-mô-phỏng-và-chỉnh-thiết-kế) khi bản thử đã chạy được trong game.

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
- Gắn `passive` bằng ID đã đăng ký trong `src/core/passives.ts` ở hồ sơ quân gốc. Dạng Thăng Vị kế thừa qua ID gốc. Thêm SVG vào `SkillBook.vue` và kiểm tra từ hồ sơ, đội ghép và góc nhìn cầu còn ẩn.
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

Đưa vào game phần nhỏ nhất đủ để chơi từ thế mở tới đòn khai thác, có cả đường cho qua và đường bị ngắt. Thử trong `/studio/` hoặc ca xác định ngay khi tuyến đó chạy được. Dùng nước từ `legal` và kết quả từ `step` để bản thử dùng luật của trận thật.

`apply` ghi dữ liệu. Nối từng mã theo các bước dưới đây. Khi chỉnh một phần, rà các nơi nhận dữ liệu và chỉ sửa nơi có hành vi hoặc thông tin thay đổi.

### Đăng ký chiêu

1. Tìm mã trong [SKILLS.md](SKILLS.md). Đặt xử lý tại bảng tương ứng ở `src/core/skills/`. Tạo `deck…ts`, `promotion…ts` hoặc `pack…ts` khi cần. Dùng `satisfies SkillTable` và đăng ký ở `index.ts`.
2. Mỗi mã có đúng một cặp `targets` và `resolve`. `targets` chỉ đọc trạng thái. `add(a, hits)` tách thứ tự chọn khỏi quân bị đẩy, `one` tạo lựa chọn đơn, `push` chọn một đích đẩy. Dùng `chooseVictim` khi đối thủ chọn nạn nhân trước quyền chặn.
3. `resolve` thực hiện hiệu ứng sau trả phí. Dùng `move`, `push`, `multi`, `force` và `steal` để giữ cùng cách xử lý Hộ Giá, lộ, hồi và phát lại. Chia sẻ hàm qua `shared.ts` khi cả luật lẫn thứ tự xử lý giống nhau. Giữ quy tắc quyền, thời điểm, Ấn và Lực chung trong `engine.ts`.
4. Giữ thứ tự ô và `0L` trong `slots.ts`. Lấy hành động từ `legal` rồi gọi `step`. Kiểm tra lại đích khi giải quyết, thứ tự hiệu ứng, giới hạn và nhật ký.
   Với chiêu kéo Tướng trong Vực, dùng `canRescue` khi chọn và `rescue` khi giải quyết. Thử giữ Lực, xóa cửa Rơi, mất mốc sau khi di chuyển, giới hạn một lần cứu mỗi đợt và giữ lệnh nếu cú chính đã làm quân rơi. Dùng thế Hồi Triều trong [QA](QA.md#thử-luật-và-ván-lưu).
5. Khi đổi kết quả nước đi, xác định mốc luật trong `skills/types.ts` và giữ cách phát lại trong `core/replay.ts`. Đấu máy ghi mốc trong lượt, PvP ghi theo hành động. Máy chủ chọn luật áp dụng. Thử đổi mốc khi chiêu đã được chọn và đang chạy hoạt ảnh, rồi thử khi chiêu đã khai và đang chờ đáp. [Ca thử qua hai mốc luật](QA.md#thử-luật-và-ván-lưu)

   Với Vương Lệnh có hiệu ứng phụ theo thân phận đích như Dẫn triều, chỉ mở hiệu ứng khi thân phận đó đang công khai. Đổi màu Vua rồi so đích, nhật ký, hoạt ảnh và quyền đáp ở góc nhìn địch bằng `npm run test:unit -- tests/unit/opening.test.ts`.

   Với hiệu ứng sân, chốt phe tạo, phạm vi và thời hạn. Dùng `terrainOf(state, side)` nếu `targets` hoặc `resolve` cần xét loại sân. Kiểm tra riêng hạn của hiệu ứng, quyền đã dùng và mốc vừa thực hiện khi sang đợt, di chuyển, Quy Nguyên và phát lại. Khai báo SVG riêng và kiểm tra huy hiệu của mỗi phe khi sân đổi hoặc hiệu ứng hết hạn. Lặp lại [thế Triều Dâng](QA.md#thử-luật-và-ván-lưu) với hai phe.

   Với thời tiết, đăng ký ID, tên và mô tả hiệu ứng trong `src/core/weather.ts` rồi thêm đường nét SVG trong `WeatherMark.vue`. Dùng `weatherOf(state)` ở nơi xét điều kiện và `setWeather(id)` khi chiêu giải quyết. Hiệu ứng đầu lượt có `onTurnStart`. Khi bật hiệu ứng đổi kết quả, ghi mốc luật theo bước 5 và thử ca trời quang, đổi thời tiết, Kháng Chỉ, sang lượt và replay bằng `npm run test:unit -- tests/unit/weather.test.ts`.

   Với Bão Biển, dùng `callStorm` và `pullStorm` để giữ lượt gió và hạn gọi theo phe. Nhịp gió phát sinh khi nhường khép lượt phải có nhật ký và hình trong ván lưu, PvP và replay. Lặp lại với `npm run test:unit -- tests/unit/phucBao.test.ts tests/unit/pvp.test.ts tests/unit/match.test.ts`.

### Các điểm tích hợp

| Phần | Nơi làm việc | Dấu hiệu hoàn tất |
|---|---|---|
| Cơ chế chung | `src/core/model.ts`, `engine.ts`, `orders.ts`, `repetition.ts`, `src/data/rulesData.json` | Nếu đổi luật nền, đồng bộ trạng thái, thời điểm, lệnh, thế lặp và hướng dẫn. Dùng cùng quy tắc cho máy và PvP |
| Thăng Vị nếu có | `src/core/promotion.ts`, `studio/scenarios.ts`, `tests/unit/promotion.test.ts` | Viết `qualifies`, thế cờ thật cho từng nhánh, ca trước và sau từng chiêu. Kiểm tra ngưỡng, tiêu Lực, trạng thái lộ, giữ Ấn, VU, Hộ Giá và Quy Nguyên. Bộ lọc đọc `tag` dạng `TV1-A`, `TV1-B`… |
| Chọn đích | `src/features/duel/targeting.ts`, `match.ts`, `Commands.vue` | Rà `profiles`, `orderedRoles`, lời nhắc và vai trò mục tiêu, `aimOptions`, `landings`, `caption` và `specificCaption`. Thử chọn ngược, đổi ý, hủy, chọn lại. Hiện đúng tên, nguồn, đích, phí và kết quả dự kiến trước khi xác nhận |
| Trên sân | `prompts.ts`, `FieldTray.vue`, `Arena.vue`, `Bank.vue`, `Chasm.vue`, `effects.ts` | Kiểm tra thẻ, chờ, phản ứng, nhịp hoạt ảnh và phát lại. Giữ kín lựa chọn của đối thủ đến khi chốt |
| Hồ sơ và kho | `src/features/library/`, `src/features/formation/`, `src/ui/SkillBook.vue`, `SkyMap.vue`, `Insignia.vue` | Lọc theo tên, nguồn, vai, địa danh, bậc, phí. Mở đúng quân từ danh sách và sân. Thử 2D, Đối chiếu, toàn cảnh, dự bị và lưu đội |
| [Học chơi theo yêu cầu](#học-chơi-theo-yêu-cầu) | `src/features/learn/index.ts`, `basics.ts`, `advanced.ts`, `course.ts` | Chạy từng bước bằng nước hợp lệ, kiểm tra lời nhắc và điều kiện hoàn thành |
| Chiến thuật bộ | `src/core/strategies.ts`, `ai.ts` | Thêm ID bộ vào `profiles`, cài `width`, `depth`, `extend`, `shape`, `plan` trong `createProfiles`. Xác nhận máy nhận đúng bốn quân và biết tạo, phá thế |
| Đội ghép và pack | `src/core/adaptive.ts`, `src/features/formation/` | Thử `custom` với đội ghép, quân dự bị và tổ hợp có khả năng nối chiêu liên tục |
| Đấu máy và gợi ý | `src/features/duel/bot.ts`, `bot.worker.ts`, `advisor.ts`, `useMatch.ts`, `watch.ts` | Chỉ cấp `visible` cho máy. Thử ba độ khó, hai ghế, máy đấu máy, rút kín, Kho đội và dự phòng khi Worker lỗi. Kiểm tra mọi gợi ý thuộc tập nước hợp lệ |
| PvP và lưu | `server/game.ts`, `src/features/pvp/`, `src/domain/codes.ts` | Chốt đội hai ghế, kiểm quyền và đích tại máy chủ. Thử kết nối lại, góc nhìn khán giả và phát lại. Giữ nguyên bảng mã ngắn, dùng mã dài để mở rộng |
| Kiểm thử | `tests/unit/`, `tests/mobile-coverage.ts`, `studio/scenarios.ts` | Bổ sung thế có thể tái hiện và kỳ vọng cụ thể cho từng mã. Rà bộ lọc, số lượng, danh sách chiến thuật và cặp đấu trong mẫu AI |

### Học chơi theo yêu cầu

Khi tạo hoặc chỉnh bộ, pack, dùng `/studio/` hoặc ca kiểm thử để thử thế cờ. Người dùng quyết định có thêm hoặc chỉnh bài Học chơi hay không. Nếu có, chỉ triển khai sau khi người dùng chốt cách xây bài, như mục tiêu, thế mở đầu và các bước thực hành.

Nếu thay đổi tác động đến bài đang có, chạy lại bài liên quan và ghi bước bị ảnh hưởng khi bàn giao để người dùng quyết định cách cập nhật.

## 4. Mô phỏng và chỉnh thiết kế

### Chạy mô phỏng

1. **Thế cố định.** Dùng `/studio/` hoặc ca xác định. Chạy tuyến dự kiến khi đối thủ cho qua, rồi thử đòn ngắt tốt nhất của đối thủ và nước đổi hướng sau khi ngắt. Cố định ID, thứ tự quân, màu, vị trí, thân phận đã lộ, Lực, Ấn, dấu sự kiện, lệnh, pha và người có quyền. So cùng đầu vào trước và sau. Chạy cả P và Q.
2. **Ván từ khai cuộc.** Dùng Máy đấu máy để quan sát đội thuần và đội ghép. Với pack, so đội gốc với đội thay một Tướng mỗi lần. Đổi P/Q và màu kín giữa các mẫu. Khi so trước sau, dùng cùng danh sách thế mở hoặc hạt giống, đội, độ khó và ngân sách tính. `npm run league` dùng màu ngẫu nhiên để dò các kèo bộ thuần. Khi thêm quân hoặc chỉnh đội ghép, chạy `npm run league:vault` để kiểm tra nước hợp lệ. Khi đổi chiến lược, chạy `npm run league:levels` để so độ khó trên mẫu có hạt giống cố định. [Cách thử luật và AI](QA.md#thử-luật-và-ván-lưu)
3. **Xem lại ván.** Ghi lúc có Lực đầu tiên, số lần đủ điều kiện và thực khai, Lực và Ấn đã chi, cửa đáp, nước sau khi bị ngắt và combo ngoài dự kiến. Tách kết quả thắng, hòa hoặc ván còn dang dở khi hết giới hạn mô phỏng. Dùng chơi thử giữa người để xem họ có đọc ra bản sắc, hiểu cửa đáp và thấy đáng đổi hướng hay không.

### Chọn điều cần chỉnh

| Quan sát sau khi thử | Chỉnh trước |
|---|---|
| Tuyến chính khó mở vì thiếu nguồn Lực, vị trí hoặc mốc | Xem lại vai trò mở và nối trong khung. Thử nguồn thay thế hoặc đổi một điều kiện mở |
| Tuyến mở được nhưng ít ai chọn | Xem lý do ở lượt quyết định. Thử chỉnh một yếu tố như phí, phần thưởng, thẻ hoặc gợi ý AI |
| Bị ngắt xong hết lựa chọn | Thêm cách dùng phần tài nguyên còn lại hoặc một tuyến phục hồi. Thử lại với đúng nước ngắt |
| Chuỗi lặp hoặc ép Ấn quá sớm | Xem nhịp nào hoàn Lực, mở lại chiêu hoặc làm mất cửa đáp. Thử thu hẹp điều kiện ở nhịp đó, kể cả trong đội ghép |
| Phát hiện combo mới | Ghi nước và điều kiện tái hiện, thử cách đối phương đáp. Đưa vào khung nếu nó tạo lựa chọn hợp với bản sắc |

Đổi một giả định mỗi vòng rồi chạy lại cùng thế và kèo đối chứng. Ghi kết quả lần chạy và quyết định giữ, chỉnh tiếp hoặc hoàn tác. Khi đổi vai trò của một chiêu, quay lại khung combo trước khi sửa các chiêu liên quan.

### Kiểm tra trước khi bàn giao

- **Thiết kế** · So dấu hiệu nhận diện TV0, điểm rẽ, giới hạn từng nhánh và cách QN. Thử ít nhất một đường khả thi đến đích cuối cho mỗi quân. Kiểm tra phí, Lực, Ấn và thế cờ trên cùng đường đi.
- **Từng mã** · So danh sách ID với `npm run content:check` và [chỉ mục sinh từ mã](SKILLS.md). Với mỗi mã kể cả `0L` và Thăng Vị, kiểm tra kết quả cụ thể khi đủ điều kiện, khi mất đích và khi đối thủ can thiệp. Đối chiếu phạm vi kịch bản tự động với danh sách mã.
- **Phối hợp** · Thử tuyến chính, đường bị ngắt và đường phát hiện thêm. Khi thêm quân, kiểm tra cách chọn đội của bài so AI. Cố định cặp so sánh bằng ID.
- **Giao diện và dữ liệu kín** · Thử dọc hẹp, ngang và PC. So góc nhìn từng ghế và khán giả khi ẩn, lộ, ẩn lại và phát lại. Kiểm tra Vương Lệnh giữ kín thân phận.
- **Lệnh** · Chọn [nhóm kiểm thử theo tính năng](QA.md#chọn-ca-kiểm-thử). Sau thay đổi cuối, chạy lại ca liên quan trên cùng thế.

## 5. Bàn giao

### Sau mỗi đợt

1. So yêu cầu, ID và kết quả với [bảng rà](#rà-phần-dễ-sót). Phân biệt phần thiết kế, phần chơi được và phần đã kiểm tra.
2. Khi phát hiện điểm dễ sót, sửa ngay mục hướng dẫn liên quan. Ghi dấu hiệu, cách xử lý và một ca có thể lặp lại. Đặt kịch bản tự động vào `tests/`, thao tác thủ công vào [QA](QA.md).
   Khi thêm bộ, pack hoặc nhánh, kiểm tra mục Định hướng và Banlist trong [Luật chơi](../src/data/rulesData.json). Đối chiếu tên và trạng thái với [danh mục](../src/data/catalog.json) và [nhánh đang chơi](../src/data/promotions.json). Dùng chỉ mục sinh tự động khi cần số chiêu.
3. Kiểm tra liên kết, lệnh và chỉ mục. Sau khi sửa Vue hoặc TypeScript, chạy `npm run format`. Chạy lại ca liên quan đến nội dung đã đổi. Khi được giao xuất bản, theo [quy trình triển khai](../README.md#cập-nhật-bản-công-khai).
4. Trong báo cáo bàn giao, ghi **ID và phạm vi · thay đổi và đối sách · combo dự kiến và combo phát hiện thêm · các lần chạy và kết quả trước sau · quyết định giữ, chỉnh tiếp hoặc hoàn tác · việc còn mở và đường dẫn đã kiểm tra nếu có**.
