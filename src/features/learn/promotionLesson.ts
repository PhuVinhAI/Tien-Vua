import { action, doStep as step, promote, push, use, type Example, type Lesson } from './course'

export const chargedKingAtEdge: Example = {
  p: 'TC',
  q: 'LT',
  cmd: 0,
  forms: { 0: 'TC-A' },
  pos: [4, 4, 4, 0, 1, 1, 1, 0],
  force: { 0: 3 },
  seals: [1, 3],
}
export const spentKingAtEdge: Example = { ...chargedKingAtEdge, spentUy: 0 }
const enemyAtEdge: Example = {
  p: 'LT',
  q: 'TC',
  forms: { 4: 'TC-A' },
  pos: [4, 0, 0, 0, 4],
  force: { 3: 1, 4: 2 },
  seals: [3, 1],
}

export const promotionLesson: Lesson = {
  id: 'ket-tran',
  version: 3,
  name: 'Thăng Vị và Thoái Vị',
  objective: 'Tập đưa Vua lên dạng kế tiếp và theo dõi Ấn, Lực, quyền Vương Uy lúc về TV0.',
  overview: [
    'Trong lượt mình, quân trên cầu được lên dạng kế tiếp khi đến quyền, đủ Lực và đúng thế ghi trên Cây Thăng Vị. Phe kia được quyền đi tiếp sau khi quân đổi dạng.',
    'Thăng Vị làm quân lộ, tiêu hết Lực hiện có, thay bộ chiêu và cấp quyền của dạng mới. Quân giữ màu, ô, số và Ấn.',
    'Khi Vua đã Thăng Vị vượt mép và còn Ấn, Hộ Giá tự động tiêu 1 Ấn và đưa Vua về TV0 ở gốc. Vua vẫn lộ và giữ Lực cùng dấu đã dùng Uy.',
    'Quy Nguyên đưa Vua về TV0 ẩn với 0 Lực và cấp lại Vương Lệnh cùng Vương Uy.',
  ],
  setup: { p: 'LT', q: 'TC' },
  steps: [
    {
      title: 'Đủ thế, thiếu Lực',
      example: { pos: [2, 2, 1, 0, 2, 2, 2, 0], force: { 0: 1 } },
      ...step(
        use('LT-H:0', 0),
        'Dùng Chấm son của Họa sư để cấp Lực cho Vua Gương đang giữ cặp Vàng.',
        'Vua đủ 2 Lực và có hai cặp ngang ở hàng 2. Có thể lên Minh Kính Vương.',
      ),
    },
    {
      title: 'Lên Minh Kính Vương',
      ...step(
        promote('LT-V-SV'),
        'Chọn Minh Kính Vương trong Cây Thăng Vị rồi xác nhận.',
        'Vua công khai dạng mới, trở về 0 Lực và giữ nguyên ô, màu cầu, số Ấn.',
      ),
    },
    {
      title: 'Dùng bộ chiêu mới',
      ...step(
        use('LT-V-SV:0', 2),
        'Dùng Dựng gương của Minh Kính Vương để kéo Họa sư vào hàng 2.',
        'Họa sư vào cặp Xanh dương. Dựng gương dùng được với 0 Lực.',
      ),
    },
    {
      title: 'Đủ Lực, thiếu thế',
      example: {
        forms: { 0: 'LT-V-SV' },
        pos: [2, 1, 0, 1, 2, 2, 0, 1],
        force: { 0: 3 },
        spentUy: 0,
      },
      ...step(
        use('LT-V-SV:0', 1),
        'Minh Kính Vương đủ 3 Lực. Dùng Dựng gương để ghép cặp Xanh nhạt vào hàng 2.',
        'Hai cặp ở hàng 2 và cặp Hồng ở hàng 1 mở đường lên Định Trận Vương.',
      ),
    },
    {
      title: 'Lên Định Trận Vương',
      ...step(
        promote('LT-V-TV'),
        'Chọn Định Trận Vương trong Cây Thăng Vị rồi xác nhận.',
        'Vua có 0 Lực. Dạng mới đã được cấp quyền Thần Uy.',
      ),
    },
    {
      title: 'Thoái Vị · Còn Vương Uy',
      example: { ...chargedKingAtEdge, start: 'move' },
      ...step(
        push(0, 1),
        'Trấn Vương ở mép, còn 1 Ấn và 3 Lực. Chọn +1 Rơi.',
        'Hộ Giá dùng Ấn cuối. Nhân Vương về gốc, giữ 3 Lực và quyền Vương Uy chưa dùng.',
      ),
    },
    {
      title: 'Dùng Lực sau Thoái Vị',
      ...step(
        use('TC-V:4', 4, 5, 6, 7),
        'Hai Tướng nhà còn ở mép. Dùng Thành bất khuất khi Nhân Vương về gốc.',
        'Nhân Vương dùng 3 Lực và đưa hàng quân nhà về gốc để đẩy quân địch.',
      ),
    },
    {
      title: 'Thoái Vị · Đã dùng Vương Uy',
      example: { ...spentKingAtEdge, start: 'move' },
      ...step(
        push(0, 1),
        'Trấn Vương đã dùng Uy và nạp lại 3 Lực. Đẩy Vua qua mép.',
        'Nhân Vương giữ 3 Lực và dấu đã dùng. Thành bất khuất vẫn khóa.',
      ),
    },
    {
      title: 'Thoái Vị do chiêu',
      example: enemyAtEdge,
      ...step(
        use('LT-P:1', 4),
        'Dùng Án phí đẩy Trấn Vương của Q vượt mép khi Q còn 1 Ấn.',
        'Án phí rút 1 Lực trước khi đẩy. Hộ Giá đưa Nhân Vương về gốc, vẫn lộ và giữ 1 Lực.',
      ),
    },
    {
      title: 'Quy Nguyên Minh Kính Vương',
      example: spentKingAtEdge,
      ...step(
        action('reset', 0),
        'Trấn Vương ở ô 4 với 3 Lực. Thử Quy Nguyên bằng Ấn cuối.',
        'Nhân Vương về gốc, ẩn và còn 0 Lực. Vương Lệnh cùng Vương Uy được cấp lại.',
      ),
    },
    {
      title: 'Hết Ấn trước khi rơi',
      example: { ...enemyAtEdge, start: 'move', cmd: 4, seals: [3, 0] },
      ...step(
        push(4, 1),
        'Q không còn Ấn. Chọn +1 Rơi để đẩy Vua Q qua mép.',
        'Vua Q bị trục xuất và P thắng.',
      ),
    },
  ],
}
