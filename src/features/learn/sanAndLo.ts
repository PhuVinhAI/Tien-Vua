import { allow, block, doStep as step, pass, push, retreat, use, type Lesson } from './course'

export const sanAndLo: Lesson = {
  id: 'mau-lenh',
  version: 5,
  name: 'Chiêu Sân và Lộ',
  objective: 'Tập L0 của Tướng có Sân, có Lộ hoặc có cả hai. Xem lúc chiêu mở và hết cơ hội.',
  overview: [
    'Sân và Lộ đều cần 0 Lực và phí 0. Sân làm tướng đang ẩn trên cầu lộ ngay khi khai. Sân chủ động dùng trong lượt mình. Sân · Ứng theo sự kiện và Sân · Chặn theo chiêu đang chờ đáp, kể cả trong lượt địch.',
    'Lộ mở khi tướng vừa lộ trên cầu do bị ép lộ hoặc do khai Sân hay L1–L3. Tướng được khai Lộ một lần khi đến quyền trong cùng đợt. Lộ là một nước riêng và có lượt đáp riêng.',
    'Dùng Lộ, khép đợt, rời cầu hoặc Quy Nguyên đều làm hết cơ hội Lộ hiện tại. Sau Quy Nguyên, tướng cần một lần lộ trên cầu mới để mở Lộ lại.',
  ],
  setup: { p: 'LT', q: 'XP', pos: [0, 0, 2, 0, 2, 0, 0, 0] },
  steps: [
    {
      title: 'Sân · Chủ động',
      example: { pos: [2, 0, 2, 0, 2, 0, 2, 0] },
      ...step(
        use('LT-H:0', 0),
        'Họa sư chỉ có Sân ở L0. Khi còn ẩn, dùng Chấm son lên Vua Gương.',
        'Họa sư lộ khi khai Sân. Họa sư và Vua Gương mỗi quân nhận 1 Lực vì đang giữ hai cặp cùng hàng.',
      ),
    },
    {
      title: 'Sân · Ứng',
      example: { p: 'LH', who: 1, start: 'move', cmd: 0, pos: [], lead: [push(0, 1), pass] },
      ...step(
        use('LH-T1:0', 0),
        'Q vừa đẩy Hải Lưu Vương từ gốc lên ô 1. Khi P đến quyền, dùng Thả Phao.',
        'Phao Tiêu lộ. Hải Lưu Vương giữ ô 1 và nhận 1 Lực.',
      ),
    },
    {
      title: 'Sân · Chặn',
      example: {
        p: ['TC-V', 'TS-H', 'TC-C', 'TC-S'],
        q: ['LH-T3', 'LH-V', 'LH-T1', 'LH-T2'],
        who: 1,
        pos: [4, 3, 0, 0, 1],
        shown: [4],
        force: { 4: 1 },
        lead: [use('LH-T3:1', 0)],
      },
      ...step(
        use('TS-H:0', 0),
        'Q sắp đẩy Vua đang ở mép. Dùng Che cờ của Kỳ vệ đứng trên ô cùng màu.',
        'Kỳ vệ lộ. Đòn bị chặn, P giữ đủ 3 Ấn.',
      ),
    },
    {
      title: 'Ép lộ Phán quan',
      example: {
        q: 'TC',
        who: 1,
        pos: [0, 2, 0, 2, 0, 2, 1, 2],
        force: { 6: 1 },
        lead: [retreat(7), allow, pass, use('TC-C:1', 7)],
      },
      ...step(
        allow,
        'Phán quan chỉ có Lộ ở L0. Bấm Cho qua để Ngắm Qua Khe ép Phán quan lộ.',
        'Phán quan vừa bị ép lộ trên cầu. Xử án mở ngay ở 0 Lực.',
      ),
    },
    {
      title: 'Lộ · Xử án',
      ...step(
        use('LT-P:0', 5),
        'Dùng Xử án lên Q · Xanh nhạt, đang cùng ô 2 với Người vẽ cầu đối diện.',
        'Q · Xanh nhạt lộ. Phán quan nhận 1 Lực và đã dùng cơ hội Lộ.',
      ),
    },
    {
      title: 'Sân + Lộ · Kẻ vạch',
      example: {},
      ...step(
        use('LT-C:0', 0),
        'Người vẽ cầu còn ẩn. Dùng Kẻ vạch đặt Vua Gương vào ô 2.',
        'Kẻ vạch làm Người vẽ cầu lộ và nhận 1 Lực. Tô nét đã mở.',
      ),
    },
    {
      title: 'Sân + Lộ · Tô nét',
      ...step(
        use('LT-C:0L', 6),
        'Khi Q nhường, dùng Tô nét đặt Q · Xanh dương vào ô 2.',
        'Tô nét đặt địch vào ô 2 và giữ nguyên 1 Lực của Người vẽ cầu.',
      ),
    },
    {
      title: 'Sân bị chặn',
      example: {},
      ...step(
        use('LT-C:0', 0),
        'Dùng Kẻ vạch lên Vua Gương. Lần này Q sẽ Kháng Chỉ.',
        'Vua giữ ô cũ. Người vẽ cầu vẫn lộ và có thể dùng Tô nét ở 0 Lực.',
        block,
      ),
    },
    {
      title: 'Lộ bị chặn riêng',
      ...step(
        use('LT-C:0L', 6),
        'Dùng Tô nét lên Q · Xanh dương dù Kẻ vạch đã bị chặn.',
        'Q chặn Tô nét riêng. Địch giữ ô cũ, cơ hội Lộ đã dùng hết.',
        block,
      ),
    },
    {
      title: 'Hết cơ hội Lộ',
      example: { lead: [use('LT-C:0', 0), allow, pass] },
      ...step(
        pass,
        'Tô nét còn mở. Bấm Đẩy chính ở Vực để khép đợt chiêu.',
        'Người vẽ cầu vẫn lộ. Tô nét hết cơ hội khi đợt chiêu khép lại.',
      ),
    },
  ],
}
