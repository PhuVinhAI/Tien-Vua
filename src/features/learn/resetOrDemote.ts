import { action, allow, doStep as step, pass, push, use, type Example, type Lesson } from './course'
import { chargedKingAtEdge } from './promotionLesson'

export const spentKingAtEdge = {
  p: ['XP-V', 'XP-K', 'LT-H', 'XP-T'],
  cmd: 0,
  forms: { 0: 'XP-A' },
  pos: [3, 4, 4, 4, 4, 0, 0, 0],
  shown: [4],
  force: { 0: 3, 2: 2, 3: 2 },
  seals: [1, 3],
  lead: [use('XP-A:4', 4), pass, use('XP-T:2', 0, 2), allow, pass, use('LT-H:2', 0), allow, pass],
} satisfies Example

export const resetOrDemote: Lesson = {
  id: 'quy-nguyen-hay-thoai-vi',
  name: 'Quy Nguyên hay Thoái Vị?',
  objective: 'Chọn giữ 3 Lực hoặc dùng Ấn để lấy lại Vương Lệnh và quyền Vương Uy.',
  overview: [
    'Cùng một thế, Vua TV1 ở ô 4 với 3 Lực, còn 1 Ấn và nhận lệnh cú chính. Trước khi đẩy, hãy xét mình cần ra Vương Lệnh ngay hay cần giữ Lực để dùng Vương Uy.',
    'Quy Nguyên là lựa chọn chủ động khi đến quyền trong lượt mình. Chi 1 Ấn để Vua về gốc, ẩn và còn 0 Lực. Vương Lệnh và quyền Vương Uy được cấp lại. Lệnh cú chính vẫn trỏ cầu cũ.',
    'Nếu để Vua vượt mép khi còn Ấn, Hộ Giá tự động dùng 1 Ấn và cho Vua Thoái Vị. Vua về gốc, vẫn lộ, giữ Lực và trạng thái Vương Uy của nhánh. Nếu quyền ấy đã dùng, đủ 3 Lực vẫn chưa khai được Vương Uy gốc.',
    'Ở thế chỉ còn 1 Ấn, nếu dành Ấn đó cho Hộ Giá thì sau khi Vua về gốc, bạn đã hết phí Quy Nguyên.',
  ],
  setup: {},
  steps: [
    {
      title: 'Cần Vương Lệnh ngay',
      example: chargedKingAtEdge,
      ...step(
        action('reset', 0),
        'Liệp Vương có 3 Lực và 1 Ấn ở ô 4. Hãy chọn cách mở Vương Lệnh ngay trước cú chính.',
        'Quy Nguyên dùng Ấn cuối. Bá Vương về gốc, ẩn, còn 0 Lực. Lệnh cú chính vẫn trỏ cầu Vua.',
      ),
    },
    {
      title: 'Ra Vương Lệnh sau Quy Nguyên',
      ...step(
        use('XP-V:0', 4),
        'Bá Vương đã ẩn. Dùng Xé hàng đẩy Q · Vàng dù phe P còn 0 Ấn.',
        'Xé hàng đẩy Q · Vàng lên ô 2. Vua vẫn ẩn và có thể được đẩy từ gốc khi đến cú chính.',
      ),
    },
    {
      title: 'Cùng thế · Cần giữ 3 Lực',
      example: chargedKingAtEdge,
      ...step(
        pass,
        'Thử lại từ cùng thế. Bạn chọn cách nào để giữ đủ 3 Lực cho Vạn mã sau cú chính?',
        'Cú chính vẫn chỉ định Liệp Vương ở ô 4. Đường này dùng Ấn khi Vua vượt mép.',
        pass,
      ),
    },
    {
      title: 'Qua mép để Thoái Vị',
      ...step(
        push(0, 1),
        'Chọn +1 Rơi. Liệp Vương còn đúng 1 Ấn để được Hộ Giá.',
        'Hộ Giá dùng Ấn cuối. Bá Vương về gốc, vẫn lộ, giữ 3 Lực và quyền Vương Uy chưa dùng.',
      ),
    },
    {
      title: 'Dùng 3 Lực vừa giữ',
      ...step(
        use('XP-V:4', 5, 6),
        'P và Q còn hai cặp đối diện ở ô 2. Dùng Vạn mã lên Q · Xanh nhạt và Q · Xanh dương.',
        'Vạn mã tiêu 3 Lực để đẩy hai tướng xuống Vực. Giữ Lực qua Thoái Vị cho phép đánh ngay trong lượt.',
      ),
    },
    {
      title: 'Khi Vương Uy nhánh đã dùng',
      example: spentKingAtEdge,
      ...step(
        pass,
        'Liệp Vương đã khai Vương Uy rồi tích lại 3 Lực. Chọn Đẩy chính để khép đợt và thử Hộ Giá.',
        'Cú chính trỏ cầu Liệp Vương ở mép. Hãy kiểm tra Vương Uy gốc khi Vua quay về.',
      ),
    },
    {
      title: 'Giữ Lực, Vương Uy vẫn khóa',
      ...step(
        push(0, 1),
        'Đẩy Liệp Vương qua mép bằng +1 Rơi.',
        'Bá Vương vẫn lộ và giữ 3 Lực. Các cặp ngang đã đủ thế, Vạn mã vẫn khóa vì Vương Uy nhánh đã dùng.',
      ),
    },
    {
      title: 'Cùng thế · Cần cấp lại Vương Uy',
      example: spentKingAtEdge,
      ...step(
        action('reset', 0),
        'Xét lại thế trước cú chính. Bạn chọn cách nào để lấy lại quyền dùng Vương Uy?',
        'Bá Vương ẩn ở gốc và lấy lại Vương Lệnh cùng quyền Vương Uy. Cần tích lại 3 Lực và dựng đúng thế để khai Vạn mã.',
      ),
    },
  ],
}
