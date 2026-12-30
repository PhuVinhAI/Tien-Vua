# Tiễn Vua v78 · Tương tác giao diện

So sánh thời gian xử lý đến khi ghi xong lệnh vẽ khung đầu trên luồng chính của Chromium. Đơn vị là mili giây. Giá trị thấp hơn là nhanh hơn. Số lần tính kiểu ở bảng sau đếm số lượt xử lý phần tử, gồm cả những phần tử được xử lý nhiều lần. Chỉ số này giúp phân biệt phần việc thực sự đã giảm với dao động thời gian trên máy chạy thử.

Chạy hai bản phát hành v77 và v78 với cùng bộ thao tác trên dữ liệu cục bộ. Mỗi bản chạy sáu vòng, 24 lần bấm mỗi vòng cho mỗi khung hiển thị. Bỏ vòng đầu khi tính trung vị. Mỗi loại thao tác có năm mẫu trở lên. Đường vào từ sảnh và từ bản đồ được đo riêng vì thao tác đóng bản đồ có chi phí riêng.

Khung mobile mô phỏng 390 × 844, tỷ lệ điểm ảnh 2. Khung PC 1366 × 768, tỷ lệ 1. Thử sau màn tải trong Chromium không giao diện, không dùng GPU. Dùng click lập trình ngay sau nhịp vẽ, tính cả cập nhật Vue và bố cục. Mốc cuối là sự kiện Paint cuối trước nhịp tiếp theo hoặc sau cập nhật bố cục nếu không có Paint. Kết quả không bao gồm cảm ứng vật lý, mạng, tốc độ hiển thị GPU hay thời gian suy nghĩ của AI. Sai khác nhỏ có thể do tải máy.

Trong v78, màn Máy đấu máy trên điện thoại hiện hai thẻ tóm tắt và mở phần thiết lập của một phe mỗi lần. Phép đo mở mặc định vào phe P. Đội hình cần thêm nút lật cho danh sách dài. Mở danh sách tướng ở lần đo này tốn thêm 1,2 ms trên khung di động, còn mở hồ sơ quân giảm 8,1 ms. Không suy ra tốc độ toàn trận từ một thao tác.

## Thời gian xử lý sau khi bấm

| Thao tác | Mobile v77 | Mobile v78 | PC v77 | PC v78 |
|---|---:|---:|---:|---:|
| Đấu máy từ sảnh | 14,1 | 12,6 | 13,6 | 12,2 |
| Đấu máy qua bản đồ | 17,8 | 14,1 | 17,6 | 15,5 |
| Máy đấu máy từ sảnh | 13,5 | 10,2 | 13,6 | 12,7 |
| Máy đấu máy qua bản đồ | 20,8 | 10,1 | 19,5 | 14,1 |
| Đấu máy sang Máy đấu máy | 10,1 | 8,9 | 10,8 | 12,2 |
| Máy đấu máy sang Đấu máy | 10,6 | 9,4 | 11,2 | 10,0 |
| Chọn Đấu tập | 8,0 | 8,2 | 8,6 | 8,3 |
| Đổi đội máy | 5,7 | 5,2 | 5,7 | 5,2 |
| Mở hồ sơ Vua từ Máy đấu máy | 20,6 | 17,5 | 19,6 | 18,5 |
| Đóng hồ sơ Vua từ Máy đấu máy | 9,2 | 7,4 | 9,8 | 8,8 |
| Đội hình từ bản đồ | 17,6 | 12,4 | 17,1 | 12,4 |
| Mở tạo đội | 19,7 | 18,7 | 17,4 | 18,0 |
| Mở danh sách tướng | 16,5 | 17,7 | 12,8 | 13,1 |
| Chọn tướng | 5,6 | 5,9 | 5,5 | 6,3 |
| Mở hồ sơ từ Đội hình | 21,4 | 13,3 | 22,5 | 14,9 |
| Mở hồ sơ quân thứ hai | 18,4 | 11,6 | 21,3 | 14,7 |
| Đóng hồ sơ trong Đội hình | 12,3 | 10,8 | 13,9 | 9,8 |
| Thoát tạo đội | 8,3 | 7,7 | 8,2 | 8,2 |
| Quay lại sảnh | 11,0 | 9,9 | 11,6 | 10,2 |
| Mở bản đồ | 13,9 | 13,8 | 12,9 | 13,2 |

## Số lượt phần tử được tính kiểu

