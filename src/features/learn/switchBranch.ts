import { doStep as step, pass, promote, push, use, type Example, type Lesson } from './course'

const atEdge: Example = {
  p: 'HT',
  q: 'LT',
  start: 'move',
  cmd: 0,
  force: { 0: 3 },
  seals: [1, 3],
  spentUy: 0,
}

export const switchBranch: Lesson = {
  id: 'doi-nhanh',
  version: 4,
  name: 'Thoái Vị rồi đổi nhánh',
  objective: 'Dùng Lực giữ lại sau Hộ Giá để đổi giữa hai nhánh của Triều Vương.',
  overview: [
    'Hộ Giá tiêu đúng 1 Ấn, đưa Vua đã Thăng Vị về TV0 ở gốc. Vua vẫn lộ, giữ Lực và dấu Uy.',
    'Hải Đăng Vương cần một Tướng ở Vực và một đồng minh ở ô 3. Nghịch Triều Vương cần một đồng minh ở mép đối diện địch ở ô 3–4.',
    'Khi lên nhánh mới, Vua tiêu hết Lực, giữ ô và số Ấn, được cấp Uy mới. Đối thủ có quyền tiếp theo.',
  ],
  setup: { ...atEdge, forms: { 0: 'HT-A' }, pos: [4, 4, 3, 0, 1, 3, 2, 0] },
  steps: [
    {
      title: 'Hải Đăng Vương về TV0',
      ...step(
        push(0, 1),
        'Đẩy Hải Đăng Vương vượt mép khi còn 1 Ấn và 3 Lực.',
        'Triều Vương về gốc và giữ 3 Lực. Mỏ neo vẫn ở mép đối diện một địch ô 3.',
      ),
    },
    {
      title: 'Lên Nghịch Triều Vương',
      ...step(
        promote('HT-B'),
        'Dùng thế ở mép của Mỏ neo để lên Nghịch Triều Vương.',
        'Vua nhận Uy mới và giữ ô gốc với 0 Lực.',
      ),
    },
    {
      title: 'Dùng L0 của nhánh mới',
      ...step(
        use('HT-B:0', 2),
        'Dùng Ép bờ lên Thợ lặn đang ở ô 3.',
        'Thợ lặn tiến đến mép, đẩy địch đối diện một bước. Vua giữ ô gốc.',
      ),
    },
    {
      title: 'Nghịch Triều Vương về TV0 trong lượt Q',
      example: {
        ...atEdge,
        start: 'pre',
        who: 1,
        forms: { 0: 'HT-B' },
        pos: [4, 3, 5, 0, 1, 1, 1, 0],
        lead: [pass],
      },
      ...step(
        pass,
        'Khép đợt trước và xem Q đẩy Nghịch Triều Vương vượt mép.',
        'Triều Vương giữ 3 Lực. Hãy chờ lượt P để lên dạng.',
        push(0, 1),
        pass,
      ),
    },
    {
      title: 'Chờ đến lượt P',
      ...step(
        pass,
        'Chọn Sang lượt. Kiểm tra Mỏ neo ở ô 3 và Thợ lặn ở Vực.',
        'P đến lượt, đủ thế lên Hải Đăng Vương.',
      ),
    },
    {
      title: 'Lên Hải Đăng Vương',
      ...step(
        promote('HT-A'),
        'Mở Cây Thăng Vị, chọn Hải Đăng Vương rồi xác nhận.',
        'Vua giữ ô gốc và 0 Ấn, tiêu hết Lực và nhận quyền Uy mới.',
      ),
    },
  ],
}
