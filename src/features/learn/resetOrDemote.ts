import { action, doStep as step, pass, push, retreat, use, type Lesson } from './course'
import { chargedKingAtEdge, spentKingAtEdge } from './promotionLesson'

export const resetOrDemote: Lesson = {
  id: 'quy-nguyen-hay-thoai-vi',
  version: 3,
  name: 'Quy Nguyên hay Thoái Vị?',
  objective: 'Chọn giữ 3 Lực hoặc dùng Ấn để lấy lại Vương Lệnh và quyền Vương Uy.',
  overview: [
    'Trấn Vương ở ô 4 với 3 Lực, còn 1 Ấn và nhận lệnh Cú chính. Trước khi đẩy, hãy xét mình cần ra Vương Lệnh ngay hay cần giữ Lực để dùng Vương Uy.',
    'Quy Nguyên chủ động tiêu 1 Ấn để Vua về gốc, ẩn với 0 Lực. Vương Lệnh và quyền Vương Uy được cấp lại. Lệnh Cú chính vẫn trỏ cầu cũ.',
    'Hộ Giá tự động dùng 1 Ấn khi Vua vượt mép. Vua Thoái Vị về gốc, vẫn lộ, giữ Lực và giữ dấu đã dùng Uy của dạng vừa rời.',
    'Nếu dành Ấn cuối cho Hộ Giá, bạn đã hết phí Quy Nguyên khi Vua về gốc.',
  ],
  setup: chargedKingAtEdge,
  steps: [
    {
      title: 'Cần Vương Lệnh ngay',
      ...step(
        action('reset', 0),
        'Trấn Vương có 3 Lực và 1 Ấn ở ô 4. Hãy mở Vương Lệnh trước Cú chính.',
        'Quy Nguyên dùng Ấn cuối. Nhân Vương về gốc, ẩn, còn 0 Lực.',
      ),
    },
    {
      title: 'Ra Vương Lệnh sau Quy Nguyên',
      ...step(
        retreat(1),
        'Dùng Rút Về Cửa để Lính gác lùi 1 ô khi có bạn cùng hàng 3.',
        'Nhân Vương vẫn ẩn. Lính gác lùi về ô 2, giữ lệnh cho cầu Vua.',
      ),
    },
    {
      title: 'Cùng thế · Cần giữ 3 Lực',
      example: {},
      ...step(
        pass,
        'Thử lại từ cùng thế. Nhường để tới Cú chính và giữ 3 Lực.',
        'Cú chính vẫn chỉ định Trấn Vương ở mép.',
        pass,
      ),
    },
    {
      title: 'Qua mép để Thoái Vị',
      ...step(
        push(0, 1),
        'Chọn +1 Rơi để dùng Ấn cuối cho Hộ Giá.',
        'Nhân Vương về gốc, vẫn lộ và giữ 3 Lực cùng quyền Vương Uy chưa dùng.',
      ),
    },
    {
      title: 'Dùng 3 Lực vừa giữ',
      ...step(
        use('TC-V:4', 1, 2),
        'Hai Tướng nhà vẫn ở ô 3. Khai Thu Tuyến để thu cả hai.',
        'Vương Uy dùng 3 Lực, lùi hai Tướng về ô 2 và cấp mỗi Tướng 1 Lực.',
      ),
    },
    {
      title: 'Khi Vương Uy đã dùng',
      example: spentKingAtEdge,
      ...step(
        pass,
        'Thử khi Trấn Vương đã dùng Uy rồi nạp lại 3 Lực. Nhường để tới Cú chính.',
        'Kiểm tra Vương Uy gốc sau khi Vua về gốc.',
        pass,
      ),
    },
    {
      title: 'Giữ Lực, Vương Uy vẫn khóa',
      ...step(
        push(0, 1),
        'Đẩy Trấn Vương qua mép bằng +1 Rơi.',
        'Nhân Vương giữ 3 Lực và dấu đã dùng Uy. Thu Tuyến vẫn khóa.',
      ),
    },
    {
      title: 'Cùng thế · Cần cấp lại Vương Uy',
      example: spentKingAtEdge,
      ...step(
        action('reset', 0),
        'Chọn cách cấp lại quyền Vương Uy ngay trước Cú chính.',
        'Nhân Vương về gốc ẩn, có lại Vương Lệnh và quyền Vương Uy. Cần tích lại 3 Lực để khai Uy.',
      ),
    },
  ],
}
