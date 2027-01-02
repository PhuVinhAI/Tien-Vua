import { action, allow, block, doStep as step, pass, push, use, type Lesson } from './course'

const freeL1 = { p: 'LT', cmd: 5, pos: [0, 0, 0, 0, 1, 4], force: { 0: 1 } }
const flag = { p: ['XP-V', 'HB1-CK', 'LT-H', 'XP-T'], pos: [0, 2, 2, 0, 0, 2, 1] }
const guard = { p: ['LT-V', 'HB1-HV', 'LT-H', 'XP-T'], pos: [2, 2, 3, 2, 0, 2, 1, 0] }
const general = { p: ['LH-V', 'HB1-HV', 'LT-H', 'XP-T'], pos: [3, 3, 3, 5, 3, 3, 3, 0] }
const supply = use('HB1-HV:1', 0)
const routes = use('LH-V:3', 2)

export const forceLesson: Lesson = {
  id: 'mat-dich',
  version: 4,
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
      example: guard,
      ...step(
        use('LT-H:0', 1),
        'Hộ vệ có 0 Lực. Dùng Chấm son lên Hộ vệ trong cặp ngang.',
        'Đèn đầu của Hộ vệ sáng. Chuyền khiên đã đủ Lực để khai.',
      ),
    },
    {
      title: 'Khai L1',
      ...step(
        supply,
        'Hộ vệ có 1 Lực. Dùng Chuyền khiên cho Vua Gương cùng hàng.',
        'Hộ vệ trả 1 Lực, đèn đầu tắt. L1 đã dùng trong lượt này.',
      ),
    },
    {
      title: 'Hồi L1',
      ...step(
        use('XP-T94:0', 1),
        'Dùng Tiếp Sức của Thám mã cấp lại 1 Lực cho Hộ vệ đang ở ngay sau Họa sư.',
        'Đèn đầu của Hộ vệ sáng lại. Chuyền khiên hồi ngay trong lượt.',
      ),
    },
    {
      title: 'Khai lại L1',
      ...step(
        supply,
        'Dùng Chuyền khiên lần hai cho Vua Gương.',
        'Hộ vệ chuyển thêm 1 Lực và đèn đầu lại tắt.',
      ),
    },
    {
      title: 'L1 · Phí 0 Lực',
      example: freeL1,
      ...step(
        use('LT-V:1', 0),
        'Vua Gương có 1 Lực. Dùng Canh gương để đặt Vua vào cặp Vàng.',
        'Vua giữ 1 Lực. Canh gương vẫn được tính là đã dùng L1.',
      ),
    },
    {
      title: 'Bật đèn thứ hai',
      example: { ...flag, force: { 1: 1, 5: 1, 6: 1 } },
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
      example: { ...general, force: { 0: 2, 1: 1, 3: 1 } },
      ...step(
        use('LT-H:0', 0),
        'Giật Luồng còn thiếu 1 Lực. Dùng Chấm son lên Hải Lưu Vương.',
        'Hải Lưu Vương đủ 3 Lực. Đèn thứ ba sáng và Giật Luồng có thể khai.',
      ),
    },
    {
      title: 'Khai L3',
      ...step(
        routes,
        'Dùng Giật Luồng qua cầu Họa sư.',
        'Vua trả 2 Lực. Họa sư lùi một ô, địch đối diện rơi. Vua còn 1 Lực.',
      ),
    },
    {
      title: 'Cấp lại đèn thứ hai',
      ...step(
        supply,
        'Dùng Chuyền khiên để cấp 1 Lực cho Vua cùng hàng.',
        'Vua có 2 Lực. Đèn thứ ba vẫn tắt.',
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
        action('gift', 0),
        'Trao 1 Lực thưởng cho Hải Lưu Vương đang có 2 Lực.',
        'Đèn thứ ba của Vua sáng lại. Giật Luồng hồi ngay trong lượt.',
      ),
    },
    {
      title: 'Khai lại L3',
      ...step(
        use('LH-V:3', 1),
        'Dùng lại Giật Luồng qua cầu của Hộ vệ.',
        'Hộ vệ lùi một ô và địch đối diện rơi. Hải Lưu Vương còn 1 Lực.',
      ),
    },
    {
      title: 'Chiêu bị chặn',
      example: { ...general, force: { 0: 3 } },
      ...step(
        routes,
        'Thử Giật Luồng lần nữa. Lần này Q sẽ Kháng Chỉ.',
        'Cả hai quân giữ ô. Hải Lưu Vương trả 2 Lực và đã dùng L3.',
        block,
      ),
    },
    {
      title: 'Trao Lực cho quân ở Vực',
      example: {
        ...general,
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
      example: { ...freeL1, lead: [use('LT-V:1', 0), allow, pass, pass, push(5, 1), pass] },
      ...step(
        pass,
        'Vua Gương đã dùng L1 trước cú chính. Chọn Sang lượt ở Vực.',
        'Lượt Q bắt đầu. Hai phe xóa dấu đã dùng, Vua Gương giữ 1 Lực.',
      ),
    },
  ],
}
