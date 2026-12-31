import { doStep as step, pass, promote, push, use, type Lesson } from './course'
import { spentKingAtEdge } from './resetOrDemote'

export const switchBranch: Lesson = {
  id: 'doi-nhanh',
  version: 2,
  name: 'Thoái Vị rồi đổi nhánh',
  objective: 'Dùng Lực giữ lại sau Hộ Giá để chuyển giữa Liệp Vương và Chấn Vương.',
  overview: [
    'Hộ Giá tiêu đúng 1 Ấn, đưa Vua TV1 về TV0 ở gốc. Vua vẫn lộ, giữ Lực và giữ dấu Vương Uy của nhánh vừa rời.',
    'Khi đến quyền trong lượt mình, mở Cây Thăng Vị và kiểm tra ngưỡng Lực cùng thế của nhánh muốn lên. Chấn Vương cần 3 Lực, hai địch cùng hàng ngoài gốc và một địch ở hàng khác. Liệp Vương cần 2 Lực. Quân địch vừa đi cú chính 2 bước phải là quân dẫn đầu duy nhất của phe địch.',
    'Xác nhận nhánh mới tiêu hết Lực, giữ nguyên ô và số Ấn, cấp bộ chiêu cùng một quyền Vương Uy của nhánh. Đối thủ đi tiếp trước. Khi đến quyền, có thể dùng L0 mới ở 0 Lực nếu đúng thế.',
  ],
  setup: {},
  steps: [
    {
      title: 'Liệp Vương về TV0',
      example: { ...spentKingAtEdge, lead: [...spentKingAtEdge.lead, pass] },
      ...step(
        push(0, 1),
        'Liệp Vương đã dùng Vương Uy nhánh, còn 3 Lực và 1 Ấn. Chọn +1 Rơi.',
        'Bá Vương về gốc, vẫn lộ và giữ 3 Lực. Hộ Giá dùng Ấn cuối. Vạn mã vẫn khóa.',
      ),
    },
    {
      title: 'Lên nhánh Chấn Vương',
      ...step(
        promote('XP-B'),
        'Q có ba quân ở ô 4 và Vua ở gốc. Mở Cây Thăng Vị, chọn Chấn Vương (TV1-B) rồi xác nhận.',
        'Chấn Vương ở gốc với 0 Lực và 0 Ấn. Quyền Vương Uy của nhánh mới đã mở, Q nhận quyền đi tiếp.',
      ),
    },
    {
      title: 'Dùng L0 của Chấn Vương',
      ...step(
        use('XP-B:0', 5, 6),
        'Khi Q nhường, dùng Tách trận. Chọn Q · Xanh nhạt lùi rồi Q · Xanh dương tiến.',
        'Q · Xanh nhạt lùi về ô 3, Q · Xanh dương rơi vào Vực. Chấn Vương nhận 2 Lực nhờ đẩy một quân vượt mép.',
      ),
    },
    {
      title: 'Thoái Vị trong lượt Q',
      example: {
        who: 1,
        cmd: 0,
        forms: { 0: 'XP-B' },
        pos: [4, 0, 0, 0, 1, 0, 1, 1],
        force: { 0: 2 },
        seals: [1, 3],
        lead: [pass],
      },
      ...step(
        pass,
        'Thử chiều ngược lại. Trong lượt Q, chạm Đẩy chính để xem Q đẩy Chấn Vương qua mép.',
        'Bá Vương về gốc với 2 Lực. Q đã nhường sau cú chính. P cần chờ lượt mình để Thăng Vị.',
        push(0, 1),
        pass,
      ),
    },
    {
      title: 'Chờ đến lượt P',
      ...step(
        pass,
        'Chạm bảng tên Bá Vương để xem vì sao nhánh đang khóa, rồi chọn Sang lượt.',
        'Đến lượt P. Bá Vương còn 2 Lực, vừa đủ ngưỡng Liệp Vương. Cần tạo một quân Q dẫn đầu bằng cú chính +2.',
      ),
    },
    {
      title: 'Giữ Lực cho nhánh A',
      ...step(
        pass,
        'Nhường đợt trước cú chính. Lệnh hiện tại cho P chọn một cầu của Q.',
        'Q · Xanh nhạt đang ở gốc. Đẩy +2 sẽ đưa quân đó vượt ba quân Q đang ở ô 1.',
        pass,
      ),
    },
    {
      title: 'Tạo quân Q dẫn đầu',
      ...step(
        push(5, 2),
        'Đẩy Q · Xanh nhạt +2 từ gốc lên ô 2.',
        'Quân vừa đi +2 đứng xa gốc nhất phe Q. Bá Vương đã đủ thế và Lực để lên Liệp Vương.',
      ),
    },
    {
      title: 'Lên nhánh Liệp Vương',
      ...step(
        promote('XP-A'),
        'Mở Cây Thăng Vị, chọn Liệp Vương (TV1-A) rồi xác nhận.',
        'Vua giữ ô gốc và 0 Ấn, tiêu cả 2 Lực để nhận chiêu và quyền Vương Uy của Liệp Vương.',
      ),
    },
    {
      title: 'Dùng L0 của Liệp Vương',
      ...step(
        use('XP-A:0', 5),
        'Khi Q nhường, dùng Truy dấu lên Q · Xanh nhạt đang dẫn đầu.',
        'Truy dấu làm quân dẫn đầu lộ và lên ô 3. Liệp Vương bám đến ô 3, có 1 Lực.',
      ),
    },
  ],
}
