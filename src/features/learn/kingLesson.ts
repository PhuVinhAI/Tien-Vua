import {
  action,
  allow,
  block,
  doStep as step,
  pass,
  push,
  retreat,
  use,
  type Example,
  type Lesson,
} from './course'

const order = use('XP-V94:0', 3)
const incomingOrder: Example = {
  p: ['TC-V', 'TS-H', 'TC-C', 'TC-S'],
  q: ['HT-N', 'HT-V', 'HT-L', 'HT-H'],
  who: 1,
  pos: [4, 3, 0, 0, 1],
  shown: [4],
  lead: [use('HT-V:0', 4)],
}
const incomingPush: Example = {
  ...incomingOrder,
  q: ['LH-T3', 'LH-V', 'LH-T1', 'LH-T2'],
  force: { 4: 1 },
  lead: [use('LH-T3:1', 0)],
}
const raise = use('LT-V:4', 1, 0)
const paint = use('LT-H:2', 0)
const banish = action('banish', 3)
const gift = action('gift', 0)
const reset = action('reset', 0)
const mirrors: Example = {
  p: 'LT',
  q: 'TC',
  pos: [2, 2, 3, 5, 2, 2, 3, 0],
  force: { 0: 3, 2: 2 },
}

export const kingLesson: Lesson = {
  id: 'ho-gia',
  version: 5,
  name: 'Vương Lệnh và Vương Uy',
  objective: 'Tập ra lệnh khi Vua còn ẩn và khai Vương Uy khi đủ 3 Lực, đúng thế.',
  overview: [
    'Vương Lệnh (VL) của Vua gốc còn ẩn trên cầu dùng được khi đến quyền trong lượt mình. Trước và sau cú chính dùng chung một lần ra lệnh. Vương Lệnh miễn phí, công bố tên và đích, giữ kín màu Vua và giữ lệnh đẩy chính.',
    'Đối thủ có thể Kháng Chỉ hoặc dùng chiêu Chặn phù hợp với Vương Lệnh. Lượt ra lệnh vẫn tính đã dùng khi bị chặn. Quy Nguyên chính Vua mở lại Vương Lệnh ngay trong lượt.',
    'Vương Uy (VU) cần Vua trên cầu, đủ 3 Lực và đúng thế ghi trên thẻ. Khai làm Vua lộ và trả 3 Lực. Chỉ chiêu ghi rõ khắc chế Vương Uy mới chặn được.',
    'Sang lượt hoặc nạp lại Lực vẫn giữ dấu đã dùng Vương Uy. Quy Nguyên chính Vua tốn 1 Ấn, cấp lại quyền Vương Uy gốc và đưa Vua về 0 Lực.',
  ],
  setup: {},
  steps: [
    {
      title: 'Ra Vương Lệnh',
      example: { seals: [0, 3] },
      ...step(
        order,
        'Bá Vương chỉ huy khi còn ẩn. Dùng Điều Quân lên Thám mã ở P · Hồng.',
        'Thám mã tiến tới ô 1. Bá Vương giữ kín màu cầu và lệnh đẩy chính giữ nguyên.',
      ),
    },
    {
      title: 'Vua tự nhận lệnh',
      example: { p: 'TC', pos: [2, 2] },
      ...step(
        retreat(0),
        'Dùng Rút Về Cửa để Nhân Vương lùi từ ô 2 về ô 1.',
        'Nhân Vương vẫn ẩn. Đối thủ thấy lệnh và cầu được chọn.',
      ),
    },
    {
      title: 'Kháng Chỉ Vương Lệnh',
      example: incomingOrder,
      ...step(
        block,
        'Dẫn Triều sắp đưa Mỏ neo lên ô 2 và nạp Lực. Dùng Kháng Chỉ để chặn.',
        'P trả 1 Ấn. Triều Vương vẫn ẩn và Q đã dùng quyền ra lệnh.',
      ),
    },
    {
      title: 'Chặn bằng chiêu',
      example: incomingPush,
      ...step(
        use('TS-H:0', 0),
        'Dùng Che cờ của Kỳ vệ đứng trên ô cùng màu để chặn Sào Bờ.',
        'P giữ đủ 3 Ấn. Kỳ vệ lộ khi chặn.',
      ),
    },
    {
      title: 'Qua cú chính',
      example: { lead: [order, block, pass, pass, push(1, 1)] },
      ...step(
        action('reset', 1),
        'Điều Quân đã bị chặn trước cú chính. Bây giờ thử Quy Nguyên Kỵ binh.',
        'Kỵ binh về gốc. Dấu đã dùng Vương Lệnh của Bá Vương vẫn còn.',
      ),
    },
    {
      title: 'Quy Nguyên Vua',
      ...step(reset, 'Quy Nguyên chính Bá Vương.', 'Vua về gốc, ẩn, còn 0 Lực. Điều Quân mở lại.'),
    },
    {
      title: 'Ra lệnh lần nữa',
      ...step(
        order,
        'Dùng lại Điều Quân lên Thám mã.',
        'Thám mã tiến 1 ô. Lệnh đẩy chính giữ nguyên.',
      ),
    },
    {
      title: 'Vương Uy cần 3 Lực',
      example: { ...mirrors, force: { 0: 2, 2: 2 } },
      ...step(
        use('LT-H:0', 0),
        'Dùng Chấm son để cấp thêm 1 Lực cho Vua Gương trong cặp ngang.',
        'Vua Gương đủ 3 Lực. Hai cặp Vàng và Xanh nhạt ở hàng 2 đủ thế dùng Nâng trận.',
      ),
    },
    {
      title: 'Vương Uy cần đúng thế',
      example: { ...mirrors, pos: [2, 1, 3, 5, 2, 2, 3, 0] },
      ...step(
        use('LT-C:0', 1),
        'Vua đủ 3 Lực. Dùng Kẻ vạch đưa Người vẽ cầu vào hàng gương.',
        'Có hai cặp ở ô 2. Nâng trận có thể dùng lên hai cầu đó.',
      ),
    },
    {
      title: 'Khai Vương Uy',
      ...step(
        raise,
        'Dùng Nâng trận. Chọn Người vẽ cầu trước và Vua Gương sau.',
        'Hai cặp tiến lên ô 3 và Người vẽ cầu nhận thêm 1 Lực. Vua lộ và trả 3 Lực.',
      ),
    },
    {
      title: 'Lấy lại quyền Vương Uy',
      example: { ...mirrors, lead: [raise, pass, paint, allow, pass, banish, gift, pass] },
      ...step(
        reset,
        'Vua đã nạp đủ 3 Lực nhưng Nâng trận vẫn khóa. Chọn Quy Nguyên Vua.',
        'Vua về gốc với 0 Lực và được cấp lại quyền Vương Uy.',
      ),
    },
    {
      title: 'Tích lại 2 Lực',
      example: { ...mirrors, lead: [raise, pass, reset, pass, use('LT-C:0', 0), allow, pass] },
      ...step(
        paint,
        'Kẻ vạch đã đưa Vua trở lại hàng 3. Dùng Vẽ lại để nạp 2 Lực.',
        'Vua có lại 2 Lực. Nâng trận cần thêm đèn thứ ba.',
      ),
    },
    {
      title: 'Bật đèn thứ ba',
      ...step(
        banish,
        'Tiễn Phán quan ở Vực để nhận 1 Lực thưởng.',
        'Đến quyền chọn quân nhận Lực thưởng.',
      ),
    },
    {
      title: 'Trao Lực thưởng để khai lại',
      ...step(
        gift,
        'Trao Lực thưởng cho Vua Gương.',
        'Vua đủ 3 Lực và hai cặp còn ở hàng 3. Nâng trận đã mở lại.',
        pass,
      ),
    },
    {
      title: 'Khai lại Vương Uy',
      ...step(
        raise,
        'Dùng Nâng trận lần hai với cặp Xanh nhạt và Vàng ở hàng 3.',
        'Hai cặp tiến đến mép 4. Vua Gương lộ và dùng 3 Lực, Người vẽ cầu nhận thêm 1 Lực.',
      ),
    },
  ],
}
