import { CHOOSE_Q } from '../../core/orders.ts'
import {
  action,
  doStep as step,
  pass,
  push,
  type Example,
  type Instruction,
  type Lesson,
} from './course'

function example(
  title: string,
  setup: Example,
  i: number,
  distance: 1 | 2,
  goal: string,
  note: string,
): Instruction {
  return { ...step(push(i, distance), goal, note), title, example: setup }
}

const edge = { cmd: 1, pos: [0, 3] }
const absent = { cmd: 1, pos: [0, 5] }
const kingAtEdge = { cmd: 4, pos: [0, 0, 0, 0, 3], shown: [4] }
const returnToRoot = { start: 'pre' as const, lead: [action('reset', 1), pass, pass] }

export const mainMove: Lesson = {
  id: 'nuoc-dau',
  version: 2,
  name: 'Cú chính và lệnh kế',
  objective: 'Thử đẩy 1 ô, 2 ô, rơi qua mép và chọn cầu khi quân nhận lệnh đang vắng.',
  overview: [
    'P và Q thay phiên đi lượt. Sau khi hai bên nhường ở đầu lượt, chủ lượt đẩy đúng một quân theo lệnh. Cú chính không thể bị chặn.',
    'Khi quân đáp trên cầu, lấy màu lót ô đáp. +1 giao lệnh cho phe vừa đẩy, +2 giao lệnh cho phe kia. Người đi lượt kế có thể phải đẩy quân đối phương.',
    'Ở ô 4 chỉ được +1 Rơi. Khi quân vượt mép, lượt kế chọn cầu còn quân ở phe đối diện quân rơi. Nếu đến cú chính mà cầu nhận lệnh vẫn trống, chọn cầu còn quân ở phe đối diện cầu trống.',
  ],
  setup: { start: 'move', cmd: 0 },
  steps: [
    example(
      'Quân P · +1',
      {},
      0,
      1,
      'Mỗi lượt có một cú chính. Chọn +1 trên cầu Vàng của P.',
      'Ô 1 lót Xanh nhạt. Vì P đẩy 1 ô, lệnh trỏ vào P · Xanh nhạt.',
    ),
    example(
      'Quân P · +2',
      {},
      0,
      2,
      'Thử +2 từ cùng vị trí ban đầu trên cầu Vàng của P.',
      'Ô 2 lót Xanh dương. Vì P đẩy 2 ô, lệnh trỏ vào Q · Xanh dương.',
    ),
    example(
      'Quân Q · +1',
      { cmd: 4, pos: [0, 0, 0, 0, 2] },
      4,
      1,
      'Lệnh trỏ vào Vàng của Q ở ô 2. Đẩy quân đó +1.',
      'P là người đẩy. +1 lấy màu Hồng ở ô 3 cho lệnh P · Hồng.',
    ),
    example(
      'Quân Q · +2',
      { cmd: 4, pos: [0, 0, 0, 0, 2] },
      4,
      2,
      'Từ cùng ô 2, đẩy Vàng của Q +2 tới mép.',
      'Ô 4 vẫn nằm trên cầu. Ô đáp lót Vàng, nên +2 cho lệnh Q · Vàng.',
    ),
    example(
      'Đến mép bằng +1',
      edge,
      1,
      1,
      'Quân Xanh nhạt của P ở ô 3. Chọn +1 để tới mép.',
      'Quân dừng ở ô 4 màu Xanh nhạt. Lệnh trỏ vào P · Xanh nhạt.',
    ),
    example(
      'Quân P rơi · +2',
      edge,
      1,
      2,
      'Từ cùng ô 3, chọn +2 Rơi trên cầu Xanh nhạt của P.',
      'Quân P vượt mép và vào Vực. Lệnh mở các cầu còn quân của phe Q.',
    ),
    example(
      'Quân P rơi · +1',
      { cmd: 1, pos: [0, 4] },
      1,
      1,
      'Quân Xanh nhạt của P đang ở ô 4. Chọn +1 Rơi, lựa chọn duy nhất ở mép.',
      'Quân rơi thuộc P, nên lệnh mở các cầu còn quân của Q dù cú đẩy chỉ dài 1 ô.',
    ),
    example(
      'Quân Q rơi · +1',
      { cmd: 5, pos: [0, 0, 0, 0, 0, 4] },
      5,
      1,
      'Chọn +1 Rơi cho quân Xanh nhạt của Q đang ở mép 4.',
      'Quân rơi thuộc Q. Lệnh mở các cầu còn quân của phe P.',
    ),
    example(
      'Quân Q rơi · +2',
      { cmd: 5, pos: [0, 0, 0, 0, 0, 3] },
      5,
      2,
      'Quân Xanh nhạt của Q ở ô 3. Chọn +2 Rơi.',
      'Quân Q đã vượt mép. Q đi lượt kế và chọn đẩy một quân còn trên cầu của P.',
    ),
    example(
      'Lệnh chọn phe',
      { cmd: CHOOSE_Q, pos: [0, 5, 0, 0, 0, 0, 1], ...returnToRoot },
      6,
      2,
      'Quân P đã về gốc sau khi rơi. Lệnh vẫn chọn phe Q. Thử +2 trên Q · Xanh dương.',
      'Lệnh chọn phe giữ nguyên khi quân rơi về gốc. Cú chính mới chốt Q · Xanh nhạt.',
    ),
    example(
      'Vua rơi có Hộ Giá',
      { ...kingAtEdge, seals: [3, 1] },
      4,
      2,
      'Đẩy +2 Rơi Vua Vàng của Q khi Q còn 1 Ấn.',
      'Vua Q về gốc nhờ Hộ Giá. Lệnh vẫn chọn cầu của P vì quân Q đã vượt mép.',
    ),
    example(
      '+1 vào màu có quân ở Vực',
      { pos: [0, 5] },
      0,
      1,
      'Đẩy Vàng của P +1 để thấy chuyện gì xảy ra khi màu ô đáp dẫn tới một cầu trống.',
      'Ô đáp lót Xanh nhạt. Nếu P · Xanh nhạt vẫn ở Vực khi tới cú chính kế, Q chọn một cầu còn quân của Q.',
    ),
    example(
      '+2 vào màu có quân đã trục xuất',
      { pos: [0, 0, 0, 0, 0, 0, 6] },
      0,
      2,
      'Đẩy Vàng của P +2. Ô 2 lót Xanh dương, nhưng Q · Xanh dương đã bị trục xuất.',
      'Nếu Q · Xanh dương vẫn vắng khi tới cú chính kế, Q chọn đẩy một quân còn trên cầu của P.',
    ),
    example(
      'Đích đang ở Vực',
      absent,
      7,
      1,
      'Lệnh P · Xanh nhạt vắng quân. Trong các cầu Q đang được mở, thử +1 trên cầu Hồng.',
      'Chọn trong phe đối diện quân vắng. Ô đáp lần này lót Vàng, tạo lệnh P · Vàng.',
    ),
    example(
      'Đích đã trục xuất',
      { cmd: 7, pos: [0, 0, 0, 5, 0, 0, 0, 6] },
      2,
      2,
      'Quân Q · Hồng đã bị trục xuất. Trong các cầu P có quân, thử +2 trên cầu Xanh dương.',
      'Chỉ các cầu P còn quân được mở. +2 vào ô Vàng tạo lệnh Q · Vàng.',
    ),
    example(
      'Quân về lại cầu',
      { ...absent, ...returnToRoot },
      1,
      1,
      'P · Xanh nhạt đã Quy Nguyên trước cú chính. Đẩy đúng quân đó +1 từ gốc.',
      'Quy Nguyên đưa quân nhận lệnh về gốc. P phải đẩy đúng P · Xanh nhạt. Ô 1 lót Xanh dương tạo lệnh P · Xanh dương.',
    ),
    example(
      'Vua rơi khi hết Ấn',
      { ...kingAtEdge, seals: [3, 0] },
      4,
      2,
      'Đẩy +2 Rơi Vua Vàng của Q khi Q còn 0 Ấn.',
      'Vua Q hết Ấn và rơi qua mép. Ván kết thúc ngay tại cú chính.',
    ),
  ],
}
