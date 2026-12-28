# Hướng dẫn tiếp quản Tiễn Vua

Người thiết kế muốn tập trung vào luật, chiến thuật và trải nghiệm. Hãy tự xử lý code, kiểm tra và đóng gói. Trả lời bằng tiếng Việt dễ hiểu. Khi giao phiên bản mới, gửi đường dẫn web đã kiểm tra nếu có quyền xuất bản và ZIP dự án đầy đủ. Giữ một web thích ứng cho PC và điện thoại. Không quay về quy trình phát hành HTML độc lập.

## Bắt đầu

1. Đọc README.md, docs/ARCHITECTURE.md và phần liên quan trong src/data/rulesData.json. Dữ liệu đang dùng là ba bộ Xung Phong, Liên Trận, Thủ Thành và pack Hợp Binh. Các bản thử 100 quân, Bom và quy ước B0–B3 đã cũ.
2. Chạy `npm ci --ignore-scripts` rồi `npm run dev`. Giữ thay đổi cục bộ của người dùng. Sửa ở src, studio hoặc tools. Vite sẽ ghi đè dist.
3. Tái hiện lỗi hoặc thế cờ trước. Dùng `/studio/` để thử nước hợp lệ với thế cờ giả, xem hai góc nhìn, hoàn tác và xuất dữ liệu tái hiện. Bổ sung ca kiểm thử khi thay đổi hành vi.
4. Chạy `npm run release` trước khi bàn giao. Đọc docs/QA.md. Ghi rõ phần chưa thể xác minh. Không tuyên bố đã đo FPS thiết bị thật, cân bằng, FTK hay sức mạnh tuyệt đối từ bài kiểm tra hồi quy.

## Làm việc với giao diện

- Đọc bảng màn hình trong docs/ARCHITECTURE.md. Đặt màn hình ở src/views, thành phần theo tính năng ở src/features và thành phần dùng lại ở src/ui. Giữ template Vue và TypeScript strict. Để Vue cập nhật DOM từ trạng thái, không đưa bộ điều khiển lên window hoặc dựng giao diện từ chuỗi HTML.
- Để thêm màn hình, khai báo tên ở src/domain/navigation.ts và gắn component trong src/App.vue. Để thêm hộp thoại, kiểm tra src/ui/Modal.vue và src/features/library/LibraryDialog.vue. Dùng npm run format sau khi sửa Vue hoặc TypeScript.
- Luồng Đấu máy nằm ở src/features/duel/useMatch.ts. Giữ cùng kiểu thông điệp cho bot.ts và bot.worker.ts. Khi rời màn hình, dọn đồng hồ, hiệu ứng và Worker. Thử tải lại khi đang phát một nước. Không đọc DOM để suy ra trạng thái trận.

## Hợp đồng cần giữ

- Ghép đội là công cụ thủ công. Cho đổi ID, quân, màu, Lực và Ấn ngay khi đang theo dõi. Màu quan sát của địch ban đầu trống. Không khoá lựa chọn theo luật của Đấu máy. Chủ trò đọc được hai mã đội. Mã chia sẻ không được mang màu, góc nhìn riêng hoặc trạng thái ván.
- Mặc định Vua ở vị trí số 1, ba tướng ở 2–4. Số trên sân khác ID nội dung. Không đổi thứ tự hoặc kích thước bảng mã ngắn hiện tại trong src/domain/codes.ts. Nếu mở rộng, giữ bộ giải cũ và thêm phiên bản mới hoặc dùng mã dài.
- Bàn ghi, Ghép đội, Phòng thử và Đấu máy có mục đích khác nhau. Đừng để ván máy ghi đè ghi chú trên đảo. Giữ các khóa localStorage, hoặc viết chuyển đổi và kiểm tra bằng dữ liệu cũ. Không gửi màu bí mật lên máy chủ hay vào nhật ký công khai.
- Luật tự động đặt tại src/core/engine.ts. Lấy lựa chọn bằng legal rồi gọi step. Không duy trì luật thứ hai ở Vue hoặc AI. Chỉ chuyển visible(state, side) vào AI. Giữ sự khác nhau giữa thân phận đang lộ và thân phận đã từng thấy.
- Hành động của máy và chuỗi hiệu ứng phải xem được từng nhịp. Giữ tạm dừng, phát lại, lựa chọn phản ứng, hỗ trợ chạm và đường dự phòng khi Worker lỗi. Ưu tiên màn hình dọc nhỏ. Không dựng lại bàn cờ mỗi khung hình.
- Sáu nhánh TV1 của ba Vua đã chơi được từ v28. Dữ liệu ở src/data/promotions.json. Giữ ID quân gốc và lưu mã nhánh riêng. TV cho Tướng, TV2, TV★, mùa và banlist vẫn là định hướng. Chỉ triển khai khi người thiết kế yêu cầu. Không tự đổi phí, cơ chế thắng hay chèn combo thắng ngay vì muốn tạo ví dụ.

