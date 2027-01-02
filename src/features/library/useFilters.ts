import { identityOf } from '../../domain/identities'
import { matchesOrigin, profileOf } from '../../domain/origins'
import { formById, formsOf, promotionRank } from '../../core/promotion'
import { isPeerUltimate } from '../../core/xungPhong'
import { computed, reactive, watch } from 'vue'
import { books, types, searchable, group, by, units, skills, recall } from '../../domain/catalog'
import { desk } from '../../domain/desk'
import type { Skill, Unit } from '../../domain/types'
function empty() {
  return {
    form: '',
    origin: '',
    q: '',
    set: '',
    kind: '',
    level: '',
    fee: '',
    fav: false,
    table: false,
    limit: 36,
  }
}
export const roster = reactive(empty()),
  search = reactive(empty())
watch(recall, (value) => {
  if (value) {
    Object.assign(roster, empty(), { set: value })
    recall.value = ''
  }
})
export const sets = computed(() => [
  ['', 'Mọi bộ và pack'],
  ...books.value.map((x) => [x.id, x.name]),
])
function description(u: Unit, r: Skill[]) {
  const form = formById(u.id)
  return [
    u.id,
    u.name,
    profileOf(u.id)?.realName,
    identityOf(u.id)?.formName,
    profileOf(u.id)?.path.join(' '),
    form && by(form.base)?.name,
    form?.tag,
    promotionRank(form)?.label,
    form?.condition,
    form ? 'Thăng Vị' : 'TV0',
    u.role,
    u.secondaryRole,
    u.traits?.join(' '),
    u.description,
    group(u.set).name,
    ...r.flatMap((s) => [s.type === 'I' ? 'VL' : '', s.name, s.text, s.when, types[s.type][0]]),
  ].join(' ')
}
const matchingUnits = searchable(
  () => units.value,
  (u) => [
    description(
      u,
      u.skills.flatMap((s) => (s.reveal ? [s, s.reveal] : [s])),
    ),
    ...formsOf(u.id).map((form) => description(form, form.skills)),
  ],
  () => roster.q,
)
const matchingSkills = searchable(
  () => skills.value,
  ({ u, r }) => description(u, [r]),
  () => search.q,
)
export const rosterRows = computed(() =>
  matchingUnits.value.filter(
    (u) =>
      matchesOrigin(u.id, roster.origin) &&
      (!roster.fav || desk.fav.includes(u.id)) &&
      (!roster.set || u.set === roster.set) &&
      (!roster.kind || Number(roster.kind) === Number(u.king)),
  ),
)
export const skillRows = computed(() => {
  const { set, kind, level, fee, form } = search
  return matchingSkills.value.filter(
    ({ u, r, b }) =>
      matchesOrigin(u.id, search.origin) &&
      (!set || set === u.set) &&
      (!form || (form === 'TV1' ? !!formById(u.id) : (formById(u.id)?.tag ?? 'TV0') === form)) &&
      (!kind || r.type === kind) &&
      (!level || matchLevel(r, b, level)) &&
      (!fee || r.cost === +fee || (fee === 'A' ? 'ASN'.includes(r.type) : r.type === fee)),
  )
})
function matchLevel(skill: Skill, tier: number, level: string) {
  if (level === 'VL') return skill.type === 'I'
  if (level === 'TK') return isPeerUltimate(skill.type)
  if (level === 'TM') return skill.type === 'M'
  if (level === '4') return skill.type === 'B'
  return tier === Number(level) && skill.type !== 'I' && skill.type !== 'M'
}
watch(skillRows, () => (search.limit = 36))
watch(rosterRows, () => (roster.limit = 36))
export function reset(f: typeof search) {
  Object.assign(f, empty())
}
