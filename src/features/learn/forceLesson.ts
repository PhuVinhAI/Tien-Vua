import { action, allow, block, doStep as step, pass, push, use, type Lesson } from './course'

const freeL1 = { cmd: 5, pos: [0, 0, 0, 0, 1, 4], force: { 0: 1 } }
const flag = { p: ['XP-V', 'HB1-CK', 'LT-H', 'XP-T'], pos: [0, 2, 2, 0, 0, 2, 1] }
const painter = { p: ['LT-V', 'LT-C', 'LT-H', 'XP-T'], pos: [0, 0, 1] }

export const forceLesson: Lesson = {
  id: 'mat-dich',
  version: 2,
  name: 'Lực và hồi chiêu',
  objective: 'Đọc ba đèn Lực, khai L1–L3 và bật lại đúng đèn để hồi chiêu.',
  overview: [
    'Mỗi quân có từ 0 đến 3 Lực. Mỗi đèn sáng là 1 Lực. Đèn bật từ trái sang phải và tắt từ phải sang trái. L1, L2, L3 cần tối thiểu 1, 2, 3 Lực và đúng điều kiện trên thẻ.',
    'Trả đúng phí ghi trên thẻ. Chiêu được đánh dấu đã dùng ngay khi khai, kể cả phí 0 hoặc khi bị chặn. Bị chặn vẫn mất phí.',
    'Khi đến quyền trong lượt mình, có thể Tiễn tướng nhà đang ở Vực. Trao 1 Lực thưởng cho một quân nhà còn dưới 3 Lực, trên cầu hoặc trong Vực.',
    'Trong cùng lượt, chiêu hồi khi chính đèn tương ứng tắt rồi sáng lại. Trả phí hoặc bị rút Lực đều có thể làm đèn tắt. Nếu nhiều đèn cùng sáng lại, xét từng đèn. Nhận thêm ở 3 Lực giữ nguyên cả ba đèn.',
    'Hồi chiêu xóa dấu đã dùng. Muốn khai lại vẫn cần đúng quyền, thế và đích. Qua cú chính, dấu đã dùng giữ nguyên. Sang lượt, cả hai phe xóa dấu L1–L3 và giữ Lực hiện có.',
  ],
  setup: {},
  steps: [
    {
      title: 'Đọc đèn Lực',
      example: { pos: [0, 0, 1, 0, 0, 0, 1] },
      ...step(
        use('XP-G:0', 6),
        'Giáo úy có 0 Lực. Mở thẻ xem L1–L3 rồi khai So giáo.',
        'So giáo cho Giáo úy 1 Lực. Đèn đầu sáng và Móc giáp đủ Lực để khai.',
      ),
    },
    {
      title: 'Khai L1',
      ...step(
        use('XP-G:1', 6),
        'Giáo úy có 1 Lực. Khai Móc giáp vào quân đối diện.',
        'Móc giáp trả 1 Lực, đèn đầu tắt. L1 đã dùng trong lượt này.',
      ),
    },
    {
      title: 'Hồi L1',
      ...step(
        use('XP-T:0', 2),
        'Dùng Dẫn quân của Thám mã để cho Giáo úy lại 1 Lực.',
        'Đèn đầu của Giáo úy sáng lại. Móc giáp hồi ngay trong lượt.',
      ),
    },
    {
      title: 'Khai lại L1',
      ...step(
        use('XP-G:1', 6),
        'Khai lại Móc giáp trên cùng quân đối diện.',
        'Giáo úy dùng Móc giáp lần hai trong cùng lượt và trả thêm 1 Lực.',
      ),
    },
    {
      title: 'L1 · Phí 0 Lực',
      example: freeL1,
      ...step(
        use('XP-V:1', 4),
        'Bá Vương đủ 1 Lực. Thử Chọc thủng miễn phí lên Q · Vàng.',
        'Bá Vương giữ 1 Lực. Chọc thủng vẫn được tính là đã dùng L1.',
      ),
    },
    {
      title: 'Bật đèn thứ hai',
      example: { ...flag, pos: [0, 1, 2, 0, 0, 2, 1], force: { 1: 1, 5: 1, 6: 1 } },
      ...step(
        use('LT-H:0', 1),
        'Chưởng kỳ còn thiếu đèn thứ hai. Dùng Chấm son lên Chưởng kỳ.',
        'Chưởng kỳ có 2 Lực và đứng trên ô Hồng. Đoạt kỳ đã đủ Lực để khai.',
      ),
    },
    {
      title: 'Khai và hồi L2',
      ...step(
        use('HB1-CK:2', 5),
        'Chưởng kỳ có 2 Lực. Dùng Đoạt kỳ phí 1 Lực lên Q · Xanh nhạt.',
        'Đoạt kỳ trả rồi cướp lại 1 Lực. Đèn thứ hai bật lại và hồi ngay L2.',
      ),
    },
    {
      title: 'Khai lại L2',
      ...step(
        use('HB1-CK:2', 6),
        'Khai lại Đoạt kỳ lên Q · Xanh dương còn Lực trên ô Hồng.',
        'L2 hồi lần nữa. Lần khai kế vẫn cần địch có Lực trên ô cùng màu.',
      ),
    },
    {
      title: 'Đèn thứ hai còn sáng',
      example: { ...flag, force: { 1: 3, 5: 1, 6: 1 } },
      ...step(
        use('HB1-CK:2', 5),
        'Lần này Chưởng kỳ có 3 Lực. Vẫn dùng Đoạt kỳ lên Q · Xanh nhạt.',
        'Lực đi 3 → 2 → 3. Đèn thứ hai luôn sáng nên L2 chưa hồi.',
        allow,
        pass,
      ),
    },
    {
      title: 'Bật đèn thứ ba',
      example: { ...painter, pos: [0, 0, 1, 5], force: { 1: 2, 3: 1 } },
      ...step(
        use('LT-H:0', 1),
        'Bắc nhịp còn thiếu 1 Lực. Dùng Chấm son lên Người vẽ cầu.',
        'Người vẽ cầu đạt 3 Lực. Đèn thứ ba sáng và Bắc nhịp đủ Lực để khai.',
      ),
    },
    {
      title: 'Khai L3',
      ...step(
        use('LT-C:3', 5),
        'Dùng Bắc nhịp lên riêng Q · Xanh nhạt rồi xác nhận.',
        'Bắc nhịp cần 3 Lực, trả 1. Người vẽ cầu còn 2 Lực và đèn ba tắt.',
      ),
    },
    {
      title: 'Tiễn tướng từ Vực',
      ...step(
        action('banish', 3),
        'Chạm Thám mã đang ở Vực rồi chọn Tiễn tướng.',
        'Thám mã bị trục xuất và mất Lực. P được chọn một quân nhà nhận 1 Lực.',
      ),
    },
    {
      title: 'Trao Lực để hồi L3',
      ...step(
        action('gift', 1),
        'Trao 1 Lực thưởng cho Người vẽ cầu đang có 2 Lực.',
        'Đèn thứ ba của Người vẽ cầu sáng lại. Bắc nhịp hồi ngay trong lượt.',
      ),
    },
    {
      title: 'Khai lại L3',
      ...step(
        use('LT-C:3', 6),
        'Khai lại Bắc nhịp lên riêng Q · Xanh dương.',
        'Bắc nhịp dùng được lần hai trong lượt và trả thêm 1 Lực.',
      ),
    },
    {
      title: 'Chiêu bị chặn',
      example: { ...painter, force: { 1: 3 } },
      ...step(
        use('LT-C:3', 5),
        'Thử Bắc nhịp lên Q · Xanh nhạt. Lần này Q sẽ Kháng Chỉ.',
        'Đích giữ ô cũ. Người vẽ cầu vẫn mất 1 Lực và đã dùng L3.',
        block,
      ),
    },
    {
      title: 'Trao Lực cho quân ở Vực',
      example: {
        ...painter,
        pos: [0, 0, 5, 5],
        force: { 0: 3, 1: 3, 2: 2, 3: 1 },
        lead: [action('banish', 3)],
      },
      ...step(
        action('gift', 2),
        'Thám mã vừa được tiễn. Trao 1 Lực cho Họa sư còn ở Vực.',
        'Họa sư nhận 1 Lực, đủ ba đèn và vẫn ở Vực.',
      ),
    },
    {
      title: 'Hồi khi sang lượt',
      example: { ...freeL1, lead: [use('XP-V:1', 4), allow, pass, pass, push(5, 1), pass] },
      ...step(
        pass,
        'Bá Vương đã dùng L1 từ trước cú chính. Chọn Sang lượt ở Vực.',
        'Lượt Q bắt đầu. Hai phe xóa dấu đã dùng, Bá Vương giữ 1 Lực.',
      ),
    },
  ],
}
