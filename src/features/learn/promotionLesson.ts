import {
  action,
  allow,
  doStep as step,
  pass,
  promote,
  push,
  use,
  type Example,
  type Lesson,
} from './course'

export const chargedKingAtEdge: Example = {
  cmd: 0,
  forms: { 0: 'XP-A' },
  pos: [4, 2, 2, 0, 1, 2, 2, 0],
  force: { 0: 3 },
  seals: [1, 3],
}
const spentKingAtEdge = {
  p: ['XP-V', 'XP-K', 'LT-H', 'XP-T'],
  cmd: 0,
  forms: { 0: 'XP-B' },
  pos: [4, 0, 1, 0, 4, 2, 2, 2],
  force: { 0: 2, 2: 2 },
  seals: [1, 3],
  lead: [
    use('XP-B:0', 5, 6),
    allow,
    pass,
    use('XP-B:4', 5, 6, 7),
    pass,
    use('XP-T:0', 0),
    allow,
    pass,
    use('LT-H:2', 0),
    allow,
    pass,
  ],
} satisfies Example
const enemyAtEdge: Example = {
  q: 'XP',
  forms: { 4: 'XP-A' },
  pos: [0, 0, 0, 0, 4],
  force: { 4: 2 },
  seals: [3, 1],
}

export const promotionLesson: Lesson = {
  id: 'ket-tran',
  version: 2,
  name: 'Thăng Vị và Thoái Vị',
  objective: 'Chọn nhánh cho Vua rồi theo dõi Ấn, Lực và quyền Vương Uy khi Vua về TV0.',
  overview: [
    'Trong lượt mình, Vua TV0 trên cầu được chọn nhánh khi đến quyền, đủ Lực và đúng thế ghi trên Cây Thăng Vị. Xác nhận lên nhánh là một hành động riêng. Phe kia có quyền đi tiếp sau khi Vua đổi dạng.',
    'Thăng Vị làm Vua lộ, tiêu hết Lực hiện có, thay bộ chiêu và cấp quyền Vương Uy của nhánh. Vua giữ nguyên màu, ô, số quân và Ấn. L0 của nhánh mới là chiêu thường.',
    'Khi Vua TV1 vượt mép và còn Ấn, Hộ Giá tự động tiêu 1 Ấn và làm Vua Thoái Vị về TV0 ở gốc. Vua vẫn lộ và giữ Lực, dấu chiêu đã dùng cùng trạng thái Vương Uy của nhánh.',
    'Sau Thoái Vị, Vua có thể lên lại hoặc đổi nhánh khi đủ Lực và đúng thế. Quy Nguyên cũng đưa Vua về TV0, đồng thời đưa Lực về 0, ẩn Vua và đặt lại quyền Vương Lệnh, Vương Uy.',
  ],
  setup: {},
  steps: [
    {
      title: 'Đủ thế, thiếu Lực',
      example: {
        p: ['XP-V', 'XP-K', 'LT-H', 'XP-T'],
        start: 'move',
        cmd: 5,
        pos: [1],
        force: { 0: 1, 2: 2 },
        seals: [0, 3],
        lead: [push(5, 2)],
      },
      ...step(
        use('LT-H:2', 0),
        'Q có quân dẫn đầu sau cú chính +2. Dùng Vẽ lại để cấp Lực cho Bá Vương.',
        'Bá Vương có 3 Lực. Nhánh Liệp Vương cần ít nhất 2 Lực và đã mở.',
      ),
    },
    {
      title: 'Lên Liệp Vương',
      ...step(
        promote('XP-A'),
        'Mở Thăng Vị của Bá Vương, chọn Liệp Vương (TV1-A) rồi xác nhận.',
        'Liệp Vương lộ và tiêu hết 3 Lực. Vua giữ ô 1, màu cầu và số Ấn.',
      ),
    },
    {
      title: 'Dùng bộ chiêu mới',
      ...step(
        use('XP-A:0', 5),
        'Liệp Vương có 0 Lực. Dùng L0 Truy dấu lên quân dẫn đầu.',
        'Truy dấu làm địch lộ, đẩy 1 ô và cho Liệp Vương 1 Lực.',
      ),
    },
    {
      title: 'Đủ Lực, thiếu thế',
      example: { pos: [1, 0, 0, 0, 1, 0, 2, 0], force: { 0: 3 } },
      ...step(
        use('XP-V:0', 4),
        'Dùng Xé hàng đẩy Q · Vàng vào cùng hàng với Q · Xanh dương.',
        'Q có hai quân ở ô 2 và quân khác hàng. Nhánh Chấn Vương mở.',
      ),
    },
    {
      title: 'Lên Chấn Vương',
      ...step(
        promote('XP-B'),
        'Mở Cây Thăng Vị và chọn Chấn Vương (TV1-B).',
        'Chấn Vương dùng bộ chiêu của nhánh B, còn 0 Lực và giữ số Ấn.',
      ),
    },
    {
      title: 'Vương Uy của nhánh',
      example: {
        p: ['XP-V', 'XP-K', 'LT-H', 'LT-C'],
        pos: [1, 1, 2, 0, 1, 1, 3, 0],
        force: { 0: 3, 2: 2, 3: 2 },
        lead: [
          use('XP-V:4', 4, 5),
          pass,
          use('LT-H:2', 0),
          allow,
          pass,
          use('LT-C:2', 0),
          allow,
          pass,
        ],
      },
      ...step(
        promote('XP-B'),
        'Bá Vương đã dùng Vạn mã. Chọn lên Chấn Vương để đổi bộ chiêu.',
        'Chấn Vương nhận quyền Vương Uy của nhánh. Cần tích lại 3 Lực để khai.',
      ),
    },
    {
      title: 'Thoái Vị · Còn VU',
      example: { ...chargedKingAtEdge, start: 'move' },
      ...step(
        push(0, 1),
        'Liệp Vương ở mép, còn 1 Ấn và 3 Lực. Thử +1 Rơi.',
        'Hộ Giá dùng Ấn cuối. Bá Vương về gốc, giữ 3 Lực và quyền VU chưa dùng.',
      ),
    },
    {
      title: 'Đổi nhánh sau Thoái Vị',
      ...step(
        promote('XP-B'),
        'Vua về gốc vẫn đủ 3 Lực và đúng thế. Chọn nhánh Chấn Vương.',
        'Bá Vương lên nhánh B ngay trong lượt. Lực về 0, Vua vẫn ở gốc.',
      ),
    },
    {
      title: 'Thoái Vị · Đã dùng VU',
      example: { ...spentKingAtEdge, lead: [...spentKingAtEdge.lead, pass] },
      ...step(
        push(0, 1),
        'Chấn Vương đã dùng VU rồi nạp lại 3 Lực. Đẩy Vua qua mép.',
        'Bá Vương giữ 3 Lực và dấu đã dùng. Vạn mã vẫn khóa sau Hộ Giá.',
      ),
    },
    {
      title: 'Thoái Vị do chiêu',
      example: enemyAtEdge,
      ...step(
        use('XP-V:0', 4),
        'Dùng Xé hàng đẩy Liệp Vương của Q vượt mép khi Q còn 1 Ấn.',
        'Q dùng Hộ Giá. Vua về TV0, vẫn lộ và giữ 2 Lực.',
      ),
    },
    {
      title: 'Quy Nguyên Vua TV1',
      example: spentKingAtEdge,
      ...step(
        action('reset', 0),
        'Chấn Vương ở ô 4 với 3 Lực. Thử Quy Nguyên bằng Ấn cuối.',
        'Bá Vương về gốc, ẩn lại và còn 0 Lực. Vương Lệnh và Vương Uy được cấp lại.',
      ),
    },
    {
      title: 'Hết Ấn trước khi rơi',
      example: { ...enemyAtEdge, start: 'move', cmd: 4, seals: [3, 0] },
      ...step(
        push(4, 1),
        'Liệp Vương của Q ở mép với 0 Ấn. Thử +1 Rơi.',
        'Q đã hết Ấn trước khi rơi. Vua bị trục xuất và P thắng.',
      ),
    },
  ],
}