| Thao tác | Mobile v77 | Mobile v78 | PC v77 | PC v78 |
|---|---:|---:|---:|---:|
| Đấu máy từ sảnh | 431 | 241 | 442 | 262 |
| Đấu máy qua bản đồ | 656 | 245 | 632 | 256 |
| Máy đấu máy từ sảnh | 482 | 208 | 492 | 307 |
| Máy đấu máy qua bản đồ | 1092 | 205 | 1089 | 303 |
| Đấu máy sang Máy đấu máy | 248 | 150 | 241 | 246 |
| Máy đấu máy sang Đấu máy | 197 | 183 | 191 | 190 |
| Chọn Đấu tập | 161 | 153 | 139 | 140 |
| Đổi đội máy | 135 | 111 | 114 | 116 |
| Mở hồ sơ Vua từ Máy đấu máy | 546 | 286 | 549 | 367 |
| Đóng hồ sơ Vua từ Máy đấu máy | 514 | 230 | 490 | 310 |
| Đội hình từ bản đồ | 873 | 273 | 884 | 340 |
| Mở tạo đội | 678 | 490 | 592 | 409 |
| Mở danh sách tướng | 523 | 522 | 342 | 344 |
| Chọn tướng | 83 | 80 | 47 | 50 |
| Mở hồ sơ từ Đội hình | 491 | 138 | 455 | 116 |
| Mở hồ sơ quân thứ hai | 490 | 137 | 454 | 115 |
| Đóng hồ sơ trong Đội hình | 547,0 | 326,0 | 457,0 | 206,0 |
| Thoát tạo đội | 494 | 300 | 478 | 294 |
| Quay lại sảnh | 450,0 | 249,5 | 435,5 | 251,0 |
| Mở bản đồ | 483 | 259 | 485 | 300 |

## Các lần đo trước

# Tiễn Vua · Hiệu suất giao diện v76 và v77

Thời gian tính bằng mili giây. Giá trị thấp hơn nghĩa là xử lý nhanh hơn. Bảng đầu lấy trung vị ba vòng sau khi đã mở từng mục một lần. Mỗi vòng mở bản đồ mười lần, nên dòng bản đồ lấy trung vị 30 lần. Bảng cuối ghi riêng lần đầu sau khi tải game.

Hai bản chạy cục bộ trên cùng môi trường Chromium không giao diện, với khung PC 1366 × 768 và điện thoại mô phỏng 390 × 844 ở tỷ lệ điểm ảnh 2. So sánh cùng bốn vòng đầu ở mỗi bản, gồm 200 thao tác PC và 204 thao tác mobile. Số đo ít mẫu có thể dao động, đặc biệt ở lần đầu.

Dùng Playwright gọi click trong trang sau một nhịp vẽ và ghi dấu bằng Performance API. Tính thời gian từ lúc gọi click đến cuối sự kiện Paint cuối cùng của khung đầu trên luồng chính, tối thiểu bằng thời gian xử lý DOM và tính bố cục. Nếu không có Paint trong khung đó, dùng mốc sau khi tính bố cục. Không tính tải game, truyền mạng, thời gian GPU đưa hình lên màn hình hoặc độ trễ chạm thật. Đây không phải FPS hay phép đo trực tiếp trên điện thoại.

Bài đo chọn điểm đến từ bản đồ. Đấu người chỉ đo sảnh, Đấu máy và Máy đấu máy chỉ đo phần thiết lập. Không tạo phòng, không chạy trận.

## Sau lần mở đầu

