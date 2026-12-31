import { type Chapter, action, allow, promote, push, use, doStep as step } from './course'
const trio = ['LT-V', 'HB1-HV', 'HB1-QS', 'HB1-DK']
const teamSetup = {
  p: trio,
  q: 'XP',
  cmd: 5,
  start: 'move' as const,
  pos: [3, 2, 0, 0, 0, 0, 1, 0],
  force: { 0: 2, 1: 1 },
}
const gather = [
  step(
    push(5, 2),
    'Đưa địch Xanh nhạt từ gốc lên ô 2 để mở Rút nhanh.',
    'Du kích có thể phản ứng với cú chính này. Vua Gương đang ở ô 3, Hộ vệ ở ô 2.',
  ),
  step(
    use('HB1-DK:0', 0),
    'Dùng Du kích đưa Vua về ngang Hộ vệ.',
    'Vua và Hộ vệ chung hàng 2, ngoài gốc. Hộ vệ đã có thể chuyền đèn cho Vua.',
  ),
  step(
    use('HB1-HV:1', 0),
    'Trao đèn thứ ba cho Vua bằng Chuyền khiên.',
    'Vua Gương đủ 3 Lực nhưng mới có một quân địch cùng hàng. Cần thêm một địch nữa để khai Thiên kính.',
  ),
  step(
    use('HB1-QS:0', 6, 5),
    'Dùng Quân sư đưa địch Xanh dương lên ngang quân vừa đi cú chính.',
    'Hai địch đã ở ô 2 cùng Vua. Lúc này có thể tấn công bằng Vương Lệnh hoặc Vương Uy.',
  ),
]
export const advanced: Chapter[] = [
  {
    name: 'Hợp Binh · Phối quân',
    icon: 'decks',
    lessons: [
      {
        id: 'soi-cap',
        name: 'Soi rồi phá cặp',
        objective: 'Gom hai quân ở mép, nhận diện và nhắm đúng Vua.',
        setup: { p: ['XP-V', 'HB1-QS', 'XP-G', 'LT-P'], pos: [0, 0, 0, 0, 3, 0, 4, 0] },
        steps: [
          step(
            use('HB1-QS:0', 4, 6),
            'Quân sư cần hai địch lệch nhau 1 ô. Đưa Q · Vàng lên ngang Q · Xanh dương.',
            'Dụ binh cho tiến tới ô 4. Cả hai vẫn còn trên cầu và Quân sư vừa lộ.',
          ),
          step(
            use('HB1-QS:0L', 4),
            'Dùng Điểm mặt soi quân vừa tiến.',
            'Đó là Vua Gương. Điểm mặt chỉ chọn được lúc đích đang ẩn và có đồng đội chung hàng ngoài gốc.',
          ),
          step(
            use('XP-V:0', 4),
            'Dùng Xé hàng đánh đúng Vua đã lộ.',
            'Q dùng 1 Ấn để Hộ Giá. Soi trước giúp phân biệt Vua với tướng ở cùng mép.',
          ),
        ],
      },
      {
        id: 'bam-duoi',
        name: 'Kéo đôi ra mép',
        objective: 'Biến một cú đẩy đơn thành đòn đánh hai cầu.',
        setup: {
          p: ['XP-V', 'HB1-QS', 'XP-G', 'LT-P'],
          pos: [0, 0, 0, 0, 0, 0, 2, 2],
          force: { 1: 2, 2: 2, 3: 2 },
        },
        steps: [
          step(
            use('XP-G:2', 6),
            'Giáo úy nhắm đúng cầu đối diện. Đẩy quân đó tới mép bằng Đâm thẳng.',
            'Q · Xanh dương vừa trúng đòn đẩy đơn. Nước đẩy này tạo mốc cho Bám đuôi.',
          ),
          step(
            use('HB1-QS:2', 6, 7),
            'Chọn địch vừa trúng đòn làm mốc, kéo Q · Hồng theo sau.',
            'Q · Hồng cách mốc 2 ô nên được tiến đến ô 4. Cả hai địch đã cùng hàng.',
          ),
          step(
            use('LT-P:2', 6, 7),
            'Dùng Đồng án lên hai quân đứng ở mép.',
            'Phán quan đẩy mỗi quân 1 bước. Cả hai rơi. Nếu quân làm mốc di chuyển thêm trước Bám đuôi, chuỗi sẽ đứt.',
          ),
        ],
      },
      {
        id: 'ly-gian',
        name: 'Chọn người chịu đòn',
        objective: 'Tách quyết định chọn đích khỏi quyết định chặn.',
        setup: {
          p: 'TC',
          q: ['XP-V', 'HB1-QS', 'XP-G', 'LT-P'],
          who: 1,
          pos: [2, 2, 0, 0],
          force: { 0: 1, 5: 3 },
          lead: [use('HB1-QS:3', 0, 1)],
        },
        steps: [
          step(
            action('pick', 1),
            'Q khai Ly gián. Chọn Lính gác chịu cú đẩy thay Nhân Vương.',
            'Bạn chỉ vừa chọn người chịu đòn. Ly gián trở thành đẩy đơn và mở cửa Chặn.',
          ),
          step(
            use('TC-L:0'),
            'Chặn cả cú đẩy lẫn phần rút Lực mà không tiêu Ấn.',
            'Dựng khiên bảo vệ cả hai. Vua giữ 1 Lực, Lính gác nhận 1 Lực. Quân sư vẫn mất phí.',
          ),
        ],
      },
      {
        id: 'nghenh-cuu',
        name: 'Gặp nhau giữa cầu',
        objective: 'Hộ vệ dàn hàng và cấp đèn cho Vua Gương.',
        setup: {
          p: ['LT-V', 'HB1-HV', 'LT-H', 'LT-P'],
          pos: [2, 0, 0, 0, 0, 3, 0, 3],
          force: { 0: 2 },
        },
        steps: [
          step(
            use('HB1-HV:0', 0),
            'Vua cách Hộ vệ đúng 2 ô. Đưa cả hai về hàng giữa.',
            'Hộ vệ tiến 1, Vua lùi 1. Cả hai ở ô 1 và Hộ vệ nhận đèn đầu.',
          ),
          step(
            use('HB1-HV:1', 0),
            'Chuyền 1 Lực cho đồng minh cùng hàng.',
            'Vua Gương đã có đủ 3 Lực và đồng minh ngang hàng ngoài gốc.',
          ),
          step(
            use('LT-V:3', 5, 7),
            'Dùng Sóng đôi đẩy hai quân ở ô 3.',
            'Cả hai qua mép. Sóng đôi là L3 nên Q vẫn có thể Kháng Chỉ dù chiêu tốn đủ 3 Lực.',
          ),
        ],
      },
      {
        id: 'ket-khien',
        name: 'Giữ đèn để chắn đòn',
        objective: 'Chặn một chiêu nhắm vào hai đồng minh cùng hàng.',
        setup: {
          p: ['LT-V', 'HB1-HV', 'LT-P', 'LT-C'],
          q: 'LT',
          pos: [3, 3, 0, 0, 0, 0, 0, 5],
          force: { 1: 2, 7: 3 },
        },
        steps: [
          step(
            use('LT-V:0', 4, 5),
            'Vua và Hộ vệ ngang hàng. Dùng Song kích lên Q · Vàng và Q · Xanh nhạt.',
            'Q cho qua rồi dùng Đại án từ Vực. Đòn đánh nhắm vào Hộ vệ và Vua cùng ở ô 3.',
            allow,
            use('LT-P:3', 0, 1),
          ),
          step(
            use('HB1-HV:2'),
            'Dùng cả 2 Lực đã giữ trên Hộ vệ để cứu hai quân.',
            'Kết khiên chặn cả đòn. Phán quan đã tự trục xuất để trả phí nên Q vẫn được trao Lực thưởng.',
            action('gift', 4),
          ),
        ],
      },
      {
        id: 'mua-ten',
        name: 'Rút quân, mưa tên',
        objective: 'Lùi về gốc và nạp đèn trong cùng một chiêu.',
        setup: {
          p: ['TC-V', 'HB1-HV', 'TC-C', 'TC-S'],
          pos: [0, 3, 3, 0, 1, 0, 3, 4],
          force: { 1: 3, 2: 2 },
        },
        steps: [
          step(
            use('HB1-HV:3', 2),
            'Để Hộ vệ Đoạn hậu, chọn Cung thủ nhận 1 Lực.',
            'Cung thủ lùi về gốc có đồng đội, vừa đủ 3 Lực. Hộ vệ tự đẩy lên mép.',
          ),
          step(
            use('TC-C:3'),
            'Bắn Mưa tên ngay trong đợt có dấu lùi về gốc.',
            'Địch ngoài gốc đều bị đẩy 2 bước. Địch ở gốc đứng yên. Nếu Cung thủ đã đi tiếp, dấu lùi sẽ mất.',
          ),
        ],
      },
      {
        id: 'trao-co',
        name: 'Khác hàng, cùng màu',
        objective: 'Cùng Chưởng kỳ trao Lực cho Cung thủ và mở một phát tên.',
        setup: {
          p: ['TC-V', 'HB1-CK', 'TC-C', 'TC-S'],
          pos: [0, 0, 0, 0, 0, 0, 0, 4],
        },
        steps: [
          step(
            use('HB1-CK:0', 2),
            'Dùng Dựng cờ, chọn Cung thủ ở gốc cầu Xanh dương.',
            'Chưởng kỳ đi tới ô 1 của cầu Xanh nhạt và nhận 1 Lực. Vạch lót ở đây cùng màu xanh dương với ô 0 của Cung thủ.',
          ),
          step(
            use('HB1-CK:1', 2),
            'Trao cờ cho Cung thủ khi hai vạch lót còn cùng màu.',
            'Cung thủ nhận 1 Lực. Chưởng kỳ lùi về gốc, mở Tên đáp. Hai ô lúc này đã khác màu.',
          ),
          step(
            use('TC-C:0', 7),
            'Dùng Tên đáp bắn quân Hồng của Q đang ở mép.',
            'Cú lùi của đồng đội cho phép Cung thủ khai Sân. Địch rơi vào Vực và Cung thủ có thêm 1 Lực.',
          ),
        ],
      },
      {
        id: 'tam-ky',
        name: 'Ba lá cờ hồng',
        objective: 'Hồi Đoạt kỳ, nhận Lực từ Hộ vệ rồi đánh ba cầu bằng Tam kỳ.',
        setup: {
          p: ['XP-V', 'HB1-CK', 'XP-G', 'HB1-HV'],
          pos: [3, 2, 1, 2, 1, 2, 1, 0],
          force: { 1: 2, 3: 1, 5: 1, 6: 1 },
          shown: [1, 3],
        },
        steps: [
          step(
            use('HB1-CK:2', 5),
            'Dùng Đoạt kỳ nhắm Q · Xanh nhạt. Chưởng kỳ và đích đều đứng trên ô hồng.',
            'Trả 1 từ đúng 2 Lực rồi cướp lại 1. Đèn thứ hai sáng lại nên L2 hồi ngay. Địch tiến 1 bước và rời ô hồng.',
          ),
          step(
            use('HB1-CK:2', 6),
            'Đoạt kỳ lần nữa. Chọn Q · Xanh dương ở ô 1.',
            'Đích thứ hai cũng rời ô hồng. Chưởng kỳ vẫn còn 2 Lực. Không còn địch nào đủ điều kiện để cướp tiếp.',
          ),
          step(
            use('HB1-HV:1', 1),
            'Dùng Chuyền khiên của Hộ vệ cho Chưởng kỳ cùng hàng 2.',
            'Chưởng kỳ đủ 3 Lực. Nhìn ba vạch hồng bên P ở các ô 3, 2 và 1. Hộ vệ cùng hàng nhưng đứng trên màu khác.',
          ),
          step(
            use('HB1-CK:3', 0, 2),
            'Khai Tam kỳ với Bá Vương và Giáo úy cùng đứng trên ô hồng.',
            'Ba địch đối diện cùng bị đẩy 2 bước. Q · Xanh nhạt rơi, Q · Xanh dương ra mép. Cầu Hồng của Q nằm ngoài đòn đánh.',
          ),
        ],
      },
    ],
  },
  {
    name: 'Combo nâng cao',
    icon: 'king',
    lessons: [
      {
        id: 'hoi-trieu',
        name: 'Hồi Triều · Kéo Thợ lặn',
        objective: 'Đổi chỗ đứng của Mỏ neo lấy nhịp đánh trả sau khi Thợ lặn rơi.',
        setup: {
          p: 'HT',
          q: ['TC-C', 'TC-L', 'TC-V', 'TC-S'],
          start: 'move',
          who: 1,
          cmd: 2,
          pos: [0, 2, 4, 0, 0, 0, 3, 0],
          force: { 1: 1, 2: 2 },
          lead: [push(2, 1)],
        },
        steps: [
          step(
            use('HT-N:1', 2),
            'Dùng Kéo dây của Mỏ neo lên Thợ lặn trong Vực.',
            'Mỏ neo từ ô 2 lên mép 4. Thợ lặn về ô 2 và giữ 2 Lực. Nhân Vương có thể dùng Rút quân để né đòn. Trong bài này, đối phương nhường.',
          ),
          step(
            use('HT-L:2', 6),
            'Dùng Đòn ngược của Thợ lặn nhắm quân ở cầu đối diện.',
            'Nhân Vương vượt mép, mất 1 Ấn Hộ Giá. Mỏ neo còn ở mép, nên vẫn cần đường rút để chuẩn bị lần cứu tiếp theo.',
          ),
        ],
      },
      {
        id: 'tan-ky',
        name: 'Tứ Sắc · Dệt đủ bốn màu',
        objective: 'Từ hai quân trùng màu, mở Tán Kỳ Vương rồi hồi 2 Lực.',
        setup: {
          p: 'TS',
          q: 'XP',
          pos: [0, 0, 1, 1, 0, 0, 0, 0],
          force: { 0: 1, 1: 2 },
        },
        steps: [
          step(
            use('TS-V:0', 0),
            'Dùng Phất hiệu cho quân P ở cầu Vàng tiến 1 bước tới màu ô của Thợ dệt.',
            'Kỳ Vương nhận 1 Lực, lên 2. Quân nhà đang thiếu ô xanh dương. Thợ dệt có thể giúp Vua tới đúng màu ấy.',
          ),
          step(
            use('TS-D:2', 0),
            'Dùng Dệt lối của Thợ dệt lên Kỳ Vương.',
            'Vua tiến đến ô 2 và nhận Lực thứ ba. Từ trái qua phải, bốn màu ô của P là xanh dương, xanh nhạt, hồng, vàng. Ba quân đã ra khỏi gốc.',
          ),
          step(
            promote('TS-B'),
            'Mở cây của Kỳ Vương và chọn Tán Kỳ Vương.',
            'Vua đã dùng hết Lực. Đối phương có quyền phá thế trước. Trong bài này họ nhường, nên bốn màu vẫn còn đủ.',
          ),
          step(
            use('TS-B:0'),
            'Khai Mở phổ để tính số màu dưới chân quân nhà.',
            'Mở phổ cấp 2 Lực khi giữ bốn màu và 1 Lực khi giữ ba màu. Tứ phương hợp kích cần 3 Lực. Nếu đã mất một tướng, ba quân còn lại vẫn có thể khai khi đều ngoài gốc, giữ ba màu khác nhau và có địch đứng trên một trong ba màu đó.',
          ),
        ],
      },
      {
        id: 'cuop-luong',
        name: 'Lấy Lực của địch',
        objective: 'Chuyển đèn đối diện cho Kỵ binh rồi truy kích.',
        setup: {
          p: ['XP-V', 'XP-K', 'HB1-DK', 'XP-T'],
          start: 'move',
          cmd: 5,
          pos: [0, 1, 0, 0],
          force: { 2: 2, 5: 1 },
        },
        steps: [
          step(
            push(5, 2),
            'Đẩy địch đối diện Kỵ binh 2 bước, giữ nguyên đèn của chúng.',
            'Kỵ binh đang ở ô 1, chưa có Lực. Du kích vừa có cơ hội cho đồng minh lùi.',
          ),
          step(
            use('HB1-DK:0', 1),
            'Rút nhanh Kỵ binh về gốc.',
            'Dấu lùi thuộc về Kỵ binh. Du kích nhận 1 Lực vì Kỵ binh về gốc. Địch đối diện còn 1 Lực.',
          ),
          step(
            use('HB1-DK:2', 1),
            'Chuyển đèn từ quân đối diện cho Kỵ binh.',
            'Kỵ binh có 1 Lực và vẫn ẩn. Cho đồng minh nhận Lực không làm lộ đồng minh.',
          ),
          step(
            use('XP-K:0'),
            'Dùng Nối vó để thắp đèn thứ hai.',
            'Địch vừa đi cú chính vẫn còn trên cầu ở ô 3. Truy kích đã đủ cả điều kiện và Lực.',
          ),
          step(
            use('XP-K:2'),
            'Truy kích trước khi đợt sau cú chính kết thúc.',
            'Từ 0 Lực, Kỵ binh đã tích đủ 2, trả 1, còn 1 và đẩy địch rơi.',
          ),
        ],
      },
      {
        id: 'danh-cheo',
        name: 'Hai cầu cùng hở',
        objective: 'Đổi chỗ sau cú chính 1 bước để đánh chéo.',
        setup: {
          p: ['TC-V', 'TC-S', 'TC-C', 'HB1-DK'],
          start: 'move',
          cmd: 5,
          pos: [0, 0, 2, 0, 0, 2, 3, 0],
          force: { 1: 1, 3: 3 },
        },
        steps: [
          step(
            push(5, 1),
            'Đưa Q · Xanh nhạt từ ô 2 lên ô 3 bằng cú chính 1 bước.',
            'Luồn tuyến cần cú chính đúng 1 bước. Đánh chéo còn cần một đồng minh vừa lùi.',
          ),
          step(
            use('HB1-DK:1', 2),
            'Đổi ô của Du kích với Cung thủ bằng Luồn tuyến.',
            'Cung thủ vừa lùi. Địch đối diện Cung thủ khác địch vừa đi cú chính, cả hai ở ô 3.',
          ),
          step(
            use('HB1-DK:3', 2),
            'Khai Đánh chéo từ dấu lùi của Cung thủ.',
            'Hai tướng địch cùng rơi. Du kích còn 1 Lực và vẫn có dấu vừa tiến do đổi chỗ.',
          ),
          step(
            use('TC-S:1', 3),
            'Dùng Sứ thần thưởng cho người vừa tiến do đổi chỗ.',
            'Đánh chéo chưa di chuyển Du kích lần nữa nên Thưởng công vẫn hợp lệ.',
          ),
        ],
      },
      {
        id: 'rut-hai-lan',
        name: 'Một cú chính, hai lần rút',
        objective: 'Dùng Quy Nguyên để phản ứng lần nữa với cùng một sự kiện.',
        setup: { p: ['TC-V', 'HB1-DK', 'TC-C', 'TC-S'], start: 'move', cmd: 6, pos: [0, 0, 1, 1] },
        steps: [
          step(
            push(6, 2),
            'Tạo cơ hội Rút nhanh bằng cú chính 2 bước vào địch.',
            'Chỉ cần địch vừa đi còn trên cầu, Du kích có thể dùng Sân khi đang ẩn.',
          ),
          step(
            use('HB1-DK:0', 2),
            'Đưa Cung thủ về gốc trước.',
            'Du kích đã lộ và có 1 Lực vì Cung thủ về gốc. Cú chính nằm trên quân Q · Xanh dương.',
          ),
          step(
            action('reset', 1),
            'Quy Nguyên chính Du kích, giữ nguyên sự kiện của địch.',
            'Du kích ẩn trở lại và về 0 Lực. Quân Q vừa đi vẫn ở ô 2 nên Sân mở lần nữa trong cùng đợt.',
          ),
          step(
            use('HB1-DK:0', 3),
            'Rút Sứ thần về gốc trong cùng đợt.',
            'Du kích nhận 1 Lực từ lần rút Sứ thần. Hai lần rút dùng cùng một cú chính, với 1 Ấn cho Quy Nguyên. Sang đợt mới, sự kiện hết hiệu lực.',
          ),
        ],
      },
      {
        id: 'hai-phat-ten',
        name: 'Một lần lùi, hai phát tên',
        objective: 'Phân biệt người tạo sự kiện với người tận dụng sự kiện.',
        setup: {
          p: ['TC-V', 'HB1-DK', 'TC-C', 'TC-S'],
          start: 'move',
          cmd: 5,
          pos: [0, 0, 0, 1, 0, 1],
        },
        steps: [
          step(
            push(5, 2),
            'Đẩy Q · Xanh nhạt từ ô 1 lên ô 3.',
            'Địch còn trên cầu. Rút nhanh có thể chọn Sứ thần.',
          ),
          step(
            use('HB1-DK:0', 3),
            'Cho Sứ thần lùi về gốc.',
            'Dấu lùi thuộc về Sứ thần. Cung thủ chỉ cần một quân nhà vừa lùi.',
          ),
          step(
            use('TC-C:0', 5),
            'Bắn Tên đáp lần đầu vào địch vừa đi.',
            'Địch tới mép. Cung thủ lộ và có 1 Lực. Sứ thần chưa di chuyển thêm.',
          ),
          step(
            action('reset', 2),
            'Quy Nguyên Cung thủ, giữ nguyên Sứ thần.',
            'Mất 1 Ấn và đèn trên Cung thủ. Dấu lùi trên Sứ thần vẫn còn.',
          ),
          step(
            use('TC-C:0', 5),
            'Bắn lần hai nhờ chính dấu lùi đó.',
            'Q · Xanh nhạt rơi. Nếu chính Cung thủ là người duy nhất vừa lùi, QN nó sẽ xóa luôn dấu cần dùng.',
          ),
        ],
      },
      {
        id: 'giu-hang',
        name: 'Tam tướng · Giữ Vương Uy',
        objective: 'Tạo hai đích, dùng Vương Lệnh rồi đánh L3.',
        setup: teamSetup,
        steps: [
          ...gather,
          step(
            use('LT-V:0', 5, 6),
            'Giữ Vương Uy. Đẩy cả hai địch lên ô 3 bằng lệnh miễn phí.',
            'Vua vẫn ẩn và giữ cả 3 Lực. Hộ vệ vẫn cùng hàng nên Sóng đôi còn mở.',
          ),
          step(
            use('LT-V:3', 5, 6),
            'Dùng Sóng đôi vào hai địch vừa bị đẩy.',
            'Cả hai rơi. Vương Uy vẫn chưa dùng, nhưng chuỗi này có hai thời điểm để đối thủ Kháng Chỉ.',
          ),
        ],
      },
      {
        id: 'thien-kinh',
        name: 'Tam tướng · Thiên kính',
        objective: 'Cùng thế xuất phát, kết thúc bằng chiêu miễn Kháng Chỉ.',
        setup: teamSetup,
        steps: [
          ...gather,
          step(
            use('LT-V:4', 5, 6),
            'Giữ địch ở ô 2. Khai Thiên kính ngay khi hai địch cùng hàng với Vua.',
            'Vua tiêu 3 Lực. Hai địch bị soi rồi đẩy 3 bước. Vua và Hộ vệ về gốc. Kháng Chỉ không chặn được Vương Uy.',
          ),
        ],
      },
    ],
  },
]
