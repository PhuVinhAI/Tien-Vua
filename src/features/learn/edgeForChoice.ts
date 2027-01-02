import {
  allow,
  doStep as step,
  pass,
  push,
  retreat,
  use,
  type Example,
  type Lesson,
} from './course'

const opening: Example = {
  q: 'TC',
  start: 'move',
  cmd: 1,
  pos: [0, 3, 0, 0, 0, 2, 3, 5],
  force: { 1: 1, 6: 2 },
}

export const edgeForChoice: Lesson = {
  id: 'day-mep-chon-mau',
  version: 3,
  name: 'Đẩy mép để chọn màu',
  objective: 'Đưa tướng nhà từ ô 3 lên mép để cú chính của đối thủ mở quyền chọn màu cho mình.',
  overview: [
    'Chọn một tướng nhà ở ô 3 đang được phép đẩy. Đẩy +1 vào ô 4, nơi màu ô trùng màu cầu. Vì P đẩy 1 bước, lệnh lượt Q trỏ lại đúng cầu của tướng P.',
    'Nếu tướng vẫn ở mép khi tới cú chính, Q buộc đẩy nó +1 xuống Vực. Tướng giữ Lực. Vì quân rơi thuộc P, lượt P kế tiếp được chọn một cầu còn quân của Q.',
    'Nếu P đẩy +2 từ ô 3, tướng rơi ngay trong lượt P và Q sẽ được chọn màu ở lượt kế. Nếu Q cho tướng rơi bằng chiêu trước cú chính, Q còn cú chính để chốt một lệnh mới.',
  ],
  setup: opening,
  steps: [
    {
      title: 'Từ ô 3 lên mép 4',
      ...step(
        push(1, 1),
        'Đẩy Kỵ binh của P · Xanh nhạt từ ô 3 lên mép 4 bằng +1.',
        'Ô 4 lót Xanh nhạt, trùng màu cầu của Kỵ binh. Lượt Q sẽ nhận đúng lệnh P · Xanh nhạt.',
      ),
    },
    {
      title: 'Giữ tướng ở mép',
      ...step(
        pass,
        'Chọn Nhường để giữ Kỵ binh ở ô 4 tới lượt Q.',
        'Q đã nhường trước cú chính. Lệnh vẫn trỏ P · Xanh nhạt ở mép 4.',
        pass,
        pass,
      ),
    },
    {
      title: 'Q buộc đẩy +1 Rơi',
      ...step(
        pass,
        'Chạm Đẩy chính. Xem nước duy nhất của Q khi Kỵ binh vẫn đứng ở mép 4.',
        'Q đẩy Kỵ binh xuống Vực. Tướng giữ 1 Lực. Cú chính làm quân P rơi, nên lệnh lượt P mở các màu của Q.',
        push(1, 1),
      ),
    },
    {
      title: 'Khép lượt Q',
      ...step(
        pass,
        'P được mở đợt chiêu sau cú rơi của tướng nhà. Nhường để đi tiếp đến lượt P.',
        'Đến lượt P. Lệnh chọn màu phe Q đi theo cú chính làm rơi Kỵ binh.',
        pass,
      ),
    },
    {
      title: 'Xem các màu đang mở',
      ...step(
        pass,
        'Nhường đợt trước cú chính để xem các cầu P được chọn.',
        'P có thể đẩy Vàng, Xanh nhạt hoặc Xanh dương của Q. Quân Q · Hồng đang ở Vực.',
        pass,
      ),
    },
    {
      title: 'Tự chọn màu phe Q',
      freeMove: true,
      ...step(
        push(5, 1),
        'Chọn một màu còn quân của Q rồi thực hiện cú chính. Có thể chọn bất kỳ cầu nào đang sáng.',
        'P đã dùng quyền chọn màu của lượt này. Cú chính vừa đi tạo lệnh mới cho lượt kế.',
      ),
    },
    {
      title: 'Q đẩy rơi bằng chiêu',
      example: {
        pos: [0, 3, 0, 0, 0, 2, 2, 5],
        lead: [push(1, 1), pass, pass, retreat(5), allow, pass, use('TC-C:2', 5)],
      },
      ...step(
        allow,
        'Thử lại cùng thế. Q rút Lính gác rồi khai Tên Sát Mép trước cú chính. Chọn Cho qua để xem lệnh.',
        'Kỵ binh vào Vực vì Tên Sát Mép. Lệnh gốc vẫn là P · Xanh nhạt. Q được chọn cầu Q để đi cú chính vì cầu nhận lệnh đang trống.',
      ),
    },
    {
      title: 'Q dùng cú chính chốt màu',
      ...step(
        pass,
        'Nhường để Q đẩy +1 trên cầu Vàng của Q. Quan sát lệnh chốt cho lượt P.',
        'Q đáp ở ô 1 lót Xanh nhạt. Lượt P nhận lệnh cố định Q · Xanh nhạt. Cú chính vượt mép ở thế trước mới mở quyền chọn màu cho P.',
        pass,
        push(4, 1),
        pass,
      ),
    },
  ],
}