| Màn hình hoặc thao tác | PC v76 | PC v77 | Mobile v76 | Mobile v77 |
|---|---:|---:|---:|---:|
| Sảnh chính | 22,4 | 13,9 | 20,6 | 20,4 |
| Mở bản đồ Vân Hải | 15,2 | 14,7 | 14,2 | 13,8 |
| Thư viện | 27,9 | 23,4 | 20,6 | 16,4 |
| Sổ quân | 22,2 | 16,4 | 21,6 | 16,7 |
| Tra chiêu | 18,0 | 14,8 | 19,7 | 16,2 |
| Đội hình | 16,6 | 13,0 | 15,4 | 15,8 |
| Luật chơi | 21,5 | 16,1 | 20,2 | 12,0 |
| Học chơi | 25,0 | 19,3 | 24,1 | 20,8 |
| Đấu người · sảnh | 21,1 | 14,4 | 20,5 | 16,3 |
| Đấu máy · thiết lập | 22,8 | 19,8 | 22,5 | 22,6 |
| Máy đấu máy · thiết lập | 24,4 | 20,2 | 23,3 | 20,2 |
| Tạo đội từ bộ | 16,9 | 19,0 | 27,7 | 20,1 |
| Xem danh sách tướng | 18,6 | 18,7 | 23,7 | 16,7 |
| Chọn tướng | 12,7 | 6,4 | 12,9 | 9,2 |
| Mở hồ sơ từ Tạo đội | 40,5 | 27,1 | 33,1 | 22,8 |
| Đóng hồ sơ từ Tạo đội | 26,5 | 13,2 | 21,8 | 14,1 |
| Hủy xếp đội | 13,5 | 10,3 | 14,7 | 10,1 |
| Mở bộ quân | 17,2 | 14,6 | 10,6 | 14,6 |
| Mở hồ sơ từ Thư viện | 30,6 | 17,4 | 22,0 | 17,6 |
| Đóng hồ sơ và bộ quân | 22,4 | 19,8 | 9,6 | 10,8 |
| Mở hồ sơ từ Sổ quân | 22,2 | 20,8 | 20,4 | 20,8 |
| Chuyển nhánh Thăng Vị | 14,9 | 9,8 | 12,7 | 9,0 |
| Chọn chiêu trong hồ sơ | 3,1 | 3,6 | 3,6 | 3,0 |
| Đóng hồ sơ từ Sổ quân | 12,2 | 12,1 | 9,9 | 8,0 |
| Lật trang Sổ quân | 8,5 | 7,1 | 8,0 | 6,7 |
| Xem Chiêu gốc | 26,9 | 17,8 | 12,7 | 11,9 |
| Mở Bảng chiêu | 12,8 | 10,7 | 11,1 | 10,0 |
| Quay về Thẻ quân | 9,1 | 7,0 | 8,1 | 6,8 |
| Lật trang Tra chiêu | 8,1 | 6,1 | 6,7 | 4,8 |
| Mở chi tiết chiêu | 5,3 | 2,5 | 5,1 | 2,8 |
| Bật bộ lọc | 3,6 | 3,6 | 3,4 | 3,7 |
| Mở mục lục trên điện thoại | — | — | 4,3 | 4,3 |
| Đổi chương Luật chơi | 6,7 | 4,9 | 6,3 | 4,0 |
| Đổi chương Học chơi | 9,8 | 7,2 | 10,7 | 7,8 |
| Chọn bài học | 6,9 | 4,0 | 6,2 | 3,7 |
| Chọn vào phòng | 6,2 | 3,8 | 5,8 | 4,3 |
| Chọn xem đấu | 5,5 | 3,9 | 5,7 | 4,2 |
| Đổi thể thức đấu | 13,8 | 10,6 | 12,0 | 8,9 |
| Chọn máy | 8,2 | 4,9 | 7,7 | 4,7 |
| Chọn đội cho máy | 7,8 | 5,0 | 8,5 | 6,6 |
| Mở Quản lý dữ liệu | 12,1 | 14,3 | 11,6 | 11,7 |
| Đóng Quản lý dữ liệu | 10,7 | 9,2 | 9,0 | 7,1 |

## Lần mở đầu sau khi game tải xong

| Màn hình hoặc thao tác | PC v76 | PC v77 | Mobile v76 | Mobile v77 |
|---|---:|---:|---:|---:|
| Sảnh chính | 29,5 | 20,2 | 29,0 | 16,1 |
| Mở bản đồ Vân Hải | 50,8 | 38,9 | 40,9 | 34,8 |
| Thư viện | 33,8 | 31,9 | 23,0 | 17,3 |
| Sổ quân | 27,6 | 17,6 | 34,0 | 20,0 |
| Tra chiêu | 29,3 | 23,0 | 22,0 | 18,0 |
| Đội hình | 25,4 | 19,4 | 19,8 | 22,8 |
| Luật chơi | 47,0 | 33,0 | 30,7 | 17,7 |
| Học chơi | 33,2 | 31,1 | 26,2 | 22,4 |
| Đấu người · sảnh | 25,4 | 22,9 | 27,6 | 20,6 |
| Đấu máy · thiết lập | 31,5 | 28,5 | 31,7 | 23,8 |
| Máy đấu máy · thiết lập | 38,7 | 24,3 | 24,0 | 24,2 |