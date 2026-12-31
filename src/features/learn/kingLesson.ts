import { action, allow, block, doStep as step, pass, push, use, type Lesson } from './course'

const incomingOrder = {
  p: 'TC',
  q: ['XP-T', 'XP-V', 'XP-G', 'XP-K'],
  who: 1 as const,
  pos: [3],
  lead: [use('XP-V:0', 0)],
}
const twoPairs = {
  p: ['XP-V', 'XP-T', 'LT-H', 'LT-C'],
  q: 'TC',
  pos: [1, 1, 2, 1, 1, 1, 2, 1],
  force: { 0: 3, 2: 2, 3: 2 },
}
const spentPower = [use('XP-V:4', 4, 6), pass]
const resetKing = action('reset', 0)
const addTwoForce = use('LT-H:2', 0)
const addOneForce = use('LT-C:2', 0)

export const kingLesson: Lesson = {
  id: 'ho-gia',
  version: 2,
  name: 'Vương Lệnh và Vương Uy',
  objective: 'Tập ra lệnh khi Vua còn ẩn và khai Vương Uy khi đủ 3 Lực, đúng thế.',
  overview: [
    'Vương Lệnh (VL) của Vua gốc còn ẩn trên cầu dùng được khi đến quyền trong lượt mình. Trước và sau cú chính dùng chung một lần ra lệnh. Vương Lệnh miễn phí, công bố tên và đích, giữ kín màu Vua và giữ lệnh đẩy chính.',
    'Đối thủ có thể Kháng Chỉ hoặc dùng chiêu Chặn phù hợp với Vương Lệnh. Lượt ra lệnh vẫn tính đã dùng khi bị chặn. Quy Nguyên chính Vua mở lại Vương Lệnh ngay trong lượt.',
    'Vương Uy (VU) cần Vua trên cầu, đủ 3 Lực và đúng thế ghi trên thẻ, khi đến quyền trong lượt mình. Khai VU làm Vua lộ và trả 3 Lực. VU thi triển ngay, kể cả khi đối thủ còn Ấn. Chỉ chiêu ghi rõ khắc chế VU mới chặn được.',
    'Mỗi Vua có một quyền VU lúc bắt đầu ván. Sang lượt hoặc nạp lại Lực vẫn giữ dấu đã dùng VU. Quy Nguyên chính Vua tốn 1 Ấn, cấp lại quyền VU gốc và đưa Vua về 0 Lực. Thăng Vị cấp quyền VU của nhánh mới.',
  ],
  setup: {},
  steps: [
    {
      title: 'Ra Vương Lệnh',
      example: { pos: [0, 0, 0, 0, 0, 0, 0, 1], seals: [0, 3] },
      ...step(
        use('XP-V:0', 7),
        'Bá Vương còn ẩn, có 0 Lực và 0 Ấn. Dùng Xé hàng lên Q · Hồng.',
        'Xé hàng đẩy địch 1 ô. Bá Vương vẫn ẩn, lệnh đẩy chính giữ nguyên.',
      ),
    },
    {
      title: 'Vua tự nhận lệnh',
      example: { p: 'TC', pos: [1] },
      ...step(
        use('TC-V:0', 0),
        'Nhân Vương ở ô 1. Dùng Rút quân lên chính Vua để lùi về gốc.',
        'Nhân Vương về gốc và vẫn ẩn. Đối thủ thấy lệnh và cầu được chọn.',
      ),
    },
    {
      title: 'Kháng Chỉ Vương Lệnh',
      example: incomingOrder,
      ...step(
        block,
        'Q vừa dùng Xé hàng vào P · Vàng. Dùng Kháng Chỉ để chặn.',
        'P trả 1 Ấn. Vua Q vẫn ẩn và lượt ra lệnh của Q đã được dùng.',
      ),
    },
    {
      title: 'Chặn bằng chiêu',
      example: incomingOrder,
      ...step(
        use('TC-L:0', 0),
        'Thử dùng Dựng khiên của Lính gác để chặn cùng Vương Lệnh.',
        'Dựng khiên chặn Xé hàng. P giữ đủ 3 Ấn và Lính gác nhận 1 Lực.',
      ),
    },
    {
      title: 'Qua cú chính',
      example: { lead: [use('XP-V:0', 7), block, pass, pass, push(1, 1)] },
      ...step(
        action('reset', 1),
        'Xé hàng đã dùng trước cú chính. Thử Quy Nguyên Kỵ binh.',
        'Kỵ binh về gốc. Dấu đã dùng Vương Lệnh của Bá Vương vẫn còn.',
      ),
    },
    {
      title: 'Quy Nguyên Vua',
      ...step(
        resetKing,
        'Bây giờ Quy Nguyên chính Bá Vương.',
        'Bá Vương về gốc, ẩn và còn 0 Lực. Vương Lệnh mở lại trong lượt.',
      ),
    },
    {
      title: 'Ra lệnh lần nữa',
      ...step(
        use('XP-V:0', 7),
        'Dùng lại Xé hàng lên Q · Hồng sau cú chính.',
        'Xé hàng lần hai có hiệu lực. Bá Vương vẫn ẩn và lệnh đẩy giữ nguyên.',
      ),
    },
    {
      title: 'Vương Uy cần 3 Lực',
      example: { ...twoPairs, pos: [1, 1, 0, 1, 1, 1, 0, 1], force: { 0: 2 } },
      ...step(
        use('LT-H:0', 0),
        'Vạn mã còn thiếu 1 Lực. Dùng Chấm son lên Bá Vương.',
        'Bá Vương đủ 3 Lực. Cặp Xanh nhạt và Hồng còn ngang hàng để khai Vạn mã.',
      ),
    },
    {
      title: 'Vương Uy cần đúng thế',
      example: { ...twoPairs, pos: [1, 0, 0, 0, 1, 1, 2, 0], force: { 0: 3 } },
      ...step(
        use('XP-T:0', 1),
        'Bá Vương đủ 3 Lực. Dùng Dẫn quân đưa Thám mã ngang Q · Xanh nhạt.',
        'Vạn mã mở khi có hai cặp đối diện ngang hàng ngoài gốc.',
      ),
    },
    {
      title: 'Khai Vương Uy',
      ...step(
        use('XP-V:4', 4, 5),
        'Dùng Vạn mã lên Q · Vàng và Q · Xanh nhạt.',
        'Bá Vương lộ và trả 3 Lực. Hai đích bị đẩy ngay dù Q còn Ấn.',
      ),
    },
    {
      title: 'Lấy lại quyền Vương Uy',
      example: {
        ...twoPairs,
        lead: [...spentPower, addTwoForce, allow, pass, addOneForce, allow, pass],
      },
      ...step(
        resetKing,
        'Đã nạp lại 3 Lực nhưng Vạn mã vẫn khóa. Quy Nguyên Bá Vương.',
        'Bá Vương lấy lại quyền Vương Uy gốc. Vua về gốc với 0 Lực.',
      ),
    },
    {
      title: 'Tích lại 2 Lực',
      example: { ...twoPairs, lead: [...spentPower, resetKing, pass] },
      ...step(
        addTwoForce,
        'Sau Quy Nguyên, dùng Vẽ lại của Họa sư để cho Bá Vương 2 Lực.',
        'Bá Vương có lại 2 Lực. Vạn mã cần thêm đèn thứ ba.',
      ),
    },
    {
      title: 'Bật đèn thứ ba',
      ...step(
        addOneForce,
        'Dùng Cầu nối của Người vẽ cầu cho Bá Vương thêm 1 Lực.',
        'Bá Vương đủ 3 Lực. Hai cặp Xanh nhạt và Hồng còn đúng thế khai.',
      ),
    },
    {
      title: 'Khai lại Vương Uy',
      ...step(
        use('XP-V:4', 5, 7),
        'Khai lại Vạn mã vào Q · Xanh nhạt và Q · Hồng.',
        'Quy Nguyên đã cấp lại quyền. Vạn mã lần hai đẩy cả hai đích lên mép.',
      ),
    },
  ],
}