## Đấu máy và ván lưu

- Mọi quân đều tuân theo cùng bộ luật ở ba mức khó. Vương Uy có trong mọi ván. Giữ dấu ult của từng phe khi lưu, phát lại và Hộ Giá. Quy Nguyên Vua mới cấp lại quyền dùng ở dạng gốc. Không dùng lại cờ vu, allow hoặc allowBP của v24 để khóa chiêu.
- Khi sửa độ khó, kiểm tra cả Worker và nhánh tính trên luồng chính. Truyền đúng difficulty ở hai nơi. Mặc định menu ván mới là normal. Ván cũ thiếu trường này dùng hard. Không thay đổi effort để giả lập ván dễ ở giao diện.
- Chỉnh AI Kho đội trong src/core/adaptive.ts. Giữ custom tách khỏi ba ID bộ gốc và chạy npm run league:vault khi thay đổi. Chỉnh chiến thuật từng bộ trong src/core/strategies.ts, cách tìm nước trong src/core/ai.ts, giao diện mức khó trong src/core/difficulty.ts. Bộ máy phải nhận đúng bốn quân của chiến thuật. Thêm chiến thuật mới thì cập nhật danh sách profiles, mô tả và kiểm thử.
- Các script Node dùng đuôi .ts rõ ràng cho import nội bộ. Giữ TypeScript strict và erasableSyntaxOnly. Chạy npm run league:levels nếu thay đổi chiến lược. Khi chủ ý đổi cách tính ở Khó hãy ghi lý do và kiểm tra sai khác với các mẫu v24 trước khi đổi kết quả kỳ vọng.

## Khi thêm chiêu hoặc bộ quân

1. Duy trì ID ổn định trong src/data/catalog.json và đối chiếu checkSet ở src/domain/catalog.ts. Tra loại chiêu và luật trên src/data/rulesData.json. Nội dung JSON do người chơi nhập chỉ là dữ liệu. Không thực thi mã nhập vào.
2. Nếu hỗ trợ Đấu máy, viết điều kiện, thứ tự mục tiêu và hiệu ứng cho từng mã `ID:b` ở legal và resolve. Cập nhật src/features/duel/match.ts ở built, decks, caption. Kiểm tra cách chọn mục tiêu trong Commands.vue và Arena.vue. Tách pack khỏi lựa chọn bộ AI. Xem lại src/core/model.ts, src/core/strategies.ts, src/core/ai.ts và studio/scenarios.ts nếu đổi cấu trúc hoặc chiến thuật.
3. Kiểm tra đủ và thiếu điều kiện, đã mất mục tiêu, chi phí, Kháng Chỉ, Quy Nguyên, lộ và hồi chiêu. Kiểm tra hai phía, góc nhìn bị che và cách ghi diễn biến. Cập nhật số lượng mong đợi trong test khi chủ động mở rộng. Chạy `npm run skills` để cập nhật docs/SKILLS.md. Không sửa tài liệu sinh tự động bằng tay.
4. Khi thêm tệp nguồn, khai báo trong tools/files.txt. Tệp đã build trong dist được thu tự động. Cập nhật CHANGELOG.md cùng phiên bản package.json và package-lock.json. Giữ mã nguồn, cấu hình và test trong ZIP. Không gửi khóa, cookie, dữ liệu người chơi, tệp môi trường hay lịch sử Git.
