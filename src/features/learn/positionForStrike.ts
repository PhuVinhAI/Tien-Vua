import { allow, doStep as step, pass, push, use, type Lesson } from './course'

const bridge = use('LT-C:2', 0)

export const positionForStrike: Lesson = {
  id: 'bo-quan-quanh-cu-chinh',
  name: 'Bố quân quanh cú chính',
  objective: 'Bố Vua và tích Lực trước cú chính, dùng +1 hoặc +2 để ghép hàng rồi khai Thiên kính.',
  overview: [
    'Đọc chiêu muốn dùng sau cú chính trước khi bố quân. Thiên kính cần Vua Gương đủ 3 Lực, còn quyền Vương Uy và cùng hàng với ít nhất hai quân địch ngoài gốc.',
    'Cùng một thế, lệnh đang chỉ Q · Xanh nhạt ở ô 1. Dùng Cầu nối bố Vua ở ô 2 nếu định đẩy +1. Dùng Chấm son bố Vua ở ô 3 nếu định đẩy +2. Cả hai chiêu đều cấp thêm 1 Lực cho Vua.',
    'Đối thủ có quyền đáp chiêu bố quân. Kiểm tra lại vị trí và Lực, rồi so cả ô đáp và màu lệnh kế. Sau cú chính, đến quyền mới khai chiêu mạnh khi thế vừa tạo còn đủ đích.',
  ],
  setup: {
    p: 'LT',
    q: 'XP',
    cmd: 5,
    pos: [0, 0, 3, 0, 3, 1, 2, 0],
    force: { 0: 2, 1: 2 },
    seals: [3, 1],
  },
  steps: [
    {
      title: 'Trước cú chính · Bố ô 2',
      ...step(
        bridge,
        'Định đẩy +1 để ghép địch ở ô 2. Dùng Cầu nối của Người vẽ cầu lên Vua Gương.',
        'Vua Gương vào ô 2 với 3 Lực. Hàng 2 mới có một địch nên Thiên kính còn khóa.',
      ),
    },
    {
      title: 'Khép đợt bố quân',
      ...step(
        pass,
        'Q đã nhường. Chọn Đẩy chính để chuyển sang cú chính.',
        'Q · Xanh nhạt ở ô 1. Đẩy +1 sẽ ghép quân đó với Q · Xanh dương ở ô 2.',
      ),
    },
    {
      title: 'Cú chính +1 · Ghép hàng 2',
      ...step(
        push(5, 1),
        'So hai ô đáp rồi chọn +1 trên cầu Q · Xanh nhạt.',
        'Vua Gương cùng hàng với hai địch ở ô 2. Thiên kính đã mở.',
      ),
    },
    {
      title: 'Sau cú chính · Đánh hai tướng',
      ...step(
        use('LT-V:4', 5, 6),
        'Dùng Thiên kính của Vua Gương lên hai địch vừa ghép hàng.',
        'Hai tướng vào Vực. Vua Gương tiêu 3 Lực và về gốc. Lệnh kế vẫn là P · Hồng.',
      ),
    },
    {
      title: 'Thử +2 khi Vua ở ô 2',
      example: { lead: [bridge, allow, pass, pass] },
      ...step(
        push(5, 2),
        'Từ thế đã bố Vua ở ô 2, thử đẩy Q · Xanh nhạt +2 để so với nước trước.',
        'Quân Q đến ô 3. Vua vẫn ở ô 2 với một địch cùng hàng, nên Thiên kính còn khóa.',
      ),
    },
    {
      title: 'Trước cú chính · Bố ô 3',
      example: {},
      ...step(
        use('LT-H:0', 0),
        'Làm lại từ thế ban đầu. Định đẩy +2, dùng Chấm son của Họa sư lên Vua Gương.',
        'Vua Gương lên ô 3 cùng Họa sư và có 3 Lực. Q · Vàng đang ở hàng này.',
      ),
    },
    {
      title: 'Giữ thế ô 3',
      ...step(
        pass,
        'Q đã nhường. Chọn Đẩy chính, giữ Vua Gương ở ô 3.',
        'Lệnh vẫn trỏ Q · Xanh nhạt ở ô 1. Đẩy +2 sẽ ghép quân đó với Q · Vàng.',
      ),
    },
    {
      title: 'Cú chính +2 · Ghép hàng 3',
      ...step(
        push(5, 2),
        'Chọn +2 trên cầu Q · Xanh nhạt để đưa quân đó vào hàng 3.',
        'Q · Xanh nhạt và Q · Vàng cùng hàng với Vua Gương. Thiên kính đã mở.',
      ),
    },
    {
      title: 'Sau cú chính · Ép Hộ Giá',
      ...step(
        use('LT-V:4', 4, 5),
        'Khai Thiên kính vào hàng 3. Xem lệnh, Ấn và vị trí của các quân sau chiêu.',
        'Q dùng Ấn cuối để cứu Vua. Tướng Xanh nhạt rơi. Vua Gương và Họa sư về gốc.',
      ),
    },
  ],
}
