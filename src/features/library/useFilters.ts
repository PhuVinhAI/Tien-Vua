import { formById } from '../../core/promotion'
import { computed, reactive, watch } from 'vue'
import { books, types, hit, group, units, skills, recall } from '../../domain/catalog'
import { desk } from '../../domain/desk'
import type { Skill, Unit } from '../../domain/types'
function empty() {
  return {
    form: '',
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
function match(u: Unit, r: Skill[], q: string) {
  return hit(
    [
      u.id,
      u.name,
      formById(u.id) ? units.value.find((x) => x.id === formById(u.id)?.base)?.name : '',
      formById(u.id)?.tag,
      formById(u.id)?.condition,
      formById(u.id) ? 'Thăng Vị' : 'TV0',
      u.role,
      u.description,
      group(u.set).name,
      ...r.flatMap((s) => [s.name, s.text, s.when, types[s.type][0]]),
    ].join(' '),
    q,
  )
}
export const rosterRows = computed(() =>
  units.value.filter(
    (u) =>
      (!roster.fav || desk.fav.includes(u.id)) &&
      (!roster.set || u.set === roster.set) &&
      (!roster.kind || Number(roster.kind) === Number(u.king)) &&
      match(
        u,
        u.skills.flatMap((s) => (s.reveal ? [s, s.reveal] : [s])),
        roster.q,
      ),
  ),
)
export const skillRows = computed(() =>
  skills.value.filter(({ u, r, b }) => {
    const { set, kind, level, fee, q } = search
    return (
      (!set || set === u.set) &&
      (!search.form || (formById(u.id)?.tag ?? 'TV0').startsWith(search.form)) &&
      (!kind || r.type === kind) &&
      (!level || b === +level) &&
      (!fee || r.cost === +fee || (fee === 'A' ? 'ASN'.includes(r.type) : r.type === fee)) &&
      match(u, [r], q)
    )
  }),
)
watch(skillRows, () => (search.limit = 36))
watch(rosterRows, () => (roster.limit = 36))
export function reset(f: typeof search) {
  Object.assign(f, empty())
}
