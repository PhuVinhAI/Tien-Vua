import { doStep as step, pass, promote, push, use, type Example, type Lesson } from './course'
import { chargedKingAtEdge } from './promotionLesson'

const fewAllies: Example = {
  ...chargedKingAtEdge,
  pos: [4, 5, 6, 1, 1, 1, 1, 0],
  start: 'move',
  spentUy: 0,
}

export const switchBranch: Lesson = {
  id: 'doi-nhanh',
  version: 3,
  name: 'Thoái Vị rồi đổi nhánh',
  objective: 'Dùng Lực giữ lại sau Hộ Giá để đổi giữa Trấn Vương và Cô Vương của Thủ Thành.',
  overview: [
    'Hộ Giá tiêu đúng 1 Ấn, đưa Vua TV1 về TV0 ở gốc. Vua vẫn lộ, giữ Lực và dấu Uy.',
    'Nhân Vương lên Trấn Vương khi có hai đồng minh đứng trước, trong đó có ít nhất một quân ở mép. Khi mất hai cầu nhà và còn tối đa 1 Ấn, Nhân Vương có thể lên Cô Vương.',
    'Nhánh mới tiêu hết Lực và giữ nguyên ô cùng số Ấn. Nhánh cấp một quyền Vương Uy. Đối thủ đi tiếp trước.',
  ],
  setup: fewAllies,
  steps: [
    {
      title: 'Trấn Vương về TV0',
      ...step(
        push(0, 1),
        'Trấn Vương đã dùng Uy. Đẩy Vua vượt mép khi còn 1 Ấn và 3 Lực.',
        'Nhân Vương về gốc và giữ 3 Lực. Hai cầu nhà đang trống.',
      ),
    },
    {
      title: 'Lên Cô Vương',
      ...step(
        promote('TC-B'),
        'Chọn Cô Vương vì hai Tướng đang ở Vực hoặc bị trục xuất.',
        'Nhánh mới cấp quyền Vương Uy. Cô Vương có 0 Lực và giữ ô gốc.',
      ),
    },
    {
      title: 'Dùng L0 của Cô Vương',
      ...step(
        use('TC-B:0'),
        'Đến quyền, dùng Độc hành để Cô Vương tiến ra cầu.',
        'Cô Vương tiến hai ô. Có thể dùng Độc hành với 0 Lực khi hai cầu nhà trống.',
      ),
    },
    {
      title: 'Cô Vương về TV0 trong lượt Q',
      example: {
        ...chargedKingAtEdge,
        start: 'pre',
        forms: { 0: 'TC-B' },
        who: 1,
        pos: [4, 4, 2, 0, 1, 1, 1, 0],
        lead: [pass],
      },
      ...step(
        pass,
        'Khép đợt trước. Xem Q đẩy Cô Vương vượt mép bằng Cú chính.',
        'Nhân Vương giữ 3 Lực. Hãy chờ lượt P để lên dạng.',
        push(0, 1),
        pass,
      ),
    },
    {
      title: 'Chờ đến lượt P',
      ...step(
        pass,
        'Chọn Sang lượt. Kiểm tra hai Tướng còn tiến xa hơn Nhân Vương.',
        'P đến lượt. Lính gác đã ở mép, Cung thủ ở ô 2, Nhân Vương đủ thế lên Trấn Vương.',
      ),
    },
    {
      title: 'Lên Trấn Vương',
      ...step(
        promote('TC-A'),
        'Mở Cây Thăng Vị, chọn Trấn Vương rồi xác nhận.',
        'Vua giữ ô gốc và 0 Ấn, tiêu hết Lực và nhận quyền Vương Uy của Trấn Vương.',
      ),
    },
  ],
}
