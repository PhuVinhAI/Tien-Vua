import { allow, doStep as step, pass, retreat, use, type Lesson } from './course'

const supply = use('XP-T94:2', 2)
const repay = use('HB1-HV:1', 1)

export const rechargeLoop: Lesson = {
  id: 'hoi-chieu-vo-tan',
  version: 3,
  name: 'Hồi chiêu vô tận?',
  objective: 'Luân chuyển 1 Lực giữa Thám mã và Hộ vệ để hồi chiêu trong cùng đợt.',
  overview: [
    'Luật cho hồi chiêu nhiều lần trong cùng lượt khi đèn tương ứng tắt rồi sáng lại. Chuyền Lực là L2, Chuyền khiên là L1.',
    'Thám mã có 2 Lực, Hộ vệ có 0. Chuyền Lực cho Hộ vệ làm đèn thứ hai của Thám mã tắt. Chuyền khiên trả 1 Lực để bật lại đèn đó.',
    'Có thể lặp khi cả hai còn cùng hàng và Q cho qua. Chuyền khiên sang Cung thủ để chuyển Lực thành đòn đánh.',
  ],
  setup: {
    p: ['TC-V', 'XP-T', 'HB1-HV', 'TC-C'],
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
        'Dùng Chuyền Lực lên Hộ vệ có 0 Lực.',
        'Thám mã còn 1 Lực, Hộ vệ nhận 1 Lực.',
      ),
    },
    {
      title: 'Chuyền khiên hồi L2',
      ...step(
        repay,
        'Dùng Chuyền khiên trả 1 Lực cho Thám mã.',
        'Hộ vệ về 0 Lực. Đèn thứ hai của Thám mã sáng lại.',
      ),
    },
    {
      title: 'Hồi lại L1',
      ...step(
        supply,
        'Khai lại Chuyền Lực lên Hộ vệ.',
        'Đèn đầu của Hộ vệ sáng lại. Chuyền khiên hồi.',
      ),
    },
    {
      title: 'Trở lại đúng mốc Lực',
      ...step(
        repay,
        'Chuyền khiên lại cho Thám mã.',
        'Thám mã có 2 Lực, Hộ vệ có 0 Lực. Cả hai giữ nguyên ô.',
      ),
    },
    {
      title: 'Chuẩn bị chuyển sang đánh',
      ...step(
        supply,
        'Dùng Chuyền Lực cấp cho Hộ vệ thêm một lần.',
        'Cung thủ còn thiếu 1 Lực để dùng Tên Sát Mép.',
      ),
    },
    {
      title: 'Đưa Lực sang Cung thủ',
      ...step(
        use('HB1-HV:1', 3),
        'Dùng Chuyền khiên lên Cung thủ ở P · Hồng.',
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
      title: 'Thử khi Hộ vệ dư Lực',
      example: { force: { 1: 2, 2: 1, 3: 1 } },
      ...step(supply, 'Thử lại khi Hộ vệ đã có 1 Lực. Khai Chuyền Lực.', 'Hộ vệ có 2 Lực.'),
    },
    {
      title: 'Đèn đầu còn sáng',
      ...step(
        repay,
        'Chuyền khiên trả 1 Lực cho Thám mã.',
        'Hộ vệ còn 1 Lực, đèn đầu vẫn sáng nên Chuyền khiên chưa hồi.',
      ),
    },
    {
      title: 'Cấp thêm mà chưa hồi L1',
      ...step(
        supply,
        'Dùng Chuyền Lực thêm một lần.',
        'Hộ vệ từ 1 lên 2 Lực. Đèn đầu vẫn sáng liên tục, Chuyền khiên vẫn khóa.',
        allow,
        pass,
      ),
    },
  ],
}
