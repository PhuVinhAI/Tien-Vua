import { type Chapter, action, use, pass, block, push, doStep as step, promote } from './course'

export const basics: Chapter[] = [
  {
    name: 'Làm quen với sân',
    icon: 'board',
    lessons: [
      {
        id: 'chot-doi',
        name: 'Chốt đội, bốc phe và gán màu',
        objective: 'Chọn kín đồng thời, công khai ID rồi bốc P/Q. Tập gán màu và chỉ cầu mở màn.',
        setup: { start: 'open', me: 1, q: ['TC-L', 'TC-V', 'TC-C', 'TC-S'] },
        steps: [
          step(
            action('open', 0),
            'Bạn là Q. Hãy chỉ cầu Vàng của P để mở màn.',
            'P đi trước. Chỉ màu quân, không đoán ID. Trên bàn thật, chỉ công khai quân khi luật yêu cầu.',
            pass,
          ),
          step(
            pass,
            'P đã nhường. Nhường lại để xem P thực hiện cú chính.',
            'P đẩy Vàng một bước. Đội hình đã chốt vẫn giữ nguyên. Chạm tên phe để xem danh sách bốn ID.',
            push(0, 1),
          ),
        ],
      },
      {
        id: 'mo-man',
        name: 'Bốn cầu, một Vua',
        objective: 'Bảo vệ Vua của mình. Phe nào có Vua rơi khi đã hết Ấn sẽ thua.',
        setup: { start: 'open', me: 1, p: ['XP-T', 'XP-G', 'XP-V', 'XP-K'] },
        steps: [
          step(
            action('open', 0),
            'Hai đội đã chốt, bốc P/Q và giấu màu. Bạn là Q. Chọn cầu Vàng của P để mở màn.',
            'P đi trước, Q chỉ định màu. Dấu ? giấu quân trên cầu. Chạm tên phe để xem bốn ID công khai.',
            pass,
          ),
          step(
            pass,
            'P đã nhường. Hãy nhường lại để P đẩy quân trên cầu vừa chọn.',
            'Hai bên nhường liên tiếp thì đến cú chính. P đi 1 bước tới ô Xanh nhạt. Lệnh kế là P · Xanh nhạt.',
            push(0, 1),
            pass,
          ),
          step(
            pass,
            'P nhường sau cú chính. Khép đợt này để nhận lượt của Q.',
            'Đến lượt Q nhưng lệnh vẫn trỏ vào P. Chủ lượt và chủ quân bị đẩy có thể khác nhau.',
          ),
        ],
      },
      {
        id: 'nuoc-dau',
        name: 'Đi một lượt trọn vẹn',
        objective: 'Thử đợt trước, cú chính và đợt sau từ góc nhìn P.',
        setup: { start: 'open', lead: [action('open', 1)] },
        steps: [
          step(
            pass,
            'Bạn là P. Q vừa chỉ cầu Xanh nhạt. Tạm giữ kín quân bằng cách nhường quyền.',
            'Q cũng nhường. Giờ bạn phải đẩy Kỵ binh. Chạm bảng tên để xem chiêu, chạm ô trên cầu để đi.',
          ),
          step(
            push(1, 2),
            'Đẩy Kỵ binh từ gốc đến ô 2. Quan sát màu nền ô đáp trước khi xác nhận.',
            'Đi 2 bước giao lệnh cho phe đối thủ. Ô 2 của cầu Xanh nhạt có nền Hồng nên lệnh mới là Q · Hồng.',
          ),
          step(
            pass,
            'Bạn vẫn có thể khai chiêu sau cú đẩy. Lần này hãy nhường để cùng Q khép lượt.',
            'Q mở lượt mới. Cú đẩy không tự làm lộ Kỵ binh và cũng không cho thêm Lực.',
            pass,
          ),
        ],
      },
      {
        id: 'mau-lenh',
        name: 'Đọc màu ô đáp',
        objective: 'Đẩy quân bên kia mà vẫn giao lệnh về phe mình.',
        setup: { start: 'move', cmd: 4, pos: [0, 0, 0, 0, 1] },
        steps: [
          step(
            push(4, 1),
            'P đang đẩy quân Q · Vàng từ ô 1. Hãy giao lệnh kế cho P · Xanh dương.',
            'Đi 1 bước chọn phe người đi. Ô 2 có nền Xanh dương. Đi 2 bước sẽ chọn Q · Hồng.',
          ),
          step(
            use('XP-V:0', 4),
            'Dùng Vương Lệnh của Bá Vương đẩy tiếp chính quân vừa đi. Theo dõi lệnh cũ.',
            'Xé hàng đưa địch đến ô 3. Cầu P · Xanh dương vẫn nhận lệnh vì chỉ cú chính mới đổi lệnh.',
          ),
        ],
      },
      {
        id: 'mat-dich',
        name: 'Khi cầu nhận lệnh trống',
        objective: 'Chọn đúng phe khi quân nhận lệnh đã vào Vực.',
        setup: { cmd: 7, pos: [0, 1, 2, 0, 0, 0, 0, 5] },
        steps: [
          step(
            pass,
            'Lệnh trỏ tới Q · Hồng trong Vực. Nhường để kiểm tra lệnh khi đến cú chính.',
            'Q cũng nhường. Quân Q · Hồng chưa trở lại nên chỉ bốn cầu của P được chọn.',
          ),
          step(
            push(1, 1),
            'Trong các cầu hợp lệ, đẩy quân đang ở ô 1 thêm đúng một bước.',
            'Quân nhận lệnh vắng thì chọn màu của phe đối diện. Nếu Q · Hồng đã về trước cú chính, phải đẩy đúng nó.',
          ),
        ],
      },
      {
        id: 'ho-gia',
        name: 'Ấn cuối vẫn cứu Vua',
        objective: 'Xem Hộ Giá cứu Vua và phân biệt ô 4 với Vực.',
        setup: {
          start: 'move',
          cmd: 4,
          pos: [0, 0, 0, 0, 3],
          seals: [3, 1],
          shown: [4],
          force: { 4: 2, 0: 3 },
        },
        steps: [
          step(
            push(4, 2),
            'Vua Q ở ô 3, còn 1 Ấn. Chạm +2 Rơi trong Vực để dùng hết Ấn của Q.',
            'Hộ Giá cứu Vua về gốc và giữ 2 Lực ở TV0. Quân Q rơi nên lệnh sau chọn màu phe P.',
          ),
          step(
            use('XP-V:0', 4),
            'Q đã hết Ấn nhưng Vua vẫn sống. Đưa Vua Q ra khỏi gốc bằng Xé hàng.',
            'Vua Q đứng một mình tại ô 1. Phá thế sẽ đẩy đúng 3 bước.',
          ),
          step(
            use('XP-V:3', 4),
            'Đẩy Vua thêm 3 bước tới mép bằng Phá thế.',
            'Ô 4 vẫn an toàn. Phải vượt mép khi không còn Ấn mới thua. Lần này ta sẽ thử điều đó ở bài kế.',
          ),
        ],
      },
      {
        id: 'ket-tran',
        name: 'Cú đẩy quyết định',
        objective: 'Kết thúc ván khi Vua đối phương không còn Ấn.',
        setup: { start: 'move', cmd: 4, pos: [0, 0, 0, 0, 4], shown: [4], seals: [3, 0] },
        steps: [
          step(
            push(4, 1),
            'Vua Q ở mép 4 với 0 Ấn. Hãy đưa Vua qua mép.',
            'Vua rơi khi đã hết Ấn nên P thắng ngay. Không có cơ hội Quy Nguyên sau khi thua.',
          ),
        ],
      },
    ],
  },
  {
    name: 'Chiêu và phản ứng',
    icon: 'bolt',
    lessons: [
      {
        id: 'san-lo',
        name: 'Sân mở đường cho Lộ',
        objective: 'Dùng hai hiệu ứng L0 của Người vẽ cầu trong cùng đợt.',
        setup: { p: 'LT', q: 'XP' },
        steps: [
          step(
            use('LT-C:0', 0),
            'Người vẽ cầu còn ẩn. Dùng Sân để đặt Vua Gương vào ô 2.',
            'Kẻ vạch làm tướng lộ và cho chính tướng 1 Lực. Hiệu ứng Lộ đã mở ở L0 trong đợt này.',
          ),
          step(
            use('LT-C:0L', 6),
            'Khi Q nhường, dùng Lộ để đặt quân Q · Xanh dương vào hàng của Vua.',
            'Tô nét đặt địch vào ô 2 mà không tốn Lực. Đặt quân chỉ đổi vị trí, không làm quân rơi.',
          ),
          step(
            use('LT-C:1', 6),
            'Có quân nhà và địch cùng ở ô 2. Dùng L1 để đẩy địch đi một bước.',
            'Lệch nhịp tiêu 1 Lực. Dù đèn sáng lại, phải Quy Nguyên rồi lộ lần mới để dùng lại cặp L0.',
          ),
        ],
      },
      {
        id: 'khang-chi',
        name: 'Chặn bằng Ấn',
        objective: 'Thử Kháng Chỉ và xem phần nào của chiêu vẫn có hiệu lực.',
        setup: { who: 1, q: 'LT', lead: [use('LT-C:0', 4)] },
        steps: [
          step(
            block,
            'Q vừa khai Kẻ vạch lên Vua của họ. Hủy hiệu ứng bằng 1 Ấn của P.',
            'Chiêu bị chặn, Người vẽ cầu vẫn lộ. Q được hành động tiếp và có thể khai Tô nét trong đợt này.',
            use('LT-C:0L', 1),
          ),
          step(
            action('allow'),
            'Đây là một chiêu riêng. Giữ lại hai Ấn và cho Tô nét chạy.',
            'Kỵ binh bị đặt ở ô 2. Khi cho qua, bạn được quyền hành động sau khi chiêu giải quyết.',
          ),
        ],
      },
      {
        id: 'chan-don',
        name: 'Giữ Ấn bằng khiên',
        objective: 'Nhận ra một đòn đẩy đơn và dùng Sân để chặn.',
        setup: {
          p: 'TC',
          q: 'XP',
          who: 1,
          pos: [4, 0, 0, 0],
          shown: [0],
          lead: [use('XP-V:0', 0)],
        },
        steps: [
          step(
            use('TC-L:0'),
            'Vua đang ở mép. Chặn Xé hàng mà vẫn giữ đủ 3 Ấn.',
            'Lính gác lộ, chặn đẩy đơn và nhận 1 Lực. Chiêu từ Vương Lệnh vẫn giấu cầu của Vua Q.',
          ),
        ],
      },
      {
        id: 'lenh-vua',
        name: 'Ra lệnh lần thứ hai',
        objective: 'Khôi phục Vương Lệnh sau khi đối thủ Kháng Chỉ.',
        setup: { pos: [0, 0, 0, 0, 0, 0, 0, 4] },
        steps: [
          step(
            use('XP-V:0', 7),
            'Vua còn ẩn. Dùng Xé hàng ép quân Q · Hồng qua mép.',
            'Q dùng Kháng Chỉ. P đã mất lượt ra lệnh dù Vua chưa lộ. Quyền trở về P.',
            block,
          ),
          step(
            action('reset', 0),
            'Dùng 1 Ấn để đặt lại đúng quân đã ra lệnh.',
            'Quy Nguyên Vua làm mới Vương Lệnh và Vương Uy gốc. Số Ấn còn 2 và Q có quyền chen.',
          ),
          step(
            use('XP-V:0', 7),
            'Q đã nhường. Ra lại cùng Vương Lệnh trên cầu Hồng trong lượt này.',
            'Q cho qua. Tướng rơi do chiêu nên lệnh cú chính vẫn giữ nguyên.',
          ),
        ],
      },
      {
        id: 'vuc',
        name: 'Từ Vực về gốc',
        objective: 'Phân biệt rơi, trục xuất, trao Lực và Quy Nguyên.',
        setup: { start: 'move', cmd: 2, pos: [0, 0, 4], force: { 2: 1 } },
        steps: [
          step(
            push(2, 1),
            'Cầu Xanh dương nhận lệnh. Đẩy Giáo úy qua mép 4.',
            'Tướng rơi giữ 1 Lực trong Vực. P là chủ tướng nên được mở đợt sau cú chính. Chưa có Lực thưởng.',
          ),
          step(
            action('banish', 2),
            'Chạm cầu cũ của Giáo úy. Tiễn tướng để nhận Lực thưởng.',
            'Trục xuất xóa Lực của Giáo úy. P được cấp 1 Lực cho quân còn trên cầu hoặc trong Vực.',
          ),
          step(
            action('gift', 1),
            'Trao Lực thưởng cho Kỵ binh ở cầu Xanh nhạt.',
            'Kỵ binh sáng đèn đầu. Tướng bị trục xuất vẫn có thể về bằng Quy Nguyên.',
          ),
          step(
            action('reset', 2),
            'Trả 1 Ấn đưa Giáo úy trở lại.',
            'Giáo úy ẩn ở gốc với 0 Lực. Kỵ binh giữ đèn vừa nhận và lệnh sau vẫn chọn màu Q.',
          ),
        ],
      },
      {
        id: 'roi',
        name: 'Ra chiêu ngay khi rơi',
        objective: 'Kích hoạt Rơi trước khi đợt chiêu khép lại.',
        setup: { p: 'TC', start: 'move', cmd: 3, pos: [0, 1, 3, 4], force: { 3: 3 } },
        steps: [
          step(
            push(3, 1),
            'Sứ thần đủ 3 Lực. Đẩy Sứ thần rơi để mở Thư cuối.',
            'Rơi chỉ mở trong đợt vừa rơi. Cần đủ Lực cả khi rơi lẫn lúc khai chiêu.',
          ),
          step(
            use('TC-S:3', 1, 2),
            'Chọn Sứ thần trong Vực. Đổi ô Lính gác với Cung thủ bằng Thư cuối.',
            'Lính gác tiến đến ô 3, Cung thủ lùi rồi về gốc. Sứ thần vẫn ở Vực. Chiêu Rơi này không tự trục xuất.',
          ),
        ],
      },
    ],
  },
  {
    name: 'Combo cơ bản',
    icon: 'link',
    lessons: [
      {
        id: 'truy-kich',
        name: 'Xung Phong · Nối vó',
        objective: 'Nhập hàng với đồng minh để tích đèn thứ hai và truy kích.',
        setup: { start: 'move', cmd: 5, pos: [0, 0, 0, 3] },
        steps: [
          step(
            push(5, 2),
            'Kỵ binh chưa có Lực. Tạo sự kiện địch vừa đi cú chính 2 bước.',
            'Quân Q · Xanh nhạt đã tới ô 2. Kỵ binh còn ẩn nên dùng được Nối vó.',
          ),
          step(
            use('XP-K:0'),
            'Dùng Sân của Kỵ binh để đẩy quân đó thêm 1 bước.',
            'Nối vó đưa địch tới ô 3 và thắp đèn đầu tiên. Thám mã đang đợi ở cùng hàng 3.',
          ),
          step(
            use('XP-K:1'),
            'Dùng Chạy đà để Kỵ binh tới hàng của quân địch vừa đi.',
            'Hàng đến có Thám mã nên Kỵ binh nhận Lực thứ hai. Nếu Thám mã ở hàng khác, Kỵ binh vẫn tiến được nhưng chỉ có 1 Lực.',
          ),
          step(
            use('XP-K:2'),
            'Kết thúc bằng L2. Quan sát số Lực còn lại sau khi trả phí.',
            'Truy kích cần 2 Lực nhưng chỉ tiêu 1. Địch rơi, Kỵ binh còn 1 Lực. Đèn thứ hai đã tắt.',
          ),
        ],
      },
      {
        id: 'song-kich',
        name: 'Liên Trận · Ghép hàng',
        objective: 'Kéo đồng minh ngang hàng để mở Vương Lệnh đánh đôi.',
        setup: { p: 'LT', q: 'TC', pos: [0, 0, 2, 0, 0, 4, 0, 3] },
        steps: [
          step(
            use('LT-H:0', 0),
            'Họa sư đang ở ô 2. Đưa Vua Gương đến cùng hàng và cấp 1 Lực.',
            'Hai quân nhà ngang hàng ngoài gốc đã mở Song kích. Vua vẫn ẩn dù được đặt và nhận Lực.',
          ),
          step(
            use('LT-V:0', 5, 7),
            'Dùng Song kích đánh hai quân Q gần Vực nhất.',
            'Một quân qua mép, một quân lên ô 4. Đòn có hai đích nên Dựng khiên của Lính gác không chặn được.',
          ),
        ],
      },
      {
        id: 'doi-gac',
        name: 'Thủ Thành · Đổi gác',
        objective: 'Một lần đổi chỗ mở hai phản ứng cho hai tướng.',
        setup: { p: 'TC', q: 'XP', pos: [0, 1, 4, 0, 0, 0, 3, 0] },
        steps: [
          step(
            use('TC-S:0', 1, 2),
            'Cứu Cung thủ ở mép bằng cách đổi ô với Lính gác.',
            'Sứ thần nhận 1 Lực. Lính gác vừa tiến do đổi chỗ, Cung thủ vừa lùi. Hai dấu này cùng tồn tại.',
          ),
          step(
            use('TC-S:1', 1),
            'Thưởng cho quân vừa tiến bằng L1 của Sứ thần.',
            'Thưởng công chỉ cần đủ ngưỡng 1, phí bằng 0. Sứ thần vẫn giữ đèn và Lính gác nhận 1 Lực.',
          ),
          step(
            use('TC-C:0', 6),
            'Dùng bước lùi lúc nãy để bắn quân Q ở ô 3.',
            'Tên đáp vẫn mở vì Cung thủ chưa di chuyển thêm. Q có thể chen vào giữa các chiêu khi đến quyền.',
          ),
        ],
      },
      {
        id: 'hop-ky',
        name: 'Tứ Sắc · Hợp kỳ',
        objective: 'Gom hai quân nhà và một địch cùng màu ô dù khác hàng.',
        setup: { p: 'TS', q: 'XP', force: { 0: 1 } },
        steps: [
          step(
            use('TS-D:0', 0),
            'Dùng Nhuộm cờ của Thợ dệt lên Kỳ Vương ở cầu Vàng.',
            'Kỳ Vương tới ô 1 và đủ 2 Lực. Màu ô dưới chân Vua trùng với ô gốc của Thợ dệt và của quân đối diện Thợ dệt.',
          ),
          step(
            use('TS-V:2', 1, 5),
            'Dùng Hợp kỳ. Chọn Thợ dệt nhận Lực rồi chọn địch đối diện cô ấy.',
            'Thợ dệt nhận 1 Lực. Địch bị đẩy 2 bước, đổi màu ô và rời thế Hợp kỳ. Màu cầu của cả ba quân vẫn giữ nguyên.',
          ),
        ],
      },
      {
        id: 'hoi-chieu',
        name: 'Thắp lại đúng đèn',
        objective: 'Dùng Móc giáp hai lần trong cùng một đợt.',
        setup: { p: ['XP-V', 'XP-T', 'XP-G', 'LT-C'], force: { 2: 1 }, pos: [0, 0, 2, 0, 0, 0, 2] },
        steps: [
          step(
            use('XP-G:1'),
            'Giáo úy có 1 Lực. Dùng L1 đẩy quân đối diện ra khỏi hàng.',
            'Móc giáp tiêu 1 Lực. Đèn thứ nhất tắt và hai quân trên cầu Xanh dương đã lệch hàng.',
          ),
          step(
            use('XP-T:0', 2),
            'Đưa Giáo úy trở lại ngang đối diện bằng Sân của Thám mã.',
            'Dẫn quân cấp đúng đèn thứ nhất. Móc giáp hồi ngay. Bật đèn khác sẽ không xóa dấu L1.',
          ),
          step(
            use('XP-G:1'),
            'Dùng lại Móc giáp trong đợt này.',
            'Giáo úy đẩy đối diện lên ô 4. Hồi đèn chỉ làm mới chiêu đúng bậc, không làm quân ẩn lại.',
          ),
        ],
      },
      {
        id: 'thang-vi',
        name: 'Từ Bá Vương đến Liệp Vương',
        objective: 'Tạo quân dẫn đầu, Thăng Vị và dùng L0 mới.',
        setup: { start: 'move', cmd: 5, force: { 0: 2 } },
        steps: [
          step(
            push(5, 2),
            'Cho địch đi cú chính 2 bước để tạo đúng một quân dẫn đầu.',
            'Bá Vương đủ 2 Lực và chỉ một địch xa gốc nhất. Nhánh Liệp Vương đã mở.',
          ),
          step(
            promote('XP-A'),
            'Chạm Bá Vương, mở Thăng Vị rồi chọn Liệp Vương trên cây và xác nhận.',
            'Vua lộ, mất hết Lực và thay cả năm chiêu. L0 mới dùng được khi đã lộ và không còn là Vương Lệnh.',
          ),
          step(
            use('XP-A:0'),
            'Dùng Truy dấu lên quân đang dẫn đầu.',
            'Quân dẫn đầu còn ẩn nên bị lộ và bị đẩy 1 bước. Liệp Vương tới cùng hàng và nhận 1 Lực.',
          ),
        ],
      },
      {
        id: 'thoai-vi',
        name: 'Cái giá của Hộ Giá',
        objective: 'Đọc cả Lực lẫn dạng Vua khi đối thủ được cứu.',
        setup: {
          q: 'XP',
          start: 'move',
          cmd: 4,
          forms: { 4: 'XP-A' },
          force: { 4: 3 },
          pos: [0, 0, 0, 0, 3],
          seals: [2, 1],
        },
        steps: [
          step(
            push(4, 2),
            'Liệp Vương có 3 Lực và còn 1 Ấn. Đẩy Vua này qua mép.',
            'Bá Vương về gốc, vẫn lộ và giữ đủ 3 Lực cùng dấu chiêu đã dùng. Khi đến quyền trong lượt Q, Vua có thể dùng Lực này nếu đúng thế.',
          ),
        ],
      },
    ],
  },
]
