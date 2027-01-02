# Quy trình phát triển bộ, pack và chiêu

[Thiết kế](#1-từ-chiến-thuật-đến-chiêu) · [Thăng Vị](#1a-sức-mạnh-thăng-vị) · [Chỉnh chiêu](#1b-điều-chỉnh-chiêu-đã-có) · [Nhập dữ liệu](#2-nhập-dữ-liệu-hồ-sơ-và-đồ-họa) · [Cập nhật mã](#3-nối-luật-giao-diện-và-ai-sau-khi-nhập) · [Mô phỏng và chỉnh](#4-mô-phỏng-và-chỉnh-thiết-kế) · [Bàn giao](#5-bàn-giao)

**Chiến thuật → phiếu combo và chiêu kèm video → đưa vào game → mô phỏng và chơi thử → xem lại và chỉnh.** Phiếu ghi chung đường combo, danh sách chiêu đầy đủ và các quyết định còn mở. Triển khai bắt đầu khi cơ chế cụ thể được giao.

## Bắt đầu trong một phút

1. Chọn các dòng phù hợp trong bảng dưới. Đọc phần liên quan trong [Luật chơi](../src/data/rulesData.json). Tra quân và chiêu trong [danh mục](../src/data/catalog.json), [dữ liệu dạng](../src/data/promotions.json) và [chỉ mục chiêu](SKILLS.md).
2. Lập một phiếu theo [mục 1](#phiếu-thiết-kế-và-video-combo) với đội chuẩn, bốn vai, đường combo và danh sách chiêu đầy đủ của từng quân, từng dạng. Kèm một hoặc nhiều video combo từ nháp JSON để hình dung nhịp đánh trước khi nối luật. Với nội dung đã có, ghi ID, hàm dùng chung, các dạng phụ thuộc và thế so trước sau.
3. Khi triển khai, [cài dự án](../README.md#phát-triển-trên-máy) và chạy `npm run content:check`. Tạo nháp theo mục 2 nếu là bộ hoặc pack mới. Với ID đã nhập, sửa tại nguồn chính. Nối luật, giao diện và AI theo mục 3. Chỉ làm bài [Học chơi](#học-chơi-theo-yêu-cầu) khi người dùng giao riêng.
4. Chạy mô phỏng, xem các lượt quyền và thử lại sau mỗi lần chỉnh theo mục 4. Ghi kết quả khi bàn giao.

### Rà phần dễ sót

| Việc | Chốt khi bắt đầu | Xác minh sau lần chỉnh cuối |
|---|---|---|
| Bộ | Phiếu có bốn ID, quốc gia, bốn vai, combo, toàn bộ chiêu và video minh họa | Chơi từ khai cuộc tới đòn chốt, thử đường bị ngắt và đổi phe với AI đúng bộ |
| Pack và xuất thân | Phiếu có đội chuẩn chứa quân trong pack, quân bị thay, toàn bộ chiêu mới và video phối hợp | So đội gốc với đội thay một Tướng, thử ghép chéo, dự bị, bộ lọc và lưu đội |
| Gỡ pack | Liệt kê danh mục, hồ sơ, mã chiêu, bộ giải mã đội, kho đã lưu, Học chơi và các ải có quân bị gỡ | Thử mã đã phát, lưu đội khi kho còn dữ liệu cũ, phòng PvP đã chốt và replay khác mốc. [Ca sau khi gỡ Hợp Binh](QA.md#gỡ-hợp-binh) |
| Thăng Vị | Biệt danh riêng, bậc, dạng liền trước, điều kiện lên, cách nạp lại và quyền theo dạng | So tên và màu trên cây, trên sân và trong hồ sơ. Thử từng bước lên dạng, hồi chiêu, Hộ Giá, Thoái Vị, Quy Nguyên và phát lại |
| Đổi luật | Tăng `RULES_REVISION` và xóa mã, dữ liệu, nhánh chạy luật đã thay | Thử dừng ván cũ giữa quyền đáp, đồng bộ hai ghế và khán giả, đánh dấu replay cũ trong kho |
| SVG khi đại tu | Liệt kê ID từng dạng Vua và Tướng. Phác hình riêng, giữ chi tiết nhận diện của quân gốc | So trong cây Thăng Vị và tab Mô tả trên PC, mobile, rồi kiểm cảnh mở cây trong video combo |
| Thời tiết hoặc bị động mới | Phạm vi, lúc hiệu lực, thời hạn, phòng thủ và điều gì công khai | Thử hai phe, đội ghép, sang lượt, tải lại và mọi góc nhìn PvP |
| Chỉnh chiêu | Mắt xích gặp vấn đề, một thế phải đổi, một thế phải giữ, các nơi dùng chung hàm | So cùng đầu vào, thử phản công, đội ghép, tải ván và hoàn tác |

## 1. Từ chiến thuật đến chiêu

Viết một câu về quyết định mà lối chơi muốn tạo ra. Chọn một thế cờ đặc trưng để cả bốn vai cùng dựng, khai thác và bảo vệ. Chỉ ra cơ hội đánh ngay, cơ hội giữ Lực để Thăng Vị và cách dựng lại thế ở lượt sau. Ghi thao tác mà người chơi nhận ra khi che tên và hình.

| Thành phần | Bộ hoàn chỉnh | Pack |
|---|---|---|
| Đội chuẩn | Vua ở vị trí 1, ba Tướng khác nhau ở 2–4, cùng một quốc gia. Bốn quân đảm nhiệm đủ bốn vai chính | Giới thiệu một đội đủ bốn vai có ít nhất một Tướng trong pack. Ghi Vua và các Tướng ghép cùng, rồi gán quốc gia cho từng quân |
| Lối chơi | Ghi thế chung, đường phối hợp và nước đối phương có thể dùng để phá thế | Chọn khoảng trống cần lấp trong đội mẫu, như mở từ ít Lực, nối sau khi bị chặn, mở đường chốt khác hoặc rút quân |
| Đánh đổi | Ghi vị trí, Lực, Ấn hoặc thân phận phải lộ khi chọn từng hướng | Ghi Tướng bị thay, vai trò mất đi và tương tác mạnh nhất với quân đã có |
| Kho đội | Dùng ngay đội chuẩn hoặc tự ghép một Vua và ba Tướng | Tạo nhanh với 3 Tướng hoặc 4 Tướng chọn 1 dự bị. Các kích thước khác dùng ghép lẻ |
| AI | Thêm chiến thuật riêng vào `profiles` cho đúng bốn quân | Dùng `custom`, thử phối hợp trong Kho đội |
| Thăng Vị | Ghi từng bước lên dạng của Vua và lần lên Vô Song của mỗi Tướng | Ghi điều kiện lên Vô Song của từng Tướng và cách họ tiếp sức đội mẫu |

### Phiếu thiết kế và video combo

Trong cùng một phiếu, ghi đường combo và danh sách chiêu đầy đủ để đọc đối chiếu với nhau. Mỗi nhịp combo dẫn tới tên hoặc mã chiêu trong bảng. Mỗi chiêu ghi việc nó làm trong thế chung, kể cả đường dựng lại nếu mất đích hoặc bị chặn. Bàn giao phiếu cùng một hoặc nhiều video minh họa trước khi triển khai luật.

#### Dựng khung combo

Bốn vai dùng chung cho Vua, Tướng và các dạng Thăng Vị. Mỗi dạng có một vai chính, tối đa một vai phụ và một hoặc hai đặc trưng như Ép lộ, Cấp Lực, Ép Ấn hoặc Kéo khỏi Vực. Dùng vai để đọc, lọc và so quân khi ghép đội. Người chơi tự do chọn một Vua và ba Tướng với tổ hợp vai phù hợp lối đánh. Trên sân, hiện vai theo quyền xem thân phận của quân.

| Vai | Việc trong đội | Cần ghi trong phiếu |
|---|---|---|
| **Mở thế** | Tạo điều kiện từ bàn cờ chưa có đòn | Cách dùng Cú chính, Vương Lệnh, Sân hoặc Lộ để tạo vị trí, mốc hoặc Lực đầu tiên |
| **Nối đòn** | Dùng thế đã có để đẩy tiếp, tiếp Lực hoặc mở chiêu cho đồng minh | Điều kiện được chuyền từ quân nào sang quân nào, mốc Lực và thời điểm trong đợt hoặc lượt |
| **Chốt đòn** | Biến thế và Lực thành kết quả như ép Ấn hoặc đưa địch vào Vực | Đòn chính, phí, cơ hội tung đòn và cái giá về vị trí hay thân phận |
| **Giữ thế** | Chặn, rút hoặc cứu quân để giữ mũi đánh và dựng lại thế | Quân được bảo vệ, vị trí đội còn giữ được và cửa phản công sau khi bị ngắt |

Ví dụ, Mở thế tách một địch khỏi hàng, Nối đòn cấp Lực cho Vua đã áp sát, Vua Chốt đòn ép Ấn và Giữ thế chừa đường rút. Đội có thể giữ Lực để một Tướng lên Vô Song hoặc đánh ngay khi đối thủ mở sơ hở. Ghi nhịp còn lại nếu Sân bị chặn, Lộ hết cửa hoặc địch dời mục tiêu. Chỉ rõ cách dùng Cú chính hay đồng minh khác để tiếp tục ở lượt sau.

Khi có ý tưởng chiêu trước, đặt nó vào một vai trò và thử xem nó mở ra chiến thuật nào. Giữ chỗ cho các cách phối hợp ngoài tuyến dự kiến. Cập nhật khung khi một tương tác mới làm thay đổi lựa chọn trên bàn. [Design Skeleton](https://magic.wizards.com/en/news/making-magic/nuts-bolts-design-skeleton-2010-02-15) · [Living in Synergy](https://magic.wizards.com/en/news/making-magic/living-synergy-2013-02-25)

#### Nguyên tắc kế thừa bản sắc chiến thuật

> Quân này thường tạo [thế cờ] bằng [thao tác đặc trưng], rồi tận dụng [thế đó] để [giành lợi thế]. Đối thủ có thể [phá thế].

Điền một câu cho mỗi quân ở dạng gốc. Dạng cao phát triển sở trường đó và tiếp tục phục vụ thế chung của đội. Ghi điều gì dễ nối hơn hoặc đòn nào khai thác thế tốt hơn. Ưu tiên các thao tác cùng họ qua các dạng để người chơi nhận ra cách dùng. Cho thấy lợi ích của đánh ngay bằng chiêu đang có và của tích Lực để lên dạng, kể cả nhịp nạp lại và cửa đối phương phá thế.

#### Thiết kế từng chiêu

Liệt kê đủ chiêu của từng quân và từng dạng trong phạm vi phiếu, gồm Sân, Lộ, các ô thường, Uy, Tuyệt Kỹ và Thiên Mệnh khi có. Ghi riêng Thánh Tính, Thần Luật và bị động theo huy hiệu quân. Với chiêu kế thừa, chỉ rõ ô nguồn và phần thay đổi. Chốt **thời điểm → điều kiện → ngưỡng và phí Lực → nguồn → mục tiêu theo thứ tự → quyền đáp → kết quả → hồi chiêu**. Ghi một thế dùng được, một thế gần đúng bị khóa và kết quả dự kiến khi bị đối thủ đáp.

#### Xuất video combo từ JSON

Mỗi clip minh họa một combo liên tục, bắt đầu ở đầu lượt và kết thúc khi giao lượt sau hoặc có kết quả ván. Dựng hai đội với tên riêng, thanh lượt, Lực, Ấn và lệnh Cú chính trong màn trận Vân Hải của game. Ghi riêng từng nhịp lộ, khai, trả phí, đối thủ đáp, thi triển, quân đi và nhận Lực.

Chỉ dùng `card` để mở **Chi tiết chiêu** cho chiêu có thẻ. Thể hiện các lần dùng Ấn trực tiếp trên sân.

- **Kháng Chỉ.** Sau nhịp `reply: true` của chiêu đang chờ đáp, ghi `block` và cập nhật `seals` giảm đúng 1 ở phe chặn. Giữ phí và phần lộ đã xảy ra khi khai chiêu. Chuyển quyền cho phe vừa bị chặn.
- **Hộ Giá.** Khi Vua vượt mép với ít nhất 1 Ấn, ghi ba nhịp `fall` → `seal` → `return`. Vua ở mép và lật `revealed: true` lúc vượt mép, tự mất 1 Ấn ở nhịp `seal`, rồi về `position: 0` và giữ Lực ở nhịp `return`. Nếu đang Thăng Vị, dùng `form: null` khi về gốc. Vua dùng Ấn cuối vẫn được cứu. Nếu đã có 0 Ấn trước khi vượt mép, Vua sang `position: 6` và ghi kết quả ván.

Xem lại hai nhịp dùng Ấn và kiểm số Ấn trên thanh đầu bàn, vị trí quân và quyền tiếp theo. Nếu đòn gốc là chiêu, hộp Chi tiết chiêu chỉ hiện ở nhịp đọc chiêu đó. [Kháng Chỉ sau Dựng Tiền Đồn](../studio/combo/examples/thu-thanh/noi-lai.json) · [Hộ Giá sau Tên Sát Mép](../studio/combo/examples/thu-thanh/phan-don.json)

Nhịp Thăng Vị mở cửa sổ **Thăng Vị** với cây và điều kiện lên dạng. Thiên Mệnh, Thánh Tính và Thần Luật có khung và cảnh xướng riêng. Huy hiệu Thánh Tính và Thần Luật nằm trên quân Vua. Cả hai phe bấm quân hoặc huy hiệu để xem các thẻ công khai. Sandbox phát dữ liệu JSON do người soạn ghi. Kiểm thử luật dùng thế cờ thật sau khi cơ chế đã được triển khai.

```powershell
npm run combo:video -- studio/combo/examples/xung-phong-mo-the.json
npm run combo:video -- studio/combo/examples/xung-phong-hoi-l2.json
npm run combo:video -- studio/combo/examples/xung-phong-than-luat.json
npm run combo:video -- studio/combo/examples/xung-phong-thien-menh.json
```

Dùng Node và Chrome hoặc Edge hỗ trợ H.264. Video mặc định nằm ở `.build/combos/<tên-json>.mp4`. Có thể truyền tên tệp MP4 làm đối số thứ hai hoặc đặt đường dẫn trình duyệt bằng `TIEN_VUA_COMBO_BROWSER`.

| Trong JSON | Cách ghi |
|---|---|
| `title`, `teams`, `pieces`, `seals`, `viewFrom` | Tên clip, hai đội theo thứ tự P/Q, đủ tám quân và số Ấn ban đầu. `P1`–`P4` và `Q1`–`Q4` lần lượt là cầu Vàng, Xanh nhạt, Xanh dương, Hồng. Dùng `id` trong danh mục để lấy biệt danh; quân nháp ghi `name` và Vua ghi `king: true`. `number` xếp số trên quân, với Vua số 1. Dùng `viewFrom` bằng `P` hoặc `Q` để chiếu góc nhìn một phe |
| `steps` và `beats` | Ghi `title`, `caption`, `seconds` nếu cần. Một bước có thể chứa các nhịp con trong `beats`; chúng phát lần lượt sau nhịp đầu. Dùng `turn`, `side` (chủ lượt), `actor` (phe tới quyền), `phase` (`open`, `pre`, `move`, `post`), `order` và `clock` (giây) để đặt thanh lượt. `reply: true` mở quyền đáp. Ở lần nhường thứ hai liên tiếp, ghi `pass: true`. `order` nhận mã cầu hoặc `P`/`Q` cho lệnh chọn màu |
| `card` trong nhịp | Ghi `name`, `kind`, `rank`, `source` và `targets`. Dùng `rank: "VU"` để lấy tên Uy theo dạng Vua đã nhập. Dạng nháp có thể ghi thẳng `Thánh Uy` hoặc `Thần Uy`. Điền `need` (ngưỡng Lực), `fee`, `when`, `text`, `cooldown` và `counter` nếu có. `card.seconds` chỉnh thời gian đọc. Dùng `theme: "mandate"` cho Thiên Mệnh |
| `promotion` trong nhịp | Ghi cầu ở `source`, các dạng theo thứ tự trong `path` với biệt danh ở `name`, `need`, `when`, `role` nếu có và lời xác nhận ở `summary`. Dùng cùng biệt danh trong `form`, `forms` và `path[].name`. Dạng cuối là dạng sắp lên. `promotion.seconds` chỉnh thời gian đọc lộ trình và điều kiện |
| `royalPassives` và `laws` ở đầu tệp | Ghi `form` hoặc `forms` và `card`. Thánh Tính dùng `theme: "passive"`, Thần Luật dùng `theme: "law"`. Huy hiệu theo quân Vua tại `card.source` khi lộ dạng trên sân. Trong nhịp, `passive` hoặc `law` nhận mã cầu nguồn để mở đúng thẻ trước hiệu ứng |
| `changes`, `seals`, `winner` trong nhịp | Ghi thế sau nhịp. `position` từ 0–4 trên cầu, 5 ở Vực, 6 ở khu trục xuất. `force` là số Lực, `revealed` là trạng thái lộ, `form` là biệt danh dạng mới và `showForce: false` giấu thanh Lực của Thiên Đế. Dùng `form: null` để về tên gốc. Đặt `winner` là `P`, `Q` hoặc `draw` ở nhịp phân thắng thua, rồi thêm nhịp giữ cảnh kết trận |
| `effects` trong nhịp | Ghi `kind` và cầu ở `source` hoặc `targets`. Dùng `cast`, `spend`, `allow`, `hit`, `spell`, `move`, `charge`, `recharge` cho từng nhịp dùng chiêu. Dùng `promote`, `mandate`, `law`, `passive` để gọi hiệu ứng tương ứng của Vân Hải. Dùng `order`, `pass`, `reveal`, `block`, `ult`, `fall`, `abyss`, `seal`, `return`, `finish` theo diễn biến |
| Cầu Ngập và Vệt Triều | Ghi `floods` theo thứ tự P, Q. Mỗi phe dùng `null` hoặc `{ "until": 6, "spent": ["P3"] }` với lượt cuối còn nước và các cầu đã dùng Bơi. Ở nhịp Bơi né, dùng `swim` trong `effects` và `swam: true` trên quân. `wakes` liệt kê các cầu đang có Vệt Triều. Khi qua đợt, ghi lại vệt nào còn nhờ Thần Luật. Dùng mảng rỗng để cho thấy vệt đã tiêu khi khai. |
| SVG và bậc trong phiếu | Đặt `artId` cho nút trong `promotion.path` theo tên SVG nháp ở `studio/combo/forms/`. Khi nhập dạng vào game, dùng `src/assets/forms/`. Dùng `formRank` trong `pieces` hoặc `changes` để hiện màu tên TV1, TV2, TV3 trên sân. Vô Song dùng TV1. |

Kèm video của đường phối hợp chính. Nếu phiếu có đường mở và đường hồi ở các lượt khác nhau, mỗi lượt dùng một clip riêng với thế đầu lượt tương ứng. Ghi tên video và kịch bản ngay tại combo trong phiếu. [Mở thế](../studio/combo/examples/xung-phong-mo-the.json) · [Hồi L2](../studio/combo/examples/xung-phong-hoi-l2.json) · [Thánh Tính và Thần Luật](../studio/combo/examples/xung-phong-than-luat.json) · [Thiên Mệnh](../studio/combo/examples/xung-phong-thien-menh.json)

Để so quyền Bơi, Vệt Triều và cây Thăng Vị, xuất lại `npm run combo:video -- studio/combo/examples/lam-hai/thien-menh.json`. So vệt trước và sau Cú chính, ba SVG trong cây và hai huy hiệu Vua. [Báo cáo Lam Hải](QA.md#lam-hải--pelagia-và-mốc-luật-100)

## 1A. Sức mạnh Thăng Vị

Dùng bảng này khi thiết kế. Lấy trọn bộ chiêu dạng gốc của từng quân làm mốc 100%. Tính cả chiêu thường, Uy, Tuyệt Kỹ, bị động và Thần Luật vào sức mạnh cả dạng. So độ ổn định, phí Lực, khả năng nối đòn, điều kiện trên bàn và cửa đối thủ đáp. Đưa các cơ chế đã được giao triển khai vào dữ liệu chơi được.

- **Vua** · Vương → Thánh Vương → Thần Vương → Thiên Đế.
- **Tướng** · Tướng gốc → Vô Song.

Dùng **Vương Uy** ở dạng Vương, **Thánh Uy** ở Thánh Vương và **Thần Uy** ở Thần Vương cho tên gọi của ô Uy. Xác định tên Uy bằng mã dạng.

| Dạng | Sức mạnh cả dạng | Kỹ năng và quyền |
|---|---:|---|
| Vương | 100% | Vương Lệnh khi còn ẩn, L1–L3 và Vương Uy |
| Thánh Vương | 175% | L0–L3, Thánh Uy và Thánh Tính |
| Thần Vương | 230% | L0–L3, Thần Uy, Thánh Tính kế thừa và Thần Luật |
| Thiên Đế | ∞ | Thiên Mệnh |
| Tướng gốc | 100% | L0–L3. L0 dùng Sân, Lộ hoặc cả hai |
| Vô Song | 200% | L0–L3 và một Tuyệt Kỹ riêng |

### Tên và hiệu ứng Thăng Vị

Đặt biệt danh riêng cho từng dạng trong `name` của `src/data/promotions.json`. Dùng tên ngắn gợi vai trò hoặc thế đánh của dạng, ví dụ **Song Kích Vương** và **Tứ Kiều Đế**. Cây Thăng Vị, tên trên sân, xác nhận và nhật ký dùng biệt danh đó. Bậc như **Thần Vương** hay **Vô Song** hiện riêng trong hồ sơ. Dùng `tag` để phân bậc và lọc, giữ `id` và tên Latin của dạng.

Tên Vô Song dùng xanh ngọc, Thánh Vương dùng lam sáng, Thần Vương dùng tím và Thiên Đế dùng vàng kim. Khi tên Thần Vương hoặc Thiên Đế xuất hiện, có một nhịp lóe sáng. Chế độ giảm chuyển động dùng ánh sáng tĩnh. Kiểm tên đọc đủ ở dọc 320 × 568 và ngang 844 × 390, thử lên dạng, mở hồ sơ và xem lại cùng thế. [Ca kiểm tên Thăng Vị](QA.md#thử-giao-diện)

### Điều kiện lên dạng và phối hợp lại

Mỗi lần Thăng Vị đưa quân lên đúng dạng kế tiếp. Xét điều kiện khi quân còn trên cầu và đến quyền trong lượt mình. Từ dạng gốc, đội có thể chọn khai thác thế hiện tại hoặc tích Lực để lên dạng. Khi Thăng Vị có hiệu lực, công khai dạng mới, tiêu hết Lực đang có và trao quyền cho đối thủ. Thiên Mệnh có trình tự riêng ở mục dưới.

Mỗi bộ hoặc pack cần một tuyến từ khai cuộc đến đòn chốt và một tuyến dựng lại khi bị ngắt. Ghi vai nào dựng thế, vai nào tiếp Lực sau khi lên, và Lực hoặc vị trí nào còn dùng được ở lượt sau. Sân và Lộ mở thế ở dạng gốc. Nếu Sân bị chặn và quân đã lộ trên cầu, kiểm tra lại cửa Lộ trong đợt đó. Vô Song, Thánh Vương và Thần Vương dùng L0 theo điều kiện và thời điểm trên thẻ chiêu mới.

### Thánh Tính và Thần Luật

Thánh Tính là bị động mở ở Thánh Vương và được Thần Vương kế thừa. Ghi tình huống kích hoạt, đích, tác dụng và lúc hết hiệu lực. Hiệu ứng do Thánh Tính tạo ra đi theo cách xử lý chung của ván. Bị động theo huy hiệu của từng quân, như Trụ Bão, thuộc thẻ hồ sơ riêng.

Thần Luật sửa một điều khoản luật gốc. Ghi quy tắc đang áp dụng, cách Thần Luật sửa quy tắc, phạm vi và thứ tự giải quyết nếu Thánh Tính cùng tác động lên một hành động. Thần Luật áp dụng liên tục khi Thần Vương có mặt trên sân, tới khi quân rời sân hoặc đổi dạng. Thử cả nhịp chiêu đang chờ đáp. Mỗi thẻ mang tên riêng và ghi tên Vua sở hữu. Khi Thăng Vị, Vua công khai dạng và các huy hiệu tương ứng để cả hai phe đều xem được.

Mở bảng **Trạng thái** từ dấu trên quân hoặc từ mục cùng tên ở bảng chọn chiêu. Dùng một tab cho mỗi trạng thái, kèm mô tả, phạm vi và thời hạn nếu có. Thử cả trạng thái có lợi, bất lợi và ô báo số mục còn lại khi một quân có hơn bốn trạng thái. Hiện thông tin cấp thế giới qua nút **Thế giới**, với mỗi loại thông tin ở một tab riêng.

Trong **Hồ sơ quân**, mở thẻ Thánh Tính và Thần Luật ở các tab mang tên tương ứng của dạng đang xem. Dùng chung nội dung và khung thẻ với bảng Trạng thái. Trên PC, kéo vách giữa cây Thăng Vị và khung thông tin để nới vùng đọc.

### Thiên Đế và Thiên Mệnh

Thần Vương lên thẳng Thiên Đế khi đạt đủ điều kiện của dạng. Thiên Mệnh là chiêu duy nhất của Thiên Đế, được khai ngay sau khi công khai dạng và trước khi chuyển quyền. Chiêu miễn phí, giải quyết ngay và cho phe sở hữu thắng khi có hiệu lực. Đặt cửa đối phó ở thế cờ trước khi lên Thiên Đế.

Ghi Thiên Mệnh theo vai của Vua và chỉ rõ trạng thái bàn lúc thắng. Với chiêu thắng bằng thế trận, trong video đặt `winner` ở nhịp Thiên Mệnh và giữ đúng vị trí quân, vùng và số Ấn theo thiết kế. So nhịp cuối với ngay trước lúc thắng, rồi thử một thế thiếu điều kiện ở đầu lượt. [Ví dụ Khép Trận của Liên Trận](../studio/combo/examples/lien-tran/khep-tran.json)

### Uy, Tuyệt Kỹ và hồi chiêu

Mỗi lần đạt một dạng có Uy, Vua nhận một quyền khai Uy của dạng đó. Mỗi Tướng Vô Song có một Tuyệt Kỹ riêng, dùng một lần mỗi ván. Uy và Tuyệt Kỹ trả 3 Lực, đánh dấu ngay khi khai và dùng cửa chặn của chiêu chuyên khắc chế. Hồi Lực giữ dấu đã dùng của các quyền này. Kéo Tướng từ Vực giữ dấu Tuyệt Kỹ của chính Tướng đó.

Quy Nguyên tốn 1 Ấn và đưa chính quân được chọn về dạng gốc, ẩn lại với 0 Lực. Vua lấy lại quyền của dạng Vương. Tướng nhận lại quyền Tuyệt Kỹ khi lên Vô Song lần nữa. Khi Hộ Giá cứu Vua đã Thăng Vị, Vua về dạng Vương, giữ Lực và chuyển dấu Uy của dạng vừa rời về Vương Uy gốc. Dấu chưa dùng cho phép khai ngay khi đủ thế, Lực và quyền, kể cả trong cùng lượt.

Với L1–L3, trừ phí trước khi cộng Lực. Chiêu đã dùng hồi khi đúng đèn của bậc đó tắt rồi sáng lại. Ví dụ, L2 phí 1 hồi ở nhịp 2 → 1 → 2. Ở nhịp 3 → 2 → 3, đèn thứ hai sáng suốt và L2 giữ dấu đã dùng. Xét lại đích, thời điểm và quyền sau mỗi nhịp nạp. Sân và Lộ theo cửa ẩn, lộ và dấu dùng riêng. Thử chuỗi hồi trong cùng lượt, điểm dừng của chuỗi và khả năng lặp khi ghép chéo.

### Phiếu thiết kế một dạng

- Ghi ID gốc, ID dạng, dạng liền trước, điều kiện lên, Lực, Ấn, thời điểm mở sớm nhất và đường phục hồi sau khi mất thế.
- Ghi vai, đặc trưng, cách kế thừa sở trường, giá trị trong combo, ngân sách cả dạng và đối sách.
- Mô tả từng chiêu theo [trình tự khai](#thiết-kế-từng-chiêu). Ghi điều kiện kích hoạt bị động, phạm vi áp dụng của Thần Luật, cách theo dõi quyền Uy và Tuyệt Kỹ, và thế thử hồi chiêu sau khi trả phí.

## 1B. Điều chỉnh chiêu đã có

1. Xác định mắt xích cần đổi trong khung combo và quyết định muốn thấy sau khi chỉnh. Tìm mã bằng `git grep -n -F 'ID:b' -- src server studio tests`, thay `ID:b` bằng mã thật. Đối chiếu mô tả, điều kiện, chọn đích, kết quả và điểm AI để xác định nguyên nhân.
2. Tạo ca tái hiện trong `/studio/` hoặc `tests/unit/`. Cố định đội, màu, vị trí, Lực, Ấn, dạng, dấu đã dùng, quyền, pha, thứ tự đích và hạt giống. Chọn một thế phải đổi và một thế phải giữ.
3. Dùng các trường hợp dưới đây để [so trước sau trên cùng thế](#4-mô-phỏng-và-chỉnh-thiết-kế) khi bản thử đã chạy được trong game.

| Thế | Quan sát trước và sau |
|---|---|
| Bất lợi | Thiếu 1 Lực, mất đích, sai thời điểm, địch phá điều kiện. Ghi lý do khóa và lựa chọn còn lại |
| Bình thường | Số dịp khai, ngưỡng mở, phí thực trả, vị trí, Lực còn lại và quyền kế tiếp |
| Lý tưởng | Đội ghép mạnh nhất, độ dài chuỗi, số Ấn và phản ứng tốt nhất của đối thủ |
| Sát biên | Ô 0, mép 4, vừa rơi, Vực, trục xuất, Hộ Giá khi còn 1 Ấn, Vua rơi lúc hết Ấn, đích thay đổi sau khi khai |
| Hồi và lặp | Giảm rồi cấp lại Lực, lộ lại, đổi dạng và QN. Theo dõi tài nguyên, cờ đã dùng và quyền đáp qua từng lần nối |

**Phiếu điều chỉnh** ghi mã, chẩn đoán, bản sắc cần giữ, thay đổi và lý do chọn, kết quả từng thế, đối sách, ảnh hưởng tới các dạng và đội ghép, khả năng tải ván và cách hoàn tác. Ghi đường combo và tra đủ chiêu trong cùng phiếu, rồi kèm video minh họa thế đang đề xuất. Khi được giao sửa, đồng bộ các phần liên quan trong mục 2–4.

## 2. Nhập dữ liệu, hồ sơ và đồ họa

Chỉ tạo một bản nháp cho mỗi bộ hoặc pack mới. Thay `ID` bằng mã đã chốt. Điền `drafts/<ID>.json`, giữ danh sách mã từ `preview` để đối chiếu sau triển khai.

| Mục đích | Lệnh | Kết quả |
|---|---|---|
| Bộ mới | `npm run content -- new deck ID` | Khung quân gốc gồm một Vua và ba Tướng |
| Pack mới | `npm run content -- new pack ID 4` | Số cuối là số Tướng, mặc định 4 |
| Rà nháp | `npm run content -- preview ID` | Kiểm tra dữ liệu ghép thử, in mã từng chiêu |
| Nhập một lần | `npm run content -- apply ID` | Ghi ba nguồn chính dưới đây |

| Phần | Tệp sau khi nhập | Cần điền |
|---|---|---|
| `book` | `src/data/catalog.json` | `id, kind, name, style, tagline, members`. Mỗi quân có `id, name, king, role, skills` |
| `forms` | `src/data/promotions.json` | `id, base, set, tag, name, king, role, min, condition, skills`. Dùng `base` trỏ về quân gốc và `parent` trỏ tới dạng Thăng Vị liền trước khi có |
| `identities` | `src/data/identities.json` | Khóa theo đúng ID. Quân gốc có `realName, country, bio, mark, needs`. Tướng gốc có `emblem`. Dạng Thăng Vị có `formName` và biểu tượng theo ID. Dạng mới kế thừa tên thật và xuất thân của quân gốc |

- ID chính thức bắt đầu bằng A–Z, tiếp theo là chữ hoa, số, gạch nối hoặc gạch dưới. Giữ ID riêng cho từng bộ, quân và dạng. Khi chỉnh mã mẫu, đồng bộ khóa hồ sơ và tham chiếu.
- `name` là biệt danh xuyên suốt thẻ, lời nhắc, bài học, sân và nhật ký. Mỗi dạng có [biệt danh riêng](#tên-và-hiệu-ứng-thăng-vị). Tab Kỹ năng mở mặc định. Tab Mô tả hiện `realName` và `formName` Latin, xuất thân và `bio` một câu. Tìm kiếm hỗ trợ tên Latin. Khi đổi tên, giữ ID, tên đội và kỳ thủ và kiểm tra tên hiện trong nhật ký.
- Địa danh dùng tên Latin. Khai báo một lần ở `realms` trong `src/domain/origins.ts` theo thế giới → khu vực → quốc gia. Mỗi nơi cần tên và mô tả. Quốc gia có `crest` thuộc `modes` và `paint` dạng `#RRGGBB`. Chọn `style` từ `modes` trong `src/domain/bookRules.ts`.
- `mark` là dữ liệu đường SVG `d` khung 32×32. `emblem` là đường SVG `d` khung 96×96 của cây 2D. Vua gốc có thể dùng biểu tượng vương miện chung.
- Khi đại tu bộ hoặc pack, vẽ SVG riêng cho từng dạng Thăng Vị của cả Vua lẫn Tướng. Đặt tại `src/assets/forms/<ID-dạng>.svg` với `viewBox="0 0 96 96"`. Dạng dùng tệp SVG có thể bỏ `emblem` trong hồ sơ. Giữ hình chính rõ ở kích thước nhỏ và tạo khác biệt bằng hình dáng, kể cả khi hai dạng có màu gần nhau.
- Dùng SVG dạng ở hai vị trí là nút trên cây Thăng Vị và tab **Mô tả** của dạng đó. Quân trên sân dùng mẫu quân theo màu và số, kèm các dấu Trạng thái. Trong video combo, dùng đúng tên dạng để khớp SVG ở cảnh mở cây Thăng Vị.
- Mở thế Thăng Vị theo ID trong `/studio/`. Thử lên dạng rồi mở cây và hồ sơ để so hình trên PC và mobile. Kiểm SVG ở cảnh mở cây và mẫu quân ở cảnh đấu. Chạy `npm run content:check` để kiểm dữ liệu và tệp theo ID.
- Tra bị động kế thừa qua ID quân gốc trong `src/core/passives.ts`. Khi triển khai Thánh Tính, tra hiệu ứng riêng theo ID dạng đang hoạt động và cho Thần Vương kế thừa hiệu ứng đó. Kiểm tra từ hồ sơ, đội ghép và góc nhìn cầu còn ẩn.
- `needs` chứa một lời nhắc cho mỗi ô theo thứ tự. Thêm `revealNeed` cho chiêu Lộ ghép. Mô tả điều kiện còn thiếu dựa trên dữ liệu người chơi được phép thấy.

### Ô chiêu và mã xử lý

| Dạng | Ô 0 | Ô 1–3 | Quyền và hiệu ứng riêng |
|---|---|---|---|
| Vua gốc | `I` hiển thị VL, phí 0 | `X U C V R` | `B` hiển thị VU, phí 3 |
| Thánh Vương | `X U C`, phí 0 | `X U C V R` | Thánh Uy, phí 3, và Thánh Tính |
| Thần Vương | `X U C`, phí 0 | `X U C V R` | Thần Uy, phí 3, Thánh Tính kế thừa và Thần Luật |
| Thiên Đế | — | — | Thiên Mệnh, phí 0 |
| Tướng gốc | `A S N` hoặc `L` | `X U C V R` | Lộ ghép nếu dùng Sân và Lộ ở cùng L0 |
| Vô Song | `X U C`, phí 0 | `X U C V R` | Tuyệt Kỹ, phí 3 |

- Mỗi chiêu có `type, name, brief, text, cost`. `brief` phục vụ sân đấu. Viết `text` đủ rõ để xác định ai làm gì, đích nào, bao nhiêu bước và trường hợp hết hiệu lực. Kiểm tra lại các giá trị mặc định của mẫu. Chỉ thêm `when, why, trigger, blocksBP` khi có cơ chế tương ứng.
- `X` chủ động, `U` ứng, `C` chặn, `V` Vực tự trục xuất, `R` vừa rơi. Phí L0–L3 là số nguyên từ 0 đến bậc. Ngưỡng mở chiêu và phí trả có thể khác nhau. `V` phí 0. `N`, `C` và Tuyệt Kỹ · Chặn `K` có thể dùng `blocksBP` để mở cửa chặn Uy và Tuyệt Kỹ. Kiểm riêng chiêu đủ thế, chiêu thiếu Lực và chiêu đã dùng quyền. Chỉ mở cửa đáp quyền đặc biệt khi có ít nhất một chiêu chuyên chặn hợp lệ.
- `A/S/N` là các kiểu Sân. Có thể đặt chiêu Lộ phí 0, loại `L` trong `skills[0].reveal` của tướng có Sân. Dùng mã `ID:0L` riêng. Một chiêu Lộ đứng độc lập tại ô 0 vẫn dùng `ID:0`.

Đếm từng ô chiêu và từng Lộ ghép theo dạng, kể cả các chiêu có quyền khai riêng. Ghi bị động và Thần Luật trong ngân sách sức mạnh của dạng. Đối chiếu số chiêu đã vào game với `npm run skills`.

## 3. Nối luật, giao diện và AI sau khi nhập

Đưa vào game phần nhỏ nhất đủ để chơi từ thế mở tới đòn khai thác, có cả đường cho qua và đường bị ngắt. Thử trong `/studio/` hoặc ca xác định ngay khi tuyến đó chạy được. Dùng nước từ `legal` và kết quả từ `step` để bản thử dùng luật của trận thật.

`apply` ghi dữ liệu. Nối từng mã theo các bước dưới đây. Khi chỉnh một phần, rà các nơi nhận dữ liệu và chỉ sửa nơi có hành vi hoặc thông tin thay đổi.

### Đăng ký chiêu

1. Tìm mã trong [SKILLS.md](SKILLS.md). Đặt xử lý tại bảng tương ứng ở `src/core/skills/`. Tạo `deck…ts`, `promotion…ts` hoặc `pack…ts` khi cần. Dùng `satisfies SkillTable` và đăng ký ở `index.ts`.
2. Mỗi mã có đúng một cặp `targets` và `resolve`. `targets` chỉ đọc trạng thái. `add(a, hits)` tách thứ tự chọn khỏi quân bị đẩy, `one` tạo lựa chọn đơn, `push` chọn một đích đẩy.
3. `resolve` thực hiện hiệu ứng sau trả phí. Dùng `move`, `push`, `multi`, `force` và `steal` để giữ cùng cách xử lý Hộ Giá, lộ, hồi và phát lại. Chia sẻ hàm qua `shared.ts` khi cả luật lẫn thứ tự xử lý giống nhau. Giữ quy tắc quyền, thời điểm, Ấn và Lực chung trong `engine.ts`.
   Nếu cầu được chọn chỉ để làm mốc, khai rõ quân thực sự chịu hiệu ứng. Thử Bơi né, thẻ dự báo và nhật ký với cả cầu mốc và đích thật. Với Tiếp Ca, cùng một hậu vệ có thể làm mốc rồi nhận Lực. Thử chọn cầu đó ở cả hai bước, sau đó hủy và chọn lại. Nếu Thần Luật đổi mục tiêu Cú chính, dùng chung tập nước của `legal` và `step`, thử luật cùng Bước gương và so màu ô đáp trên cầu chịu đẩy.
4. Giữ thứ tự ô và `0L` trong `slots.ts`. Lấy hành động từ `legal` rồi gọi `step`. Kiểm tra lại đích khi giải quyết, thứ tự hiệu ứng, giới hạn và nhật ký.
   Với chiêu kéo Tướng trong Vực, dùng `canRescue` khi chọn và `rescue` khi giải quyết. Thử giữ Lực, xóa cửa Rơi, mất mốc sau khi di chuyển, giới hạn một lần cứu mỗi đợt và giữ lệnh nếu cú chính đã làm quân rơi. Dùng thế Hồi Triều trong [QA](QA.md#thử-luật-và-ván-lưu).
5. Khi đổi kết quả nước đi, tăng `RULES_REVISION` trong `src/core/skills/types.ts` và xóa hẳn mã, dữ liệu cùng các nhánh chạy luật đã thay. Ván mới và replay mới ghi đúng mốc đang dùng. Ván đang chơi thiếu mốc hoặc khác mốc tự dừng khi tải ván tại máy hoặc khi máy chủ PvP nhận yêu cầu tiếp theo. Phòng PvP trở về bước chọn đội và giữ hai ghế. Tàng Ảnh Các tự đánh dấu replay khác mốc là **Lỗi thời**. Mục đó chỉ để tra thông tin và xóa, không thể phát hoặc xuất. Kiểm tra cả lúc đang chạy hoạt ảnh, lúc chờ đáp, khi khán giả thăm dò cùng phiên bản phòng và khi nhập tệp replay cũ. [Ca thử ván và replay khác mốc](QA.md#thử-luật-và-ván-lưu)

   Khi đổi Vương Lệnh, thử chọn Vua ẩn, Tướng đang lộ và Tướng còn ẩn. Với Dẫn Triều, cả ba dùng cùng hiệu ứng theo ô. Đổi màu Vua rồi so đích, nhật ký, hoạt ảnh và quyền đáp ở góc nhìn địch bằng `npm run test:unit -- tests/unit/opening.test.ts tests/unit/hoiTrieu.test.ts`.

   Với hiệu ứng sân, chốt phe tạo, phạm vi và thời hạn. Dùng `terrainOf(state, side)` nếu `targets` hoặc `resolve` cần xét loại sân. Kiểm tra riêng hạn của hiệu ứng, quyền đã dùng và mốc vừa thực hiện khi sang đợt, di chuyển, Quy Nguyên và phát lại. Khai báo SVG riêng và kiểm tra huy hiệu của mỗi phe khi sân đổi hoặc hiệu ứng hết hạn. Lặp lại [thế Triều Dâng](QA.md#thử-luật-và-ván-lưu) với hai phe.

   Với thời tiết, đăng ký ID, tên và mô tả hiệu ứng trong `src/core/weather.ts` rồi thêm đường nét SVG trong `WeatherMark.vue`. Dùng `weatherOf(state)` ở nơi xét điều kiện và `setWeather(id)` khi chiêu giải quyết. Hiệu ứng đầu lượt có `onTurnStart`. Khi bật hiệu ứng đổi kết quả, ghi mốc luật theo bước 5 và thử ca trời quang, đổi thời tiết, Kháng Chỉ, sang lượt và replay bằng `npm run test:unit -- tests/unit/weather.test.ts`.

   Với Bão Biển, dùng `callStorm` và `pullStorm` để giữ lượt gió và hạn gọi theo phe. Nhịp gió phát sinh khi nhường khép lượt phải có nhật ký và hình trong ván lưu, PvP và replay. Lặp lại với `npm run test:unit -- tests/unit/phucBao.test.ts tests/unit/pvp.test.ts tests/unit/match.test.ts`.

   Với Dấu chuyền, ghi ô A lúc đáp, khóa đòn Nối khi khai và chỉ tính trúng khi B thực sự chịu đẩy. Thử chiêu đẩy đơn bị Bơi né giữ dấu cũ, đòn Nối bị Bơi né vẫn mất quyền, A đổi ô rồi trở lại và người giữ màu cuối rời màu. So dấu trên sân với hai ghế và khán giả ở từng nhịp. Trong kịch bản video, `marks` ghi cầu mang dấu theo thứ tự phe đặt P, Q. Dùng `null` cho phe đã mất dấu. Lặp lại bằng `npm run test:unit -- tests/unit/tuSac.test.ts tests/unit/combo.test.ts tests/unit/comboVideo.test.ts`.

   Với Dây triều, ghi hai đầu khi việc rút hoặc kéo đã xong. Khi tháo, giữ hai đầu trong hành động đang chờ đáp để phần còn lại xử lý đúng cầu. Thử chặn lúc dựng, Bơi né lúc tháo, Quy Nguyên một đầu và khác biệt giữa rơi do Cú chính với rơi do chiêu. Trong video, `tides` ghi lần lượt dây của P, Q. Mỗi dây có `anchor`, `returning`, `mode` là `withdraw` hoặc `rescue`. Dùng `null` để xóa dây của một phe. Lặp lại bằng `npm run test:unit -- tests/unit/hoiTrieu.test.ts tests/unit/combo.test.ts tests/unit/comboVideo.test.ts`.

   Với Vệt Triều, trừ quyền Bơi khi Lướt giải quyết, rồi đặt vệt ở ô đáp. Khi khai chiêu dùng vệt, xóa vệt trước khi mở đáp và giữ đích thật trong `hits`. Kiểm tra đòn hai đích khi một quân Bơi né, hai lần chọn cùng cầu của Nghe Sóng, mốc trước Cú chính bị cắt bởi chính cú đẩy và Thần Vương Thoái Vị. Kiểm huy hiệu ở ô trên quân ẩn từ phía địch và khán giả bằng `npm run test:unit -- tests/unit/lamHai.test.ts tests/unit/comboVideo.test.ts tests/unit/pvp.test.ts`.

### Các điểm tích hợp

| Phần | Nơi làm việc | Dấu hiệu hoàn tất |
|---|---|---|
| Cơ chế chung | `src/core/model.ts`, `engine.ts`, `orders.ts`, `repetition.ts`, `src/data/rulesData.json` | Nếu đổi luật nền, đồng bộ trạng thái, thời điểm, lệnh, thế lặp và hướng dẫn. Dùng cùng quy tắc cho máy và PvP |
| Thăng Vị | `src/core/promotion.ts`, `studio/scenarios.ts`, `tests/unit/promotion.test.ts` | Viết điều kiện của dạng kế tiếp và thế thử để đi qua từng bước. Kiểm tra tiêu Lực, lộ dạng, quyền đáp, dấu Uy và Tuyệt Kỹ qua Hộ Giá, Thoái Vị và Quy Nguyên. Đồng bộ `tag` của dạng với bộ lọc và thẻ |
| Chọn đích | `src/features/duel/targeting.ts`, `match.ts`, `Commands.vue` | Rà `profiles`, `orderedRoles`, lời nhắc và vai trò mục tiêu, `aimOptions`, `landings`, `caption` và `specificCaption`. Thử chọn ngược, đổi ý, hủy, chọn lại. Hiện đúng tên, nguồn, đích, phí và kết quả dự kiến trước khi xác nhận |
| Trên sân | `prompts.ts`, `FieldTray.vue`, `Arena.vue`, `Bank.vue`, `Chasm.vue`, `effects.ts` | Kiểm tra thẻ, chờ, phản ứng, nhịp hoạt ảnh và phát lại. Giữ kín lựa chọn của đối thủ đến khi chốt |
| Hồ sơ và kho | `src/features/library/`, `src/features/formation/`, `src/ui/SkillBook.vue`, `SkyMap.vue`, `Insignia.vue` | Hiện vai chính, vai phụ và đặc trưng theo dạng. Lọc theo tên, nguồn, vai, địa danh, bậc, phí. Thử 2D, Đối chiếu, toàn cảnh, dự bị và lưu đội |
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
3. **Xem lại ván.** Ghi lúc có Lực đầu tiên, lượt lên từng dạng, số lần đủ điều kiện và thực khai, Lực và Ấn đã chi, cửa đáp và đường hồi sau khi bị ngắt. Ghi số lần khai và thời gian thực để đo nhịp trận. Tách kết quả thắng, hòa hoặc ván còn dang dở khi hết giới hạn mô phỏng. Dùng chơi thử giữa người để xem họ có đọc ra bản sắc, hiểu cửa đáp và thấy đáng đổi hướng hay không.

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

- **Thiết kế** · So bốn vai và thế chung của đội chuẩn. Thử khai cuộc thuận, bị ngắt rồi lên dạng ở lượt sau, và đường đạt Vô Song hoặc Thiên Đế. Kiểm tra phí, Lực, Ấn, hồi chiêu và Quy Nguyên trên cùng tuyến chơi.
- **Từng mã** · So danh sách ID với `npm run content:check` và [chỉ mục sinh từ mã](SKILLS.md). Với mỗi mã kể cả `0L` và Thăng Vị, kiểm tra kết quả cụ thể khi đủ điều kiện, khi mất đích và khi đối thủ can thiệp. Đối chiếu phạm vi kịch bản tự động với danh sách mã.
- **Phối hợp** · Thử tuyến chính, đường bị ngắt và đường phát hiện thêm. Khi thêm quân, kiểm tra cách chọn đội của bài so AI. Cố định cặp so sánh bằng ID.
- **Giao diện và dữ liệu kín** · Thử dọc hẹp, ngang và PC. So góc nhìn từng ghế và khán giả khi ẩn, lộ, ẩn lại và phát lại. Kiểm tra Vương Lệnh giữ kín thân phận.
- **Lệnh** · Chọn [nhóm kiểm thử theo tính năng](QA.md#chọn-ca-kiểm-thử). Sau thay đổi cuối, chạy lại ca liên quan trên cùng thế.

## 5. Bàn giao

### Sau mỗi đợt

1. So yêu cầu, ID và kết quả với [bảng rà](#rà-phần-dễ-sót). Phân biệt phần thiết kế, phần chơi được và phần đã kiểm tra.
2. Khi phát hiện điểm dễ sót, sửa ngay mục hướng dẫn liên quan. Ghi dấu hiệu, cách xử lý và một ca có thể lặp lại. Đặt kịch bản tự động vào `tests/`, thao tác thủ công vào [QA](QA.md).
   Khi thêm bộ, pack hoặc dạng, đối chiếu [Luật chơi](../src/data/rulesData.json) với [danh mục](../src/data/catalog.json) và [các dạng đang chơi](../src/data/promotions.json). Dùng chỉ mục sinh tự động khi cần số chiêu.
3. Kiểm tra liên kết, lệnh và chỉ mục. Sau khi sửa Vue hoặc TypeScript, chạy `npm run format`. Chạy lại ca liên quan đến nội dung đã đổi. Khi được giao xuất bản, theo [quy trình triển khai](../README.md#cập-nhật-bản-công-khai).
4. Trong báo cáo bàn giao, ghi **ID và phạm vi · phiếu có combo và danh sách chiêu đầy đủ · video nháp và JSON tương ứng · thay đổi và đối sách · các lần chạy và kết quả trước sau · quyết định và việc còn mở**.
