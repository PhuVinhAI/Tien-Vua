import { doStep as step, pass, promote, push, use, type Example, type Lesson } from './course'

const atEdge: Example = {
  p: 'PB',
  q: 'LT',
  start: 'move',
  cmd: 0,
  force: { 0: 3 },
  seals: [1, 3],
  spentUy: 0,
}

export const switchBranch: Lesson = {
  id: 'doi-nhanh',
  version: 5,
  name: 'Thoái Vị rồi đổi nhánh',
  objective: 'Dùng Lực giữ lại sau Hộ Giá để đổi giữa hai nhánh của Tâm Bão Vương.',
  overview: [
    'Hộ Giá tiêu đúng 1 Ấn, đưa Vua đã Thăng Vị về TV0 ở gốc. Vua vẫn lộ, giữ Lực và dấu Uy.',
    'Điều Phong Vương cần Bão Biển còn ít nhất hai nhịp và có địch ở ô 3–4. Hộ Đê Vương cần Cầu Ngập và hai đồng minh lần lượt giữ ô 1 và 3. Cả hai cần Vua ở ô 0–2.',
    'Khi lên nhánh mới, Vua tiêu hết Lực, giữ ô và số Ấn, được cấp Uy mới. Đối thủ có quyền tiếp theo.',
  ],
  setup: {
    ...atEdge,
    forms: { 0: 'PB-F2' },
    pos: [4, 4, 3, 0, 3, 2, 2, 0],
    storm: { owner: 0, remaining: 3, pulled: 0 },
  },
  steps: [
    {
      title: 'Hộ Đê Vương về TV0',
      ...step(
        push(0, 1),
        'Đẩy Hộ Đê Vương vượt mép khi còn 1 Ấn và 3 Lực.',
        'Tâm Bão Vương về gốc và giữ 3 Lực. Bão Biển vẫn còn và địch đối diện đang ở ô 3.',
      ),
    },
    {
      title: 'Lên Điều Phong Vương',
      ...step(
        promote('PB-F1'),
        'Dùng Lực vừa giữ và thế Bão Biển để lên Điều Phong Vương.',
        'Vua nhận Uy mới và giữ ô gốc với 0 Lực.',
      ),
    },
    {
      title: 'Dùng L0 của nhánh mới',
      ...step(
        use('PB-F1:0', 4),
        'Dùng Quét Gió lên địch đối diện đang ở ô 3.',
        'Địch lên mép. Vua giữ ô gốc.',
      ),
    },
    {
      title: 'Điều Phong Vương về TV0 trong lượt Q',
      example: {
        ...atEdge,
        start: 'pre',
        who: 1,
        forms: { 0: 'PB-F1' },
        pos: [4, 3, 1, 0, 1, 1, 1, 0],
        fields: [{ id: 'flood', owner: 0, scope: 'own', expires: 6, spent: 0 }],
        lead: [pass],
      },
      ...step(
        pass,
        'Khép đợt trước và xem Q đẩy Điều Phong Vương vượt mép.',
        'Tâm Bão Vương giữ 3 Lực. Hãy chờ lượt P để lên dạng.',
        push(0, 1),
        pass,
      ),
    },
    {
      title: 'Chờ đến lượt P',
      ...step(
        pass,
        'Chọn Sang lượt. Kiểm tra hai đồng minh giữ ô 1 và 3 trên Cầu Ngập.',
        'P đến lượt, đủ thế lên Hộ Đê Vương.',
      ),
    },
    {
      title: 'Lên Hộ Đê Vương',
      ...step(
        promote('PB-F2'),
        'Mở Cây Thăng Vị, chọn Hộ Đê Vương rồi xác nhận.',
        'Vua giữ ô gốc và 0 Ấn, tiêu hết Lực và nhận quyền Uy mới.',
      ),
    },
  ],
}
