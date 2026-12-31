import { allow, doStep as step, pass, use, type Lesson } from './course'

const bridgeToGuard = use('LT-C:2', 2)
const returnForce = use('HB1-HV:1', 1)

export const rechargeLoop: Lesson = {
  id: 'hoi-chieu-vo-tan',
  name: 'Hồi chiêu vô tận?',
  objective: 'Luân chuyển 1 Lực để hồi Cầu nối và Chuyền khiên nhiều lần trong cùng đợt.',
  overview: [
    'Luật cho hồi chiêu nhiều lần trong cùng lượt. Đúng đèn của chiêu đã dùng phải tắt rồi sáng lại. Cầu nối là L2 nên cần đèn thứ hai. Chuyền khiên là L1 nên cần đèn đầu.',
    'Người vẽ cầu ở 2 Lực dùng Cầu nối, trả 1 Lực để Hộ vệ từ 0 lên 1. Hai quân cùng hàng 2. Hộ vệ trả 1 Lực bằng Chuyền khiên để Người vẽ cầu lại có 2 Lực. Cầu nối hồi và có thể bật lại đèn đầu cho Hộ vệ.',
    'Vòng này chuyển 1 Lực qua lại. Có thể tiếp tục khi cả hai vẫn đủ điều kiện và Q cho qua. Hộ vệ có thể chuyển 1 Lực sang quân khác để kết thúc vòng bằng một chiêu tấn công. Kháng Chỉ đúng nhịp hoặc lệch mốc Lực có thể cắt vòng.',
  ],
  setup: {
    p: ['LT-V', 'LT-C', 'HB1-HV', 'TC-C'],
    q: 'XP',
    cmd: 6,
    pos: [0, 2, 1, 2, 0, 0, 0, 3],
    force: { 1: 2, 3: 1 },
  },
  steps: [
    {
      title: 'Cầu nối mở vòng',
      ...step(
        bridgeToGuard,
        'Dùng Cầu nối của Người vẽ cầu lên Hộ vệ ở ô 1 với 0 Lực.',
        'Hộ vệ lên ô 2 và nhận 1 Lực. Người vẽ cầu còn 1 Lực, đèn thứ hai tắt.',
      ),
    },
    {
      title: 'Chuyền khiên hồi L2',
      ...step(
        returnForce,
        'Dùng Chuyền khiên trả 1 Lực cho Người vẽ cầu cùng hàng.',
        'Hộ vệ về 0 Lực. Đèn thứ hai của Người vẽ cầu sáng lại, Cầu nối hồi.',
      ),
    },
    {
      title: 'Cầu nối hồi L1',
      ...step(
        bridgeToGuard,
        'Khai lại Cầu nối lên Hộ vệ đã ở ô 2. Xem đèn đầu của Hộ vệ.',
        'Hộ vệ nhận lại 1 Lực ở ô 2. Đèn đầu sáng lại, Chuyền khiên hồi.',
      ),
    },
    {
      title: 'Trở lại đúng mốc Lực',
      ...step(
        returnForce,
        'Chuyền khiên lại cho Người vẽ cầu. So Lực và vị trí với lần trước.',
        'Người vẽ cầu có 2 Lực, Hộ vệ có 0 Lực. Cả hai ở ô 2, sẵn sàng lặp vòng.',
      ),
    },
    {
      title: 'Chuẩn bị chuyển sang đánh',
      ...step(
        bridgeToGuard,
        'Dùng Cầu nối cấp 1 Lực cho Hộ vệ thêm lần nữa. Cung thủ cùng hàng cũng đang chờ Lực.',
        'Chuyền khiên đã hồi. Cung thủ có 1 Lực và cần thêm 1 để dùng Tên dài.',
      ),
    },
    {
      title: 'Đưa Lực sang Cung thủ',
      ...step(
        use('HB1-HV:1', 3),
        'Lần này dùng Chuyền khiên lên Cung thủ ở P · Hồng.',
        'Cung thủ lên 2 Lực. Người vẽ cầu còn 1 Lực và Cầu nối đang khóa.',
      ),
    },
    {
      title: 'Dùng Lực vừa chuyển',
      ...step(
        use('TC-C:2', 7),
        'Dùng Tên dài vào Q · Hồng đang ở ô 3, phía trước Cung thủ.',
        'Cung thủ tiêu 2 Lực để đẩy tướng Q · Hồng vào Vực.',
      ),
    },
    {
      title: 'Thử khi Hộ vệ dư Lực',
      example: { force: { 1: 2, 2: 1, 3: 1 } },
      ...step(
        bridgeToGuard,
        'Thử lại khi Hộ vệ đã có 1 Lực ngay từ đầu. Vẫn dùng Cầu nối lên Hộ vệ.',
        'Hộ vệ lên ô 2 với 2 Lực, sáng cả hai đèn đầu.',
      ),
    },
    {
      title: 'Đèn đầu còn sáng',
      ...step(
        returnForce,
        'Dùng Chuyền khiên trả 1 Lực cho Người vẽ cầu. Quan sát Hộ vệ tụt từ 2 xuống 1.',
        'Cầu nối hồi. Hộ vệ còn 1 Lực nên đèn đầu vẫn sáng và Chuyền khiên đã dùng.',
      ),
    },
    {
      title: 'Cấp thêm mà chưa hồi L1',
      ...step(
        bridgeToGuard,
        'Cấp thêm 1 Lực cho Hộ vệ bằng Cầu nối. Xem đèn nào vừa bật lại.',
        'Hộ vệ từ 1 lên 2 Lực. Chỉ đèn thứ hai bật lại. Chuyền khiên vẫn khóa, vòng dừng.',
        allow,
        pass,
      ),
    },
  ],
}
