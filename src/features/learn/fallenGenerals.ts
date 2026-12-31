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
  pos: [0, 0, 0, 5, 0, 2, 2, 0],
  force: { 0: 2, 3: 3 },
}
const fall = push(3, 1)
const verdict = use('LT-P:3', 5, 6)

export const fallenGenerals: Lesson = {
  id: 'vuc',
  version: 2,
  name: 'Tướng rơi, Vực và Trục xuất',
  objective: 'Thử chiêu Rơi, chiêu Vực, Tiễn tướng, Trao Lực và Quy Nguyên tướng.',
  overview: [
    'Tướng vượt mép thì lộ, vào Vực và giữ nguyên Lực. Khi cú chính làm một tướng rơi, chủ tướng mở đợt chiêu sau cú chính.',
    'Chiêu Rơi chỉ mở trong đợt vừa rơi. Tướng cần đủ Lực cả lúc rơi lẫn lúc khai. Chiêu Vực còn dùng được ở đợt sau nếu tướng vẫn ở Vực, đúng điều kiện và đến quyền. Tướng tự trục xuất làm phí khi khai chiêu Vực, kể cả khi chiêu bị chặn.',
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
      title: 'Khai chiêu Vực',
      example: verdictInChasm,
      ...step(
        verdict,
        'Phán quan đã ở Vực từ trước. Dùng Đại án lên hai địch ở ô 2.',
        'Phán quan tự trục xuất khi khai Đại án. Hai địch ở ô 2 bị đẩy tới mép 4.',
      ),
    },
    {
      title: 'Trao Lực sau chiêu Vực',
      ...step(
        action('gift', 0),
        'Đại án đã giải quyết xong. Trao 1 Lực thưởng cho Vua Gương.',
        'Vua Gương có 3 Lực. Phán quan ở khu Trục xuất với 0 Lực.',
      ),
    },
    {
      title: 'Chiêu Vực bị chặn',
      example: verdictInChasm,
      ...step(
        verdict,
        'Thử lại Đại án vào hàng 2. Lần này Q dùng Kháng Chỉ.',
        'Hai địch giữ ô 2. Phán quan đã trả phí trục xuất, P vẫn có 1 Lực thưởng.',
        block,
      ),
    },
    {
      title: 'Trao Lực sau khi bị chặn',
      ...step(
        action('gift', 0),
        'Trao 1 Lực thưởng cho Vua Gương sau Kháng Chỉ.',
        'Vua Gương có 3 Lực, Phán quan vẫn ở khu Trục xuất.',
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
