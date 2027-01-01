import { type Chapter, type CourseLesson, action, pass, push, doStep as step } from './course'
import { mainMove } from './mainMove'
import { sanAndLo } from './sanAndLo'
import { forceLesson } from './forceLesson'
import { kingLesson } from './kingLesson'
import { promotionLesson } from './promotionLesson'
import { fallenGenerals } from './fallenGenerals'
import { fieldAndWeather } from './fieldAndWeather'

export const basics: Chapter<CourseLesson> = {
  name: 'Cơ bản',
  icon: 'board',
  lessons: [
    {
      id: 'chot-doi',
      name: 'Chốt đội, bốc phe và gán màu',
      objective: 'Chốt bốn ID, bốc P/Q rồi gán màu kín. Tập chọn cầu P phải đẩy ở lượt đầu.',
      setup: { start: 'open', me: 1, q: ['TC-L', 'TC-V', 'TC-C', 'TC-S'] },
      steps: [
        step(
          action('open', 0),
          'Bạn là Q. Hãy chỉ cầu Vàng của P để mở màn.',
          'Cầu Vàng nhận lệnh mở màn. Các quân của P vẫn ẩn.',
          pass,
        ),
        step(
          pass,
          'P đã nhường. Khép đợt trước để P thực hiện cú chính.',
          'P đẩy quân trên cầu Vàng từ gốc lên ô 1. Chạm tên phe để xem bốn ID đã công khai.',
          push(0, 1),
        ),
      ],
    },
    {
      id: 'mo-man',
      kind: 'guide',
      version: 3,
      name: 'Nhận diện sân Vân Hải',
      objective: 'Nhận diện cầu, Vực, quân, Lực, Ấn và các huy hiệu loại sân, thời tiết.',
      setup: {
        me: 1,
        q: ['TC-L', 'TC-V', 'TC-C', 'TC-S'],
        pos: [0, 1, 1, 6, 0, 2, 2, 5],
        shown: [2, 3, 5, 6],
        force: { 2: 1, 5: 1, 6: 2 },
        seals: [3, 2],
      },
      steps: [
        {
          title: 'Hai phe P và Q',
          text: 'Hai bảng tên nằm ở hai đầu sân. Bảng ghi “Bạn” là phe của bạn.',
          cue: { lanes: [], area: 'teams' },
        },
        {
          title: 'Cầu và các ô',
          text: 'Mỗi phe có bốn cầu màu. Mỗi cầu có năm ô, từ gốc 0 sát bảng tên đến mép 4 sát Vực.',
          cue: { lanes: [6], area: 'bridge' },
        },
        {
          title: 'Vực',
          text: 'Vực nằm giữa hai phe. Bảng ghi “Vực” trên cầu Hồng cho biết quân đang ở ngoài cầu.',
          cue: { lanes: [7], area: 'chasm', cell: 5 },
        },
        {
          title: 'Trục xuất',
          text: 'Cầu Hồng của P hiện nhãn “Trục xuất”. Quân này đang ở khu riêng, ngoài cầu và Vực.',
          cue: { lanes: [3], cell: 6 },
        },
        {
          title: 'Vua và Tướng',
          text: 'Quân số 1 có vương miện là Vua. Các quân số 2, 3 và 4 là Tướng.',
          cue: { lanes: [5, 6], cell: 2 },
        },
        {
          title: 'Quân ẩn và quân lộ',
          text: 'Dấu ? chỉ quân chưa biết thân phận. Quân có nhãn “Lộ” hiện tên và số công khai.',
          cue: { lanes: [1, 2], cell: 1 },
        },
        {
          title: 'Đèn Lực',
          text: 'Ba đèn cạnh tên quân cho biết lượng Lực. Cung thủ có hai đèn sáng, tức 2 Lực.',
          cue: { lanes: [6], power: true },
        },
        {
          title: 'Hàng Ấn của phe',
          text: 'Ấn nằm cạnh tên phe. Phe Q có số 2 và hai biểu tượng Ấn sáng.',
          cue: { lanes: [], seal: 1 },
        },
        {
          title: 'Huy hiệu loại sân',
          text: 'Bấm huy hiệu cạnh tên từng phe để xem loại sân và hiệu ứng của phe đó. Trong thế này hai bên đều là Cầu Mây.',
          cue: { lanes: [], area: 'terrain' },
        },
        {
          title: 'Huy hiệu thời tiết',
          text: 'Bấm Trời Quang trên thanh đầu để xem thời tiết chung. Bảng báo hiện nhanh khi vào trận hoặc khi thời tiết đổi.',
          cue: { lanes: [], area: 'weather' },
        },
      ],
    },
    mainMove,
    sanAndLo,
    forceLesson,
    kingLesson,
    promotionLesson,
    fallenGenerals,
    fieldAndWeather,
  ],
}
