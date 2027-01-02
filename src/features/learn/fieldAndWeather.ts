import { action, allow, doStep as step, pass, push, use, type Example, type Lesson } from './course'

const callWater = use('LH-V:0')
const tide: Example = {
  p: 'LH',
  start: 'move',
  cmd: 3,
  pos: [0, 2, 1, 0, 2, 2, 0, 0],
  force: { 1: 1, 7: 1 },
  lead: [push(3, 1)],
}
const storm: Example = {
  p: ['PB-V', 'PB-T1', 'PB-T2', 'XP-G'],
  start: 'move',
  cmd: 7,
  pos: [0, 1, 2, 1, 0, 1, 1, 0],
  force: { 2: 1 },
  lead: [push(7, 1)],
}

export const fieldAndWeather: Lesson = {
  id: 'san-va-thoi-tiet',
  version: 2,
  name: 'Loại sân, thời tiết và bị động',
  objective: 'Đọc loại sân từng phe, tập Bơi né và xem bị động Trụ Bão qua một nhịp gió.',
  overview: [
    'Mỗi phe có một loại sân, mặc định là Cầu Mây. Hiệu ứng sân có thể phủ phe mình, phe địch hoặc cả hai. Bấm huy hiệu cạnh tên từng phe để xem loại sân, hiệu ứng, phe tạo và hạn của hiệu ứng.',
    'Triều Dâng đổi sân được phủ thành Cầu Ngập. Khi đến quyền đáp, mỗi quân được Bơi né một lần trong đợt nước. Mỗi chiêu cho chọn một quân né phần nhắm vào mình. Cú chính và Vương Uy đi theo luật riêng.',
    'Thời tiết dùng chung toàn sân. Trời Quang là mặc định. Bấm huy hiệu trên thanh đầu để xem hiệu ứng thời tiết. Từ đầu lượt sau khi gọi Bão Biển, mỗi nhịp gió xô quân trên cầu của hai phe một bước về Vực.',
    'Bị động tự áp dụng khi gặp điều kiện. Mở hồ sơ quân, bấm biểu tượng cạnh tên để đọc. Quân có Trụ Bão giữ nguyên ô trước nhịp gió, kể cả trong đội ghép hoặc sau Thăng Vị.',
    'Loại sân và thời tiết có thể mở điều kiện của chiêu. Lót Cầu của Hộ Đê Vương cần Cầu Ngập. Kéo Bão cần ít nhất hai nhịp bão và đổi một nhịp gió lấy Triều Dâng bên nhà.',
  ],
  setup: tide,
  steps: [
    {
      title: 'Triều Dâng đổi loại sân',
      ...step(
        callWater,
        'Dùng Gọi Nước của Hải Lưu Vương để tạo Triều Dâng bên P.',
        'Bấm hai huy hiệu sân. P có Cầu Ngập đến hết lượt Q. Q có Cầu Mây.',
      ),
    },
    {
      title: 'Bơi né trong đợt nước',
      example: { lead: [push(3, 1), callWater, allow, pass, pass, use('LT-P:1', 1)] },
      ...step(
        action('swim', 1),
        'Án phí nhắm Phao Tiêu trong cặp ngang. Bấm Bơi né · Xanh nhạt ở Vực.',
        'Phao Tiêu giữ ô 2, 1 Lực và trạng thái ẩn. Quân đã dùng quyền bơi của đợt nước này.',
      ),
    },
    {
      title: 'Bão Biển là thời tiết chung',
      example: storm,
      ...step(
        use('PB-V:0'),
        'Dùng Gọi Bão của Tâm Bão Vương khi trời đang quang.',
        'Bấm huy hiệu Bão Biển trên thanh đầu. Cơn bão áp dụng toàn sân và còn 3 nhịp.',
      ),
    },
    {
      title: 'Đổi một nhịp bão lấy nước',
      ...step(
        use('PB-T2:1'),
        'Dùng Kéo Bão của Thợ Cống. So hai huy hiệu loại sân.',
        'Sân P có Triều Dâng. Bão Biển vẫn phủ toàn sân và còn 2 nhịp.',
      ),
    },
    {
      title: 'Nhịp gió và Trụ Bão',
      ...step(
        pass,
        'Bấm tên Cờ Giông, đọc Trụ Bão rồi chọn Sang lượt ở Vực.',
        'Cờ Giông giữ ô 1. Giáo úy cùng phe lên ô 2 và quân Q cũng bị xô. Bão còn 1 nhịp.',
      ),
    },
    {
      title: 'Đọc hạn của Triều Dâng',
      ...step(
        pass,
        'Bấm Đẩy chính để Q đi cú chính. Xem hạn trên huy hiệu Cầu Ngập.',
        'Cầu Ngập bên P còn hiệu lực đến hết lượt Q. Bão chờ nhịp tiếp theo ở đầu lượt P.',
        push(0, 1),
        pass,
      ),
    },
    {
      title: 'Bão tan, nước rút',
      ...step(
        pass,
        'Chọn Sang lượt để xem nhịp gió cuối và nước rút.',
        'Trời Quang trở lại sau nhịp cuối. P về Cầu Mây khi Triều Dâng hết hạn.',
      ),
    },
  ],
}
