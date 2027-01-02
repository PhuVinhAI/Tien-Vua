import { action, block, doStep as step, pass, push, use, type Example, type Lesson } from './course'

const letterAtEdge: Example = {
  p: 'TC',
  start: 'move',
  cmd: 3,
  pos: [0, 1, 3, 4],
  force: { 3: 3 },
}
const verdictInChasm: Example = {
  p: 'LT',
  q: 'XP',
  start: 'move',
  cmd: 2,
  pos: [0, 1, 4, 5, 0, 2, 2, 0],
  force: { 0: 2, 1: 3, 2: 1, 3: 1 },
  lead: [push(2, 1)],
}
const fall = push(3, 1)
const rescue = use('LT-C:3', 2)

export const fallenGenerals: Lesson = {
  id: 'vuc',
  version: 3,
  name: 'Tướng rơi, Vực và Trục xuất',
  objective: 'Thử chiêu Rơi, kéo tướng khỏi Vực, Tiễn tướng, Trao Lực và Quy Nguyên.',
  overview: [
    'Tướng vượt mép thì lộ, vào Vực và giữ nguyên Lực. Khi cú chính làm một tướng rơi, chủ tướng mở đợt chiêu sau cú chính.',
    'Chiêu Rơi chỉ mở trong đợt vừa rơi. Tướng cần đủ Lực cả lúc rơi lẫn lúc khai. Bắc nhịp có thể kéo đồng đội vừa rơi trong đợt về ô 2, giữ Lực và thân phận đã lộ.',
    'Trong lượt mình, có thể Tiễn tướng đang ở Vực để trao 1 Lực nếu còn quân nhận được. Khi một tướng bị trục xuất, nó mất Lực và phe của nó được chọn một quân nhà còn trên cầu hoặc ở Vực, dưới 3 Lực, để nhận thưởng.',
    'Quy Nguyên tốn 1 Ấn và đưa tướng từ Vực hoặc Trục xuất về gốc, ẩn lại với 0 Lực. Quân khác giữ Lực thưởng đã nhận.',
  ],
  setup: {},
  steps: [
    {
      title: 'Tướng rơi vào Vực',
      example: letterAtEdge,
      ...step(
        fall,
        'Sứ thần ở mép 4 với 3 Lực. Chọn +1 Rơi.',
        'Sứ thần lộ và giữ 3 Lực trong Vực. P mở đợt sau cú chính vì là chủ tướng.',
      ),
    },
    {
      title: 'Dùng chiêu Rơi',
      ...step(
        use('TC-S:3', 1, 2),
        'Chạm Sứ thần trong Vực. Dùng Thư cuối lên Lính gác và Cung thủ.',
        'Lính gác lên ô 3, Cung thủ về gốc. Sứ thần vẫn ở Vực và giữ 3 Lực.',
      ),
    },
    {
      title: 'Quy Nguyên từ Vực',
      ...step(
        action('reset', 3),
        'Dùng Quy Nguyên cho Sứ thần khi tướng còn ở Vực.',
        'P trả 1 Ấn. Sứ thần về gốc, ẩn lại với 0 Lực.',
      ),
    },
    {
      title: 'Hết cơ hội Rơi',
      example: { ...letterAtEdge, lead: [fall] },
      ...step(
        pass,
        'Thử lại khi Sứ thần vừa rơi. Nhường để khép đợt thay vì dùng Thư cuối.',
        'Sứ thần vẫn ở Vực với 3 Lực. Đợt vừa rơi đã khép nên Thư cuối hết cơ hội.',
        pass,
      ),
    },
    {
      title: 'Kéo Tướng khỏi Vực',
      example: verdictInChasm,
      ...step(
        rescue,
        'Họa sư vừa rơi. Dùng Bắc nhịp của Người vẽ cầu để kéo Họa sư lên.',
        'Họa sư về ô 2 và giữ 1 Lực. Phán quan đã ở Vực từ trước nên chưa được kéo bằng chiêu này.',
      ),
    },
    {
      title: 'Tiễn Tướng đã ở Vực từ trước',
      ...step(
        action('banish', 3),
        'Chọn Phán quan đang ở Vực rồi Tiễn tướng.',
        'Phán quan bị trục xuất và mất Lực. P được chọn một quân nhận Lực thưởng.',
      ),
    },
    {
      title: 'Trao Lực sau Tiễn tướng',
      ...step(
        action('gift', 0),
        'Trao 1 Lực thưởng cho Vua Gương.',
        'Vua Gương có 3 Lực và Phán quan còn ở khu Trục xuất.',
      ),
    },
    {
      title: 'Bắc nhịp bị chặn',
      example: verdictInChasm,
      ...step(
        rescue,
        'Dùng Bắc nhịp để cứu Họa sư. Lần này Q dùng Kháng Chỉ.',
        'Họa sư vẫn ở Vực. Người vẽ cầu đã trả 2 Lực.',
        block,
      ),
    },
    {
      title: 'Tiễn tướng chủ động',
      example: { pos: [0, 0, 5], cmd: 2, force: { 2: 1 } },
      ...step(
        action('banish', 2),
        'Chạm Giáo úy trong Vực và chọn Tiễn tướng.',
        'Giáo úy sang khu Trục xuất và mất 1 Lực đang có. P được trao 1 Lực thưởng.',
      ),
    },
    {
      title: 'Trao Lực sau Tiễn tướng',
      ...step(
        action('gift', 1),
        'Trao 1 Lực thưởng cho Kỵ binh ở cầu Xanh nhạt.',
        'Kỵ binh sáng đèn đầu. Giáo úy vẫn ở khu Trục xuất.',
      ),
    },
    {
      title: 'Quy Nguyên từ Trục xuất',
      ...step(
        action('reset', 2),
        'Dùng Quy Nguyên cho Giáo úy đã trục xuất.',
        'P trả 1 Ấn. Giáo úy về gốc, ẩn với 0 Lực. Kỵ binh giữ 1 Lực đã nhận.',
      ),
    },
  ],
}
