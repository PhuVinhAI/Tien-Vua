import { allow, doStep as step, pass, retreat, use, type Lesson } from './course'

const supply = use('XP-T94:2', 2)
const repay = use('PB-T1:1', 1)

export const rechargeLoop: Lesson = {
  id: 'hoi-chieu-vo-tan',
  version: 4,
  name: 'Hồi chiêu vô tận?',
  objective: 'Luân chuyển 1 Lực giữa Thám mã và Cờ Giông để hồi chiêu trong cùng đợt.',
  overview: [
    'Luật cho hồi chiêu nhiều lần trong cùng lượt khi đèn tương ứng tắt rồi sáng lại. Chuyền Lực là L2, Cắm Cờ là L1.',
    'Thám mã có 2 Lực, Cờ Giông có 0. Chuyền Lực cho Cờ Giông làm đèn thứ hai của Thám mã tắt. Cắm Cờ trả 1 Lực để bật lại đèn đó.',
    'Có thể lặp khi cả hai còn cùng hàng và Q cho qua. Cắm Cờ sang Cung thủ để chuyển Lực thành đòn đánh.',
  ],
  setup: {
    p: ['TC-V', 'XP-T', 'PB-T1', 'TC-C'],
    q: ['TC-L', 'TC-V', 'TC-C', 'TC-S'],
    cmd: 6,
    pos: [2, 2, 2, 2, 3, 0, 0, 0],
    force: { 1: 2, 3: 1 },
    lead: [retreat(0), allow, pass],
  },
  steps: [
    {
      title: 'Chuyền Lực mở vòng',
      ...step(
        supply,
        'Dùng Chuyền Lực lên Cờ Giông có 0 Lực.',
        'Thám mã còn 1 Lực, Cờ Giông nhận 1 Lực.',
      ),
    },
    {
      title: 'Cắm Cờ hồi L2',
      ...step(
        repay,
        'Dùng Cắm Cờ trả 1 Lực cho Thám mã.',
        'Cờ Giông về 0 Lực. Đèn thứ hai của Thám mã sáng lại.',
      ),
    },
    {
      title: 'Hồi lại L1',
      ...step(
        supply,
        'Khai lại Chuyền Lực lên Cờ Giông.',
        'Đèn đầu của Cờ Giông sáng lại. Cắm Cờ hồi.',
      ),
    },
    {
      title: 'Trở lại đúng mốc Lực',
      ...step(
        repay,
        'Cắm Cờ lại cho Thám mã.',
        'Thám mã có 2 Lực, Cờ Giông có 0 Lực. Cả hai giữ nguyên ô.',
      ),
    },
    {
      title: 'Chuẩn bị chuyển sang đánh',
      ...step(
        supply,
        'Dùng Chuyền Lực cấp cho Cờ Giông thêm một lần.',
        'Cung thủ còn thiếu 1 Lực để dùng Tên Sát Mép.',
      ),
    },
    {
      title: 'Đưa Lực sang Cung thủ',
      ...step(
        use('PB-T1:1', 3),
        'Dùng Cắm Cờ lên Cung thủ ở P · Hồng.',
        'Cung thủ có 2 Lực. Thám mã còn 1 Lực.',
      ),
    },
    {
      title: 'Dùng Lực vừa chuyển',
      ...step(
        use('TC-C:2', 0),
        'Chọn Cửa mở của Nhân Vương để dùng Tên Sát Mép vào Q · Vàng ở ô 3.',
        'Tướng địch rơi vào Vực. Cung thủ còn 1 Lực.',
      ),
    },
    {
      title: 'Thử khi Cờ Giông dư Lực',
      example: { force: { 1: 2, 2: 1, 3: 1 } },
      ...step(supply, 'Thử lại khi Cờ Giông đã có 1 Lực. Khai Chuyền Lực.', 'Cờ Giông có 2 Lực.'),
    },
    {
      title: 'Đèn đầu còn sáng',
      ...step(
        repay,
        'Cắm Cờ trả 1 Lực cho Thám mã.',
        'Cờ Giông còn 1 Lực, đèn đầu vẫn sáng nên Cắm Cờ chưa hồi.',
      ),
    },
    {
      title: 'Cấp thêm mà chưa hồi L1',
      ...step(
        supply,
        'Dùng Chuyền Lực thêm một lần.',
        'Cờ Giông từ 1 lên 2 Lực. Đèn đầu vẫn sáng liên tục, Cắm Cờ vẫn khóa.',
        allow,
        pass,
      ),
    },
  ],
}
