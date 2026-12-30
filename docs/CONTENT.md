# Tiễn Vua · Quy trình ra bộ, pack và điều chỉnh chiêu

Dành cho người thiết kế và AI tiếp quản mã nguồn. Đọc `AGENTS.md` trước. Bắt đầu từ bản ZIP mới nhất hoặc mã nguồn đang triển khai. Giữ nguyên mọi sửa đổi của chủ dự án. Nếu yêu cầu chỉ là lên ý tưởng, dừng ở bản thiết kế.

**Mọi đợt làm nội dung** · Bắt đầu bằng [rà phần dễ sót](#rà-phần-dễ-sót). Trước khi giao, [cập nhật quy trình từ việc vừa làm](#sau-mỗi-đợt). Với yêu cầu chỉ thiết kế, áp dụng hai bước này trên phiếu thiết kế.

## Chọn việc cần làm

| Yêu cầu | Đọc trước | Kết quả cần bàn giao |
|---|---|---|
| Thêm bộ hoặc pack | [Chốt thiết kế](#1-chốt-thiết-kế-một-lần) → [Bản sắc](#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật) → [Sức mạnh](#1a-sức-mạnh-thăng-vị) → [Nhập dữ liệu](#2-nhập-dữ-liệu-hồ-sơ-và-đồ-họa) | Phiếu thiết kế, bản nháp nếu cần và kết quả theo phạm vi được giao |
| Thiết kế Thăng Vị của Vua | [Đế Lộ và nhánh chuyên hóa](#đế-lộ-và-nhánh-chuyên-hóa) | Đường lên Thiên Đế, điểm dừng và đối sách |
| Thiết kế Thăng Vị của Tướng | [Tướng Lộ và nhánh chuyên hóa](#tướng-lộ-và-nhánh-chuyên-hóa) → [Tuyệt Kỹ](#tuyệt-kỹ-của-vô-song) | Đường lên Vô Song, điểm dừng, ngân sách 200% và phiếu Tuyệt Kỹ |
| Sửa lỗi, tăng giảm sức mạnh hoặc làm lại chiêu | [Bản sắc](#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật) → [Mục 1B](#1b-điều-chỉnh-chiêu-đã-có) | Phiếu trước và sau cho từng mã, ca thử và phương án hoàn tác |
| Rà sáu dạng TV1 của v85 | [Ba Vua và 30 chiêu](#1c-rà-soát-tv1-của-ba-vua) | Đối chiếu mốc 120%, ca thử và đề xuất cân bằng |
| Bộ Tứ Sắc v86 | [Vexillia và năm quân](#1d-tứ-sắc-và-vexillia) | Hai nhánh TV1, đối sách, kiểm tra màu ô và hướng thiết kế tiếp theo |
| Được giao triển khai | [Đồng bộ](#3-nối-luật-giao-diện-và-ai-sau-khi-nhập) → [Kiểm thử](#4-kiểm-tra-trước-khi-đóng-gói) → [Bàn giao](#5-phát-hành-và-bàn-giao) | Bản sửa, bằng chứng đã thử, ZIP và trạng thái triển khai nếu có |

## Bắt đầu trong một phút

1. Xác định đang **thêm bộ**, **thêm pack**, **thêm nhánh TV** hay **chỉnh chiêu**. Tìm mã trong `src/data/catalog.json` và nhánh trong `src/data/promotions.json` trước khi tạo. Giữ ID cũ qua mọi lần đổi tên.
2. Khi được giao triển khai, dùng Node 24 và Python 3. Từ thư mục chứa `package.json`, chạy `npm ci --ignore-scripts` nếu chưa cài thư viện rồi chạy `npm run content:check` để biết trạng thái ban đầu.
3. Khi thêm **bộ hoặc pack mới**, thay mã minh họa bằng mã thật. Điền tệp `drafts/<ID>.json`, kiểm tra với `preview` rồi nhập bằng `apply` đúng một lần. Với TV thêm vào quân đã có hoặc chỉnh chiêu, bỏ qua lệnh tạo mẫu và nhập. Cập nhật nhánh và hồ sơ theo mục 2 hoặc làm theo mục 1B để chỉnh chiêu.
4. Khi triển khai, hoàn thiện hành vi, giao diện và ca kiểm thử theo mục 3–4. Sau lần chỉnh cuối, rà từng mã, ghi bài học mới và đóng gói theo mục 5.

| Việc | Lệnh minh họa | Kết quả |
|---|---|---|
| Bộ mới | `npm run content -- new deck AX 2` | 1 Vua, 3 tướng, 2 nhánh của Vua. Bỏ số cuối nếu chưa có nhánh |
| Pack mới | `npm run content -- new pack PX 3` | 3 tướng. Bỏ số cuối để lấy mẫu 4 tướng |
| Đọc thử | `npm run content -- preview AX` | Rà dữ liệu sau khi ghép thử và in mã từng chiêu. Giữ nguyên dữ liệu chính |
| Nhập | `npm run content -- apply AX` | Ghi bộ, hồ sơ và nhánh tương ứng. Chặn trùng mã và bản nháp chưa đủ dữ liệu |
| Rà nhanh | `npm run content:check` | Đối chiếu dữ liệu, chiến thuật bộ, mã chiêu, Thăng Vị, mã đội, máy và PvP |
| Phát hành | `npm run release` | Rà dữ liệu, sinh chỉ mục, kiểm tra kiểu, chạy kiểm thử, dựng web, máy chủ, Phòng thử và ZIP |

**Khi tiếp quản giữa chừng** hãy tìm ID trong dữ liệu chính trước. Nếu đã nhập, tiếp tục tại mã còn thiếu trong báo cáo. Sửa trực tiếp bản chính khi chỉnh cân bằng, thêm nhánh vào Vua cũ hoặc sửa lỗi. Mẫu trong `drafts/` chỉ dùng cho lần nhập đầu, được bỏ qua khi tạo ZIP. Nếu bàn giao khi đang làm dở, ghi rõ bản nháp nào cần gửi riêng.

### Rà phần dễ sót

Đọc bảng này trước khi làm và quay lại sau thay đổi cuối. Chọn tất cả dòng liên quan. Ví dụ, thêm bộ có TV và chuyển quốc tịch một Tướng trong pack cần rà cả ba dòng. Nếu chỉ thiết kế, ghi thế dự kiến và phần chưa thử. Chỉ tính là đã chạy khi có kết quả thật.

| Việc | Đối chiếu trước khi làm | Dấu hiệu đã làm đủ |
|---|---|---|
| Bộ mới | Chốt bốn ID gốc, quốc gia, số nhánh, cách tạo thế, nguồn Lực đầu tiên và cách phá thế | Từ ván mới, có đường tự tạo thế và dùng chiêu chủ lực. Thử chọn bộ ở cả hai ghế, làm đối thủ máy, máy đấu máy và ghép lẻ. Rà lại số nút, trang cuối và bộ lọc khi thêm một bộ |
| Pack hoặc đổi xuất thân | Tách ID quân, bộ hoặc pack phát hành và quốc tịch. Ghi trường nào thực sự đổi | Lọc riêng từng trường rồi lọc kết hợp. Thử từng Tướng với Vua khác, chọn dự bị nếu có, nạp lại đội cũ và kiểm tra mã chia sẻ. Đổi quốc tịch giữ nguyên ID, chiêu và đội đã lưu |
| Thăng Vị | Ghi dạng gốc, dạng cha, điều kiện và quyền kế thừa theo [phiếu nhánh](#phiếu-thiết-kế-một-nhánh) | Đi đến nhánh từ dạng cha. Thử thiếu đúng một điều kiện, vừa đủ, bị phá thế và lượt ngay sau TV. Xét hai nhánh có thể mở đồng thời hay loại trừ nhau theo thiết kế. Thử riêng Hộ Giá và QN |
| Chỉnh chiêu | Cố định một thế phải thay đổi và một thế phải giữ nguyên. Liệt kê chiêu dùng chung hàm, nhánh con và đội ghép bị ảnh hưởng | So cùng thế trước và sau, khi cho qua và khi chặn được. Rà ngưỡng, phí, hồi, thứ tự đích, dự báo, thẻ đáp, nhật ký và phát lại. Chạy lại các ca chịu ảnh hưởng sau lần chỉnh cuối |

**Theo từng mã.** Lấy danh sách từ `preview` cho bộ hoặc pack mới. Với nhánh thêm lẻ hoặc sửa chiêu, lấy các ID bị tác động từ dữ liệu và `docs/SKILLS.md`. Đối chiếu cả danh sách trước và sau, kể cả `:0L`. Tổng bằng nhau vẫn có thể thiếu một mã cũ và thừa một mã mới.

| Mã và trạng thái | Thế đạt, thế bị khóa | Kết quả dự kiến và thực tế | Bằng chứng, phần còn mở |
|---|---|---|---|
| `TS-X:3` · v86 · đạt trong kiểm thử tự động | Đội TS và XP theo thứ tự bộ, cùng ở gốc. Xạ kỳ đủ 3 Lực. Chọn cầu Xanh dương rồi Vàng của Q, thử đảo thứ tự | Đích đầu bị đẩy 2 bước, đích thứ hai 3 bước. Đảo thứ tự không hợp lệ. Kháng Chỉ giữ nguyên vị trí | `tests/unit/tuSac.test.ts` kiểm tra đích đầu, dự báo, chặn và phát lại PvP. Chưa thử chạm trên máy thật |

Dùng một dòng cho mỗi mã trong phiếu làm việc hoặc dẫn đến ca kiểm thử có tên tương ứng. Với chỉnh chiêu, ghi ngay vào phiếu 1B để tránh điền hai lần. Đánh dấu **đạt**, **lỗi**, **chưa thử** hoặc **không áp dụng** kèm lý do. Khi bàn giao, chỉ cần tóm tắt kết quả và ghi rõ những dòng còn mở. Xem [cách cập nhật quy trình sau mỗi đợt](#sau-mỗi-đợt).

## 1. Chốt thiết kế một lần

Với mỗi quân, ghi biệt danh chính, tên thật Latin và lối chơi. Đọc mục 1A trước khi chọn sức mạnh. Lấy thông tin từ yêu cầu và luật trong `src/data/rulesData.json`. Dùng bản gần nhất trong `docs/SKILLS.md` để tìm các chiêu có cùng kiểu xử lý. Ghi quyết định còn thiếu có ảnh hưởng đến luật trước khi viết mã. Tránh tự thêm loại tài nguyên, Thăng Vị, điều kiện thắng hoặc ngoại lệ.

| Thành phần | Bộ hoàn chỉnh | Pack |
|---|---|---|
| Đội | Vua ở vị trí 1, ba tướng khác nhau ở 2–4, cùng một quốc gia | Gán quốc gia cho từng quân. Có thể cùng nước hoặc nhiều nước |
| Lối chơi | Một ý tưởng chính, cách tạo thế, cách kết thúc và cách đối phương phá thế | Mỗi quân giải quyết nhu cầu gì, ghép với quân nào, dễ lạm dụng ở đâu |
| Kho đội | Dùng ngay cả bộ, đồng thời cho ghép lẻ | Tạo nhanh với 3 tướng hoặc 4 tướng chọn 1 dự bị. Kích thước khác dùng ghép lẻ |
| AI | Thêm `profiles` và chiến thuật riêng cho đúng 4 quân | Dùng AI `custom` trong Kho đội. Kiểm tra phối hợp với quân cũ |
| Thăng Vị | Vẽ Đế Lộ cho Vua và Tướng Lộ cho từng Tướng. Giữ ID gốc, ghi rõ các nhánh chuyên hóa | Vẽ Tướng Lộ riêng cho từng Tướng, kể cả pack nhiều quốc gia. Mẫu nhập v85 chỉ tạo Tướng gốc |

### Nguyên tắc kế thừa bản sắc chiến thuật

**Mỗi Vua và Tướng có một lối chơi cốt lõi từ TV0. Mọi Đế Lộ và Tướng Lộ của quân đó đều phát triển lối chơi này đến giới hạn cao nhất.** Các đường chính có thể khác nhau về cách tạo thế, nhịp ra chiêu và cách kết thúc. Mỗi nhánh chuyên hóa có thể theo đuổi chiến thuật mới, kể cả đổi vai trò.

**Khi tạo bộ hoặc pack**, điền một câu cho từng quân trước khi viết chiêu.

> Quân này thường tạo [thế cờ] bằng [thao tác đặc trưng], rồi tận dụng [thế đó] để [giành lợi thế]. Đối thủ có thể [phá thế].

Ở bộ hoàn chỉnh, ghi thêm đóng góp riêng của mỗi quân vào chiến thuật quốc gia. Ở pack, làm riêng cho từng quân kể cả khi các quân khác quốc gia. Kiểm tra lại khi ghép với đội khác. Những nhãn như “tấn công”, “hỗ trợ” hoặc “mạnh cuối trận” chưa cho biết người chơi cần làm gì trên sân.

| Mốc thiết kế | Điều người thiết kế phải chỉ ra |
|---|---|
| TV0 | Từng chiêu gốc giúp tạo, giữ, tận dụng hoặc khôi phục thế sở trường ra sao. Xét cả Sân, Lộ, Lệnh và Uy nếu có. Các chiêu có thể đảm nhận các việc khác nhau |
| TV1 trên đường chính | Đào sâu một sở trường của TV0. Người chơi nhận ra quyết định quen thuộc và có thêm cách thực hiện |
| TV2 trên đường chính | Nối các chiêu thành cách phối hợp hoàn chỉnh. Chỉ ra thế cờ mới xử lý được, cái giá và điểm đối thủ có thể can thiệp |
| Thánh Vương và các tầng TV | Thánh Luật làm một luật nền phản ứng theo sở trường gốc. Thánh Lệnh và Thánh Uy cùng hỗ trợ lối chơi ấy |
| Thần Vương và các tầng TV | Thần Luật phát triển sở trường thành quy tắc chiến đấu riêng, thay Thánh Luật. Ghi rõ lựa chọn của cả hai phe trước khi lên Thiên Đế |
| Thiên Đế | Bản sắc thể hiện qua thế cờ và con đường đạt đích. Khi xuất hiện vẫn chỉ có Thiên Mệnh, thắng ngay theo mục 1A. Không thêm điều kiện hoặc cửa đáp cho Thiên Mệnh |
| Vô Song | L0–L3 và Tuyệt Kỹ thể hiện đỉnh cao sở trường của Tướng trong ngân sách 200%. Nêu cách chính Tướng đó chuẩn bị thế để dùng Tuyệt Kỹ |

**Cách xét nhánh.** Nếu có nhiều đường chính, đối chiếu từng đường với TV0 và dạng ngay trước. Mỗi đường phải cho thấy sở trường gốc rõ hơn qua từng bậc. Có thể thay toàn bộ chiêu. Tăng số bước hoặc giảm phí đơn thuần chưa chứng minh được chiều sâu chiến thuật. Khi một nhánh đổi hướng, ghi rõ điểm rẽ, dấu hiệu còn nhận ra quân gốc, lợi thế mới và điều phải từ bỏ. Nhánh chuyên hóa dừng ở TV1 hoặc TV2 theo mục 1A. Nếu một đường còn nối tới đích cuối nhưng đã đánh mất lối chơi gốc, sửa thiết kế đường đó trước khi duyệt.

**Thử nhận diện khi che tên và hình.** Che tên quân, tên dạng, tên chiêu và hình minh họa. Đọc điều kiện, đích, hiệu ứng và xem một chuỗi nước đi. Ghi quân gốc có thể nhận ra từ quyết định nào trên sân. Với nhánh đổi vai, chỉ ra thao tác hoặc tương tác được kế thừa. Với Thiên Đế, xét chuỗi trước khi đạt đích vì Thiên Mệnh có chung kết quả. Nếu chưa thử với người chơi, ghi rõ đây là tự đánh giá của người thiết kế.

**Ví dụ minh họa, chưa phân tuyến cho quân đang chơi**

- **Vua Gương** tạo thế đối xứng để phối hợp đòn đẩy. Cặp ngang và cặp nghịch có thể dẫn tới hai Đế Lộ vì cả hai đều buộc người chơi tính vị trí tương ứng trên hai bên cầu. Một nhánh dùng chính các cặp ấy để che thông tin hoặc chuyên phản đòn có thể là nhánh chuyên hóa.
- **Thám mã** điều quân và phân phối Lực qua thay đổi vị trí. Một Tướng Lộ có thể đào sâu việc đổi chỗ rồi chuẩn bị thế căn hàng để đồng minh nối chiêu. Khi xét Tuyệt Kỹ, hỏi người chơi được thưởng thế nào cho việc điều quân chính xác.

### Thiết kế từng chiêu

Cho từng chiêu, chốt **thời điểm → điều kiện → ngưỡng và phí Lực → nguồn → mục tiêu theo thứ tự → quyền đáp → kết quả → hồi chiêu**. Ghi một thế dùng được, một thế gần đúng nhưng bị khóa và kết quả dự kiến. Nếu hai mục tiêu có vai trò khác nhau, ghi chính xác vai trò từng lượt chạm.

Ví dụ `HB1-QS:2` cần phân biệt quân làm mốc và quân bị kéo. Đối chiếu đúng thứ tự trong `src/core/skills/packHB1.ts`, `targeting.ts` và phần xác nhận. Thử thay đổi vị trí trước khi giải quyết chiêu để kiểm tra điều kiện còn hợp lệ.

## 1A. Sức mạnh Thăng Vị

**Đã chốt cho thiết kế tương lai.** Áp dụng bảng này khi thiết kế Vua, Tướng, nhánh và khi cân bằng chiêu. Bản chơi v86 có tám nhánh TV1 của bốn Vua. Các tầng cao, Tướng Lộ, Vô Song, Tuyệt Kỹ, Thánh Luật, Thần Luật và Thiên Mệnh vẫn là thiết kế. Khi chỉ được giao thiết kế, ghi chúng trong phiếu bên dưới. Giữ nguyên dữ liệu, mã luật, giao diện và bản đang chạy.

### Chuẩn sức mạnh của từng quân

Lấy **trọn bộ kỹ năng gốc của chính quân đó** làm mốc 100%. Mỗi ô dưới đây là mục tiêu sức mạnh tổng thể ở một dạng. Tính cả quyền thay đổi luật, độ ổn định, chi phí, khả năng nối chiêu, cửa đáp và rủi ro khi bị phá thế.

**TV2 là tầng Thăng Vị cao nhất của mỗi cảnh giới Vua và của Tướng.** Mỗi cảnh giới bắt đầu ở dạng gốc, sau đó mới tiến lên TV1 và TV2. Sau TV2 chỉ có thể dừng hoặc đi qua đường nối hợp lệ tới cảnh giới kế. Thiên Đế và Vô Song là hai đích cuối, không mở cây TV riêng.

| Cảnh giới của Vua | Dạng đầu | TV1 | TV2 | Mức tăng theo thứ tự, tính bằng điểm phần trăm |
|---|---:|---:|---:|---|
| Vương | TV0 · 100% | **120%** | **150%** | +20 rồi +30 |
| Thánh Vương | **175%** | **195%** | **215%** | +25 khi chuyển cảnh giới, rồi +20 và +20 |
| Thần Vương | **230%** | **245%** | **260%** | +15 khi chuyển cảnh giới, rồi +15 và +15 |
| Thiên Đế (TV★) | ∞ | — | — | Chỉ có Thiên Mệnh |

| Lộ trình của Tướng | TV0 | TV1 | TV2 | Vô Song |
|---|---:|---:|---:|---:|
| Ngân sách của cả dạng | 100% | **130%** | **165%** | **200%** |
| Tăng so với bước trước, tính bằng điểm phần trăm | — | +30 | +35 | +35 |
| Bộ chiêu | L0–L3 | L0–L3 | L0–L3 | L0–L3 + Tuyệt Kỹ |

**Vô Song là cảnh giới duy nhất phía trên TV2 của Tướng.** Tướng tăng nhanh hơn Vương 10 điểm ở TV1 và 15 điểm ở TV2. Mức 200% đã gồm Tuyệt Kỹ, nằm giữa Thánh Vương TV1 (195%) và TV2 (215%). Hai quân có thể có sức mạnh gốc khác nhau.

- Cộng **điểm phần trăm** trên cùng mốc TV0. Ví dụ, Vương TV2 đạt 120 + 30 = 150%. Khi sang Thánh Vương, tính tiếp 150 + 25 = 175%. Không nhân tỷ lệ qua các bước.
- Đây là chuẩn thiết kế cho cả dạng. Không nhân số bước đẩy, lượng Lực, số mục tiêu hay từng chiêu với tỷ lệ trong bảng. Không dùng phần trăm này làm tỷ lệ thắng hoặc chỉ số chiến đấu. Mốc ∞ chỉ biểu thị kết cục của Thiên Mệnh.
- Càng lên cao, quyền thay đổi luật chiếm phần lớn hơn trong tổng sức mạnh. Khi thêm đặc quyền, rà lại cả bộ chiêu để tránh tính lợi thế hai lần. Giữ cơ hội phản công trước TV★.

### Lệnh, Uy và Luật của từng cảnh giới

**Vương → Thánh Vương → Thần Vương → Thiên Đế.** Phân biệt tên cảnh giới, tên hành động Lệnh, chiêu Uy và nội tại Luật. Ghi đúng tên theo cảnh giới đang đứng trong mọi nhánh thiết kế và phiếu điều chỉnh.

| Dạng đang xét | Lệnh | Uy | Nội tại đặc trưng |
|---|---|---|---|
| Vương TV0 | Vương Lệnh | Vương Uy | — |
| Vương TV1–TV2 | Không có Lệnh khi đã lộ theo quy tắc TV thường | Vương Uy của dạng | — |
| Thánh Vương từ dạng đầu đến TV2 | **Thánh Lệnh** | **Thánh Uy** | Thánh Luật |
| Thần Vương từ dạng đầu đến TV2 | **Thần Lệnh** | **Thần Uy** | Thần Luật |
| Thiên Đế · TV★ | — | — | Chỉ còn **Thiên Mệnh** |

- Khi vừa lên Thánh Vương, cặp Lệnh và Uy mang tên Thánh Lệnh, Thánh Uy. Giữ cách gọi này ở mọi nhánh của Thánh Vương. Lên Thần Vương thì thay bằng Thần Lệnh, Thần Uy và giữ suốt các tầng Thần Vương. Không cộng dồn bộ quyền năng của cảnh giới trước.
- Quy định mất Vương Lệnh khi lộ của Vương TV thường không loại bỏ Thánh Lệnh hay Thần Lệnh. Thánh Luật và Thần Luật là nội tại riêng. Ghi đầy đủ tên để tránh nhầm hai cặp cùng chữ cái đầu.
- Ví dụ, cùng là TV2, Thánh Vương dùng Thánh Lệnh và Thánh Uy, còn Thần Vương dùng Thần Lệnh và Thần Uy. Dựa vào cả cảnh giới lẫn tầng khi thiết kế. Vị trí ô, phí, hồi và cửa đáp của từng Lệnh, Uy mới sẽ xác định khi thiết kế cơ chế cụ thể. Không tự gán chúng vào L0 hoặc thay hành vi Vương Lệnh của bản đang chơi.
- Tướng kể cả khi đạt Vô Song không sở hữu Lệnh, Uy, Luật riêng của Vua hoặc Thiên Mệnh. Vô Song có Tuyệt Kỹ riêng.

### Các nhánh cùng tầng

Các nhánh trong **cùng một cảnh giới, cùng một tầng của cùng quân** có cùng ngân sách mục tiêu. Chữ A, B, C dùng để nhận diện đường đi. Điều kiện mở khó hơn có thể đổi lấy đỉnh sức mạnh cao hơn trong thế phù hợp. Phải chỉ ra sự đánh đổi và cách đối thủ phá thế.

| Ví dụ với TV1 của Vương | Mục tiêu | Bất lợi | Bình thường | Lý tưởng |
|---|---:|---:|---:|---:|
| A · Ổn định, dễ phát huy | 120% | 110% | 120% | 130% |
| B · Cần phối hợp để nối chiêu | 120% | 90% | 120% | 155% |
| C · Rủi ro cao, bùng nổ mạnh | 120% | 70% | 110% | 190% |

Ba cột tình huống chỉ minh họa độ biến động. Không bắt buộc mỗi quân có ba nhánh hoặc luôn gán chữ A cho lối chơi ổn định. Xem tần suất gặp từng thế, số lượt chuẩn bị, tài nguyên và đối sách trước khi kết luận. Một nhánh TV1 ở đúng thế có thể vượt TV2. Nếu một nhánh chiếm ưu thế ở cả ba thế với chi phí tương đương, xem lại thiết kế.

### Quyền tác động tới luật

| Cảnh giới | Dạng đầu | TV1 | TV2 |
|---|---|---|---|
| Vương | Kỹ năng gốc định hình lối chơi | Chuyên sâu một sở trường | Nối các hiệu ứng đặc trưng của quốc gia trong luật nền |
| Thánh Vương | Thánh Luật đổi cách một luật tác động lên bản thân | Mở rộng đến đồng minh | Can thiệp cách đối thủ phản ứng hoặc tác động toàn sân với giới hạn rõ |
| Thần Vương | Thần Luật thay thế Thánh Luật, thiết lập một quy tắc mới | Đổi cách xử lý một nhóm sự kiện | Tạo cơ chế riêng qua trình tự xử lý, vẫn có cửa phá thế trước Thiên Đế |

**Khi rút gọn cây cũ**, giữ vai trò chiến thuật quan trọng nhất ở TV2, tính lại chi phí và bỏ hiệu ứng trùng. Không cộng dồn hai bộ chiêu cuối cũ. TV1 của Vương vẫn là 120%. Đánh giá sáu dạng hiện có theo mốc này trước khi điều chỉnh.

**Thánh Luật** là nội tại thay đổi cách luật hiện hữu phản ứng. **Thần Luật** thay thế Thánh Luật khi chuyển cảnh giới. Không mặc định cộng dồn hai nội tại. Ghi rõ sự kiện, chủ thể, phạm vi, thời hạn, số lần, thứ tự ưu tiên, xung đột giữa hai phe và cách ngăn hiệu ứng tự kích lại.

Ví dụ thiết kế cho Bá Vương, chưa phải chiêu chính thức. Thánh Luật có thể cho phép Vua tính một lần địch tự lùi mỗi lượt là vừa bị đẩy để mở truy kích. Ở Thần Vương có thể đặt quy tắc truy kích cho cả phe khi địch tự đổi vị trí. Cần xác định ai được dùng và giới hạn số lần trước khi thử. Không tự biến ví dụ này thành luật của mọi Vua.

### Đế Lộ và nhánh chuyên hóa

**Mỗi Vua luôn có ít nhất một Đế Lộ từ TV0 đến Thiên Đế.** Vua cũng có thể rẽ sang nhánh chuyên hóa để theo đuổi một chiến thuật cụ thể. Khi thiết kế bộ hoặc pack, xét từng Vua riêng. Không yêu cầu Tướng có Đế Lộ.

| Điểm cần ghi | Đế Lộ | Nhánh chuyên hóa |
|---|---|---|
| Đích đến | Có đường đi tiếp tới Thiên Đế trong cùng trận | Dừng ở tầng đã định của Vương, Thánh Vương hoặc Thần Vương |
| Bản sắc | Mọi đường lên Thiên Đế phải phát triển lối chơi gốc của Vua | Có thể đổi vai trò. Giữ một dấu hiệu nhận diện trong cách vận hành |
| Cách phát huy | Chuẩn bị thế cờ cho lần TV tiếp theo, duy trì tiềm năng dài hạn | Phát huy sở trường ngay trong giao tranh, tạo cơ hội kết thúc trận sớm |
| Khi đến TV2 | Chỉ lên cảnh giới kế nếu dạng này có đường nối sang đó | Vẫn dừng nếu TV2 là điểm cuối. Không tự lên cảnh giới kế |
| Cân bằng | Tính cả giá trị của lựa chọn đi tiếp | Cùng ngân sách với nhánh ngang tầng. Có thể thắng nhờ đúng kèo, không tự cộng thêm phần trăm |

**Cách đọc cây.** Với mỗi lựa chọn, lần theo các đường đi tới mà không dùng Quy Nguyên. Nếu vẫn có thể tới Thiên Đế thì lựa chọn đó nằm trên Đế Lộ. Đánh dấu ngay điểm rẽ đầu tiên khiến người chơi mất đường lên Thiên Đế, kể cả khi nhánh chuyên hóa còn một tầng để đi tiếp. Ghi rõ dạng cuối và lý do chiến thuật để chọn nhánh đó. Một điểm dừng có chủ đích phải phân biệt được với đường nối bị bỏ sót.

**Tiến cấp.** Trong cùng trận, mỗi cảnh giới chỉ cần đi trọn **một** đường TV1 → TV2 có nối lên bậc kế. Một Đế Lộ đi thẳng qua **2 + 2 + 2 = 6 tầng Thăng Vị**. Không cộng các nhánh song song hay tính bước chuyển cảnh giới vào sáu tầng.

1. Vương TV0 → TV1 → TV2 → Thánh Vương.
2. Thánh Vương → TV1 → TV2 → Thần Vương.
3. Thần Vương → TV1 → TV2 → Thiên Đế.

Mỗi bước phải thỏa điều kiện trên đúng đường đang đi. Khi thiết kế, thử cả trận nhanh và trận kéo dài. Ghi thế cờ cần tạo, cơ hội đối phương phá thế và thời điểm sớm nhất có thể chuyển cảnh giới. Tránh thêm lượt chờ chỉ để kéo dài đường đi. Sáu tầng không đồng nghĩa với sáu lượt.

**Đổi đường.** Chỉ đi tiếp theo đường nối hợp lệ của dạng đang đứng. Không tự chuyển ngang, lùi một tầng hay nhảy về điểm rẽ cũ. Muốn chủ động bỏ đường đã chọn, phải **Quy Nguyên (QN) chính Vua về TV0 của Vương ban đầu**. Xóa toàn bộ tiến trình TV của Vua đó, kể cả khi đã lên Thánh Vương hoặc Thần Vương. Phải đáp ứng lại điều kiện từng bước từ đầu. QN một Tướng không đổi đường cho Vua. Quy tắc này nói về đổi đường chủ động. Giữ riêng cơ chế Thoái Vị khi Hộ Giá của bản chơi hiện hành.

#### Ví dụ thiết kế cho Bá Vương

Ví dụ này minh họa các đường đi trong tương lai, không gán vai trò mới cho các nhánh TV1 hiện có. Các ký hiệu A, B, C chỉ có nghĩa trong từng cảnh giới.

| Đường chọn | Kết quả |
|---|---|
| Vương · TV1-A → TV2-A → Thánh Vương | Đi theo Đế Lộ, có thể đi tiếp qua các tầng của Thánh Vương |
| Vương · TV1-A → TV2-B | Rẽ sang chuyên hóa tại TV2-B. Dừng ở 150%, cùng ngân sách với TV2-A |
| Vương · TV1-B → TV2-C → Thánh Vương | Một đường chính khác, có thể hội tụ với TV1-A tại TV2-C nếu thiết kế cho phép |
| Thánh Vương · TV1-B | Chuyên hóa dừng ở 195%. Muốn đổi đường phải QN về Vương TV0 |
| Thần Vương · TV2 chuyên hóa | Dừng ở 260%. Không mở Thiên Đế hoặc Thiên Mệnh |

**Đường hội tụ.** Nếu TV1-A và TV1-B đều dẫn tới TV2-C, chỉ cần một trong hai nhánh cha hợp lệ. Nếu từ TV2-C còn đường lên Thiên Đế thì cả hai đường đi tới đó đều thuộc Đế Lộ. Đừng đánh dấu một nhánh là chuyên hóa rồi nối nó trở lại Đế Lộ. Dữ liệu v85 chỉ có một trường `parent` cho mỗi nhánh. Ghi các đường hội tụ trên phiếu thiết kế, không nhân bản ID của cùng một dạng.

**Bản đồ 2D khi được giao triển khai.** Dùng ký hiệu SVG riêng và nhãn chữ cho Đế Lộ và điểm kết thúc nhánh chuyên hóa. Trước khi xác nhận bước rẽ, cho biết sẽ dừng ở cảnh giới, tầng nào và chi phí đổi đường. Ví dụ “Nhánh chuyên hóa · Dừng tại Vương TV2-B. Muốn đổi đường phải Quy Nguyên về Vương TV0.” Thông tin này phải đọc được khi chạm trên điện thoại. Không chỉ dựa vào màu hoặc thao tác rê chuột.

### Thiên Đế và Thiên Mệnh

**Thiên Đế** là tên mới của dạng cuối từng gọi là “Thăng Vị Tối Thượng”. Ký hiệu TV★ vẫn dùng để tra cứu thiết kế cũ. Đây là cùng một dạng cuối. **Thiên Mệnh** là tên chiêu duy nhất của Thiên Đế.

- Chỉ điểm cuối Đế Lộ của Thần Vương có đường nối lên Thiên Đế. TV2 chuyên hóa không mở Thiên Đế. Quy định này thay thế ý tưởng cũ cho phép đặt TV★ ở bất cứ tầng nào.
- Khi lên Thiên Đế, bỏ thanh Lực, toàn bộ L0–L3, Thần Lệnh, Thần Uy, Thần Luật và các quyền năng trước đó. Chỉ còn **một chiêu Thiên Mệnh (TM)**, không ngưỡng, không phí Lực, không hồi chiêu.
- Ngay khi công khai Thiên Đế, chủ quân được khai TM trước khi chuyển quyền. Không có cửa đáp, chen chiêu, Kháng Chỉ, khắc chế chuyên biệt hay vô hiệu hóa. TM có hiệu lực thì phe sở hữu thắng ngay, kể cả khi Vua địch còn đủ 3 Ấn. Không thể đảo ngược kết quả.
- Cơ hội ngăn chặn nằm trước thời điểm xuất hiện Thiên Đế. Mọi dạng thấp hơn vẫn có thể thua. Không gán cho chiêu thường, Lệnh, Uy, Thánh Luật hay Thần Luật khả năng thắng vô điều kiện tương đương TM.

### Tướng Lộ và nhánh chuyên hóa

**Mỗi Tướng trong bộ hoặc pack có ít nhất một Tướng Lộ tới Vô Song.** Tướng phát triển độc lập với Vua và hai Tướng còn lại. Trong cùng trận, đi một đường hợp lệ từ TV0 qua TV1 → TV2 rồi lên Vô Song khi đủ điều kiện. Không cần thu thập các nhánh song song. Vô Song là cảnh giới cuối cùng của Tướng.

1. **Vẽ đường chính.** Chỉ ra cách mỗi đường lên Vô Song phát triển sở trường TV0 của Tướng đến tận Tuyệt Kỹ. Ghi điều kiện, Lực, thế cờ và đích đến của từng bước. Từ mỗi lựa chọn, lần theo các đường nối hợp lệ. Nếu vẫn tới được Vô Song mà không cần QN thì lựa chọn đó thuộc Tướng Lộ. Hai đường có thể hội tụ. Chỉ cần đi từ một nhánh cha hợp lệ.
2. **Ghi điểm rẽ chuyên hóa.** Một nhánh có thể kết thúc ở TV1 hoặc TV2. Từ bước rẽ mất đường lên Vô Song, chỉ được đi tiếp tới điểm dừng đã định. Tướng giữ bộ chiêu của dạng cuối nhánh đó và không nhận Tuyệt Kỹ. Mỗi nhánh dùng ngân sách của tầng tương ứng. Ghi lợi thế phát huy sớm, tình huống khắc chế và cách đối phương phá thế.
3. **Muốn đổi đường, Quy Nguyên chính Tướng đó.** Tướng trở về TV0 của mình, mất tiến trình TV và phải đạt lại từng điều kiện từ đầu. Không chuyển ngang, lùi một tầng hay quay thẳng về điểm rẽ. QN Vua hoặc một Tướng khác không đổi đường cho Tướng đang xét.
4. **Phân biệt các lựa chọn trên bản đồ tương lai.** Dùng ký hiệu SVG và nhãn chữ cho Tướng Lộ, điểm dừng chuyên hóa và đích Vô Song. Trước khi xác nhận rẽ, cho biết tầng dừng, việc mất cơ hội nhận Tuyệt Kỹ trên đường đó và yêu cầu QN để chọn lại. Thiết kế lời nhắc đọc được khi chạm trên điện thoại.

**Ví dụ minh họa cho Thám mã** · Các đường dưới đây dùng để kiểm tra quy trình. Chưa gán nhánh hay chiêu mới cho quân thật.

| Đường chọn từ TV0 | Kết quả | Lý do chọn |
|---|---|---|
| TV1-A → TV2-A → Thám mã · Vô Song | 200%, có Tuyệt Kỹ | Chuẩn bị cho thời điểm quyết định ở cuối trận |
| TV1-A → TV2-B, dừng | 165%, không có Tuyệt Kỹ | Chuyên điều quân để phá một thế trận cụ thể |
| TV1-B, dừng | 130%, không có Tuyệt Kỹ | Ưu tiên mở đường cho đồng minh từ sớm |

TV2-A và TV2-B cùng có ngân sách 165%. Chỉ TV2-A trong ví dụ có đường nối lên Vô Song. Nếu đã chọn TV2-B, phải QN về TV0 để đi lại từ đầu. Không được đổi trực tiếp sang TV2-A.

### Tuyệt Kỹ của Vô Song

| Quy định | Cách áp dụng khi thiết kế |
|---|---|
| Quyền sở hữu | Chỉ Tướng đã đạt Vô Song có một Tuyệt Kỹ (TK) bên cạnh L0–L3. Đặt tên và thiết kế hiệu ứng theo sở trường của quân |
| Ngân sách | Tính chung L0–L3, khả năng phối hợp và TK trong 200%. Không cộng thêm sức mạnh ngoài mức này |
| Điều kiện khai | Cần đủ 3 Lực và đúng thế cờ ghi trên chiêu. Trả 3 Lực khi khai |
| Số lần | Một lần cho mỗi lần chính Tướng đó đạt Vô Song. Dùng xong rồi cấp lại 3 Lực vẫn chưa được dùng lại. QN xóa dạng và quyền cũ. Chỉ khi đi lại tới Vô Song mới có một quyền mới, không cộng dồn |
| Khắc chế | Kháng Chỉ thông thường không chặn được TK. Chiêu chuyên khắc chế phải ghi rõ có thể chặn TK. Không mặc định chiêu chỉ khắc chế Vương Uy cũng chặn được TK |
| Giới hạn | TK không sửa luật nền, không cho thắng vô điều kiện và không thể ngăn Thiên Mệnh. Tướng vẫn có thể kết thúc ván bằng cách thắng theo luật thông thường |
| Nhiều Tướng | Không đặt giới hạn riêng cho số Tướng Vô Song. Cả ba Tướng cùng phe đều có thể đạt Vô Song. Theo dõi quyền dùng TK riêng từng Tướng |

**Phiếu Tuyệt Kỹ** · Mô tả quyết định từ TV0 được đẩy tới giới hạn ở Tuyệt Kỹ. Ghi biệt danh và ID Tướng, nhánh đi tới Vô Song, tên TK, thời điểm khai, điều kiện, nguồn, thứ tự đích, phí, kết quả, cách phá thế trước khi khai và chiêu chuyên khắc chế nếu có. Ghi rõ việc xử lý khi mất đích hoặc bị chặn. Nếu phần này chưa được chốt, đánh dấu câu hỏi còn mở trong phiếu. Không tự sao chép toàn bộ ngoại lệ của Vương Uy.

**Ranh giới của bản v86.** Tướng Lộ, Vô Song và TK thuộc phiếu thiết kế. Chưa nhập các dạng này vào `catalog.json` hay `promotions.json`, chưa gán TK mã của Vương Uy. Công cụ nhập và kiểm tra v85 chỉ hỗ trợ các ô hiện hành ở mục 2.

### Phiếu thiết kế một nhánh

| Mục cần ghi | Nội dung bàn giao |
|---|---|
| Định danh | Vua hoặc Tướng gốc, quốc gia, cảnh giới, tầng, ID dạng, các nhánh đi tới và đi ra |
| Loại đường | Đế Lộ của Vua, Tướng Lộ của Tướng hoặc nhánh chuyên hóa. Ghi điểm rẽ, tầng kết thúc, cảnh giới kế nếu có, dấu SVG và lời cảnh báo trước khi chọn |
| Mở nhánh | Thế cờ, Lực, Ấn, chi phí và đường nối hợp lệ. Ghi một Đế Lộ cho từng Vua, một Tướng Lộ cho từng Tướng và cách QN đúng quân để đổi đường |
| Kế thừa bản sắc | Câu mô tả TV0, điều kế thừa từ dạng cha, lựa chọn mới, điểm đổi vai nếu có và bằng chứng nhận diện khi che tên và hình |
| Giá trị chiến thuật | Đi tiếp được lợi gì, dừng sớm mạnh ở thế nào, đối thủ có thể phá thế bằng cách nào |
| Sức mạnh | Mốc gốc, ngân sách của cả dạng, chênh lệch điểm phần trăm so với dạng cha, lợi thế và đánh đổi so với từng nhánh ngang tầng |
| Bộ chiêu | Ghi đúng bộ chiêu của dạng. Vô Song có L0–L3 và phiếu TK. Thiên Đế chỉ có Thiên Mệnh |
| Kiểm tra | Ba thế bất lợi, bình thường, lý tưởng. Tần suất dự kiến, đối sách, nguy cơ lặp, xung đột quyền ưu tiên và phần chưa thử |

## 1B. Điều chỉnh chiêu đã có

Dùng cho sửa lỗi, sửa lời, tăng sức mạnh, giảm sức mạnh và làm lại chiêu của bộ, pack hoặc nhánh Thăng Vị. Hoàn thành một phiếu cho mỗi mã bị chỉnh. Với thay đổi nhiều chiêu do cùng một nguyên nhân, dùng chung thế cờ gốc và ghi khác biệt theo từng mã.

**Chọn đúng phạm vi ngay từ đầu.** Nếu yêu cầu là đánh giá hoặc đề xuất, bàn giao phiếu và phương án thử. Nếu yêu cầu là sửa thật, làm tiếp phần đồng bộ và kiểm thử. Chỉ phát hành khi được yêu cầu. Không chạy `new` hay `apply` cho nội dung đã tồn tại.

### Bước 1 · Xác định đúng mã và vấn đề

Áp dụng [nguyên tắc kế thừa bản sắc chiến thuật](#nguyên-tắc-kế-thừa-bản-sắc-chiến-thuật) trước khi sửa. Ghi câu mô tả TV0, vai trò của chiêu trong cả bộ và quyết định trên sân phải giữ lại. Với nhánh chuyên hóa, ghi cả sở trường riêng đã chọn. Nếu chỉ sửa chữ hoặc lỗi hiển thị, xác nhận cách chơi và tập nước hợp lệ vẫn giữ nguyên.

1. Tìm theo ID quân, ID dạng và mã chiêu trong `docs/SKILLS.md`. Đọc dữ liệu gốc, lời nhắc, `targets`, `resolve` và quy tắc chung. Phân biệt `ID:0` với `ID:0L`, VL với L0, VU gốc với VU của từng nhánh. Giữ ID và vị trí ô khi chỉnh chiêu hiện có.
2. Tìm mọi nơi sử dụng mã, tên chiêu và ID quân. Ví dụ chạy `rg -n -F -e 'HB1-QS:2' -e 'Bám đuôi' -e 'HB1-QS' src server studio tests docs`. Rà thêm xử lý chung theo loại chiêu, nhóm mục tiêu, cờ sự kiện và hiệu ứng dùng chung.
3. Chốt kết quả mong đợi theo quyết định mới nhất của chủ dự án và luật đang áp dụng. Tách riêng ý tưởng tương lai trong mục 1A. Nếu các nguồn mâu thuẫn, nêu rõ phần khác biệt và đánh dấu quyết định còn thiếu. Không tự biến một đề xuất thành luật.

| Quan sát | Hướng xử lý đầu tiên |
|---|---|
| Chiêu đúng luật nhưng chữ khó hiểu, nút sai hoặc chọn nhầm đích | Sửa mô tả, hướng dẫn và tương tác. So sánh tập nước hợp lệ và kết quả trước, sau để giữ nguyên hành vi |
| Nước hợp lệ bị khóa, sai phí, sai thứ tự hoặc sai kết quả | Tái hiện lỗi, viết ca thất bại theo luật đã chốt, sửa nơi gây lỗi rồi chạy lại |
| AI bỏ lỡ nước tốt hoặc người chơi không hiểu cách đáp | Kiểm tra góc nhìn, gợi ý, chọn đích và cách AI đánh giá trước khi kết luận chiêu yếu hoặc mạnh |
| Chiêu thường không đáng dùng dù đúng vai trò | Xem tần suất có đích, ngưỡng, phí, lợi ích và phương án thay thế. Thử tăng đúng điểm nghẽn |
| Chiêu lấn át lựa chọn khác hoặc chuỗi thiếu đối sách | Xác định nguồn lợi thế, cửa can thiệp và tài nguyên tái tạo. Thử giảm ở mắt xích gây vấn đề |
| Không thể giữ lối chơi bằng thay đổi nhỏ | Đề xuất làm lại, nêu phần bản sắc giữ lại và tác động tới ván cũ. Tách quyết định đổi luật chung khỏi chỉnh một chiêu |

### Bước 2 · Dựng thế cờ trước khi sửa

- Ghi phiên bản, đội P và Q, vị trí theo màu, Ấn, Lực, trạng thái ẩn/lộ, nhánh, dấu đã dùng, người có quyền, pha, sự kiện gần nhất, chuỗi đang chờ và các đích theo thứ tự. Dùng dữ liệu thử. Không đưa bí mật phòng thật vào ca kiểm thử.
- Thử lại ở `/studio/` hoặc viết ca xác định trong `tests/unit/` khi Phòng thử chưa dựng được tình huống. Ghi các nước có thể chọn, chi phí, tác động từng nhịp và kết quả sau khi đối thủ đáp. Với lỗi, giữ lại ca tái hiện để ngăn tái phát.
- Đặt mục tiêu quan sát được. Ví dụ “giữ khả năng cứu đồng minh nhưng không tự cấp lại đủ Lực để lặp vô hạn”. Nêu một tình huống phải giữ nguyên và một tình huống phải thay đổi.

### Bước 3 · Chọn cách điều chỉnh

Giữ cơ chế tạo thế và lựa chọn làm nên bản sắc của quân. Khi tăng sức mạnh, ưu tiên gỡ khó ở khâu khiến quân không thể thực hiện sở trường. Khi giảm, xác định lợi thế nào dư thừa và kiểm tra chuỗi đặc trưng còn thực hiện được. Khi làm lại, nêu cơ chế thay thế và giải thích vì sao người chơi vẫn nhận ra quân cũ. Đổi vai trò trên đường chính là thay đổi thiết kế cần được chốt riêng.

So sánh bản gốc với thay đổi nhỏ nhất có thể giải quyết nguyên nhân. Khi có nhiều lựa chọn, dùng cùng thế cờ và tiêu chí để so. Ưu tiên thay một yếu tố mỗi lần thử để biết thay đổi nào có tác dụng.

| Yếu tố | Câu hỏi trước khi đổi | Rủi ro phải kiểm tra |
|---|---|---|
| Thời điểm và điều kiện | Có quá ít hoặc quá nhiều dịp khai hợp lệ? | Sân, Lộ, Rơi, Vực, chen chiêu, sự kiện cũ sau Quy Nguyên |
| Phí và ngưỡng Lực | Muốn thay số Lực cần có để mở hay số Lực mất khi khai? | Tắt rồi bật lại một mốc có thể hồi chiêu và mở combo mới |
| Đích và khoảng cách | Đích nào làm chiêu quá ổn định hoặc quá hẹp? | Đích mất điều kiện, đổi vị trí, nhầm vai trò và mất cửa phản ứng |
| Hiệu ứng | Thừa hoặc thiếu bao nhiêu bước, Lực, số đích hay lợi thế vị trí? | Vượt mép, mất Ấn, Hộ Giá, đổi màu lệnh kế tiếp, hiệu ứng phụ |
| Tần suất và đối sách | Vấn đề do một lần khai hay do chuỗi có thể lặp? | Lộ lại, cấp Lực, Quy Nguyên, chiêu chặn, đối thủ có thực sự được đáp |
| Thân phận và bộ chiêu | Nhánh có còn lý do để chọn và có giữ lối chơi của quốc gia? | Một nhánh vượt trội mọi tình huống, lợi thế từ nội tại bị tính hai lần |

Đối chiếu trần TV2 của cả Vua và Tướng. Kiểm tra thay đổi có khiến một bước tiến cấp phụ thuộc vào chiêu hoặc tầng đã bỏ hay không. Khi chỉnh điều kiện hay chiêu, kiểm tra mỗi Vua còn ít nhất một Đế Lộ khả thi và mỗi Tướng còn ít nhất một Tướng Lộ khả thi sau thay đổi. So sánh nhánh chuyên hóa với nhánh ngang tầng ở cùng thế cờ. Giữ đúng điểm dừng và lý do chiến thuật để chọn nhánh đó.

Khi chỉnh **Tuyệt Kỹ**, so tổng sức mạnh L0–L3 và TK với mốc 200%. Thử một Tướng riêng lẻ, đội ghép có cấp lại Lực, cả ba Tướng cùng đạt Vô Song và tình huống QN rồi đi lại Tướng Lộ. Kiểm tra không dùng TK lần hai nhờ hồi Lực, không chuyển quyền giữa hai Tướng và không tạo chuỗi QN vô hạn.

Khi chỉnh thiết kế tương lai, kiểm tra đúng cặp Thánh Lệnh và Thánh Uy hoặc Thần Lệnh và Thần Uy theo cảnh giới. Thiên Đế chỉ có Thiên Mệnh. Đối chiếu **trọn bộ kỹ năng** với mục 1A. Tách sức mạnh khi đứng riêng khỏi giá trị trong đội thuần, đội ghép và trường hợp phối hợp mạnh nhất tìm được. Nếu nhiều chiêu cùng dùng một hàm, xác định phạm vi thay đổi trước khi sửa hàm đó. Không tự áp giới hạn một lần mỗi lượt, đổi quy tắc Kháng Chỉ, đổi điều kiện thắng hoặc đưa quân vào banlist chỉ để chữa một combo.

### Bước 4 · So sánh trước và sau

| Thế kiểm tra | Cần ghi cho cả hai phiên bản |
|---|---|
| Kế thừa | Che tên và hình ở cả hai phiên bản. Ghi thế cần tạo, quyết định đặc trưng, cách nối chiêu và cách đối thủ phá thế. So với TV0, dạng cha và nhánh ngang tầng nếu có |
| Bất lợi | Không có đích, thiếu đúng 1 Lực hoặc địch phá điều kiện. Ghi lý do bị khóa và phương án khác |
| Bình thường | Chiêu thực hiện đúng vai trò khi có đủ tài nguyên. Ghi số dịp dùng, chi phí, ô và Lực còn lại |
| Lý tưởng | Đội phối hợp tốt nhất, kích hoạt liên tiếp và phản ứng tối ưu của đối thủ. Ghi số lần nối, Ấn và quyền hành động tiếp theo |
| Sát biên | Ô 0, mép 4, vừa rơi, Vực, trục xuất, Vua còn 1 hoặc 0 Ấn, đổi dạng, đích đổi sau khi khai. Chọn ca liên quan |
| Hồi và lặp | Dùng xong, giảm rồi cấp lại Lực, ẩn/lộ lại hoặc Quy Nguyên. Theo dõi tài nguyên và quyền đáp qua từng vòng |

Giữ nguyên hai đội, màu, thế xuất phát, độ khó và hạt giống ngẫu nhiên nếu có. Đổi phe và thử người đi trước khi phù hợp. Ghi số ván, số lượt đủ điều kiện, số lần khai, số lần bị chặn, kết quả và cơ hội phản công nếu thực sự đã đo. Phân biệt chiêu ít được chọn với chiêu hiếm khi có thể dùng. Không lấy một ván thắng hoặc một combo đẹp làm kết luận cân bằng.

**Ví dụ giả định · Bám đuôi của Quân sư, `HB1-QS:2`.** Bản v85 dùng loại Ứng, bậc L2, ngưỡng 2 Lực, phí 1 Lực. Giả sử chỉ thử đổi phí từ 1 lên 2. Phương án này dùng để minh họa, chưa được phê duyệt.

| Lực lúc kiểm tra | Phí 1 hiện tại | Phí 2 giả định |
|---|---|---|
| 1 | Chưa mở L2 | Chưa mở L2 |
| 2 | Còn 1 sau trả phí | Còn 0 sau trả phí |
| 3 | Còn 2 sau trả phí | Còn 1 sau trả phí |

Giả định các điều kiện khác đều đủ và chưa có hiệu ứng cộng thêm Lực. Tại 3 Lực, phí 2 có thể làm tắt mốc L2. Thử cấp lại 1 Lực và kiểm tra dấu đã dùng cùng sự kiện còn hiệu lực. Phí cao hơn đôi khi mở thêm cơ hội dùng lại. Đồng thời kiểm tra đích thứ nhất vừa bị chiêu đẩy đơn đẩy, đích thứ hai đứng sau 1 hoặc 2 ô. Thử chọn ngược, đích cách 3 ô và mốc đã di chuyển. Chạy lại bài Học chơi liên quan ở `src/features/learn/advanced.ts`.

**Ví dụ đã áp dụng ở v85** · Chấn Vương tạo hàng để nối Tách trận → Dẫn chấn → Dư chấn. Giảm phần thưởng Lực ở Tách trận làm mất cả 30 thế nối đủ chuỗi trong mẫu thử. Bỏ một bước đẩy cộng thêm ở Dư chấn giữ đủ 30 thế và giảm số thế đẩy ba địch vượt mép từ 21 xuống 12. Chọn phương án giữ được quyết định xếp hàng của người chơi. Xem [phiếu thử Dư chấn](#phiếu-thử-dư-chấn).

### Bước 5 · Đồng bộ khi được giao sửa thật

- [ ] **Dữ liệu** · Sửa đúng ô ở `src/data/catalog.json` hoặc `promotions.json`. Đối chiếu `type, cost, when, trigger, text, brief, why, blocksBP` và `reveal` nếu có. Rà `needs` hoặc `revealNeed` trong `identities.json`. Đối chiếu ràng buộc `src/domain/bookRules.ts`.
- [ ] **Luật** · Rà `legal`, `targets`, lúc trả phí, `resolve`, hồi chiêu và sự kiện. Thay đúng nơi cần thiết. Nếu chỉ đổi phí đã được đọc từ dữ liệu thì dùng đường xử lý chung. Thử kết quả tính nhanh của máy với chuỗi đầy đủ trên sân. Không tự viết luật thứ hai ở Vue.
- [ ] **Hiển thị** · Kiểm tra Sổ quân, Tra chiêu, Đội hình, hồ sơ, Đối chiếu, lời nhắc khóa, chọn đích, xem trước, xác nhận, thẻ đáp và nhật ký ở Đấu máy và PvP. Rà bài Học chơi, Phòng thử và mô tả chiến thuật có nhắc đến chiêu. Dùng bảng mục 3 để tìm tệp.
- [ ] **AI và dữ liệu kín** · Thử AI chuyên bộ, đội ghép, Quân sư, Worker và đường dự phòng khi có ảnh hưởng. Máy, đối thủ và khán giả chỉ nhận dữ liệu đúng quyền. Máy chủ kiểm tra lại hành động PvP.
- [ ] **Ván cũ** · Giữ ID, khóa nước đi và mã đội. Thử tải một ván lưu cũ, phát lại một lượt và tiếp tục từ cửa đáp. `recording.ts` dựng lại diễn biến từ trạng thái và khóa hành động nên cùng ID vẫn có thể cho kết quả khác sau sửa luật. Nếu có khác biệt, ghi rõ cách tương thích trước khi phát hành. Không âm thầm thay kết quả ván cũ.
- [ ] **Kiểm thử** · Chạy nhóm liên quan rồi kiểm tra toàn dự án theo mục 4–5. Giữ ca lỗi cũ và thêm ca chứng minh mục tiêu chỉnh sửa. Đọc sai khác trước khi đổi kết quả mong đợi hoặc dữ liệu tham chiếu AI.

Ví dụ lệnh cho thay đổi ảnh hưởng luật và chọn đích, chạy từ thư mục dự án sau khi cài thư viện.

```bash
npm run content:check
npm run test:unit -- tests/unit/engine.test.ts tests/unit/targeting.test.ts tests/unit/match.test.ts
npm run test:game
```

Với Thăng Vị, chạy thêm `promotion.test.ts`. Với phòng trực tuyến, thử `pvp.test.ts` và `spectator.test.ts`. Với AI, dùng `adaptive.test.ts`, `strength.test.ts`, `worker.test.ts` và `advisor.test.ts` theo tác động. Các lệnh tự động xác minh hành vi đã viết thành ca thử. Quyết định cân bằng vẫn cần so sánh các thế cờ.

### Bước 6 · Chấp nhận, hoàn tác và bàn giao

Nếu sau khi chỉnh, đường chính mất lối chơi gốc hoặc nhánh chuyên hóa mất lý do để chọn, xem lại phương án dù đã đạt mốc sức mạnh. Khi sửa TV0, rà lại tất cả nhánh con bị ảnh hưởng. Khi sửa một nhánh, kiểm tra các đường hội tụ và đặc quyền phía sau.

Chấp nhận thay đổi khi ca mục tiêu đạt, các ca cần giữ nguyên vẫn đúng, có đối sách phù hợp với luật và chưa thấy lỗi ở phạm vi kiểm tra. Nếu phát sinh vòng lặp ngoài thiết kế, lộ thông tin, lệch máy chủ hoặc hỏng ván lưu, tách nguyên nhân và sửa lại trước khi phát hành. Nếu cần hoàn tác, khôi phục đúng các thay đổi của đợt chỉnh từ bản gốc đã lưu, giữ công việc khác và chạy lại cùng bộ ca. Với yêu cầu chỉ thiết kế, ghi tiêu chí này vào kế hoạch thử.

Trước khi kết thúc, làm bước [sau mỗi đợt](#sau-mỗi-đợt). Nếu chọn một trong nhiều biến thể, ghi rõ bản nào thực sự được giữ, số liệu thuộc bản nào và những ca đã chạy lại trên bản cuối.

**Phiếu điều chỉnh có thể sao chép**

| Trường | Cần điền |
|---|---|
| Phạm vi | Chỉ đề xuất / sửa thật / phát hành theo yêu cầu. Phiên bản, bộ hoặc pack, quân, dạng, mã chiêu |
| Bản sắc trước → sau | Vai trò chiêu, quyết định phải giữ, thao tác được kế thừa, dấu hiệu nhận ra quân khi che tên và hình, nhánh chịu tác động |
| Chẩn đoán | Phản ánh, thế tái hiện, luật mong đợi, kết quả cũ, nguyên nhân hoặc giả thuyết |
| Thay đổi | Văn bản và thông số cũ → mới, yếu tố giữ nguyên, lý do chọn, phương án khác đã cân nhắc |
| Sức mạnh | Cảnh giới, tầng, mốc mục tiêu của cả dạng, so với nhánh ngang tầng và đội ghép |
| Bằng chứng | Trước → sau ở từng thế, chuỗi mạnh nhất đã thử, cách phá, số liệu thực đo hoặc ghi chưa đo |
| Tương thích | Tệp và màn hình liên quan, AI, PvP, ván cũ, rủi ro và cách hoàn tác |
| Kết luận | Đề xuất / đã sửa / đã kiểm thử / đã phát hành. Ghi lệnh, kết quả, phần chưa thử và quyết định còn mở |
| Ghi chú cho người chơi | Tên quân và chiêu, thay đổi cụ thể, lý do ngắn, tác động đến cách chơi |

## 1C. Rà soát TV1 của ba Vua

**Tiễn Vua v85 · 30/12/2026 · Đã áp dụng phương án B cho Dư chấn.** Sáu dạng đều nhắm mốc **120%** so với TV0 của chính Vua đó. Trần TV2 mới đưa Vương lên 150% ở tầng sau. Không tự tăng sức mạnh của TV1 hoặc gán sẵn nhánh nào lên Thánh Vương.

| Vua gốc · mốc 100% | Hai dạng TV1 · cùng mốc 120% | Kết luận thiết kế |
|---|---|---|
| Bá Vương · XP-V | Liệp Vương truy đuổi một địch, Chấn Vương phá hàng | Giữ Liệp Vương. Giảm một bước ở Dư chấn của Chấn Vương. Giữ cách kiếm Lực để còn nối chiêu |
| Vua Gương · LT-V | Đồng Kính Vương dùng cặp ngang, Nghịch Kính Vương dùng cặp nghịch | Giữ hai dạng. Một bên có thể làm rơi hai địch, bên kia cần tích lại Lực nhưng bắt được một đích rất chắc khi giữ cặp |
| Nhân Vương · TC-V | Trấn Vương bảo vệ đội, Cô Vương đánh khi thiếu quân | Giữ hai dạng. Đánh giá Trấn Vương cả lúc đối thủ ra chiêu. Theo dõi khả năng hồi Ấn của Cô Vương khi chỉ còn Vua |

### Cách đọc kết quả

Dùng bộ luật v84 trong `src/core/engine.ts`, điều kiện trong `src/core/promotion.ts` và hai danh sách quân `catalog.json`, `promotions.json`. Rà 30 mã gồm L0–L3 và Vương Uy của sáu dạng. Các phép thử dưới đây đo cơ hội khai chiêu và kết quả trên thế dựng sẵn. **Chưa thể suy ra sức mạnh thực tế bằng đúng 120% hoặc tỷ lệ thắng từ các số này.**

- P dùng bộ gốc của Vua cần xét, Q dùng bộ XP. Có bốn vị trí mỗi phe theo thứ tự Vua rồi ba Tướng của bộ. Ô 0 là gốc, 4 là mép, 5 là Vực, 6 là trục xuất. Ví dụ Q `2334` là Vua ở ô 2, hai Tướng ở ô 3 và Tướng cuối ở ô 4.
- P có quyền trước cú chính, trừ Liệp Vương xét sau cú chính 2 bước của quân dẫn đầu. Mọi quân đã lộ, không có chiêu chờ xử lý hoặc dấu đã dùng. Mỗi phe 3 Ấn, riêng P khi xét Cô Vương có 1 Ấn trừ khi ghi khác. Vua P có vừa đủ Lực để TV, các quân còn lại đặt 1 Lực cho phép thử.
- Khi TV, Vua tiêu sạch Lực, giữ vị trí và Ấn, lộ diện, mất Vương Lệnh và có Vương Uy của dạng mới. Q được quyền trước. Cho Q bỏ qua để đo nước đầu của Vua P. Với chiêu có thể chặn, Q cho qua trừ các ca ghi rõ dùng Kháng Chỉ.
- Mỗi nhánh lấy 1.000 bố trí khác nhau đủ điều kiện TV. Sinh ô 0–4, riêng Cô Vương giữ tối đa một Tướng trên cầu. Dùng hạt giống 84, lần lượt theo thứ tự bảng dưới. Bộ sinh cập nhật `x = (1664525 × x + 1013904223) mod 2³²`, lấy phần nguyên của `x × n / 2³²` để chọn trong n giá trị. Với Cô Vương, sau tám ô ban đầu chọn 0–3 để xác định không giữ ai hoặc giữ Tướng 1–3, rồi chọn 5 hoặc 6 cho từng Tướng vắng. Với Liệp Vương, quân vừa đi phải ở ô 2 trở lên.
- Cột đầu đếm thế Vua có thể khai ngay một chiêu ở 0 Lực khi Q bỏ qua. Ba cột sau **đặt riêng Vua P về 3 Lực ở cả hai dạng** để so trên cùng thế cờ. Xét từng cách chọn đích của một chiêu L0–L3, lấy kết quả tốt nhất nếu Q cho qua. Đếm mỗi thế tối đa một lần mỗi cột. Vua vượt mép rồi được Hộ Giá vẫn tính một lần. Tách Vương Uy và phòng thủ khỏi phép đo này.

| Dạng TV1 | Có chiêu ngay sau TV | TV0 đẩy ≥1 địch vượt mép | TV1 đẩy ≥1 địch vượt mép | Trong đó TV1 đẩy ≥2 |
|---|---:|---:|---:|---:|
| XP-A · Liệp Vương | 703 | 1.000 | 806 | 0 |
| XP-B · Chấn Vương | 1.000 | 1.000 | 596 | 0 |
| LT-A · Đồng Kính Vương | 952 | 663 | 648 | 648 |
| LT-B · Nghịch Kính Vương | 0 | 605 | 1.000 | 0 |
| TC-A · Trấn Vương | 0 | 0 | 84 | 0 |
| TC-B · Cô Vương | 1.000 | 0 | 959 | 0 |

So trong từng hàng. Thế đủ điều kiện của mỗi dạng khác nhau. Ví dụ, Bá Vương có Phá thế khi đủ 3 Lực, còn lợi thế của Chấn Vương nằm ở **chuỗi nhiều chiêu**. Nhân Vương chủ yếu cứu quân. Hai số 0 ở cột đầu của LT-B và TC-A xuất phát từ việc chưa có sự kiện để Ứng hoặc Chặn. Phép đo chưa tính xác suất người chơi tạo được thế, đội ghép, đối thủ chủ động phá thế, chi phí mất Vương Lệnh hay độ dài trận.

### Bá Vương · truy đuổi và phá hàng

**Liệp Vương · XP-A · giữ cả năm chiêu.** Cần 2 Lực trở lên, địch vừa đi cú chính 2 bước còn trên cầu, một mình dẫn đầu. So với khả năng đẩy thẳng của Bá Vương, nhánh này đổi lấy khả năng bám vị trí và cướp Lực. Đối thủ có thể san bằng hàng dẫn đầu hoặc tách nguồn Lực khỏi mục tiêu.

| Mã · chiêu | Điều cần giữ và lý do |
|---|---|
| XP-A:0 · Truy dấu | Chỉ truy đích đứng trước Vua. Địch ẩn chịu 1 bước, đã lộ chịu 2. Giữ +1 Lực và chỉ bám theo nếu đích còn trên cầu |
| XP-A:1 · Kề gót | Giữ điều kiện phải đổi ô và bám đúng đích vừa bị đẩy. Không cho đứng yên cướp Lực |
| XP-A:2 · Cắt viện | Theo dõi hồi L2. Phí 1, đẩy theo lượng thực cướp được từ quân sau, tối đa 2. Không tự cho đủ 2 bước |
| XP-A:3 · Tuyệt lộ | Giữ điều kiện có đoạn lùi thật của địch đã lộ. Không coi Hộ Giá là lùi. Nguồn Vương Lệnh được loại khỏi đòn thứ hai |
| XP-A:4 · Thiên lý truy sát | Giữ yêu cầu Vua địch đã lộ, đứng đầu duy nhất và ngay trước Vua nhà. Khả năng ép nhiều đích phụ thuộc vị trí Vua địch |

**Ca đối chiếu.** P `1100`, Q `3120`, Truy dấu buộc Vua Q dùng Hộ Giá, Q còn 2 Ấn và P được 1 Lực. Với P `1100`, Q `2100`, đặt Liệp Vương 2 Lực và Tướng đầu Q 3 Lực. Cắt viện trả 1, cướp 2, Vua P lên 3 Lực và L2 sáng lại. Đích chính từ ô 2 tới 4. Khai lại cùng cặp, cướp được 1, Q mất 1 Ấn và nguồn cạn Lực. Không còn lần thứ ba trong thế này. Theo dõi thêm khi có đồng đội cấp lại Lực trước khi cân nhắc giới hạn.

**Chấn Vương · XP-B · chỉ đổi Dư chấn.** Cần 3 Lực, hai địch cùng hàng ngoài gốc và một địch ở hàng khác. Rủi ro nằm ở số quân vượt mép sau khi tự nạp đầy Lực. Địch có thể phá hàng, chặn Tách trận hoặc Dẫn chấn để ngắt chuỗi.

| Mã · chiêu | Quyết định và lý do |
|---|---|
| XP-B:0 · Tách trận | Giữ +1 Lực, tăng thành +2 khi đẩy vượt mép hoặc nhập hàng. Bỏ thưởng nhập hàng làm mất toàn bộ chuỗi ba chiêu trong phép thử dưới đây |
| XP-B:1 · Dẫn chấn | Giữ đẩy 2 bước và +1 Lực. Cần một quân vừa bị đẩy và một địch khác cùng hàng |
| XP-B:2 · Xung chấn | Giữ phí 1, hoàn 1 khi đẩy vượt mép. Cần đúng hai hàng liên tiếp |
| XP-B:3 · Dư chấn | **Đã áp dụng** đẩy bằng số địch trong hàng, bỏ bước cộng thêm. Giữ ngưỡng 3, phí 2, sự kiện Tướng vừa rơi còn trong Vực và hàng có ít nhất hai địch |
| XP-B:4 · Thiên băng địa liệt | Giữ Vua ở mép, địch phải có đủ hàng 1, 2, 3. Vua phải về gốc sau khi khai |

#### Phiếu thử Dư chấn

**Mục tiêu** là giữ đường Tách trận → Dẫn chấn → Dư chấn và giảm số thế tự đẩy ba địch vượt mép từ 0 Lực. Chạy bộ luật gốc và hai biến thể trong bộ nhớ, mỗi lần chỉ thay một hiệu ứng. P `0123`, xét đủ 625 cách đặt bốn quân Q trên các ô 0–4. Có 412 thế cho phép TV. Xét cả hai thứ tự tách và mọi đích nối tiếp hợp lệ, Q bỏ qua hoặc cho phép, không dùng chiêu đồng đội. Đếm thế có ít nhất một đường đạt kết quả.

| Phương án | Nối được hai chiêu | Đủ 3 Lực sau hai chiêu | Nối được cả ba | Ba địch vượt mép |
|---|---:|---:|---:|---:|
| v84 · giữ nguyên | 138 | 138 | 30 | 21 |
| A · Tách trận chỉ thưởng 2 Lực khi vượt mép | 138 | 0 | 0 | 0 |
| **B · Dư chấn bỏ 1 bước cộng thêm** | **138** | **138** | **30** | **12** |

| Thế Q | v84 | Phương án B |
|---|---|---|
| `0113` · thiếu đích nối | Tách trận tạo `0023`, P có 1 Lực, không nối được Dẫn chấn theo đường này | Giữ nguyên |
| `0112` · nhập hàng | Sau hai chiêu Q `0024`, P có 3 Lực. Chưa có Tướng rơi | Giữ nguyên |
| `1442` · sát mép | Tách trận tạo `1352`, Tướng rơi và P có 2 Lực | Giữ nguyên |
| `2334` · đủ chuỗi | Q `2244` → `2245` → `0545`. Hai Tướng vào Vực, Vua Q dùng Hộ Giá, Q còn 2 Ấn | Q `2244` → `2245` → `4445`. Một Tướng vào Vực, hai địch bị ép ra mép. Q giữ 3 Ấn. P còn 1 Lực ở cả hai bản |

Ở thế `2334`, chọn Tướng Q thứ nhất lùi, thứ hai tiến. Dẫn chấn lấy Tướng thứ hai làm mốc, đẩy Tướng thứ ba. Dư chấn nhắm Vua và Tướng thứ nhất. Trong v84, nếu Q dùng Kháng Chỉ ngay chiêu đầu, P vẫn 0 Lực. Nếu chặn chiêu thứ hai, P còn 2 Lực. Nếu chặn chiêu cuối, Q giữ `2245`, mất 1 Ấn, P vẫn trả phí và còn 1 Lực.

**Văn bản v85 cho XP-B:3** · “Khi Tướng địch vừa rơi và còn trong Vực, chọn một hàng có ít nhất hai địch. Đẩy mỗi địch ở hàng đó số bước bằng số địch trong hàng lúc khai.” Phương án B giữ được 30 thế nối chiêu. Nó cũng giảm lực đẩy của Dư chấn khi đồng đội tạo sự kiện rơi. Theo dõi các đội ghép này khi đánh giá cân bằng mùa sau.

### Vua Gương · cặp ngang và cặp nghịch

**Đồng Kính Vương · LT-A · giữ cả năm chiêu.** Cần ít nhất 2 Lực và hai cặp ngang ngoài gốc. So với Sóng đôi của Vua Gương, Phân ảnh đẩy được xa hơn ở đúng thế, đổi lại phải đưa cả hai quân nhà về gốc. Đối thủ có thể phá một cặp trước khi Vua đủ Lực.

| Mã · chiêu | Điều cần giữ và lý do |
|---|---|
| LT-A:0 · Song hành | Chỉ dùng với cặp ở ô 0–3. Tiến cả hai quân nên có rủi ro cho quân nhà. Giữ cách cấp Lực cho Vua và đồng minh |
| LT-A:1 · Hoán kính | Cần đổi hai quân khác hàng để tạo cặp mới. Không để đổi qua lại mà không tạo cặp vẫn nhận Lực |
| LT-A:2 · Kính phản | Phí 1 ở ngưỡng 2. Chặn cả chiêu nếu có đích thuộc cặp ngang, chỉ phản vào địch đối diện đích thuộc cặp. Theo dõi chiêu nhiều đích |
| LT-A:3 · Phân ảnh | Ngưỡng 3, phí 2. Hai cặp ngoài gốc có tổng ô từ 5 trở lên mới cùng vượt mép. Giữ chi phí vị trí của hai quân nhà |
| LT-A:4 · Vạn kính quy nhất | Phải giữ ba cặp ngang ngoài gốc. Dùng ô cao nhất trước khi về gốc để tính bước đẩy |

**Ca đối chiếu.** Đặt Vua P 3 Lực. P `1221`, Q `1222`, dùng hai cặp ở ô 2 thì Q thành `1442`. P `1231`, Q `1232`, dùng cặp ở ô 2 và 3 thì Q thành `1552`, P về `1001` và Vua P còn 1 Lực. Nếu Q dùng Kháng Chỉ, vị trí cũ được giữ và P vẫn trả 2 Lực. Đây là điểm bùng nổ cần theo dõi khi có đội ghép tạo cặp nhanh.

**Nghịch Kính Vương · LT-B · giữ cả năm chiêu.** Cần 3 Lực và hai cặp có tổng ô bằng 4, hai quân nhà khác hàng. Đối thủ có thể phá cặp, hạn chế tiến vào màu dễ tạo cặp hoặc chặn Nghịch sát. Không tự cấp thêm Lực sau TV chỉ vì thiếu nước khai ngay.

| Mã · chiêu | Điều cần giữ và lý do |
|---|---|
| LT-B:0 · Sinh ảnh | Cần địch vừa tiến, chưa thành cặp nghịch. Giữ thưởng 2 Lực khi quân nhà lùi ít nhất 2 ô, còn lại 1 Lực |
| LT-B:1 · Bù trừ | Phải lùi quân nhà về gốc mới cướp tối đa 1 Lực. Địch tiến tương ứng nên cặp được duy trì |
| LT-B:2 · Lật gương | Giữ giới hạn địch ở ô 0 hoặc 1. Chỉ hoàn 1 Lực khi hình thành cặp nghịch |
| LT-B:3 · Nghịch sát | Theo dõi trước tiên trong nhánh. Rút sạch Lực và đẩy vừa đủ vượt mép, đổi lại đưa quân nhà về gốc. Giữ phí 2 và yêu cầu có cặp |
| LT-B:4 · Thiên địa đảo nghịch | Ba cặp phải có ba quân nhà khác hàng. Đảo vị trí toàn bộ trước khi đẩy 2 bước nên địch ở ô 0–1 ban đầu dễ rơi nhất |

**Ca đối chiếu.** P `1230`, Q `3211`, không có sự kiện tiến thì Vua vừa TV không khai được chiêu. Nếu Tướng cuối Q vừa bị đẩy tới ô 1, Sinh ảnh đưa P thành `1233`, cấp 1 Lực và mở Bù trừ. Thử riêng thế đầu ở 3 Lực, Nghịch sát vào cặp Tướng đầu đưa P thành `1030`, Q thành `3511`, Vua P còn 1 Lực. Điểm mạnh khi đủ Lực bù cho việc cần chờ sự kiện hoặc hỗ trợ.

### Nhân Vương · cứu đồng minh và xoay thế thiếu quân

**Trấn Vương · TC-A · giữ cả năm chiêu.** Cần từ 2 Lực và hai đồng minh ở trước Vua, ít nhất một ở ô 4. So với Hồi thành của Nhân Vương, Gánh thay có thể ngăn cả chiêu địch khi chưa có Lực nhưng đưa Vua lên gần mép. Đánh thẳng Vua hoặc nhắm tuyến sau sẽ tránh cửa chặn này.

| Mã · chiêu | Điều cần giữ và lý do |
|---|---|
| TC-A:0 · Gánh thay | Giữ điều kiện đồng minh phía trước bị nhắm đẩy. Chặn cả chiêu, đưa đồng minh về gốc, Vua tự tiến 1 và nhận 2 Lực |
| TC-A:1 · Thân chinh | Giữ giới hạn cấp tối đa 2 Lực cho đồng minh. Vua nhận vị trí nguy hiểm hơn |
| TC-A:2 · Thu quân | Đồng minh phải vừa lùi, hiện ở sau Vua. Số bước phản đẩy phụ thuộc quãng lùi thật của Vua |
| TC-A:3 · Phản kích | Giữ một đến ba đích đối diện đồng minh ở sau Vua. Chênh lệch từng cặp quyết định số bước |
| TC-A:4 · Nhất phu đương quan | Giữ Vua ở ô 4 và ít nhất hai đồng minh ở gốc. Địch có thể phá thế trước khi Vua đủ 3 Lực |

**Ca đối chiếu.** P `1240`, Q `2300`. Dựng riêng pha Q có quyền chính, Vua Q còn ẩn, Trấn Vương 0 Lực. Xé hàng nhắm thẳng Trấn Vương thì không mở Gánh thay. Nhắm đồng minh ô 4 thì P chặn được, P thành `2200`, Trấn Vương có 2 Lực, Q lấy lại quyền. Không cần tăng sức tấn công chỉ dựa trên số lần đẩy vượt mép.

**Cô Vương · TC-B · giữ cả năm chiêu, theo dõi lúc 0 Ấn.** Cần từ 1 Lực, tối đa 1 Ấn và ít nhất hai Tướng ở Vực hoặc bị trục xuất. Khi thiếu quân, các chiêu cứu đội của Nhân Vương mất nhiều đích. Cô Vương đổi sang tấn công nhưng có thể thua ngay nếu Vua rơi lúc hết Ấn. Cửa ngăn chuỗi nằm ở Độc hành, trước Vương Uy.

| Mã · chiêu | Điều cần giữ và lý do |
|---|---|
| TC-B:0 · Độc hành | Chỉ khi 0 Lực. Số cầu trống quyết định cả ô và Lực. Theo dõi lúc ba cầu trống vì có thể nạp đủ Vương Uy ngay |
| TC-B:1 · Di chí | Giữ địch vừa tiến trên cầu trống và Vua ngoài gốc. Chỉ về thẳng gốc khi đã trục xuất ít nhất hai Tướng |
| TC-B:2 · Tàn quân | Tốn một Tướng trong Vực nếu chiêu giải quyết. Bị chặn thì Tướng vẫn ở Vực. Kiểm tra cả Lực thưởng trục xuất |
| TC-B:3 · Báo thù | Rút sạch Lực và thêm 1 bước chỉ khi địch đối diện cầu trống. Giữ giá trị của lựa chọn màu |
| TC-B:4 · Độc vương thiên hạ | Đòi 0 Ấn, ba cầu trống và ít nhất hai Tướng bị trục xuất. Chỉ hồi 1 Ấn khi có địch vượt mép và trận còn tiếp |

**Ca đối chiếu.** P `2560` còn 1 Ấn, Q `1210`. Độc hành cho 2 Lực, chưa mở Vương Uy. P `2665` còn 0 Ấn thì Độc hành đặt Vua vào ô 3, nhận 3 Lực. Nếu Q chặn Độc hành, P vẫn 0 Lực. Nếu cho qua rồi P dùng Vương Uy, Q `1210` thành `4543`, P hồi 1 Ấn. Thay Q bằng `1110`, kết quả `4443`, không có địch rơi nên P vẫn 0 Ấn. Nếu P còn 1 Ấn từ đầu, đủ 3 Lực cũng chưa được khai Vương Uy.

### Quyết định và bàn giao

- **Quyết định v85.** Chốt phương án B cho XP-B:3, giữ cả 29 chiêu TV1 còn lại. Không gắn kết luận này thành luật mặc định cho mọi Vua hoặc mọi TV1.
- **Kiểm tra đã chạy trên v84** gồm 185 ca trong 11 tệp kiểm thử, có ca riêng cho từng mã TV1, cùng 39.549 lần chuyển trạng thái của bộ kiểm tra 70 chiêu gốc. Hai biến thể chỉ chạy với các thế Chấn Vương ở trên. Chưa đo tỷ lệ thắng PvP, thời lượng trận hay mức độ phổ biến của các thế này.
- **Đã triển khai trong v85** ở `src/core/skills/promotionXP.ts`. Tại lúc khai, hàng hai địch đẩy mỗi quân 2 bước, hàng ba địch đẩy mỗi quân 3 bước. Hộ Giá của đích đầu không làm giảm số bước của đích sau. Vẫn cần 3 Lực, trả 2 và còn cửa Kháng Chỉ. Vua giữ bộ chiêu, điều kiện TV và mốc 120%. Với `00001105`, kết quả đổi từ `00004405` thành `00003305`.
- **Kiểm chứng** bằng `tests/unit/skillRegistry.test.ts`. Trong 625 bố trí, 412 thế đủ điều kiện, giữ 30 thế nối đủ ba chiêu, còn 12 thế đẩy ba địch vượt mép. Bản ghi cũ của máy và PvP giữ cách tính cộng 1. Các nước mới dùng luật mới, kể cả khi tiếp tục một lượt đang chơi. Đã so 182.430 lần chuyển trạng thái bằng phép thử riêng đủ 100 mã. Ngoài các lần giải quyết Dư chấn, kết quả khớp v84. Chưa đo tỷ lệ thắng với người thật.
- **Hoàn tác nếu cần** bằng một phiên bản luật mới, giữ nguyên cách đọc cả hai đời bản ghi. Đồng bộ `aftershockSteps`, thẻ chiêu, dự báo, ca hồi quy và bảng kiểm. Không sửa lùi kết quả đã lưu.

## 1D. Tứ Sắc và Vexillia

**Bản chơi v86 · 30/12/2026.** Aetheria → Valdoria → Vexillia. Mã bộ `TS` đã nhập. Bốn quân mới chiếm 17 ô chiêu gốc. Hai dạng TV1 thêm 10 chiêu. Toàn game tăng từ 16 lên 20 quân gốc, từ 6 lên 8 dạng TV1 và từ 100 lên 127 chiêu. Tra từng mã, phí và hiệu ứng trong `docs/SKILLS.md` của dự án. Khi sửa, tìm theo ID hiện tại và dùng mục 1B.

### Thế cờ đặc trưng

Màu ô dưới chân thay đổi khi quân dịch chuyển. Màu cầu và ID của quân vẫn giữ nguyên. Cùng hàng có thể khác màu ô. Khác hàng vẫn có thể cùng màu ô. Màu ở gốc lặp lại tại mép 4. Chiêu đặt vào ô 1–4 luôn chọn mép khi màu cần tìm cũng là màu gốc. Quân ở Vực hoặc đã trục xuất không có màu ô.

**Quyết định của người chơi.** Gom màu để dồn Lực, bảo vệ một quân và mở đòn tập trung. Trải màu để đánh nhiều cầu. Một lần đẩy có thể phá thế của địch nhưng đồng thời đưa địch vào tầm phản công của họ. Luôn xét lại màu khi tới quyền tiếp theo. Cú chính đã chốt lệnh vẫn theo luật chung.

| Biệt danh · ID | Tên thật | Cách nhận ra khi che tên và hình | Đối sách |
|---|---|---|---|
| Kỳ Vương · `TS-V` | Vexilius | Phất hiệu đưa một quân tới màu đã có và cấp quân đó 1 Lực. Hợp kỳ dùng cùng màu để vừa cấp Lực vừa đánh. Song tuyến khai thác hai màu khác nhau | Dịch đích khỏi màu Vua đang giữ hoặc ép hai quân nhà đối phương trùng màu để cắt Vương Uy |
| Thợ dệt · `TS-D` | Serica | Đặt đồng minh vào màu mình đứng, cấp Lực rồi bù màu thiếu hoặc kéo một cặp về gốc | Chặn Nhuộm cờ, phá cặp ngoài gốc trước Thu lụa |
| Xạ kỳ · `TS-X` | Sagitta | Tự chọn màu ngắm. Liên tiễn tìm đích thứ hai bằng màu ô đáp dự kiến của đích đầu | Di chuyển đích thứ hai hoặc để đích đầu ở ô 3–4 trước khi chiêu được khai |
| Kỳ vệ · `TS-H` | Custos | Che cả chiêu khi đồng minh cùng màu bị nhắm đẩy. Với đòn đơn khác màu, tự dịch tới màu đồng minh sau khi chặn | Buộc Kỳ vệ lộ trước, rồi đánh nhiều đích hoặc buộc quân cần cứu đổi màu |
| Chưởng kỳ · `HB1-CK` | Iris | Tự theo màu đồng minh, trao hoặc đoạt Lực, gom ba cờ đánh ba cầu đối diện | Phá một màu trong cụm hoặc rút một địch đối diện khỏi cầu |

**Quốc tịch và nguồn quân.** Chưởng kỳ chuyển từ Vitrea sang Vexillia, giữ bộ chiêu và ID trong Hợp Binh. Chọn Vexillia sẽ thấy năm quân gốc. Chọn thêm Tứ Sắc còn bốn quân, chọn Hợp Binh chỉ còn Chưởng kỳ. Muốn chơi cả hai, thay một Tướng bằng Chưởng kỳ trong Đội hình. Ví dụ giữ Thợ dệt để gom màu, Xạ kỳ để kết thúc và đổi Kỳ vệ lấy Chưởng kỳ. Đổi như vậy mất hai cách chặn của Kỳ vệ.

### Thử trên sân

1. Dùng bài **Học chơi → Combo cơ bản → Tứ Sắc · Hợp kỳ**. Cả hai đội ở gốc. P xếp Kỳ Vương, Thợ dệt, Xạ kỳ, Kỳ vệ theo thứ tự cầu Vàng, Xanh nhạt, Xanh dương, Hồng. Vua có 1 Lực.
2. Thợ dệt dùng **Nhuộm cờ** lên Vua. Vua đến ô 1 cầu Vàng, cùng màu ô với cả hai quân ở gốc cầu Xanh nhạt. Khi Q nhường, Vua đủ 2 Lực dùng **Hợp kỳ** cho Thợ dệt và đẩy địch cầu Xanh nhạt 2 bước. Nếu Q chặn Nhuộm cờ thì cả màu và Lực đều chưa đủ.
3. Thử lại với Xạ kỳ có 3 Lực ở gốc. **Liên tiễn** chọn địch ở gốc cầu Xanh dương rồi đến địch ở gốc cầu Vàng. Đích đầu tiến 2 bước tới ô vàng, đích thứ hai bị đẩy 3. Đảo thứ tự sẽ sai điều kiện. Thử lại khi đối phương dùng Kháng Chỉ.

4. Thử bài **Combo nâng cao → Tứ Sắc · Dệt đủ bốn màu** ở `#hoc-choi/tan-ky`. P ở `0011`, Vua 1 Lực, Thợ dệt 2 Lực. Dùng Phất hiệu cho Vua → Dệt lối lên Vua → Tán Kỳ Vương → Mở phổ. Kết thúc với P ở `2011`, Vua có 2 Lực. Nếu Q ép quân về màu trùng trước khi TV, phải trải lại bốn màu.

### Hai nhánh TV1 đã chơi được

| Nhánh | Thế mở và cái giá | Lợi thế, giới hạn và dấu hiệu kế thừa |
|---|---|---|
| Tụ Kỳ Vương · `TS-A` · Vexilius Concordis | Tối thiểu 2 Lực. Vua, một đồng minh và một địch cùng màu ô | Tập trung Hợp kỳ thành Vòng vây, tối đa 3 bước. Vương Uy cần thêm một đồng minh và đủ ba địch đối diện, đưa Vua về gốc rồi đánh ba cầu. Đổi màu một quân có thể phá cụm |
| Tán Kỳ Vương · `TS-B` · Vexilius Versicolor | 3 Lực. Bốn quân chiếm bốn màu ô và ít nhất hai quân ngoài gốc | Từ Song tuyến lên Tam tuyến. Giữ sắc cứu quân giữ màu duy nhất. Vương Uy cần cả bốn quân ngoài gốc trên bốn màu, đẩy mọi địch 3 bước. Mất một quân sẽ khóa điều kiện này |

Cả hai nhánh nhắm **120% của cả dạng**. Mỗi lần Thăng Vị dùng hết Lực, giữ Ấn, công khai Vua và nhường quyền đáp. Tụ Kỳ dễ vào thế hơn nhưng cần đúng địch và mất thế khi Vua về gốc. Tán Kỳ có sức ép trên nhiều cầu, đòi đủ đội hình để kết thúc. Theo dõi chuỗi Dồn màu → Vòng vây và tốc độ hồi Lực từ Mở phổ khi thử đối kháng. Mốc 120% là mục tiêu thiết kế, chưa phải kết quả đo cân bằng.

**Kiểm tra hình học.** Cố định Vua ở cầu Vàng, liệt kê 5⁸ = 390.625 cách đặt tám quân tại ô 0–4. Đối chiếu cả hai phe với `qualifies` theo công thức màu (chỉ số cầu + vị trí) chia dư 4. Có 152.849 thế khớp điều kiện vị trí của Tụ Kỳ, 37.500 thế của Tán Kỳ và 0 thế thỏa cả hai. Trong số đó, lần lượt 38.537 và 15.000 thế đã có sẵn bố trí cần cho Vương Uy của nhánh. Đếm bố trí độc lập với Lực, quyền khai, đường đi đến thế cờ và xác suất gặp trong một ván.

### Kiểm tra Phất hiệu trước khi phát hành

Triệu chứng ở bản thử đầu là quân phải tiến gần Vực để ghép màu nhưng thường thiếu Lực tận dụng thế vừa tạo. Chỉ thay đổi hiệu ứng của `TS-V:0` trong bộ mới. Giữ nguyên đích hợp lệ, cửa chặn, số bước, phí và quyền ra lệnh. Sau khi tiến thành công, **quân được chọn nhận 1 Lực**, tối đa 3. Khi bị chặn, quân không tiến và không được cấp Lực. Hiệu ứng giống nhau cho mọi ID nên không tiết lộ vị trí Vua. Theo dõi khả năng thắp lại đèn và chuỗi Phất hiệu → Dệt lối.

| Biến thể trong thử nghiệm | Gặp Xung Phong | Gặp Liên Trận | Gặp Thủ Thành | Tổng số ván thắng |
|---|---:|---:|---:|---:|
| Chỉ tiến 1 để ghép màu | 9/24 | 5/24 | 5/24 | 19/72 |
| Tiến 1 và nhận 1 Lực, dùng trong v86 | 14/24 | 14/24 | 10/24 | 38/72 |
| Như v86, thử cộng thêm 1 Lực cho Kỳ vệ khi Che cờ | 15/24 | 12/24 | 10/24 | 37/72 |

Mỗi phương án chạy 12 cặp thế xuất phát cho từng đối thủ, đổi P và Q trong từng cặp, hai máy cùng mức Vừa. Dùng thứ tự XP, LT, TC, hạt giống 8617, cùng phép trộn với `tests/levels.ts`, trộn TS trước rồi trộn đối thủ. Các ván đều kết thúc. Giữ phương án thay một chiêu. Chưa có cơ sở để tăng tiếp Che cờ. Máy chọn Tụ Kỳ nhưng chưa tự lên Tán Kỳ trong mẫu chơi v86 này. Thử riêng đường trải màu bằng bài Dệt đủ bốn màu và các thế `TS-B`. Ở bốn thế dựng sẵn P/Q `2011/0000`, `1111/0000`, `2011/0321` và `1111/2222`, máy Vừa đã chọn Tán Kỳ cả bốn lần. Để lặp lại, xếp TS gặp XP theo thứ tự bộ, tất cả đã lộ, chỉ Vua P có 3 Lực, P đã dùng VU gốc và đang có quyền trước cú chính ở lượt 3 với lệnh cầu Xanh nhạt phe P. Chưa dùng số liệu này để kết luận về đối kháng giữa người chơi.

### Định hướng tiếp theo chỉ dành cho thiết kế

Đề xuất lấy **Tụ Kỳ** làm đầu Đế Lộ, **Tán Kỳ** làm nhánh chuyên hóa có thể dừng tại TV1. Hai cách gọi này dùng để tiếp tục thiết kế, chưa khóa đường trong game. TV2 và các cảnh giới dưới đây chưa có luật chạy. Mỗi lần xét lên tầng, đề xuất yêu cầu 3 Lực và thế ghi trong bảng, dùng hết Lực, không trả thêm Ấn. Đi một đường xuyên suốt trong cùng trận. Nếu chủ động đổi đường, QN đúng quân về TV0 bằng 1 Ấn.

| Dạng dự kiến | Cách tiến trên cùng một đường | Cách đối phương can thiệp |
|---|---|---|
| Vương TV2 · 150% | Từ Tụ Kỳ, gom Vua với hai bạn và ít nhất một địch cùng màu. Phát triển khả năng kết hợp gom quân và chọn cầu công kích | Đẩy một quân ra khỏi cụm |
| Thánh Vương · 175 → 195 → 215% | Vào bậc khi tái tạo cụm sau một đòn đẩy. TV1 cần cứu được một bạn bằng màu. TV2 cần tái lập cụm với hai bạn sau một lần phá thế. Thánh Lệnh và Thánh Uy xoay quanh việc giữ màu. Thánh Luật dự kiến cho Vua giữ màu trước khi bị đẩy cho một lần xét điều kiện, rồi mở rộng sang bạn và một lần đáp của đối phương | Đổi màu đích trước đợt sau. Dấu giữ màu hết sau một lần xét, không sửa ô thật và lệnh cú chính |
| Thần Vương · 230 → 245 → 260% | Lên bậc sau khi chuyển cụm sang màu thứ hai. TV1 yêu cầu chuyển thành công hai lần, TV2 yêu cầu tập hợp lại đủ ba quân nhà với địch trên màu thứ ba. Thần Luật thay Thánh Luật, cho chọn một màu tập kết công khai. Thần Lệnh và Thần Uy phát triển từ gọi một quân đến phối hợp cả cụm theo thứ tự | Phá một cầu nối trước lần gọi tiếp theo. Mỗi lần đổi màu phải có lượt đáp, không tự lặp sự kiện |
| Thiên Đế · TV★ | Hoàn thành Thần Vương TV2 theo quy trình chung. Chỉ còn Thiên Mệnh | Cửa ngăn chặn cuối cùng ở trước khi lên Thiên Đế |

**Tướng Lộ dự kiến.** Mỗi dòng dưới đây là một đường riêng qua TV1, TV2 rồi Vô Song. Mốc 200% gồm cả Tuyệt Kỹ. Áp dụng phí 3 Lực và giới hạn một TK mỗi lần đạt Vô Song theo mục 1A. Nhánh chuyên hóa có thể dừng ở TV1 và không có TK.

| Tướng | TV1 · 130% → TV2 · 165% → Vô Song · 200% | Ý tưởng TK và cách phá thế | Nhánh chuyên hóa |
|---|---|---|---|
| Thợ dệt | Kéo một bạn cùng màu → dệt thành cặp → tái lập cả cụm sau một lần tách | **Gấm bốn phương** đưa hai bạn đang trùng màu sang hai màu còn thiếu. Đẩy một bạn khỏi cặp để phá điều kiện | Chỉ tập trung kéo cặp về gốc |
| Xạ kỳ | Ngắm màu địch → nối hai màu đáp → dựng đường bắn qua ba đích | **Tam sắc liên tiễn** cần ba địch theo đúng chuỗi màu đáp. Đổi vị trí đích giữa để phá chuỗi | Săn duy nhất quân ở mép |
| Kỳ vệ | Bảo vệ một màu → hộ tống khi đổi màu → phản kích theo cầu của người được cứu | **Hộ kỳ phản kích** cứu cặp cùng màu bị nhắm và đẩy quân đối diện. Đánh tách cặp trước | Theo một đồng minh khác màu để đỡ đòn đơn |
| Chưởng kỳ | Theo cờ → chuyển Lực trong cụm → phối hợp ba đòn đối diện | **Đại kỳ hiệu** cần ba cờ và đủ ba địch đối diện để chuyển Lực rồi đánh. Rút một địch khỏi cầu là mất thế | Chuyên đoạt Lực của địch trùng màu |

**Bàn giao.** Luật ở `deckTS.ts` và `promotionTS.ts`, màu ô ở `tileFormation.ts`, AI ở `signalStrategy.ts`. Ca thử ở `tuSac.test.ts`, `promotion.test.ts`, `web.test.ts` và `mobile-coverage.ts`. Giữ thứ tự trong bảng mã ngắn cũ. Mã đội có quân TS dùng định dạng dài sẵn có. Phiên bản xử lý v85 tiếp tục dùng được vì v86 chỉ thêm hành động mới, giữ kết quả mọi mã cũ.

## 2. Nhập dữ liệu, hồ sơ và đồ họa

Mỗi bản nháp có ba phần. Sau khi nhập, các tệp sau là nguồn chính thức.

| Phần | Tệp sau khi nhập | Cần điền |
|---|---|---|
| `book` | `src/data/catalog.json` | `id, kind, name, style, tagline, members`. Mỗi quân có `id, name, king, role, skills` |
| `forms` | `src/data/promotions.json` | `id, base, set, tag, name, king, role, min, condition, skills`. `parent` chỉ dùng khi cây thực sự có nhánh cha |
| `identities` | `src/data/identities.json` | Khóa theo đúng ID. Quân gốc có `realName, country, bio, mark, needs`. Tướng và nhánh có `emblem`. Nhánh có `formName` và kế thừa tên thật, xuất thân của quân gốc |

- ID chính thức bắt đầu bằng chữ A–Z, dùng chữ hoa, số, gạch nối hoặc gạch dưới. ID bộ, quân và nhánh phải riêng biệt. Nếu sửa ID mẫu trước khi nhập, sửa cả khóa hồ sơ và tham chiếu. Không tái sử dụng ID cũ.
- Dùng **biệt danh** làm `name` của quân và từng nhánh. Ví dụ Bá Vương → Liệp Vương. Tên chính dùng xuyên suốt thẻ, chiêu, điều kiện, Học chơi, sân, nhật ký và lời nhắc. Chỉ tab **Mô tả** hiện tên thật Latin `realName` của quân gốc (Aurelius) và tên dạng Latin `formName` khi xem nhánh (Aurelius Venator). Có thể dùng tên Latin làm từ khóa tìm kiếm. Không đưa tên thật vào nhãn kết quả hay lời nhắc trong trận. Khi đổi tên, giữ ID, kiểm tra `src/core/historyNames.ts` và giữ nguyên tên kỳ thủ lẫn đội tự đặt.
- Thế giới, khu vực và quốc gia dùng tên Latin theo quy ước Aetheria. Tên bộ, vai trò và chiêu viết cho người chơi Việt. Nếu cần địa danh mới, thêm một lần vào `realms` trong `src/domain/origins.ts` theo thế giới → khu vực → quốc gia. Mỗi nơi có tên riêng và mô tả ngắn. Quốc gia có `crest` thuộc `modes` và `paint` dạng `#RRGGBB`. Tra `style` và `crest` trong `modes` tại `src/domain/bookRules.ts`. V86 đã có `vexillum` cho Tứ Sắc. Nếu thêm kiểu mới, đồng bộ `src/ui/paths.ts`, màu và nền trong CSS, `src/assets/book-<style>.svg` và `tools/files.txt`. Kiểm tra huy hiệu nhỏ, bìa lớn và nền sau khi dựng để tránh dùng nhầm hình dự phòng.
- Viết `bio` một câu. Để xuất thân, tiểu sử và mô tả địa danh trong tab **Mô tả** của hồ sơ. Mặc định mở **Kỹ năng**. Dùng chung địa danh cho tất cả bộ lọc.
- `mark` là dữ liệu đường SVG `d` khung 32×32. `emblem` dùng khung 96×96 của bản đồ 2D. Vua gốc có thể dùng biểu tượng vương miện chung. Chỉ dùng SVG. Kiểm tra bằng mắt để tránh trùng hình, thiếu nét hoặc cắt viền.
- `needs` có một lời nhắc ngắn cho mỗi ô theo đúng thứ tự. Nếu có chiêu Lộ ghép, điền thêm `revealNeed`. Lời nhắc mô tả thế còn thiếu, không được tiết lộ thông tin kín hay tự quyết định quyền dùng chiêu.

### Ô chiêu và mã xử lý hiện hành trong v86

| Quân | Ô 0 | Ô 1–3 | Ô 4 |
|---|---|---|---|
| Vua gốc | `I` hiển thị VL, phí 0 | `X U C V R` | `B` hiển thị VU, phí 3 |
| Tướng gốc v86 | `A S N` hoặc `L` | `X U C V R` | Không có |
| Vua TV1 hiện hành | `X U C`, phí 0 | `X U C V R` | `B` riêng của nhánh |

- Mỗi chiêu có `type, name, brief, text, cost`. `brief` phục vụ sân đấu. Viết `text` đủ rõ để xác định ai làm gì, đích nào, bao nhiêu bước và trường hợp hết hiệu lực. Kiểm tra lại các giá trị mặc định của mẫu. Chỉ thêm `when, why, trigger, blocksBP` khi có cơ chế tương ứng.
- `X` chủ động, `U` ứng, `C` chặn, `V` Vực tự trục xuất, `R` vừa rơi. Phí Lực là số nguyên từ 0 đến bậc, tối đa 3. Ngưỡng mở chiêu và phí trả có thể khác nhau. `V` phí 0. Chỉ `N` hoặc `C` có thể dùng `blocksBP` khi thiết kế cho phép khắc chế Vương Uy.
- `A/S/N` là các kiểu Sân. Có thể đặt chiêu Lộ phí 0, loại `L` trong `skills[0].reveal` của tướng có Sân. Dùng mã `ID:0L` riêng. Một chiêu Lộ đứng độc lập tại ô 0 vẫn dùng `ID:0`.
- Tự đối chiếu tổng chiêu bằng số ô gốc cộng số `reveal` cộng số ô của tất cả nhánh. `src/domain/bookRules.ts` dùng chung quy tắc ô chiêu với chức năng nhập liệu. JSON người chơi nhập tại Thư viện chỉ dùng để tra cứu và không được thực thi trên sân.

## 3. Nối luật, giao diện và AI sau khi nhập

### Đăng ký chiêu trong v86

1. Tra ID trong `docs/SKILLS.md`. Sửa chiêu cũ ngay ở mục tương ứng. Với bộ mới, tạo tệp `deck…ts`, nhánh Vua dùng `promotion…ts`, pack dùng `pack…ts` trong `src/core/skills/`. Dùng `satisfies SkillTable`, thêm bảng vào `index.ts` và thêm đường dẫn vào `tools/files.txt`.
2. Mỗi mã có một mục duy nhất. `targets` liệt kê các lựa chọn hợp lệ. `add(a, hits)` tách thứ tự chọn khỏi các quân sẽ bị đẩy. `one` tạo từng lựa chọn đơn, `push` tạo các lựa chọn đơn nhắm đẩy. Nếu đối thủ phải chọn một trong hai đích trước khi có quyền chặn, đặt `chooseVictim` như Ly gián. Không thay đổi trạng thái trong lúc tìm đích.
3. `resolve` thực hiện hiệu ứng sau trả phí. Dùng `move`, `push`, `multi`, `force` và `steal` để giữ cùng cách xử lý Hộ Giá, lộ, hồi và phát lại. Chia sẻ hàm qua `shared.ts` khi cả luật lẫn thứ tự xử lý giống nhau. Giữ quy tắc quyền, thời điểm, Ấn và Lực chung trong `engine.ts`.
4. `slots.ts` lập danh sách một lần khi tạo bộ luật. Giữ thứ tự ô và vị trí `0L` để AI, máy chủ và ván cũ cùng hiểu khóa hành động. Với chọn đích có thứ tự, khai báo cặp `orderedRoles` và `hints` trong cùng hồ sơ ở `targeting.ts`.
5. Nếu kết quả nước đi thay đổi, xác định phiên bản luật trong `skills/types.ts`, giữ nhánh phát lại tương ứng trong `core/replay.ts` và thử bản ghi cũ, mới, lượt có cả hai phiên bản. Máy ghi phiên bản theo mốc trong lượt, PvP ghi riêng từng hành động. Người chơi không được chọn phiên bản luật qua gói lệnh.
6. Chạy `npm run skills`, xem liên kết vừa sinh. Thử cả lúc chọn sai đích, thiếu Lực, có quyền chặn và khi hiệu ứng bị ngắt. Với hiệu ứng phụ thuộc lượng đích, kiểm tra dự báo trên sân và thứ tự rơi.

### Các điểm tích hợp

Thực hiện theo danh sách mã đã in. Đánh dấu từng hàng khi có bằng chứng. `apply` chỉ nhập dữ liệu. Bản nhập chưa đủ điều kiện phát hành.

| Phần | Nơi làm việc | Tiêu chí hoàn tất |
|---|---|---|
| Luật | `src/core/skills/`, `engine.ts`, `model.ts` | Mỗi `ID:b`, kể cả `0L` và dạng mới, có đúng một cặp `targets` và `resolve`. `step` xử lý nhịp đấu. Dùng đúng hành động từ `legal`. Kiểm tra lại đích khi giải quyết, thứ tự hiệu ứng, giới hạn và nhật ký |
| Thăng Vị nếu có | `src/core/promotion.ts`, `studio/scenarios.ts`, `tests/unit/promotion.test.ts` | Viết `qualifies`, thế cờ thật cho từng nhánh, ca trước và sau từng chiêu. Kiểm tra ngưỡng, tiêu Lực, trạng thái lộ, giữ Ấn, VU, Hộ Giá và Quy Nguyên. Bộ lọc đọc `tag` dạng `TV1-A`, `TV1-B`… |
| Chọn đích | `src/features/duel/targeting.ts`, `match.ts`, `Commands.vue` | Rà `profiles`, `orderedRoles`, lời nhắc và vai trò mục tiêu, `aimOptions`, `landings`, `caption` và `specificCaption`. Thử chọn ngược, đổi ý, hủy, chọn lại. Hiện đúng tên, nguồn, đích, phí và kết quả dự kiến trước khi xác nhận |
| Trên sân | `prompts.ts`, `FieldTray.vue`, `Arena.vue`, `Bank.vue`, `Chasm.vue`, `effects.ts` trong cùng thư mục | Cả máy và PvP có thẻ thông tin, phản ứng, trạng thái chờ, hoạt ảnh, thông báo và phát lại rõ ràng. Không lộ lựa chọn chưa chốt của đối phương |
| Hồ sơ và kho | `src/features/library/`, `src/features/formation/`, `src/ui/SkillBook.vue`, `SkyMap.vue`, `Insignia.vue` | Tìm được bằng tên, bộ, vai, địa danh, bậc và phí. Mở đúng quân từ Sổ quân, Đội hình, Tra chiêu và sân. Thử 2D cả khi không có nhánh, Đối chiếu, chế độ toàn cảnh, chọn dự bị và lưu đội |
| Chiến thuật | `src/core/strategies.ts`, `adaptive.ts`, `ai.ts` | Bộ mới thêm ID vào `profiles` và cài `extend, shape, plan` theo lối đánh. Đánh giá cả đội ghép. Pack không chiếm một ô AI chuyên bộ. Thử máy dùng được chiêu mới và biết tránh một tình huống bất lợi |
| Đấu máy và Quân sư | `src/features/duel/bot.ts`, `bot.worker.ts`, `advisor.ts`, `useMatch.ts`, `watch.ts` | Chỉ cấp `visible` cho máy. Thử Dễ, Vừa, Khó, hai ghế, máy đấu máy, rút kín, Kho đội và dự phòng khi Worker lỗi. Quân sư chỉ gợi ý nước hợp lệ |
| PvP và lưu | `server/game.ts`, `src/features/pvp/`, `src/domain/codes.ts`, `src/core/historyNames.ts` | Chốt đội cả hai ghế. Máy chủ kiểm quyền và đích. Thử kết nối lại, góc nhìn khán giả, từng nhịp phát lại và ván cũ. Giữ nguyên bảng mã ngắn. ID mới có mã dài `TV1-P/…` hoặc `TV1-Q/…`. Giữ tên cũ để đọc lịch sử khi đổi tên |

Danh sách chính thức trong `catalog.json` đã cấp quân cho cả máy và máy chủ. Không thêm điều kiện riêng theo mã pack trong giao diện. Nếu luật chung đổi, đồng bộ `rulesData.json`, phần trợ giúp và bài Học chơi liên quan. Dùng `rg` tìm tên cũ, mã tương tự, tổng số cố định và giả định về số bộ trước khi kết thúc.

## 4. Kiểm tra trước khi đóng gói

- [ ] **Bản sắc chiến thuật** · Mỗi quân trong bộ hoặc pack có câu mô tả TV0. Đối chiếu từng đường chính, điểm rẽ chuyên hóa và kết quả thử che tên, hình. Với chiêu chỉnh lại, ghi so sánh trước và sau vào phiếu 1B.
- [ ] **Cây của Vua nếu có thiết kế mới** · Lần theo ít nhất một Đế Lộ khả thi từ Vương TV0 đến Thiên Đế, kiểm tra đủ sáu tầng, điều kiện Lực, Ấn và thế cờ trên cùng đường. So sánh hai TV2 có và không có đường nối. Thử QN chính Vua sau khi rẽ, kiểm tra điểm dừng và cảnh báo. Xem các ca thiết kế trong `docs/QA.md`. Các cảnh giới chưa triển khai chỉ kiểm tra trên phiếu thiết kế.

- [ ] **Cây của Tướng nếu có thiết kế mới** · Thử một Tướng trong bộ và một Tướng từ pack. Đối chiếu Tướng Lộ qua TV1 (130%) và TV2 (165%), điểm dừng chuyên hóa, QN đúng quân, mốc 200% gồm TK, quyền dùng TK riêng và cửa khắc chế. Dùng bảng ca thiết kế trong `docs/QA.md`.
- [ ] **Từng mã chiêu** có ca đủ và thiếu điều kiện, thiếu Lực, mất đích, bị chặn, hồi, lộ lại hoặc Quy Nguyên khi có liên quan. Dùng `tests/unit/engine.test.ts`, `targeting.test.ts`, `promotion.test.ts` và `tests/mobile-coverage.ts`. Một nhánh xử lý rỗng không chứng minh được hiệu ứng.
- [ ] **Phối hợp và đối sách** có ca điển hình và ca đối thủ phá thế. Thử đội thuần, đội ghép, đổi phe, mở đầu và cuối trận, chiêu nối tiếp, cấp lại Lực, Vua còn 1 Ấn. Tìm vòng lặp và khả năng kết thúc ngay lượt đầu. Ghi phạm vi đã thử, tránh kết luận tuyệt đối.
- [ ] **Quyền riêng tư** kiểm tra hai ghế và khán giả khi quân chưa lộ, vừa lộ, vừa ẩn lại. Kiểm tra VL không tiết lộ màu Vua. Mã đội, tệp chia sẻ, lịch sử và URL không chứa bí mật phòng.
- [ ] **Giao diện** giữ nền tối Vân Hải và SVG. Thử điện thoại dọc hẹp và PC, cảm ứng lẫn chuột. Xem tên dài, bản đồ, tab bên phải hoặc bảng dưới, trang cuối danh sách, lời nhắc cuộn, không cắt chữ hoặc che nút. Không gọi kiểm thử DOM là thử máy thật.
- [ ] **Kiểm thử tự động** · Chạy `npm run content:check`. Công cụ `npm run skills` đối chiếu danh mục và bảng xử lý thật, phát hiện mã thiếu, thừa, trùng và sinh liên kết trong `docs/SKILLS.md`. Tiếp tục chạy ca hiệu ứng cho từng mã và `npm run release`.
- [ ] **Kiểm thử AI** chạy `npm run league:vault` khi thêm quân hoặc đổi AI ghép đội. Chạy `npm run league:levels` khi thêm bộ hay đổi chiến thuật. Các lệnh này chạy riêng. Có thể dùng `npm run league` để xem thêm cặp đấu. Chúng không tự xác nhận cân bằng.

### Đối chiếu sau lần chỉnh cuối

- So danh sách ID trước và sau từ dữ liệu chính với `docs/SKILLS.md` do `npm run skills` sinh ra. Xác nhận phần thêm, sửa và bỏ theo yêu cầu. Với v86, 84 ô gốc + 3 Lộ ghép + 40 chiêu TV1 = 127 mã. Tính lại từ dữ liệu ở phiên bản tiếp theo.
- Chạy `npm run content:check` rồi kiểm tra riêng **kết quả từng chiêu**. Báo cáo `npm run test:game` của v86 bao phủ 87 mã gốc. Kiểm tra 40 mã TV1 bằng `tests/unit/promotion.test.ts`. Một mã xuất hiện trong báo cáo chưa chứng minh được đúng chi phí, thứ tự đích hay kết quả cuối.
- Nếu đổi điều kiện, phí, đích hoặc hiệu ứng sau lần thử, chạy lại ca liên quan và so lại trên cùng thế. Tách bằng chứng **luật cho phép**, **có đường đi tới**, **máy chọn** và **chiêu thực sự có hiệu lực**. Xem [Tán Kỳ trong thử nghiệm v86](#kiểm-tra-phất-hiệu-trước-khi-phát-hành) và các ca trong `docs/QA.md`.
- Nếu thêm bộ hoặc pack, kiểm tra danh sách hiện hành theo dữ liệu và giữ đúng danh sách của từng mẫu lịch sử. Rà các số lượng trong giao diện, quy tắc, hướng dẫn, bộ lọc và ca thử. Đừng sửa hàng loạt con số trong kết quả cũ.

### Khi có lỗi

| Dấu hiệu | Kiểm tra đầu tiên |
|---|---|
| Mã đã tồn tại | Tìm dữ liệu đã nhập. Không đổi ID để né lỗi hoặc chạy lại `apply` trên bộ đã có |
| Quốc gia lạ, thiếu SVG hoặc gợi ý | Đối chiếu `realms`, khóa `identities` và số ô. Lộ ghép dùng `revealNeed` riêng |
| Sổ quân có nhưng không chơi được | Kiểm tra nguồn chính thức, `profiles` nếu là bộ và bảng đăng ký trong `src/core/skills/index.ts`. Phân biệt JSON nhập tại Thư viện |
| Không tới được mã trong kiểm thử | Dựng thế tối thiểu ở `/studio/`, xác minh `legal`, thêm ca tái hiện. Không giảm chỉ tiêu bao phủ |
| Đếm sai hoặc thiếu trang | Kiểm tra lọc theo địa danh, phân trang, `:0L` và nhánh. Giữ kiểm thử cố định cho ca lịch sử, tính tổng toàn game từ dữ liệu |
| Chạy tại máy được nhưng lỗi từ ZIP | Kiểm tra `tools/files.txt`, thử giải nén sạch và chạy lại `npm run content:check` |

## 5. Phát hành và bàn giao

### Sau mỗi đợt

Áp dụng sau khi tạo bộ, pack, nhánh TV hoặc chỉnh chiêu, kể cả khi quay lại sửa trong cùng đợt. Người thực hiện tự cập nhật khi phát hiện điều hữu ích cho lần sau.

1. **Đối chiếu phạm vi.** So yêu cầu, danh sách mã và kết quả cuối với [bảng rà đầu việc](#rà-phần-dễ-sót). Tách điều đã chốt khỏi phương án thử. Ghi riêng ý tưởng chưa triển khai. Nếu vừa đổi chiêu sau khi đo, đánh dấu kết quả cũ theo đúng biến thể và kiểm tra lại bản sẽ giao.
2. **Sửa hướng dẫn ngay tại bước dễ mắc lỗi.** Ghi ngắn điều gì dễ sót, dấu hiệu nhận biết, cách xử lý và cách xác nhận. Hướng dẫn chung đặt ở mục tương ứng trong `docs/CONTENT.md`. Tình huống cụ thể đưa vào `docs/QA.md` hoặc phiếu của bộ. Nếu đã có hướng dẫn thì chỉnh dòng cũ. Chỉ thêm chỉ dẫn vào `AGENTS.md` khi cách bắt đầu hoặc kết thúc công việc thay đổi.
3. **Giữ bằng chứng có thể dùng lại.** Khi sửa lỗi trong game, thêm ca tái hiện ở `tests/` nếu kiểm tra tự động được. Với giao diện hoặc cân bằng cần người thử, ghi thao tác, thiết bị hoặc thế cờ, kết quả mong đợi và phần chưa xác minh. Không biến một lựa chọn của riêng một bộ thành luật chung. Nếu không phát hiện gì mới, ghi điều đó trong bàn giao và giữ tài liệu gọn.
4. **Đồng bộ trước khi giao.** Kiểm tra hướng dẫn, liên kết và lệnh vừa sửa. Nếu có cả bản quy trình riêng và ZIP, đối chiếu bản riêng với `docs/CONTENT.md` trong ZIP sau khi đóng gói. Giữ kết quả lịch sử kèm phiên bản gốc. Với đợt chỉ cập nhật tài liệu, giữ nguyên bản game và kiểm tra các tệp ngoài phạm vi không đổi.

**Mẫu một dòng cho bài học mới** · `[Phiên bản, ID] Dễ sót … → phát hiện bằng … → sửa tại … → xác nhận bằng … → còn chưa thử …`

**Ví dụ v86** · Khi thêm TS, bài so AI v28 vô tình ghép TC với TS thay vì XP. Cố định đúng cặp lịch sử trong `strength.test.ts` và vẫn kiểm tra mọi bộ hiện tại theo `profiles`. Các ví dụ khác nằm ở mục “Các lỗi dễ lặp lại khi mở rộng danh mục” trong `docs/QA.md` của dự án.

### Khi phát hành phiên bản game

1. Cập nhật tài liệu, `CHANGELOG.md`, phiên bản trong `package.json` và `package-lock.json`, liên kết `?v=` ở `README.md`. Hai loại liên kết mời PvP cùng lấy phiên bản từ `package.json` trong `useRoom.ts`. Đăng ký mọi tệp nguồn, kiểm thử và tài liệu mới trong `tools/files.txt`. Không đóng gói bản nháp, dữ liệu phòng, khóa hay môi trường riêng.
2. Chạy `npm run format` rồi `npm run release`. Lệnh phát hành chạy kiểm tra toàn dự án và tạo `artifacts/v…/Tien-Vua-Project-v….zip` với `SHA256SUMS`. GitHub Actions cũng dùng lệnh này. Các kiểm tra giao diện trực quan, giải đấu AI và triển khai vẫn cần thực hiện riêng.
3. Kiểm tra ZIP có đủ nguồn, hướng dẫn và bản dựng. Khi đã được phép, cập nhật đúng web hiện có, giữ đường dẫn và dữ liệu. Ghi phiên bản triển khai thành công hoặc nêu rõ phần còn vướng. Không báo đã thử bước chưa chạy.

### Mẫu nhờ AI lần sau

> Đọc AGENTS.md và docs/CONTENT.md trong ZIP Tiễn Vua. Thêm [bộ hoặc pack] tên [tên], mã [ID nếu đã chốt], thuộc [quốc gia], chơi theo [ý tưởng]. Quân, nhánh và chiêu đã chốt [dán mô tả]. Ghi bản sắc TV0 của từng quân, cách từng chiêu hỗ trợ lối chơi và cách nhận ra quân khi che tên và hình. Khi thiết kế cây, giữ trần TV2, ghi Đế Lộ của Vua, Tướng Lộ của từng Tướng, nhánh chuyên hóa, tầng dừng và cách QN để đổi đường. Kèm phiếu TK cho Vô Song. Giữ các cơ chế tương lai trong tài liệu đến khi được giao triển khai. Làm trọn quy trình, giữ luật và ván cũ, tự rà từng mã, kiểm thử và gửi ZIP. Làm bước “Sau mỗi đợt” trước khi giao. [Ghi yêu cầu triển khai nếu có.]

**Mẫu nhờ AI điều chỉnh chiêu**

> Đọc AGENTS.md và docs/CONTENT.md mục 1, 1A và 1B. So bản sắc TV0, vai trò của chiêu và các nhánh liên quan trước và sau khi chỉnh. Xem lại [mã chiêu hoặc tên quân và tên chiêu]. Tình huống [mô tả]. Mục tiêu [điều muốn thay đổi]. Giữ [điểm cần bảo toàn]. Phạm vi [chỉ đề xuất hoặc sửa và kiểm thử]. Trả phiếu trước và sau, kiểm tra chuỗi lặp và cách đối phương phản công. Làm bước “Sau mỗi đợt” và ghi cách kiểm tra lại điều dễ sót.

### Mẫu ghi chú cho lần tiếp quản

- Phiên bản, mã nội dung, quốc gia, lối chơi, số quân gốc, chiêu Lộ ghép, số nhánh và tổng số chiêu trước → sau.
- Quyết định chưa có trong yêu cầu, tệp đã thay đổi, mã đã nhập, mã còn thiếu và thế cờ tái hiện nếu có.
- Lệnh đã chạy, kết quả, tình huống AI và PvP đã thử, thiết bị hoặc kích thước đã kiểm tra, phần còn chưa xác minh.
- Bài học mới, mục đã cập nhật, ca thử đi kèm và phần cần kiểm tra tiếp. Nếu còn việc, chỉ rõ mã, bước cuối đã xong và bước kế để AI sau tiếp tục đúng chỗ.
- Đường dẫn ZIP, trạng thái triển khai và địa chỉ web khi có.
