// Standalone rules engine. Index = side * 4 + bridge colour. No DOM access.
import { openingKey, registerStart } from './repetition.ts'
import { formById, formsOf, leader, promotionError, subsets } from './promotion.ts'
import {
  flagSquare,
  tileColor,
  nextCommand,
  resolveCommand,
  choiceSide,
  canPush,
  commandSide,
  fixedBridge,
} from './orders.ts'
import {
  opposite,
  castSkill,
  casterId,
  sideOf as side,
  type Action,
  type CastAction,
  type Effect,
  type Man,
  type Masked,
  type Observation,
  type Recorder,
  type SetInfo,
  type Side,
  type State,
  type Unit,
} from './model.ts'
export type {
  Action,
  CastAction,
  Effect,
  Man,
  Masked,
  Recorder,
  SetInfo,
  Side,
  Skill,
  State,
  Unit,
} from './model.ts'
export type Engine = ReturnType<typeof createArena>

function requirePending(s: State): CastAction {
  if (!s.pending) throw Error('Không có chiêu đang chờ.')
  return s.pending
}

export function createArena(books: SetInfo[]) {
  const cards: Record<string, Unit> = Object.fromEntries(
    books.flatMap((set) => set.members.map((u) => [u.id, u] as const)),
  )
  const colours = ['Vàng', 'Xanh nhạt', 'Xanh dương', 'Hồng'],
    other = (i: number) => i ^ 4
  const indices = [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
    ],
    all = indices.flat(),
    seats = ['P', 'Q']
  function init(teams: string[][], ids: string[]): State {
    return {
      teams,
      men: ids.map((id) => ({
        id,
        p: 0,
        n: 0,
        f: false,
        known: false,
        used: 0,
        d: '',
        l: false,
        r: -1,
      })),
      turn: 1,
      who: 0,
      at: 1,
      phase: 'open',
      ask: '',
      pending: null,
      reward: -1,
      pass: false,
      cmd: -1,
      main: -1,
      steps: 0,
      seals: [3, 3],
      orders: [false, false],
      ult: [false, false],
      won: -1,
    }
  }
  function fork(s: State): State {
    return {
      ...s,
      men: s.men.map((m) => ({ ...m })),
      seals: s.seals.slice(),
      orders: s.orders.slice(),
      ...(s.announced ? { announced: s.announced.slice() } : {}),
      ult: s.ult.slice(),
    }
  }
  /** Only this projection can be passed to the search and worker. */
  function visible(s: State, t: Side): Masked {
    const x: Observation = fork(s)
    x.orders[1 - t] = (s.announced ?? s.orders)[1 - t]
    for (const i of indices[1 - t]) if (!x.men[i].known) x.men[i].id = null
    // The brand is type-only. All unseen opposing IDs have been removed above.
    return x as Masked
  }
  const pairs = (a: number[], f: (left: number, right: number) => void) => {
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) f(a[i], a[j])
  }
  const uniq = (a: number[]) => [...new Set(a)]
  function currentOrder(s: Observation) {
    return resolveCommand(s.cmd, (i) => s.men[i].p < 5)
  }
  function pushTargets(s: Observation) {
    const order = currentOrder(s)
    if (fixedBridge(order)) return [order]
    const team = choiceSide(order)
    return team === null ? [] : indices[team].filter((i) => s.men[i].p < 5)
  }
  function promotionOff(s: State, i: number, id: string) {
    const u = s.men[i]
    if (
      !u ||
      s.won !== -1 ||
      (s.phase !== 'pre' && s.phase !== 'post') ||
      s.ask ||
      s.at !== s.who ||
      side(i) !== s.who ||
      u.form
    )
      return 'Chỉ Thăng Vị Vua gốc khi đến quyền trong lượt mình.'
    return promotionError(id, u.id, i, u.n, {
      p: s.men.map((x) => x.p),
      main: s.main,
      steps: s.steps,
      seals: s.seals,
    })
  }
  /** Generate moves in stable order. Ties in AI search preserve this order. */
  function legal(s: State): Action[] {
    if (s.won !== -1) return []
    const t = s.at,
      m = s.men,
      res: Action[] = [],
      on = (i: number) => m[i].p < 5,
      home = indices[t],
      foe = indices[1 - t],
      f = home.filter(on),
      e = foe.filter(on)
    if (s.phase === 'open') return indices[0].map((i) => ({ kind: 'open', i }))
    if (s.phase === 'move') {
      for (const i of pushTargets(s)) {
        res.push({ kind: 'move', i, n: 1 })
        if (m[i].p !== 4) res.push({ kind: 'move', i, n: 2 })
      }
      return res
    }
    const ready = home.filter((i) => m[i].p < 6 && m[i].n < 3)
    if (s.ask === 'gift') return ready.map((i) => ({ kind: 'gift', i }))
    if (s.ask === 'fork') return requirePending(s).a.map((i) => ({ kind: 'pick', i }))
    const block = s.ask === 'block',
      own = s.who === t,
      pending = block ? requirePending(s) : null
    if (block) {
      res.push({ kind: 'allow' })
      if (s.seals[t]) res.push({ kind: 'decree' })
    } else {
      res.push({ kind: 'pass' })
      if (own)
        for (const i of home) {
          if (s.seals[t]) res.push({ kind: 'reset', i })
          if (m[i].p === 5 && ready.some((j) => j !== i)) res.push({ kind: 'banish', i })
        }
    }
    const P = (i: number) => m[i].p,
      same = (a: number, b: number) => P(a) === P(b),
      out = (i: number) => P(i) > 0,
      low = (i: number) => m[i].n < 3,
      hidden = (i: number) => !m[i].f
    const paired = (i: number, list: number[]) => list.some((j) => j !== i && same(i, j))
    const aligned = (i: number) => on(other(i)) && same(i, other(i))
    const last = s.main >= 0 && side(s.main) !== t && on(s.main) ? s.main : -1
    const back = f.filter((j) => m[j].d === 'back')
    const advanced = e.filter(out)
    for (const i of home) {
      const u = m[i]
      if (u.p === 6) continue
      if (!block && own && !u.form && u.n && cards[u.id].king)
        for (const k of formsOf(u.id))
          if (!promotionOff(s, i, k.id)) res.push({ kind: 'promote', i, form: k.id })
      const id = u.form ?? u.id,
        card = (u.form ? formById(u.form) : undefined) ?? cards[u.id],
        op = other(i),
        allies = f.filter((j) => j !== i),
        beside = allies.filter((j) => same(i, j))
      for (let k = 0; k < card.skills.length + (card.skills[0].reveal ? 1 : 0); k++) {
        const extra = k === card.skills.length,
          b = extra ? 0 : k
        const r = extra ? card.skills[0].reveal! : card.skills[b],
          c = r.type
        if (block !== (c === 'N' || c === 'C')) continue
        if ((c === 'V' || c === 'R') !== (u.p === 5) || u.n < Math.min(b, 3) || u.used & (1 << b))
          continue
        if (
          (!own && 'AIXB'.includes(c)) ||
          (u.f && 'ASN'.includes(c)) ||
          (c === 'I' && (u.f || s.orders[t]))
        )
          continue
        if ((c === 'L' && (!u.f || !u.l)) || (c === 'R' && u.r < b) || (c === 'B' && s.ult[t]))
          continue
        const code = id + ':' + (extra ? '0L' : b),
          add = (a: number[] = [], hits: number[] = [], distance?: 1 | 2) =>
            res.push({
              kind: 'cast',
              i: c === 'I' ? -1 : i,
              b,
              code,
              a,
              hits,
              ...(distance ? { distance } : {}),
            })
        const one = (list: number[]) => {
            for (const x of list) add([x])
          },
          push = (list: number[]) => {
            for (const x of list) add([x], [x])
          }
        const rows = (list: number[], fn: (row: number[]) => void) => {
          for (const n of uniq(list.map(P))) {
            const row = list.filter((x) => P(x) === n)
            if (row.length > 1) fn(row)
          }
        }
        switch (code) {
          case 'XP-A:0':
          case 'XP-A:2':
          case 'XP-A:4': {
            const k = leader(
              m.map((x) => x.p),
              e,
            )
            if (k < 0) break
            if (b === 0 && P(k) > P(i)) add([k], [k])
            if (b === 2 && !hidden(k))
              for (const y of e) if (m[y].n && P(y) < P(k)) add([k, y], [k])
            if (b === 4 && !hidden(k) && cards[m[k].id].king && P(k) === P(i) + 1) add([k], e)
            break
          }
          case 'XP-A:1':
            one(
              e.filter(
                (x) =>
                  !hidden(x) && ['hit', 'pushed'].includes(m[x].d) && P(x) > 0 && P(i) !== P(x) - 1,
              ),
            )
            break
          case 'XP-A:3': {
            if (!pending) break
            // Inspect this declaration's actual legs, including returns after
            // a would-be lethal hit. Hộ Giá is a relocation, never a retreat.
            const retreats = new Set<number>()
            step(s, { kind: 'allow' }, undefined, undefined, false, (j) => retreats.add(j))
            for (const x of e)
              if (!hidden(x) && retreats.has(x)) {
                const src = pending.i
                add([x], src >= 0 && src !== x && on(src) && !hidden(src) ? [x, src] : [x])
              }
            break
          }
          case 'XP-B:0':
            pairs(advanced, (x, y) => {
              if (same(x, y)) {
                add([x, y], [y])
                add([y, x], [x])
              }
            })
            break
          case 'XP-B:1':
            for (const x of e)
              if (['hit', 'pushed'].includes(m[x].d))
                for (const y of e) if (y !== x && same(x, y)) add([x, y], [y])
            break
          case 'XP-B:2':
            for (const x of e) for (const y of e) if (P(y) === P(x) + 1) add([x, y], [x, y])
            break
          case 'XP-B:3':
            if (foe.some((x) => P(x) === 5 && (m[x].fallen ?? m[x].r >= 0)))
              rows(e, (row) => add(row, row))
            break
          case 'XP-B:4':
            if (P(i) === 4 && [1, 2, 3].every((n) => e.some((x) => P(x) === n))) {
              const r = e.filter((x) => P(x) > 0 && P(x) < 4)
              add(r, r)
            }
            break
          case 'LT-A:0':
            one(f.filter((x) => aligned(x) && P(x) < 4))
            break
          case 'LT-A:1':
            pairs(f, (x, y) => {
              if (!same(x, y) && (P(x) === P(other(y)) || P(y) === P(other(x)))) add([x, y])
            })
            break
          case 'LT-A:2': {
            const saved = pending?.hits.filter(aligned) ?? []
            if (saved.length) add(saved, saved.map(other))
            break
          }
          case 'LT-A:3':
          case 'LT-A:4':
            for (const row of subsets(
              f.filter((x) => out(x) && aligned(x)),
              b === 3 ? 2 : 3,
            ))
              add(row, row.map(other))
            break
          case 'LT-B:0':
            one(
              e.filter(
                (x) =>
                  m[x].d !== '' && m[x].d !== 'back' && on(other(x)) && P(x) + P(other(x)) !== 4,
              ),
            )
            break
          case 'LT-B:1':
            for (const x of f)
              if (P(x) + P(other(x)) === 4 && out(x)) {
                add([x], [], 1)
                if (P(x) > 1) add([x], [], 2)
              }
            break
          case 'LT-B:2':
            one(e.filter((x) => P(x) < 2))
            break
          case 'LT-B:3':
            for (const x of f) if (P(x) + P(other(x)) === 4) add([x], [other(x)])
            break
          case 'LT-B:4':
            if (uniq(f.filter((x) => P(x) + P(other(x)) === 4).map(P)).length >= 3) add(e, e)
            break
          case 'TC-A:0':
            one(pending?.hits.filter((x) => side(x) === t && on(x) && P(x) > P(i)) ?? [])
            break
          case 'TC-A:1':
            one(allies.filter((x) => P(x) > P(i)))
            break
          case 'TC-A:2':
            for (const x of back)
              if (P(x) < P(i)) for (const y of [op, other(x)]) if (on(y)) add([x, y], [y])
            break
          case 'TC-A:3':
            for (const row of subsets(allies.filter((x) => P(x) < P(i) && on(other(x)))))
              add(row, row.map(other))
            break
          case 'TC-A:4':
            if (P(i) === 4 && allies.filter((x) => !P(x)).length >= 2)
              for (const x of e) add([x], e)
            break
          case 'TC-B:0':
            if (!u.n && f.length < 4) add()
            break
          case 'TC-B:1':
            if (out(i)) one(e.filter((x) => !on(other(x)) && m[x].d !== '' && m[x].d !== 'back'))
            break
          case 'TC-B:2':
            for (const x of home) if (P(x) === 5) for (const y of e) add([x, y], [y])
            break
          case 'TC-B:3':
            if (f.length < 4) push(e)
            break
          case 'TC-B:4':
            if (!s.seals[t] && f.length === 1 && home.filter((x) => P(x) === 6).length >= 2)
              add(e, e)
            break
          case 'XP-V:0':
            push(e)
            break
          case 'XP-V:1':
            one(advanced.filter((x) => P(x) < 4))
            break
          case 'XP-V:2':
            push(e.filter((x) => paired(x, e)))
            break
          case 'XP-V:3':
            push(advanced)
            break
          case 'XP-V:4':
            pairs(advanced.filter(aligned), (a, b) => add([a, b], [a, b]))
            break
          case 'XP-K:0':
          case 'XP-K:3':
            if (last >= 0) push([last])
            break
          case 'XP-K:1':
            if (last >= 0 && P(last) > u.p) add([last])
            break
          case 'XP-K:2':
            if (last >= 0 && s.steps === 2) push([last])
            break
          case 'XP-G:0':
            if (on(op) && (hidden(op) || low(i))) add([op])
            break
          case 'XP-G:1':
          case 'XP-G:2':
          case 'XP-G:3':
            if (on(op)) push([op])
            break
          case 'XP-T:0':
            one(f.filter((j) => on(other(j)) && !aligned(j)))
            break
          case 'XP-T:1':
            one(allies.filter((j) => out(j) && aligned(j)))
            break
          case 'XP-T:0L':
            one(allies.filter((j) => aligned(j) && low(j)))
            break
          case 'XP-T:2':
          case 'TC-S:0':
          case 'TC-S:3':
            pairs(f, (x, y) => {
              if (!same(x, y)) add([x, y])
            })
            break
          case 'XP-T:3':
            pairs(f, (x, y) => {
              for (const chosen of [x, y])
                if (low(x) || low(y) || (on(other(chosen)) && !aligned(chosen)))
                  add([chosen, chosen === x ? y : x])
            })
            break
          case 'LT-V:0':
            if (f.some((j) => out(j) && paired(j, f))) pairs(e, (x, y) => add([x, y], [x, y]))
            break
          case 'LT-V:1':
            push(e.filter((j) => same(j, i)))
            break
          case 'LT-V:2':
            for (const x of e) if (same(x, i)) for (const y of e) if (x !== y) add([x, y], [x, y])
            break
          case 'LT-V:3':
            if (u.p && beside.length) pairs(e, (x, y) => add([x, y], [x, y]))
            break
          case 'LT-V:4': {
            const row = advanced.filter((j) => same(i, j))
            if (row.length >= 2) add(row, row)
            break
          }
          case 'LT-C:0':
            one(f.filter((x) => P(x) !== 2))
            break
          case 'LT-C:1':
            if (f.some((j) => P(j) === 2)) push(e.filter((x) => P(x) === 2))
            break
          case 'LT-C:0L':
            one(e.filter((x) => P(x) !== 2))
            break
          case 'LT-C:2':
            one(allies.filter((x) => P(x) !== 2 || low(x)))
            break
          case 'LT-C:3': {
            const moved = e.filter((x) => P(x) !== 2)
            one(moved)
            pairs(moved, (x, y) => add([x, y]))
            break
          }
          case 'LT-H:0':
          case 'LT-H:2':
            one(allies.filter((x) => !same(i, x)))
            break
          case 'LT-H:1':
            if (u.p) one(beside.map(other).filter((j) => on(j) && hidden(j)))
            break
          case 'LT-H:3':
            pairs(f, (x, y) => {
              if (same(x, y) && (low(x) || low(y))) add([x, y])
            })
            break
          case 'LT-P:0':
            for (const x of e)
              for (const y of e)
                if (x !== y && same(x, y) && (hidden(x) || P(y) < 4 || low(i))) add([x, y])
            break
          case 'LT-P:1':
            rows(e, (row) => {
              if (row.some((x) => m[x].n)) add(row)
            })
            break
          case 'LT-P:2':
            pairs(e, (x, y) => {
              if (same(x, y)) add([x, y], [x, y])
            })
            break
          case 'LT-P:3':
            rows(e, (row) => add(row, row))
            break
          case 'TC-V:0':
            for (const x of f.filter(out)) {
              add([x], [], 1)
              if (P(x) >= 2) add([x], [], 2)
            }
            break
          case 'TC-V:1':
            one(back.filter((x) => x !== i && !P(x) && low(x)))
            break
          case 'TC-V:2':
            one(allies.filter((x) => P(x) >= 3))
            break
          case 'TC-V:3':
            pairs(f.filter(out), (x, y) => add([x, y]))
            break
          case 'TC-V:4':
            if (!u.p && allies.filter((x) => P(x) === 4).length >= 2) add(e, e)
            break
          case 'TC-L:0':
          case 'TC-L:2':
          case 'TC-L:3':
            if (pending?.hits.length === 1)
              add([pending.hits[0]], b === 3 && pending.i >= 0 && on(pending.i) ? [pending.i] : [])
            break
          case 'TC-L:1':
            if (pending?.hits.length === 1 && pending.hits[0] !== i && P(pending.hits[0]) >= 3)
              add(pending.hits)
            break
          case 'TC-C:0':
            if (back.length) push(advanced)
            break
          case 'TC-C:1':
            one(back.map(other).filter((j) => on(j) && hidden(j)))
            break
          case 'TC-C:2':
            push(e.filter((j) => P(j) > u.p))
            break
          case 'TC-C:3':
            if (advanced.length && back.some((j) => !P(j) && paired(j, f))) add(advanced, advanced)
            break
          case 'TC-S:1':
            one(allies.filter((j) => m[j].d === 'swap' && low(j)))
            break
          case 'TC-S:2':
            one(allies.filter((j) => P(j) > u.p))
            break
          case 'HB1-QS:0':
            pairs(e, (x, y) => {
              if (Math.abs(P(x) - P(y)) === 1) add(P(x) < P(y) ? [x, y] : [y, x])
            })
            break
          case 'HB1-QS:1':
            one(advanced.filter((x) => !hidden(x) && paired(x, e) && m[x].n > 0))
            break
          case 'HB1-QS:0L':
            one(advanced.filter((x) => hidden(x) && paired(x, e)))
            break
          case 'HB1-QS:2':
            for (const x of e)
              if (m[x].d === 'hit') for (const y of e) if ([1, 2].includes(P(x) - P(y))) add([x, y])
            break
          case 'HB1-QS:3':
            pairs(advanced, (x, y) => {
              if (same(x, y)) add([x, y])
            })
            break
          case 'HB1-HV:0':
            one(allies.filter((x) => P(x) === u.p + 2))
            break
          case 'HB1-HV:1':
            if (u.p) one(beside.filter(low))
            break
          case 'HB1-HV:2':
            if (pending?.hits.includes(i) && beside.some((x) => pending.hits.includes(x)))
              add(pending.hits)
            break
          case 'HB1-HV:3':
            if (u.p) one(beside)
            break
          case 'HB1-CK:0':
            one(allies.filter((x) => tileColor(x, P(x)) !== tileColor(i, u.p)))
            break
          case 'HB1-CK:1':
            if (u.p) one(allies.filter((x) => low(x) && tileColor(x, P(x)) === tileColor(i, u.p)))
            break
          case 'HB1-CK:2':
            push(e.filter((x) => m[x].n > 0 && tileColor(x, P(x)) === tileColor(i, u.p)))
            break
          case 'HB1-CK:3':
            if (on(op)) {
              const linked = allies.filter(
                (x) => on(other(x)) && tileColor(x, P(x)) === tileColor(i, u.p),
              )
              pairs(linked, (x, y) => add([x, y], [op, other(x), other(y)]))
            }
            break
          case 'HB1-DK:0':
            if (last >= 0 && s.steps === 2) one(allies.filter(out))
            break
          case 'HB1-DK:1':
            if (last >= 0 && s.steps === 1) one(allies.filter((x) => !same(x, i)))
            break
          case 'HB1-DK:2':
            one(back.filter((x) => x !== i && low(x) && on(other(x)) && m[other(x)].n))
            break
          case 'HB1-DK:3':
            if (last >= 0)
              for (const x of back)
                if (x !== i && on(other(x)) && other(x) !== last) add([x], [last, other(x)])
            break
          default:
            throw Error('Thiếu điều kiện ' + code)
        }
      }
    }
    return res
  }

  // Repetition memory is a bot hint, never a restriction on legal actions.
  const moveSignature = (s: Observation, a: Action) =>
    [
      s.who,
      // Different absent colours can allow exactly the same pushes.
      pushTargets(s).join(','),
      ...s.seals,
      ...(s.announced ?? s.orders).map(Number),
      ...s.ult.map(Number),
      ...s.men.map((m) => [m.p, m.n, +m.f, +m.known, m.used, m.form ?? ''].join('.')),
      a.i,
      a.n,
    ].join('/')
  /** Resolve one legal action. The UI may record intermediate snapshots. */
  function step(
    source: State,
    a: Action,
    history?: string[],
    record?: Recorder,
    remember = true,
    previewRetreat?: (index: number) => void,
  ): State {
    const s = fork(source),
      m = s.men,
      t = s.at,
      { kind, i } = a,
      log =
        history || record
          ? (text: string, fx: Effect = 'note', targets: number[] = [], from = -1) => {
              history?.push(text)
              if (record) record(fork(s), text, fx, targets, from)
            }
          : null
    delete s.drawWindow
    const label = (j: number) => seats[side(j)] + ' ' + colours[j % 4],
      val = (j: number) => m[j].p,
      own = (j: number) => indices[side(j)]
    const paired = (j: number) => own(j).some((k) => k !== j && val(k) === val(j) && val(k) < 5)
    function clear(j: number) {
      const h = m[j]
      h.l = false
      h.r = -1
      delete h.fallen
      h.d = ''
      if (s.main === j) {
        s.main = -1
        s.steps = 0
      }
    }
    function fresh() {
      s.pass = false
      for (const j of all) clear(j)
    }
    function force(j: number, n: number) {
      if (s.won >= 0 || val(j) === 6) return
      const h = m[j],
        v = h.n,
        before = h.used
      h.n = Math.max(0, Math.min(3, v + n))
      for (let l = v + 1; l <= h.n; l++) h.used &= ~(1 << l)
      if (log && h.n !== v)
        log(
          label(j) + ' ' + (h.n > v ? '+' : '−') + Math.abs(h.n - v) + ' Lực · còn ' + h.n,
          n > 0 ? 'charge' : 'spend',
          [j],
        )
      if (log && before !== h.used)
        log(
          label(j) +
            ' hồi ' +
            [1, 2, 3]
              .filter((b) => (before ^ h.used) & (1 << b))
              .map((b) => 'L' + b)
              .join(', '),
          'charge',
          [j],
        )
    }
    function expose(j: number, trigger = true) {
      const h = m[j]
      if (h.f || s.won >= 0) return
      h.f = true
      h.known = true
      h.l = trigger && h.p < 5
      if (log) log(label(j) + ' lộ ' + cards[h.id].name, 'flip', [j])
    }
    function move(j: number, to: number, direction: Man['d'] = 'up') {
      if (s.won >= 0) return false
      const h = m[j],
        old = h.p,
        q = side(j)
      if (old >= 5) return false
      to = Math.max(0, to)
      if (to === old) return false
      if (to <= 4) {
        h.d = to < old ? 'back' : direction
        if (to < old) previewRetreat?.(j)
        h.p = to
        if (log)
          log(
            label(j) +
              ' · ' +
              (to < old ? 'Lùi' : 'Tiến') +
              ' từ ô ' +
              old +
              ' đến ' +
              (to ? 'ô ' + to : 'gốc'),
            'travel',
            [j],
            old,
          )
        return false
      }
      if (record && log && old < 4) {
        h.p = 4
        log(label(j) + ' · Tới mép cầu', 'travel', [j], old)
      }
      if (log) log(label(j) + ' vượt mép cầu', 'fall', [j])
      clear(j)
      expose(j, false)
      if (!cards[h.id].king) {
        h.p = 5
        h.r = h.n
        h.fallen = true
        if (log) log(label(j) + ' rơi vào Vực', 'abyss', [j])
      } else if (s.seals[q] > 0) {
        s.seals[q]--
        if (log) log('Hộ Giá · Phe ' + seats[q] + ' dùng 1 Ấn', 'seal', [j])
        h.p = 0
        if (h.form) {
          // Hộ Giá removes the branch only. Keep current Force, cooldowns and VU.
          const previous = h.form
          delete h.form
          if (log)
            log(
              label(j) +
                ' · ' +
                formById(previous)!.name +
                ' thoái vị về TV0 · ' +
                cards[h.id].name +
                ' về gốc, giữ ' +
                h.n +
                ' Lực, còn ' +
                s.seals[q] +
                ' Ấn' +
                (s.ult[q] ? ' · VU gốc bị khóa' : ' · Chuyển quyền VU chưa dùng về TV0'),
              'demote',
              [j],
            )
        } else if (log)
          log('Hộ Giá ' + seats[q] + ' · Vua về gốc, còn ' + s.seals[q] + ' Ấn', 'return', [j])
      } else {
        h.p = 6
        h.n = 0
        if (!previewRetreat) s.won = opposite(q)
        if (log)
          log('Vua ' + seats[q] + ' hết Ấn và bị trục xuất. ' + seats[1 - q] + ' thắng!', 'end', [
            j,
          ])
      }
      return true
    }
    function swap(x: number, y: number) {
      const r = val(x),
        v = val(y)
      move(x, v, 'swap')
      move(y, r, 'swap')
      return r < v ? x : y
    }
    function banish(j: number) {
      clear(j)
      m[j].p = 6
      m[j].n = 0
      s.reward = side(j)
      if (log) log(label(j) + ' bị trục xuất', 'abyss', [j])
    }
    function finish(next: Side) {
      s.ask = ''
      s.pending = null
      s.pass = false
      s.at = next
      const q = s.reward
      if (s.won < 0 && q !== -1 && indices[q].some((j) => val(j) < 6 && m[j].n < 3)) {
        s.ask = 'gift'
        s.backTo = next
        s.at = q
      } else s.reward = -1
    }
    function pay(act: CastAction) {
      const j = act.i,
        b = act.b,
        r = castSkill(cards, act)
      if (r.type === 'I') {
        s.announced ??= s.orders.slice()
        s.announced[t] = true
        s.orders[t] = true
        if (log)
          log(
            seats[t] +
              ' · Vương Lệnh của ' +
              cards[casterId(act)].name +
              ' · ' +
              r.name +
              ' → ' +
              act.a.map(label).join(' + ') +
              (act.distance ? ' · Lùi ' + act.distance + ' bước' : ''),
            'cast',
            act.a,
          )
        return
      }
      const h = m[j],
        q = side(j)
      expose(j)
      if (log)
        log(
          (formById(h.form) ?? cards[h.id]).name +
            ' khai ' +
            r.name +
            (act.a.length ? ' · ' + act.a.map(label).join(' + ') : ''),
          b === 4 ? 'ult' : 'cast',
          [j, ...act.a],
          j,
        )
      if ((b > 0 || h.form) && b <= 3) h.used |= 1 << b
      if (r.type === 'R') h.r = -1
      if (r.type === 'L') h.l = false
      if (r.type === 'B') s.ult[q] = true
      force(j, -r.cost)
      if (r.type === 'V') banish(j)
    }
    function resolve(act: CastAction, blocked?: CastAction) {
      const { i: j, code, a: list, hits } = act,
        [x, y] = list
      const push = (k: number, n: number) =>
        move(k, val(k) + n, hits.length === 1 ? 'hit' : 'pushed')
      const multi = (n: number | ((k: number) => number), fn?: (k: number) => void) => {
        for (const k of hits.slice().sort((a, b) => (a % 4) - (b % 4))) {
          if (s.won >= 0) break
          if (fn) fn(k)
          push(k, typeof n === 'function' ? n(k) : n)
        }
      }
      const row = () => own(j).filter((k) => val(k) === val(j) && val(k) < 5)
      const intoLine = (k: number) => {
        if (val(other(k)) < 5) move(k, val(other(k)))
      }
      if (log && !blocked)
        log(
          'Thi triển ' + castSkill(cards, act).name,
          hits.length ? 'strike' : act.b === 4 ? 'ult' : 'spell',
          hits.length ? hits : list,
          j,
        )
      const steal = (from: number, limit: number) => {
        const amount = Math.min(limit, m[from].n, 3 - m[j].n)
        if (amount) {
          force(from, -amount)
          force(j, amount)
        }
        return amount
      }
      const empty = () => own(j).filter((k) => val(k) >= 5).length
      switch (code) {
        case 'XP-A:0': {
          const amount = m[x].f ? 2 : 1
          expose(x)
          const fell = push(x, amount)
          force(j, 1)
          if (!fell) move(j, val(x))
          break
        }
        case 'XP-A:1':
          move(j, val(x) - 1)
          steal(x, 1)
          break
        case 'XP-A:2':
          push(x, steal(y, 2))
          break
        case 'XP-A:3':
          multi((k) => (k === x ? 3 : 2))
          break
        case 'XP-A:4': {
          const before = val(x)
          multi((k) => (k === x ? 5 - before : before))
          break
        }
        case 'XP-B:0': {
          move(x, val(x) - 1)
          const fell = push(y, 1)
          force(j, fell || paired(y) ? 2 : 1)
          break
        }
        case 'XP-B:1':
          push(y, 2)
          force(j, 1)
          break
        case 'XP-B:2': {
          const reward = val(y) + 2 >= 5
          multi((k) => (k === x ? 1 : 2))
          if (reward) force(j, 1)
          break
        }
        case 'XP-B:3':
          multi(hits.length + 1)
          break
        case 'XP-B:4':
          move(j, 0)
          multi((k) => 5 - val(k))
          break
        case 'LT-A:0':
          move(x, val(x) + 1)
          move(other(x), val(other(x)) + 1)
          force(j, 1)
          if (x !== j) force(x, 1)
          break
        case 'LT-A:1':
          swap(x, y)
          for (const k of list)
            if (val(k) === val(other(k))) {
              expose(other(k))
              force(k, 1)
            }
          break
        case 'LT-A:2':
          multi(2)
          break
        case 'LT-A:3':
        case 'LT-A:4': {
          const left = val(x),
            right = val(y),
            high = Math.max(...list.map(val))
          for (const k of list) move(k, 0)
          multi((k) => (act.b === 4 ? high + 1 : other(k) === x ? right : left))
          break
        }
        case 'LT-B:0': {
          const dest = 4 - val(x),
            bonus = val(other(x)) - dest >= 2
          move(other(x), dest)
          force(j, bonus ? 2 : 1)
          break
        }
        case 'LT-B:1':
          move(x, val(x) - act.distance!)
          move(other(x), val(other(x)) + act.distance!)
          if (!val(x)) steal(other(x), 1)
          break
        case 'LT-B:2':
          expose(x)
          move(x, 4 - val(x))
          if (val(x) + val(other(x)) === 4) force(j, 1)
          break
        case 'LT-B:3':
          force(other(x), -3)
          if (push(other(x), val(x) + 1)) move(x, 0)
          break
        case 'LT-B:4':
          for (const k of hits) move(k, 4 - val(k))
          multi(2)
          break
        case 'TC-A:0':
          move(x, 0)
          move(j, val(j) + 1, 'pushed')
          force(j, 2)
          break
        case 'TC-A:1': {
          const delta = val(x) - val(j)
          swap(j, x)
          force(x, Math.min(2, delta))
          break
        }
        case 'TC-A:2': {
          const delta = val(j) - val(x)
          move(j, val(x))
          push(y, delta)
          break
        }
        case 'TC-A:3':
          multi((k) => val(j) - val(other(k)))
          break
        case 'TC-A:4':
          move(j, 0)
          multi((k) => (k === x ? 5 - val(k) : 2))
          for (const k of own(j)) if (k !== j && !val(k)) force(k, 1)
          break
        case 'TC-B:0': {
          const n = empty()
          move(j, n)
          force(j, n)
          break
        }
        case 'TC-B:1':
          move(j, own(j).filter((k) => val(k) === 6).length >= 2 ? 0 : val(j) - 1)
          force(x, -1)
          break
        case 'TC-B:2':
          push(y, m[x].n + 1)
          if (s.won < 0) banish(x)
          break
        case 'TC-B:3': {
          const bonus = val(other(x)) >= 5
          if (bonus) force(x, -3)
          push(x, empty() + Number(bonus))
          break
        }
        case 'TC-B:4': {
          const fall = hits.some((k) => val(k) >= 2)
          move(j, 0)
          multi(3)
          if (fall && s.won < 0) {
            s.seals[side(j)] = 1
            if (log) log('Độc vương thiên hạ · Phe ' + seats[side(j)] + ' hồi 1 Ấn', 'seal', [j])
          }
          break
        }
        case 'XP-V:0':
          push(x, 1)
          break
        case 'XP-V:1': {
          const bonus = paired(x)
          move(x, val(x) + 1)
          if (bonus) move(j, val(j) - 1)
          break
        }
        case 'XP-V:2':
          force(x, -1)
          push(x, 2)
          break
        case 'XP-V:3':
          push(x, paired(x) ? 4 : 3)
          break
        case 'XP-V:4':
          multi(3)
          break
        case 'XP-K:0':
        case 'TC-C:0':
          push(x, 1)
          force(j, 1)
          break
        case 'XP-K:1':
          move(j, val(x))
          break
        case 'XP-K:2':
        case 'TC-C:2':
          push(x, 2)
          break
        case 'XP-K:3':
          push(x, 3)
          move(j, 0)
          break
        case 'XP-G:0':
          expose(x)
          force(j, 1)
          break
        case 'XP-G:1':
          force(x, -1)
          push(x, 1)
          break
        case 'XP-G:2':
          if (push(x, 2)) move(j, val(j) - 2)
          break
        case 'XP-G:3':
          force(x, -3)
          push(x, 3)
          break
        case 'XP-T:0':
          intoLine(x)
          force(x, 1)
          break
        case 'XP-T:1':
          move(x, val(x) - 1)
          break
        case 'LT-C:1':
          push(x, 1)
          break
        case 'HB1-QS:1':
          force(x, -1)
          break
        case 'XP-T:0L':
        case 'TC-V:1':
        case 'TC-S:1':
        case 'HB1-HV:1':
          force(x, 1)
          break
        case 'XP-T:2':
          force(swap(x, y), 1)
          break
        case 'XP-T:3':
          force(x, 1)
          force(y, 1)
          intoLine(x)
          break
        case 'LT-V:0':
          multi(1)
          break
        case 'LT-V:1':
          expose(x)
          push(x, 1)
          break
        case 'LT-V:2':
          multi((k) => (k === x ? 2 : 1))
          break
        case 'LT-V:3':
        case 'LT-P:3':
        case 'TC-C:3':
        case 'HB1-CK:3':
        case 'HB1-DK:3':
          multi(2)
          break
        case 'LT-V:4': {
          const allies = row()
          multi(3, (k) => expose(k))
          for (const k of allies) move(k, 0)
          break
        }
        case 'LT-C:0':
          move(x, 2)
          force(j, 1)
          break
        case 'LT-C:0L':
          move(x, 2)
          break
        case 'LT-C:2':
          move(x, 2)
          force(x, 1)
          break
        case 'LT-C:3':
          for (const k of list) {
            move(k, 2)
            expose(k)
          }
          break
        case 'LT-H:0':
          move(x, val(j))
          force(x, 1)
          break
        case 'LT-H:1':
        case 'TC-C:1':
        case 'HB1-QS:0L':
          expose(x)
          break
        case 'LT-H:2':
          move(j, val(x))
          force(x, 2)
          break
        case 'LT-H:3':
          force(x, 2)
          force(y, 2)
          break
        case 'LT-P:0':
          expose(x)
          move(y, Math.min(4, val(y) + 1))
          force(j, 1)
          break
        case 'LT-P:1':
          for (const k of list) force(k, -1)
          break
        case 'LT-P:2':
          multi(1)
          for (const k of list) if (val(k) < 5) expose(k)
          break
        case 'TC-V:0':
          move(x, val(x) - (act.distance ?? 1))
          break
        case 'TC-V:2':
          move(x, 0)
          force(x, 2)
          break
        case 'TC-V:3':
          for (const k of list) {
            move(k, val(k) - 2)
            force(k, 1)
          }
          break
        case 'TC-V:4':
          for (const k of own(j)) move(k, 0)
          multi(2)
          break
        case 'TC-L:0':
          force(j, 1)
          break
        case 'TC-L:1':
        case 'HB1-HV:2':
          break
        case 'TC-L:2':
          force(x, 1)
          break
        case 'TC-L:3':
          if (blocked && blocked.i >= 0 && val(blocked.i) < 5) push(blocked.i, 2)
          break
        case 'TC-S:0':
          swap(x, y)
          force(j, 1)
          break
        case 'TC-S:2':
          swap(j, x)
          move(j, val(j) - 2)
          break
        case 'TC-S:3': {
          const front = swap(x, y)
          move(front === x ? y : x, 0)
          break
        }
        case 'HB1-QS:0':
          move(x, val(y))
          force(j, 1)
          break
        case 'HB1-QS:2':
          move(y, val(x))
          break
        case 'HB1-QS:3':
          push(x, 3)
          force(y, -1)
          break
        case 'HB1-HV:0':
          move(x, val(x) - 1)
          move(j, val(j) + 1)
          force(j, 1)
          break
        case 'HB1-HV:3':
          for (const k of row()) if (k !== j) move(k, 0)
          force(x, 1)
          move(j, val(j) + 1, 'pushed')
          break
        case 'HB1-CK:0':
          move(j, flagSquare(j, tileColor(x, val(x))))
          force(j, 1)
          break
        case 'HB1-CK:1':
          force(x, 1)
          move(j, val(j) - 1)
          break
        case 'HB1-CK:2':
          steal(x, 1)
          push(x, 1)
          break
        case 'HB1-DK:0':
          move(x, val(x) - 1)
          break
        case 'HB1-DK:1':
          swap(j, x)
          break
        case 'HB1-DK:2':
          force(other(x), -1)
          force(x, 1)
          break
        default:
          throw Error('Thiếu hiệu ứng ' + code)
      }
    }
    switch (kind) {
      case 'open':
        s.cmd = i
        s.phase = 'pre'
        s.at = 0
        if (remember) trackStart(s)
        if (log) log('Q chỉ định ' + label(i) + ' mở màn', 'order', [i])
        break
      case 'move': {
        if (
          s.phase !== 'move' ||
          s.won !== -1 ||
          s.at !== s.who ||
          !canPush(s.cmd, i, (j) => m[j].p < 5) ||
          ![1, 2].includes(a.n) ||
          m[i].p + a.n > 5
        )
          throw Error('Cú chính không hợp lệ với lệnh hiện tại.')
        if (remember) s.recent = [...(s.recent ?? []).slice(-23), moveSignature(s, a)]
        fresh()
        const w = m[i],
          to = w.p + a.n
        if (log) log(seats[t] + ' đẩy chính ' + label(i) + ' ' + a.n + ' bước', 'order', [i])
        const dropped = move(i, to, 'pushed')
        s.phase = 'post'
        s.at = w.p === 5 ? side(i) : t
        if (!dropped) {
          s.main = i
          s.steps = a.n
        }
        s.cmd = nextCommand(t, i, a.n, to)
        if (log && dropped && s.won < 0)
          log(
            'Quân ' +
              seats[side(i)] +
              ' rơi do cú chính · Lượt sau chọn màu phe ' +
              seats[commandSide(s.cmd)!],
            'order',
          )
        break
      }
      case 'pass':
        if (log)
          log(
            seats[t] +
              ' nhường quyền' +
              (s.pass ? (s.phase === 'pre' ? ' · Đến cú chính' : ' · Kết thúc lượt') : ''),
            'pass',
          )
        if (!s.pass) {
          s.pass = true
          s.at = opposite(t)
          break
        }
        fresh()
        if (s.phase === 'pre') {
          s.at = s.who
          s.phase = 'move'
          if (log && currentOrder(s) !== s.cmd)
            log(
              label(s.cmd) +
                ' không thể đẩy · Chọn màu phe ' +
                seats[commandSide(currentOrder(s))!],
              'order',
            )
        } else {
          s.turn++
          s.orders = [false, false]
          delete s.announced
          s.who = opposite(s.who)
          s.at = s.who
          s.phase = 'pre'
          for (const q of m) q.used = 0
          if (remember) trackStart(s)
        }
        break
      case 'promote': {
        const reason = promotionOff(s, i, a.form)
        if (reason) throw Error(reason)
        const branch = formById(a.form)!,
          king = m[i]
        expose(i, false)
        force(i, -king.n)
        king.form = a.form
        king.used = 0
        king.l = false
        s.ult[t] = false
        s.orders[t] = false
        if (log)
          log(label(i) + ' · Thăng Vị thành ' + branch.name + ' · ' + branch.tag, 'promote', [i], i)
        finish(opposite(t))
        break
      }
      case 'reset': {
        // v46 saves can have a publicly declared order without the separate history flag.
        if (!s.announced && s.orders.some(Boolean)) s.announced = s.orders.slice()
        const w = m[i]
        s.seals[t]--
        w.p = 0
        w.n = 0
        w.f = false
        w.used = 0
        clear(i)
        if (cards[w.id].king) {
          s.ult[t] = false
          s.orders[t] = false
          delete w.form
        }
        if (log) log('Quy Nguyên ' + label(i) + ' · −1 Ấn, về gốc, ẩn, 0 Lực', 'return', [i])
        finish(opposite(t))
        break
      }
      case 'banish':
        banish(i)
        finish(opposite(t))
        break
      case 'gift':
        if (s.backTo === undefined) throw Error('Thiếu phe nhận lại quyền sau khi trao Lực.')
        force(i, 1)
        s.reward = -1
        s.at = s.backTo
        s.ask = ''
        delete s.backTo
        break
      case 'pick': {
        const pending = requirePending(s)
        const second = pending.a.find((k) => k !== i)
        if (second === undefined) throw Error('Ly gián cần hai đích.')
        s.pending = { ...pending, a: [i, second], hits: [i] }
        s.ask = 'block'
        if (log) log('Ly gián nhắm ' + label(i), 'order', [i])
        break
      }
      case 'decree': {
        const pending = requirePending(s)
        s.seals[t]--
        if (log)
          log(
            seats[t] + ' dùng Kháng Chỉ · −1 Ấn, chặn ' + castSkill(cards, pending).name,
            'block',
            pending.i < 0 ? pending.a : [pending.i],
          )
        finish(opposite(t))
        break
      }
      case 'allow':
        resolve(requirePending(s))
        finish(t)
        break
      case 'cast':
        pay(a)
        if (s.ask === 'block') {
          const pending = requirePending(s)
          if (log)
            log(
              'Chặn ' + castSkill(cards, pending).name,
              'block',
              pending.i < 0 ? pending.a : [pending.i],
              i,
            )
          resolve(a, pending)
          finish(opposite(t))
        } else if (a.b === 4) {
          resolve(a)
          finish(opposite(t))
        } else {
          s.pass = false
          s.pending = a
          s.at = opposite(t)
          s.ask = a.code === 'HB1-QS:3' ? 'fork' : 'block'
        }
        break
      default:
        throw Error('Thao tác không hợp lệ ' + (kind satisfies never))
    }
    return s
  }
  function trackStart(s: State) {
    registerStart(
      s,
      openingKey(
        s.who,
        s.cmd,
        s.seals,
        s.ult,
        s.men.map((u) => [u.p, u.n, u.f, u.known, u.form]),
      ),
    )
  }
  // Either player may claim before the first action. Declining is not a pass.
  function decideDraw(source: State, claim: boolean): State {
    if (
      !source.drawWindow ||
      source.drawWindow < 3 ||
      source.phase !== 'pre' ||
      source.pass ||
      source.ask ||
      source.won !== -1
    )
      throw Error('Chưa thể yêu cầu hòa.')
    const s = fork(source)
    delete s.drawWindow
    if (claim) s.won = 2
    return s
  }
  function actionKey(a: Action) {
    return [
      a.kind,
      a.i,
      a.kind === 'promote' ? a.form : a.code?.endsWith(':0L') ? '0L' : a.b,
      a.n ?? a.distance,
      ...(a.a || []),
    ].join('/')
  }
  return {
    cards,
    decideDraw,
    colours,
    indices,
    all,
    init,
    visible,
    legal,
    step,
    actionKey,
    moveSignature,
    currentOrder,
    pushTargets,
    promotionOff,
  }
}
