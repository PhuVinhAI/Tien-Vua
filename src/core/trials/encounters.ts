import type { Difficulty } from '../difficulty.ts'

export const trialRegions = [
  { id: 'ben-may', name: 'Bến Mây', symbol: 'learn' },
  { id: 'cau-nguoc-trieu', name: 'Cầu Ngược Triều', symbol: 'wave' },
  { id: 'van-mon', name: 'Vân Môn', symbol: 'trials' },
] as const

type Region = (typeof trialRegions)[number]['id']
type Team = readonly [string, string, string, string]
type Encounter = {
  id: string
  region: Region
  kind: 'main' | 'boss' | 'side'
  title: string
  opponent: string
  team: Team
  after: string | null
  difficulty: Difficulty
  hint: string
  lesson: string
}

const lienTran = ['LT-V', 'LT-C', 'LT-H', 'LT-P'] as const
const thuThanh = ['TC-V', 'TC-L', 'TC-C', 'TC-S'] as const
const xungPhong = ['XP-V', 'XP-K', 'XP-G', 'XP-T'] as const
const tuSac = ['TS-V', 'TS-D', 'TS-X', 'TS-H'] as const
const hoiTrieu = ['HT-V', 'HT-N', 'HT-L', 'HT-H'] as const

// IDs identify encounters in saves. Their order and position on the map may change.
export const trialEncounters = [
  {
    id: 'don-may',
    region: 'ben-may',
    kind: 'main',
    title: 'Đón mây',
    opponent: 'Liên Trận',
    team: lienTran,
    after: null,
    difficulty: 'easy',
    hint: 'Máy nhường hai đợt chiêu và chỉ chọn Cú chính. Thử xem ô đáp trước khi chọn +1 hoặc +2.',
    lesson: 'nuoc-dau',
  },
  {
    id: 'doc-lenh',
    region: 'ben-may',
    kind: 'main',
    title: 'Đọc lệnh',
    opponent: 'Thủ Thành',
    team: thuThanh,
    after: 'don-may',
    difficulty: 'easy',
    hint: 'Máy bắt đầu chọn số bước theo màu và phe của quân nhận lệnh ở lượt kế.',
    lesson: 'nuoc-dau',
  },
  {
    id: 'xe-hang',
    region: 'ben-may',
    kind: 'main',
    title: 'Điều Quân',
    opponent: 'Xung Phong',
    team: xungPhong,
    after: 'doc-lenh',
    difficulty: 'easy',
    hint: 'Bá Vương có thể dùng Điều Quân trước Cú chính để đưa Kỵ binh lên trước một hàng.',
    lesson: 'ho-gia',
  },
  {
    id: 'giu-ben',
    region: 'ben-may',
    kind: 'boss',
    title: 'Chủ Bến Mây',
    opponent: 'Thủ Thành',
    team: thuThanh,
    after: 'xe-hang',
    difficulty: 'easy',
    hint: 'Từ đây máy dùng đủ quyền. Nhân Vương lùi một quân để mở đường Tên Qua Cửa của Cung thủ.',
    lesson: 'mau-lenh',
  },
  {
    id: 'song-kich',
    region: 'ben-may',
    kind: 'side',
    title: 'Song chỉnh',
    opponent: 'Liên Trận',
    team: lienTran,
    after: 'giu-ben',
    difficulty: 'easy',
    hint: 'Vua Gương dàn hai cặp bằng Song chỉnh. Giữ hai quân ở hai hàng khác nhau để giảm cơ hội ghép.',
    lesson: 'ho-gia',
  },
  {
    id: 'bam-vo',
    region: 'ben-may',
    kind: 'side',
    title: 'Mở Cầu',
    opponent: 'Xung Phong',
    team: xungPhong,
    after: 'giu-ben',
    difficulty: 'easy',
    hint: 'Kỵ binh mở cầu lúc hai quân đối diện còn ở gốc. Thám mã có thể cấp Lực ngay khi Bá Vương đã có đích đánh.',
    lesson: 'mau-lenh',
  },
  {
    id: 'doc-sac',
    region: 'cau-nguoc-trieu',
    kind: 'main',
    title: 'Đọc sắc',
    opponent: 'Tứ Sắc',
    team: tuSac,
    after: 'giu-ben',
    difficulty: 'normal',
    hint: 'Tứ Sắc đẩy địch vào màu có người giữ rồi Nối sang một quân khác. Dời một trong hai đích để cắt đường Nối.',
    lesson: 'nuoc-dau',
  },
  {
    id: 'keo-trieu',
    region: 'cau-nguoc-trieu',
    kind: 'main',
    title: 'Kéo triều',
    opponent: 'Hồi Triều',
    team: hoiTrieu,
    after: 'doc-sac',
    difficulty: 'normal',
    hint: 'Mỏ neo ở ô 2–3 có thể kéo Thợ lặn về. Cẩn thận nếu quân đối diện đang ở ô 3–4.',
    lesson: 'vuc',
  },
  {
    id: 'doi-trieu',
    region: 'cau-nguoc-trieu',
    kind: 'main',
    title: 'Đổi triều',
    opponent: 'Hồi Triều',
    team: hoiTrieu,
    after: 'keo-trieu',
    difficulty: 'normal',
    hint: 'Triều Vương dồn Lực cho Tướng đã lộ để tiến lên ép quân đối diện, rồi tìm đường đưa quân về gốc.',
    lesson: 'mat-dich',
  },
  {
    id: 'bon-ky',
    region: 'cau-nguoc-trieu',
    kind: 'boss',
    title: 'Chủ Cầu Ngược Triều',
    opponent: 'Tứ Sắc',
    team: tuSac,
    after: 'doi-trieu',
    difficulty: 'normal',
    hint: 'Kỳ Vương giữ Lực để lên dạng hoặc khai Uy. Khi Tán Kỳ Vương đã Nối trước Cú chính, phá màu đáp hoặc chặn đòn Nối ở đợt sau.',
    lesson: 'ho-gia',
  },
  {
    id: 'che-co',
    region: 'cau-nguoc-trieu',
    kind: 'side',
    title: 'Che cờ',
    opponent: 'Tứ Sắc',
    team: tuSac,
    after: 'doc-sac',
    difficulty: 'normal',
    hint: 'Kỳ vệ gác theo màu ô. Hộ Sắc đủ 3 Lực có thể đỡ cả Uy hoặc Tuyệt Kỹ nhắm đồng minh sát mép cùng màu.',
    lesson: 'mau-lenh',
  },
  {
    id: 'song-nguoc',
    region: 'cau-nguoc-trieu',
    kind: 'side',
    title: 'Sóng ngược',
    opponent: 'Hồi Triều',
    team: hoiTrieu,
    after: 'keo-trieu',
    difficulty: 'normal',
    hint: 'Máy dành Lực cho Thợ lặn ở mép và giữ Ấn cho lúc cú đẩy quyết định tới.',
    lesson: 'vuc',
  },
  {
    id: 'nghenh-tien',
    region: 'van-mon',
    kind: 'main',
    title: 'Nghênh tiễn',
    opponent: 'Thủ Thành ghép Kỵ binh',
    team: ['TC-V', 'TC-C', 'TC-S', 'XP-K'],
    after: 'bon-ky',
    difficulty: 'normal',
    hint: 'Sứ thần dùng Đổi Gác tạo nhịp lùi cho Tên Qua Cửa. Kỵ binh dùng Thay Mũi để đưa đồng đội lên hàng trước.',
    lesson: 'mau-lenh',
  },
  {
    id: 'tiep-vo',
    region: 'van-mon',
    kind: 'main',
    title: 'Tiếp vó',
    opponent: 'Xung Phong ghép Người vẽ cầu và Họa sư',
    team: ['XP-V', 'XP-K', 'LT-C', 'LT-H'],
    after: 'nghenh-tien',
    difficulty: 'normal',
    hint: 'Kẻ vạch ghép cặp cho Kỵ binh để Họa sư nạp Lực bằng Chấm son. Kỵ binh đủ 3 Lực có thể dùng Xung Kích.',
    lesson: 'mat-dich',
  },
  {
    id: 'trieu-tien',
    region: 'van-mon',
    kind: 'main',
    title: 'Triều tiễn',
    opponent: 'Hồi Triều ghép Cung thủ',
    team: ['HT-V', 'HT-N', 'HT-L', 'TC-C'],
    after: 'tiep-vo',
    difficulty: 'hard',
    hint: 'Máy dùng Tên Sát Mép khi có Cửa mở, rồi dựng lại thế cứu Thợ lặn nếu bạn tránh Đòn ngược.',
    lesson: 'vuc',
  },
  {
    id: 'chu-van-mon',
    region: 'van-mon',
    kind: 'boss',
    title: 'Chủ Vân Môn',
    opponent: 'Liên Trận ghép Cờ Giông và Cung thủ',
    team: ['LT-V', 'LT-C', 'PB-T1', 'TC-C'],
    after: 'trieu-tien',
    difficulty: 'hard',
    hint: 'Vua Gương dùng Song chỉnh và Nâng trận để xếp hàng. Cờ Giông đứng ngang Cung thủ để Cắm Cờ nạp Tên Sát Mép.',
    lesson: 'hoi-chieu-vo-tan',
  },
  {
    id: 'dong-sac',
    region: 'van-mon',
    kind: 'side',
    title: 'Đồng sắc',
    opponent: 'Tứ Sắc ghép Người vẽ cầu',
    team: ['TS-V', 'TS-D', 'TS-X', 'LT-C'],
    after: 'nghenh-tien',
    difficulty: 'hard',
    hint: 'Kẻ vạch của Người vẽ cầu dời quân giữ màu. Xạ kỳ chờ Cú chính hoặc Tên Mồi mở dấu trên màu ấy.',
    lesson: 'ho-gia',
  },
  {
    id: 'doi-duong',
    region: 'van-mon',
    kind: 'side',
    title: 'Đổi đường',
    opponent: 'Thủ Thành ghép Thám mã và Phao Tiêu',
    team: ['TC-V', 'TC-C', 'XP-T', 'LH-T1'],
    after: 'tiep-vo',
    difficulty: 'hard',
    hint: 'Thám mã cấp Lực cho Cung thủ. Phao Tiêu dùng Dời Phao để tạo mốc rút mở Tên Qua Cửa và Tên Sát Mép.',
    lesson: 'mat-dich',
  },
] as const satisfies readonly Encounter[]

export type TrialId = (typeof trialEncounters)[number]['id']
export type TrialEncounter = Encounter & { id: TrialId; after: TrialId | null }
export const summit: TrialId = 'chu-van-mon'

export function trialOf(id: string | undefined): TrialEncounter | undefined {
  return trialEncounters.find((encounter) => encounter.id === id)
}

export function trialOpen(encounter: TrialEncounter, victories: readonly TrialId[]) {
  return encounter.after === null || victories.includes(encounter.after)
}
