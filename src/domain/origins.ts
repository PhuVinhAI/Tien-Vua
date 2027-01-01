import { formById } from '../core/promotion.ts'
import { identities } from './identities.ts'

// A pack is not a homeland. Assign citizenship per original ID, never per set or team.
export const realms = [
  {
    name: 'Aetheria',
    bio: 'Một thế giới đảo nổi giữa biển mây. Trên những cây cầu nối các đảo, một bước lùi đúng lúc có thể cứu cả vương triều.',
    regions: [
      {
        name: 'Valdoria',
        bio: 'Những tuyến cầu giữa biển mây nối đồng cỏ Fulminia, hồ gương Vitrea, thành lũy Vigilia và đảo cờ Vexillia.',
        countries: [
          {
            name: 'Fulminia',
            crest: 'rush',
            paint: '#9d4433',
            bio: 'Vương quốc trên thảo nguyên giông bão. Kỵ binh Fulminia chuyên phá đội hình địch rồi truy đuổi đến tận mép cầu.',
          },
          {
            name: 'Vitrea',
            crest: 'link',
            paint: '#6250a4',
            bio: 'Xứ sở của những hồ gương. Các quân sư Vitrea sắp lại hàng ngũ để một nước đi có thể uy hiếp nhiều mục tiêu.',
          },
          {
            name: 'Vigilia',
            crest: 'wall',
            paint: '#156860',
            bio: 'Vương quốc trấn giữ những cửa ải đá. Quân Vigilia nổi tiếng với những lần đổi chỗ cứu đồng đội và phản đòn ngay khi địch tiến lên.',
          },
          {
            name: 'Vexillia',
            crest: 'vexillum',
            paint: '#a85421',
            bio: 'Vương quốc của những cánh cờ trên đảo gió. Quân lính đọc màu ô dưới chân để biết lúc nào cần hội quân, lúc nào phải tản ra.',
          },
        ],
      },
      {
        name: 'Nubimare',
        bio: 'Vùng đảo thấp ở rìa biển mây, nơi các cầu treo chạy qua những dòng triều bên dưới chân đảo.',
        countries: [
          {
            name: 'Aestuaria',
            crest: 'wave',
            paint: '#245f7a',
            bio: 'Vương quốc của những bến treo. Người Aestuaria dùng dây neo kéo đồng đội từ Vực trở lại đúng cây cầu họ vừa rơi.',
          },
          {
            name: 'Pelagia',
            crest: 'wave',
            paint: '#287C87',
            bio: 'Các bến thấp của Pelagia đón nước qua cửa cống. Dân Pelagia bơi men cầu khi có triều và giữ đèn phao để dẫn nhau về bờ.',
          },
          {
            name: 'Procella',
            crest: 'wave',
            paint: '#61558f',
            bio: 'Quần đảo đón bão ngoài rìa Nubimare dùng dây neo giữ cầu và dẫn triều cường qua các cửa cống.',
          },
        ],
      },
    ],
  },
] as const
export interface Place {
  name: string
  bio: string
}
const lands = realms.flatMap((world) =>
  world.regions.flatMap((region) =>
    region.countries.map((country) => ({
      world: world.name,
      region: region.name,
      country,
      places: [
        { label: 'Thế giới', icon: 'world', place: world },
        { label: 'Khu vực', icon: 'peaks', place: region },
        { label: 'Quốc gia', icon: 'banner', place: country },
      ] as { label: string; icon: string; place: Place }[],
      path: [world.name, region.name, country.name] as string[],
    })),
  ),
)
const profiles = new Map(
  Object.entries(identities).flatMap(([id, { country, bio, realName }]) => {
    if (!country || !bio || !realName) return []
    const land = lands.find((row) => row.country.name === country)
    return land ? [[id, { ...land, bio, realName }] as const] : []
  }),
)
export function profileOf(id: string) {
  return profiles.get(formById(id)?.base ?? id)
}
export type OriginProfile = NonNullable<ReturnType<typeof profileOf>>
export function matchesOrigin(id: string, selected: string) {
  return !selected || !!profileOf(id)?.path.includes(selected)
}
export function includesOrigin(ids: string[], selected: string) {
  return !selected || ids.some((id) => matchesOrigin(id, selected))
}
