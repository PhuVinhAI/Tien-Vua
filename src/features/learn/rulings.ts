import {
  type Chapter,
  type Setup,
  action,
  allow,
  pass,
  promote,
  push,
  use,
  doStep as step,
} from './course'
// Same starting position, two different ways to spend the preserved Force.
const returnBoard: Setup = {
  start: 'move',
  cmd: 0,
  forms: { 0: 'XP-A' },
  force: { 0: 3 },
  seals: [1, 3],
  pos: [4, 2, 2, 0, 0, 2, 2, 3],
}
const rescue = step(
  push(0, 1),
  'Đẩy Liệp Vương ở ô 4 qua mép. Vua còn 3 Lực và 1 Ấn.',
  'Hộ Giá tiêu Ấn cuối. Bá Vương về gốc, vẫn lộ và giữ 3 Lực. Bạn mở đợt sau cú chính.',
)
const hunt: Setup = { p: 'XP', forms: { 0: 'XP-A' }, force: { 0: 3 }, seals: [0, 3] }
const retreat = (i: number) => (a: Parameters<ReturnType<typeof use>>[0]) =>
  use('TC-V:0', i)(a) && a.distance === 2
const cycle = [
  pass,
  pass,
  push(0, 2),
  retreat(0),
  allow,
  pass,
  pass,
  pass,
  pass,
  push(6, 2),
  retreat(6),
  allow,
  pass,
  pass,
]
export const rulings: Chapter = {
  name: 'Thế cờ đặc biệt',
  icon: 'board',
  lessons: [
    {
      id: 'doi-nhanh',
      name: 'Thoái Vị rồi đổi nhánh',
      objective: 'Giữ 3 Lực khi rơi và chuyển từ Liệp Vương sang Chấn Vương ngay trong lượt.',
      setup: returnBoard,
      steps: [
        rescue,
        step(
          promote('XP-B'),
          'Hai địch ở ô 2, một địch ở ô 3. Mở Thăng Vị của Bá Vương và chọn Chấn Vương.',
          'Chỉ lúc Thăng Vị mới, Vua mới tiêu cả 3 Lực. Nhánh B nhận bộ chiêu mới và một quyền VU riêng. Q được quyền đáp.',
        ),
      ],
    },
    {
      id: 'giu-luc',
      name: 'Giữ Lực để tung Vạn mã',
      objective: 'Cùng thế cờ, dùng 3 Lực còn lại cho VU gốc thay vì lên nhánh.',
      setup: returnBoard,
      steps: [
        rescue,
        step(
          use('XP-V:4', 5, 6),
          'Hai cặp Xanh nhạt và Xanh dương đang ngang hàng ở ô 2. Khai Vạn mã vào cả hai.',
          'VU nhánh chưa dùng nên VU gốc còn sẵn. Bá Vương trả 3 Lực, đẩy cả hai tướng vào Vực. Nếu đã dùng VU nhánh thì không có lựa chọn này.',
        ),
      ],
    },
    {
      id: 'tuyet-lo',
      name: 'Tuyệt lộ khi hết Ấn',
      objective: 'Chặn đòn kết liễu bằng vế lùi ở cuối chiêu.',
      setup: {
        ...hunt,
        q: ['XP-V', 'XP-T', 'XP-G', 'XP-K'],
        start: 'move',
        cmd: 0,
        pos: [0, 0, 0, 0, 0, 0, 0, 1],
        shown: [7],
        force: { 0: 3, 7: 3 },
      },
      steps: [
        step(
          push(0, 2),
          'Đưa Liệp Vương lên ô 2. Bạn hết Ấn nhưng vẫn còn 3 Lực.',
          'Kỵ binh đã lộ có thể nhắm quân địch vừa đi cú chính.',
        ),
        step(
          pass,
          'Nhường cho Q để xem Vượt trạm.',
          'Kỵ binh sẽ đẩy Vua 3 bước rồi lùi từ ô 1 về gốc. Cả hai vế đều được xét ngay lúc khai.',
          use('XP-K:3', 0),
        ),
        step(
          use('XP-A:3', 7),
          'Chạm Liệp Vương, khai Tuyệt lộ lên Kỵ binh.',
          'Chặn trước khi xét thắng thua. Vua vẫn ở ô 2, còn 1 Lực. Kỵ binh lên mép 4. Không tốn Ấn.',
        ),
      ],
    },
    {
      id: 'the-vai',
      name: 'Thế vai vẫn có bước lùi',
      objective: 'Nhận ra đoạn lùi trong một chiêu đổi chỗ.',
      setup: {
        ...hunt,
        q: ['TC-V', 'TC-S', 'TC-C', 'TC-L'],
        who: 1,
        pos: [0, 0, 0, 0, 3, 1],
        shown: [5],
        force: { 0: 3, 5: 2 },
        lead: [use('TC-S:2', 4)],
      },
      steps: [
        step(
          use('XP-A:3', 5),
          'Sứ thần sắp đi 1 → 3 → 1. Dùng Tuyệt lộ để chặn.',
          'Đoạn 3 → 1 là lùi dù kết thúc đúng ô xuất phát. Sứ thần mất phí và bị đẩy từ 1 lên 4. Đồng minh vẫn ở ô 3.',
        ),
      ],
    },
    {
      id: 'tu-day',
      name: 'Kề gót sau Đoạn hậu',
      objective: 'Phân biệt tự đẩy với tiến, đặt và đẩy đơn.',
      setup: {
        ...hunt,
        q: ['TC-V', 'HB1-HV', 'TC-C', 'TC-L'],
        who: 1,
        pos: [0, 0, 0, 0, 2, 2],
        force: { 0: 1, 5: 3 },
        lead: [use('HB1-HV:3', 4)],
      },
      steps: [
        step(
          allow,
          'Cho Đoạn hậu chạy. Theo dõi Hộ vệ ở ô 2.',
          'Hộ vệ đưa đồng minh về gốc rồi tự đẩy lên ô 3. Tự đẩy mở Kề gót, nhưng không phải đẩy đơn của bạn.',
        ),
        step(
          use('XP-A:1', 5),
          'Dùng Kề gót để bám Hộ vệ.',
          'Liệp Vương đến ô 2 và cướp 1 Lực. Gánh thay của Trấn Vương cũng tính là tự đẩy.',
        ),
      ],
    },
    {
      id: 'dan-chan',
      name: 'Dẫn chấn · Ghép hàng muộn',
      objective: 'Tạo cặp sau khi đòn đẩy đã giải quyết.',
      setup: { p: ['XP-V', 'HB1-QS', 'XP-G', 'XP-K'], forms: { 0: 'XP-B' }, force: { 0: 1, 2: 1 } },
      steps: [
        step(
          use('XP-G:1', 6),
          'Dùng Móc giáp của Giáo úy đẩy quân Xanh dương lên 1.',
          'Quân bị đẩy còn đứng một mình. Giữ nó tại chỗ để làm mốc.',
        ),
        step(
          use('HB1-QS:0', 5, 6),
          'Dùng Dụ binh cho quân Xanh nhạt tiến đến ngang hàng Xanh dương.',
          'Xanh nhạt nhập hàng sau cú đẩy. Chỉ Xanh dương có dấu bị đẩy.',
        ),
        step(
          use('XP-B:1', 6, 5),
          'Chọn Chấn Vương, dùng Dẫn chấn. Chọn Xanh dương làm mốc và đẩy Xanh nhạt.',
          'Xanh nhạt lên ô 3. Vua nhận 1 Lực. Chỉ cần có đồng đội cùng hàng lúc khai và mốc chưa di chuyển thêm.',
        ),
      ],
    },
    {
      id: 'lap-the',
      name: 'Lặp thế đầu lượt',
      objective: 'Theo dõi hai Nhân Vương trả bàn về thế cũ ba lần.',
      setup: {
        start: 'open',
        p: 'TC',
        q: ['TC-C', 'TC-S', 'TC-V', 'TC-L'],
        lead: [action('open', 0), ...cycle],
      },
      steps: [
        step(
          pass,
          'Cùng thế khai cuộc đã xuất hiện lần hai. Nhường để kết thúc đợt trước.',
          'Q cũng nhường. Đến cú chính của P.',
        ),
        step(
          push(0, 2),
          'Đẩy P Vàng 2 bước để chuyển lệnh sang Q Xanh dương.',
          'Màu ô đã chốt cho lượt Q, kể cả khi Vua lùi lại.',
        ),
        step(
          retreat(0),
          'Dùng Rút quân cho chính Vua, chọn lùi 2.',
          'P về gốc. Q nhường sau khi cho lệnh chạy.',
        ),
        step(
          pass,
          'Khép lượt P. Q sẽ nhường trước cú chính.',
          'Đến lượt Q với lệnh Xanh dương. Hãy nhường để Q đi.',
          pass,
        ),
        step(
          pass,
          'Nhường cho Q đẩy Vua 2 bước và ra lệnh rút về.',
          'Q chuẩn bị lùi về gốc. Lệnh của P đã trở lại Vàng.',
          push(6, 2),
          retreat(6),
        ),
        step(
          allow,
          'Cho Rút quân của Q chạy.',
          'Tám quân đều về gốc. Quyền hòa chỉ mở lúc bắt đầu lượt tiếp theo.',
        ),
        step(
          pass,
          'Nhường để khép lượt Q.',
          'Thế đầu lượt xuất hiện lần ba, cả hai có quyền yêu cầu hòa. Trong Đấu máy, bạn có thể chơi tiếp. Máy sẽ xin hòa nếu chính thế này xuất hiện lần bốn.',
          pass,
        ),
      ],
    },
    {
      id: 'van-ma-kep',
      name: 'Hai lần Vạn mã',
      objective: 'Chuyển quyền Vương Uy chưa dùng của Chấn Vương về Bá Vương mà không QN Vua.',
      setup: {
        p: ['XP-V', 'XP-T', 'LT-H', 'TC-S'],
        q: ['XP-V', 'XP-T', 'XP-G', 'XP-K'],
        turn: 15,
        cmd: 5,
        pos: [1, 5, 4, 1, 1, 5, 3, 1],
        force: { 0: 3, 1: 3, 2: 2 },
        seals: [2, 1],
        known: [3],
      },
      steps: [
        step(
          use('XP-V:4', 4, 7),
          'Hai cặp Vàng và Hồng ở ô 1. Khai Vạn mã lần đầu.',
          'Hai địch lên mép. Bá Vương đã dùng VU và còn 0 Lực. Q có thể phá các chiêu dàn trận sau đó.',
        ),
        step(
          use('LT-H:0', 0),
          'Họa sư dùng Chấm son đưa Vua lên hàng 4.',
          'Vua có 1 Lực. Hai địch ở ô 4 và một ở ô 3 đã đủ thế để lên Chấn Vương.',
        ),
        step(
          use('XP-T:3', 3, 0),
          'Dùng Cờ cuối từ Vực. Chọn Sứ thần làm quân được đặt, rồi chọn Vua.',
          'Sứ thần ngang Kỵ binh ở ô 4, Vua có 2 Lực. Thám mã tự trục xuất làm phí nên còn 1 Lực thưởng.',
        ),
        step(
          action('gift', 0),
          'Trao Lực thưởng cho Bá Vương.',
          'Vua đã đủ 3 Lực. Thưởng phải trao trước khi chuyển dạng.',
        ),
        step(
          promote('XP-B'),
          'Chọn TV1-B để lên Chấn Vương. Giữ lại VU của nhánh.',
          'Thăng Vị xóa Lực và cấp quyền VU mới. Q nhường.',
        ),
        step(
          pass,
          'Khép đợt trước cú chính. Kiểm tra cầu Xanh nhạt bên Q.',
          'Quân nhận lệnh ở Vực. Bạn được chọn một quân P để đẩy.',
        ),
        step(
          push(0, 1),
          'Đẩy Chấn Vương của mình qua mép.',
          'Hộ Giá tốn 1 Ấn. Vua giữ đúng 0 Lực vì vừa tiêu hết khi lên Chấn Vương. Quyền VU chưa dùng của Chấn Vương chuyển về Bá Vương.',
        ),
        step(
          use('TC-S:0', 0, 2),
          'Sứ thần dùng Đổi gác, đổi Vua với Họa sư.',
          'Vua lên ô 4, cả hai cặp Vàng và Hồng đã ngang hàng.',
        ),
        step(
          use('TC-S:1', 0),
          'Dùng Thưởng công cho Vua vừa tiến do đổi chỗ.',
          'Vua đã có 1 Lực. Họa sư vẫn còn 2 Lực ở gốc.',
        ),
        step(
          use('LT-H:2', 0),
          'Dùng Vẽ lại để theo Vua và cấp thêm 2 Lực.',
          'Vua đủ 3 Lực và đúng thế. Quyền VU đã chuyển về TV0.',
        ),
        step(
          use('XP-V:4', 4, 7),
          'Đánh Vạn mã lần thứ hai vào hai địch ở ô 4.',
          'Q dùng Ấn cuối để cứu Vua. Kỵ binh vào Vực. P dùng hai lần VU gốc trong cùng lượt mà không Quy Nguyên Vua.',
        ),
      ],
    },
  ],
}
