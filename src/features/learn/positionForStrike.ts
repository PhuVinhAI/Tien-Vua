import { allow, doStep as step, pass, push, use, type Lesson } from './course'

const align = use('LT-V:1', 2)
const exchange = use('LT-V:2', 1, 3)

export const positionForStrike: Lesson = {
  id: 'bo-quan-quanh-cu-chinh',
  version: 2,
  name: 'Bố quân quanh cú chính',
  objective: 'Dùng Vua Gương dàn hai cặp ngang để Phán quan đánh Đồng án sau Cú chính.',
  overview: [
    'Đồng án cần 2 Lực và hai cặp ngang chung hàng. Chọn trước địch sẽ đi 2 bước, sau đó chọn địch sẽ đi 1 bước.',
    'Lệnh đang trỏ Q · Xanh nhạt ở ô 1. P có thể dùng Canh gương rồi đẩy +1 để mở hàng 2, hoặc dùng Đổi tuyến rồi đẩy +2 để mở hàng 3.',
    'Kiểm tra ô đáp và lệnh kế trước khi xác nhận. Đối thủ có thể chặn chiêu dàn quân hoặc chặn Đồng án.',
  ],
  setup: {
    p: 'LT',
    q: 'XP',
    cmd: 5,
    pos: [3, 2, 1, 3, 3, 1, 2, 2],
    force: { 0: 2, 3: 2 },
    seals: [3, 1],
  },
  steps: [
    {
      title: 'Trước Cú chính · Bố ô 2',
      ...step(
        align,
        'Dùng Canh gương đưa Họa sư vào cặp Xanh dương ở ô 2.',
        'Người vẽ cầu cũng ở ô 2. Q · Xanh nhạt còn thiếu một bước để ghép cặp.',
      ),
    },
    {
      title: 'Khép đợt bố quân',
      ...step(pass, 'Q đã nhường. Chọn Đẩy chính.', 'Lệnh vẫn trỏ Q · Xanh nhạt ở ô 1.'),
    },
    {
      title: 'Cú chính +1 · Ghép hàng 2',
      ...step(
        push(5, 1),
        'Chọn +1 trên cầu Q · Xanh nhạt.',
        'Hai cặp Xanh nhạt và Xanh dương tạo hàng gương ở ô 2.',
      ),
    },
    {
      title: 'Sau Cú chính · Đánh hai Tướng',
      ...step(
        use('LT-P:2', 5, 6),
        'Dùng Đồng án. Chọn Q · Xanh nhạt trước, Q · Xanh dương sau.',
        'Đích đầu tới mép 4. Đích sau lên ô 3. Phán quan còn 1 Lực.',
      ),
    },
    {
      title: 'Thử +2 khi dàn hàng 2',
      example: { lead: [align, allow, pass, pass] },
      ...step(
        push(5, 2),
        'Từ thế đã bố hàng 2, thử +2 trên cầu Q · Xanh nhạt.',
        'Địch đến ô 3, lệch với Người vẽ cầu ở ô 2. Đồng án chưa mở.',
      ),
    },
    {
      title: 'Trước Cú chính · Bố ô 3',
      example: {},
      ...step(
        exchange,
        'Làm lại từ đầu. Dùng Đổi tuyến cho Người vẽ cầu và Phán quan đổi ô.',
        'Người vẽ cầu lên ô 3. Phán quan xuống ô 2 và ghép cặp Hồng.',
      ),
    },
    {
      title: 'Giữ thế ô 3',
      ...step(pass, 'Q đã nhường. Chọn Đẩy chính.', 'Q · Xanh nhạt ở ô 1. Ô đáp +2 khớp hàng 3.'),
    },
    {
      title: 'Cú chính +2 · Ghép hàng 3',
      ...step(push(5, 2), 'Chọn +2 trên cầu Q · Xanh nhạt.', 'Cặp Vàng và Xanh nhạt chung hàng 3.'),
    },
    {
      title: 'Sau Cú chính · Ép Hộ Giá',
      ...step(
        use('LT-P:2', 4, 5),
        'Dùng Đồng án, chọn Q · Vàng trước và Q · Xanh nhạt sau.',
        'Vua địch dùng Ấn cuối để Hộ Giá. Tướng Xanh nhạt lên mép 4. Lệnh kế giữ nguyên.',
      ),
    },
  ],
}
