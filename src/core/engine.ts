// Standalone rules engine. Index = side * 4 + bridge colour. No DOM access.
import { openingKey, registerStart } from './repetition.ts'
import { ruleFor } from './skills/index.ts'
import {
  activeFields,
  expireFields,
  fieldEffects,
  fieldKey,
  raiseField,
  spendSwim,
  swimAvailable,
  swimTargets,
  terrainOf,
} from './fieldEffects.ts'
import {
  canCallStorm,
  canPullStorm,
  defaultWeather,
  stormCooldownTurns,
  stormDrawText,
  stormOf,
  weatherKey,
  weatherOf,
  weatherTypes,
  type WeatherId,
} from './weather.ts'
import { passiveOf } from './passives.ts'
import { RULES_REVISION, currentRules, stoppedRulesText } from './skills/types.ts'
import { other, uniq } from './skills/shared.ts'
import { compileSkills } from './skills/slots.ts'
import { branches, formById, formsOf, promotionError } from './promotion.ts'
import {
  sealThreeGatesCode,
  shiftWatch,
  startSiege,
  tcForms,
  tcPromotionMet,
  threeGates,
  watchPair,
} from './thuThanh.ts'
import {
  closeFormationCode,
  closingFormation,
  isUnrivaled,
  ltForms,
  ltLawSource,
  ltPassiveSource,
  ltPromotionMet,
  mirrorAt,
} from './lienTran.ts'
import {
  isBlockSkill,
  isPeerUltimate,
  kingIn,
  mandateTarget,
  xpForms,
  xpPromotionMet,
} from './xungPhong.ts'
import { nextCommand, resolveCommand, choiceSide, commandSide, fixedBridge } from './orders.ts'
import {
  closeTideCode,
  cutTideAt,
  hasHoiTrieu,
  htForms,
  htPromotionMet,
  invalidateTideFall,
  setTideLine,
  tideLawSource,
  tideLine,
  tideReplyLane,
} from './hoiTrieu.ts'
import {
  closeHarborCode,
  hasLamHai,
  inRows,
  keepWakes,
  leaveWake,
  lhForms,
  lhPromotionMet,
  loseWakeLaw,
  wakeLawSource,
} from './lamHai.ts'
import {
  closePaletteCode,
  hasTuSac,
  markColor,
  projectRelay,
  publicRelay,
  relayCommand,
  relayMark,
  setRelay,
  trackRelayPush,
  tsForms,
  tsLawSource,
  tsPromotionMet,
  updateRelayOnMove,
} from './tuSac.ts'
import {
  opposite,
  canRescue,
  castSkill,
  castUnit,
  skillForce,
  sideOf as side,
  type Action,
  type CastAction,
  type Effect,
  type EffectDetail,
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

const immediateMandates: Readonly<Record<string, string | undefined>> = {
  [ltForms.emperor]: closeFormationCode,
  [tcForms.emperor]: sealThreeGatesCode,
  [tsForms.emperor]: closePaletteCode,
  [htForms.emperor]: closeTideCode,
  [lhForms.emperor]: closeHarborCode,
}
const automaticCodes = new Set(Object.values(immediateMandates))
const isImmediateMandate = (code: string) => automaticCodes.has(code)

function requirePending(s: State): CastAction {
  if (!s.pending) throw Error('Không có chiêu đang chờ.')
  return s.pending
}

export function createArena(books: SetInfo[]) {
  const cards: Record<string, Unit> = Object.fromEntries(
    books.flatMap((set) => set.members.map((u) => [u.id, u] as const)),
  )
  const skills = compileSkills([...Object.values(cards), ...branches])
  const colours = ['Vàng', 'Xanh nhạt', 'Xanh dương', 'Hồng']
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
      rulesRevision: RULES_REVISION,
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
    const x = fork(s)
    projectRelay(x, t)
    if (s.recentCasts?.some((cast) => typeof cast !== 'string')) {
      const casts = s.recentCasts.flatMap((cast) =>
        typeof cast === 'string' ? [cast] : cast.viewers & (1 << t) ? [cast.key] : [],
      )
      if (casts.length) x.recentCasts = casts
      else delete x.recentCasts
    }
    x.orders[1 - t] = (s.announced ?? s.orders)[1 - t]
    const observed: Observation = x
    for (const i of indices[1 - t]) if (!observed.men[i].known) observed.men[i].id = null
    // The brand is type-only. All unseen opposing IDs have been removed above.
    return observed as Masked
  }
  function currentOrder(s: Observation) {
    return resolveCommand(s.cmd, (i) => s.men[i].p < 5)
  }
  function mainCommand(s: Observation, lane: number, steps: number) {
    return tideReplyLane(s, lane, steps) ?? relayCommand(s, s.who, lane, steps)
  }
  function pushTargets(s: Observation) {
    if (s.phase === 'move') return uniq(mainMoves(s).map((a) => a.i))
    const order = currentOrder(s)
    if (fixedBridge(order)) return [order]
    const team = choiceSide(order)
    return team === null ? [] : indices[team].filter((i) => s.men[i].p < 5)
  }
  function mainMoves(s: Observation): Array<{ kind: 'move'; i: number; n: 1 | 2 }> {
    const order = currentOrder(s)
    const team = choiceSide(order)
    const lanes =
      team === null
        ? fixedBridge(order)
          ? [order]
          : []
        : indices[team].filter((i) => s.men[i].p < 5)
    const moves: Array<{ kind: 'move'; i: number; n: 1 | 2 }> = []
    for (const i of lanes) {
      moves.push({ kind: 'move', i, n: 1 })
      if (s.men[i].p >= 4 || moveLaw(s, i) !== undefined) continue
      const replacements = shiftWatch(s, i)
      for (const j of replacements.length ? replacements : [i])
        if (moveLaw(s, j) === undefined) moves.push({ kind: 'move', i: j, n: 2 })
    }
    return moves
  }
  function promotionOff(s: State, i: number, id: string) {
    const u = s.men[i]
    const branch = formById(id)
    if (
      !u ||
      s.won !== -1 ||
      (s.phase !== 'pre' && s.phase !== 'post') ||
      s.ask ||
      s.at !== s.who ||
      side(i) !== s.who
    )
      return 'Thăng Vị khi đến quyền trong lượt mình.'
    if (!branch || branch.base !== u.id || branch.parent !== u.form || u.p >= 5)
      return 'Cần đúng dạng liền trước và quân còn trên cầu.'
    if (branch.set === 'XP') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return xpPromotionMet(s, cards, i, id) ? '' : branch.condition
    }
    if (branch.set === 'LT') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return ltPromotionMet(s, i, id) ? '' : branch.condition
    }
    if (branch.set === 'TC') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return tcPromotionMet(s, i, id) ? '' : branch.condition
    }
    if (branch.set === 'TS') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return tsPromotionMet(s, i, id, isUnrivaled) ? '' : branch.condition
    }
    if (branch.set === 'HT') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return htPromotionMet(s, i, id) ? '' : branch.condition
    }
    if (branch.set === 'LH') {
      if (u.n < branch.min) return 'Cần ít nhất ' + branch.min + ' Lực.'
      return lhPromotionMet(s, i, id) ? '' : branch.condition
    }
    return promotionError(id, u.id, i, u.n, {
      p: s.men.map((x) => x.p),
      main: s.main,
      steps: s.steps,
      seals: s.seals,
      terrain: s.fields?.length ? terrainOf(s, side(i)) : undefined,
      stormRemaining: stormOf(s)?.remaining,
    })
  }
  function moveLaw(s: Observation, lane: number) {
    return ltLawSource(s.men, lane)
  }
  /** Generate moves in stable order. Ties in AI search preserve this order. */
  function legal(s: State): Action[] {
    if (s.won !== -1 || !currentRules(s)) return []
    const t = s.at,
      m = s.men,
      res: Action[] = [],
      on = (i: number) => m[i].p < 5,
      home = indices[t],
      foe = indices[1 - t],
      f = home.filter(on),
      e = foe.filter(on)
    if (s.phase === 'open') return indices[0].map((i) => ({ kind: 'open', i }))
    if (s.phase === 'move') return mainMoves(s)
    const ready = home.filter((i) => m[i].p < 6 && m[i].n < 3)
    if (s.ask === 'gift') return ready.map((i) => ({ kind: 'gift', i }))
    const block = s.ask === 'block',
      own = s.who === t,
      pending = block ? requirePending(s) : null,
      royal = pending?.b === 4,
      emperor = home.find((i) => m[i].form === xpForms.emperor)
    if (pending) {
      res.push({ kind: 'allow' })
      if (!royal && s.seals[t]) res.push({ kind: 'decree' })
      if (!royal && s.fields?.length)
        for (const i of swimTargets(s, pending, ruleFor(pending.code)))
          res.push({ kind: 'swim', i })
    } else if (emperor === undefined) {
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
    const rows = (list: number[], fn: (row: number[]) => void) => {
      for (const n of uniq(list.map(P))) {
        const row = list.filter((x) => P(x) === n)
        if (row.length > 1) fn(row)
      }
    }
    const previewRetreats = () => {
      const retreats = new Set<number>()
      step(s, { kind: 'allow' }, undefined, undefined, false, (j) => retreats.add(j))
      return retreats
    }
    const previewMoves = () => {
      const moved = new Set<number>()
      step(s, { kind: 'allow' }, undefined, undefined, false, undefined, (j) => moved.add(j))
      return moved
    }
    for (const i of home) {
      const u = m[i]
      if (u.p === 6 || (emperor !== undefined && i !== emperor)) continue
      if (!block && own && u.n && emperor === undefined)
        for (const k of formsOf(u.id))
          if (!promotionOff(s, i, k.id)) res.push({ kind: 'promote', i, form: k.id })
      const id = u.form ?? u.id,
        op = other(i),
        allies = f.filter((j) => j !== i),
        beside = allies.filter((j) => same(i, j))
      for (const { type: c, tier: b, code, targets, relayTarget, spendsTide, skill } of skills[
        id
      ]) {
        if (block !== isBlockSkill(c)) continue
        if (royal && !skill.blocksBP) continue
        if (
          (c === 'V' || c === 'R') !== (u.p === 5) ||
          u.n < skillForce(skill, b) ||
          u.used & (1 << b)
        )
          continue
        if (
          (!own && 'AIXBTM'.includes(c)) ||
          (u.f && 'ASN'.includes(c)) ||
          (c === 'I' && (u.f || s.orders[t]))
        )
          continue
        if (
          (c === 'L' && (!u.f || !u.l)) ||
          (c === 'R' && u.r < b) ||
          (c === 'B' && s.ult[t]) ||
          (isPeerUltimate(c) && u.usedUltimate)
        )
          continue
        const relay = relayTarget ? relayMark(s, t) : undefined
        if (relayTarget && !relay) continue
        const tide = spendsTide ? tideLine(s, t) : undefined
        const add: import('./skills/types.ts').TargetContext['add'] = (
          a = [],
          hits = [],
          distance,
          cells,
        ) =>
          res.push({
            kind: 'cast',
            i: c === 'I' ? -1 : i,
            b,
            code,
            a,
            hits,
            ...(distance ? { distance } : {}),
            ...(cells ? { cells } : {}),
            ...(relay ? { relay } : {}),
            ...(tide ? { tide } : {}),
          })
        const one = (list: number[]) => {
            for (const x of list) add([x])
          },
          push = (list: number[]) => {
            for (const x of list) add([x], [x])
          }
        targets({
          state: s,
          men: m,
          cards,
          team: t,
          caster: i,
          tier: b,
          actor: u,
          across: op,
          pending,
          home,
          foe,
          friendly: f,
          enemies: e,
          allies,
          beside,
          back,
          advanced,
          last,
          pos: P,
          on,
          low,
          hidden,
          aligned,
          out,
          same,
          paired,
          previewRetreats,
          previewMoves,
          add,
          one,
          push,
          rows,
        })
      }
    }
    return res
  }

  // Repetition memory is a bot hint, never a restriction on legal actions.
  function moveSignature(s: Observation, a: Action) {
    const weather = weatherKey(s)
    return [
      s.who,
      // Different absent colours can allow exactly the same pushes.
      pushTargets(s).join(','),
      ...s.seals,
      ...(s.announced ?? s.orders).map(Number),
      ...s.ult.map(Number),
      ...s.men.map((m) => [m.p, m.n, +m.f, +m.known, m.used, m.form ?? ''].join('.')),
      s.men.map((m) => Number(!!m.usedUltimate)).join(''),
      s.mandateReady ?? 0,
      s.ltMandate ?? 0,
      ...(s.htMandate ? [JSON.stringify(s.htMandate)] : []),
      ...(s.lhMandate !== undefined ? [`lh:${s.lhMandate}`] : []),
      ...(s.lhWakes ? [JSON.stringify(s.lhWakes)] : []),
      ...(s.fields?.length ? [fieldKey(s)] : []),
      ...(weather ? [weather] : []),
      a.i,
      a.n,
    ].join('/')
  }
  function castSignature(s: Observation, a: CastAction) {
    const signature = [
      moveSignature(s, a),
      actionKey(a),
      s.men.map((m) => `${m.d}${+m.l}`).join(','),
    ]
    if (s.ltMain) signature.push(`${s.main}.${s.ltMain.to}.${+!!s.ltMain.paired}`)
    if (s.tcSupply || s.men.some((m) => m.tcRetreat || m.tcPushed))
      signature.push(
        `${s.tcSupply ?? 0}:${s.men.map((m) => Number(!!m.tcRetreat) + 2 * Number(!!m.tcPushed)).join('')}`,
      )
    if (s.tsMarks || s.tsMandate || s.tsRelayed || s.tsSupply || s.men.some((m) => m.tsShoved))
      signature.push(
        JSON.stringify([
          s.tsMarks,
          s.tsMandate,
          s.tsRelayed,
          s.tsSupply,
          s.men.reduce((mask, man, i) => (man.tsShoved ? mask | (1 << i) : mask), 0),
        ]),
      )
    if (s.htLines || s.htRigged || s.htSupply || s.men.some((m) => m.htRetreat))
      signature.push(
        JSON.stringify([s.htLines, s.htRigged, s.htSupply, s.men.map((m) => m.htRetreat)]),
      )
    if (s.lhSupply) signature.push(`lhSupply:${s.lhSupply}`)
    return signature.join('/')
  }
  function rememberCast(s: State, a: CastAction) {
    const key = castSignature(s, a)
    let viewers = 3
    for (const owner of [0, 1] as const) {
      const hasRelayState =
        s.tsMarks?.[owner] ||
        (s.tsRelayed ?? 0) & (1 << owner) ||
        indices[owner].some((i) => s.men[i].tsShoved)
      if (hasRelayState && !publicRelay(s.men, owner)) viewers &= 1 << owner
    }
    s.recentCasts = [...(s.recentCasts ?? []).slice(-15), viewers === 3 ? key : { key, viewers }]
  }
  /** Resolve one legal action. The UI may record intermediate snapshots. */
  function step(
    source: State,
    a: Action,
    history?: string[],
    record?: Recorder,
    remember = true,
    previewRetreat?: (index: number) => void,
    previewMove?: (index: number) => void,
  ): State {
    if (!currentRules(source)) throw Error(stoppedRulesText)
    const s = fork(source),
      m = s.men,
      t = s.at,
      { kind, i } = a,
      log =
        history || record
          ? (
              text: string,
              fx: Effect = 'note',
              targets: number[] = [],
              from = -1,
              detail?: EffectDetail,
            ) => {
              history?.push(text)
              if (record) record(fork(s), text, fx, targets, from, detail)
            }
          : null
    let swimming = kind === 'swim' ? i : undefined
    delete s.drawWindow
    const label = (j: number) => seats[side(j)] + ' ' + colours[j % 4],
      val = (j: number) => m[j].p,
      own = (j: number) => indices[side(j)]
    const paired = (j: number) => own(j).some((k) => k !== j && val(k) === val(j) && val(k) < 5)
    const thuThanh = s.teams.some((team) => team.some((id) => id.startsWith('TC-')))
    const tuSac = s.teams.map(hasTuSac)
    const hoiTrieu = s.teams.map(hasHoiTrieu)
    let movingFor: Side | undefined
    let retreats = 0
    function checkSiege() {
      const siege = s.tcSiege
      if (siege && !siege.lost && !threeGates(s, siege.lane)) s.tcSiege = { ...siege, lost: true }
    }
    function checkRelay(j: number, moved = true) {
      if (moved && s.tsMarks) updateRelayOnMove(s, j)
      if (s.tsMandate?.lane === j && (m[j].p > 4 || m[j].form !== tsForms.divine))
        delete s.tsMandate
    }
    function noteRelay(owner: Side, j: number) {
      if (!tuSac[owner]) return
      const mark = trackRelayPush(s, owner, j)
      if (mark && log && publicRelay(m, owner))
        log('Dấu chuyền ' + colours[markColor(mark)] + ' · Phe ' + seats[owner], 'note', [j])
    }
    function relaySuccess(owner: Side, color: number) {
      if (s.won >= 0) return
      const proof = s.tsMandate
      if (proof && s.who === owner && (s.phase === 'pre' || s.phase === 'post'))
        s.tsMandate = { ...proof, [s.phase]: color }
      if ((s.tsSupply ?? 0) & (1 << owner)) return
      const king = indices[owner].find(
        (j) => val(j) < 5 && (m[j].form === tsForms.holy || m[j].form === tsForms.divine),
      )
      if (king === undefined || m[king].n === 3) return
      s.tsSupply = (s.tsSupply ?? 0) | (1 << owner)
      log?.('Tiếng Cờ · Vua nhận 1 Lực sau đòn Nối', 'spell', [king], king, 'passive')
      force(king, 1)
    }
    function invalidateLtMain(j: number) {
      if (!s.ltMain) return
      if (s.main === j) delete s.ltMain
      else if (s.ltMain.paired && s.main === other(j)) s.ltMain = { to: s.ltMain.to }
    }
    function clear(j: number) {
      invalidateLtMain(j)
      const h = m[j]
      h.l = false
      h.r = -1
      delete h.fallen
      delete h.swam
      delete h.tcRetreat
      delete h.tcPushed
      delete h.tsShoved
      delete h.htRetreat
      if (h.rescue) h.rescue = 'spent'
      h.d = ''
      if (s.main === j) {
        s.main = -1
        s.steps = 0
      }
    }
    function fresh(keepPreWakes = false) {
      s.pass = false
      delete s.recentCasts
      delete s.ltMain
      delete s.tsMarks
      delete s.tsRelayed
      delete s.htLines
      delete s.htRigged
      if (keepPreWakes) {
        if (s.lhWakes) {
          const laws = [wakeLawSource(m, 0), wakeLawSource(m, 1)]
          keepWakes(s, (wake) => wake.phase === 'pre' && laws[side(wake.lane)] >= 0)
        }
      } else delete s.lhWakes
      for (const j of all) {
        clear(j)
        delete m[j].rescue
      }
    }
    function force(j: number, n: number, stolenFrom = -1) {
      if (j === swimming || s.won >= 0 || val(j) === 6) return
      const h = m[j],
        v = h.n,
        before = h.used
      h.n = Math.max(0, Math.min(3, v + n))
      for (let l = v + 1; l <= h.n; l++) {
        if (!(h.used & (1 << l))) continue
        const unit = formById(h.form) ?? cards[h.id]
        if (!unit.skills[l]?.oncePerTurn) h.used &= ~(1 << l)
      }
      if (log && h.n !== v)
        log(
          label(j) + ' ' + (h.n > v ? '+' : '−') + Math.abs(h.n - v) + ' Lực · còn ' + h.n,
          n > 0 ? 'charge' : 'spend',
          [j],
          stolenFrom,
          stolenFrom >= 0 ? 'steal' : undefined,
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
          -1,
          'recharge',
        )
    }
    function markWake(j: number, mode: 'glide' | 'swim') {
      if (!leaveWake(s, j, mode)) return false
      log?.(
        label(j) + ' để lại Vệt Triều' + (mode === 'glide' ? ' sau Lướt' : ' sau Bơi né'),
        'note',
        [j],
      )
      return true
    }
    function wakeSupply(owner: Side, freshLanes: number) {
      const flag = 1 << owner
      if (!freshLanes || s.won >= 0 || (s.lhSupply ?? 0) & flag) return
      if (!s.lhWakes?.some((w) => freshLanes & (1 << w.lane) && inRows(w.position, 2, 3))) return
      const king = indices[owner].find(
        (j) =>
          inRows(val(j), 1, 3) &&
          m[j].n < 3 &&
          (m[j].form === lhForms.holy || m[j].form === lhForms.divine),
      )
      if (king === undefined) return
      s.lhSupply = (s.lhSupply ?? 0) | flag
      log?.('Nước Lên Đèn · Vua nhận 1 Lực sau khi có vệt mới', 'spell', [king], king, 'passive')
      force(king, 1)
    }
    function expose(j: number, trigger = true) {
      const h = m[j]
      if (j === swimming || h.f || s.won >= 0) return
      h.f = true
      h.known = true
      h.l = trigger && h.p < 5
      if (log) log(label(j) + ' lộ ' + cards[h.id].name, 'flip', [j])
    }
    function startTurn() {
      delete s.tcSupply
      delete s.tsSupply
      delete s.tsMandate
      delete s.htSupply
      delete s.htMandate
      delete s.lhSupply
      delete s.lhMandate
      if (s.tcSiege && s.turn > s.tcSiege.turn + 1) delete s.tcSiege
      if (s.stormReadyTurn !== undefined && s.stormReadyTurn <= s.turn) delete s.stormReadyTurn
      for (const effect of weatherTypes[weatherOf(s)].effects)
        effect.onTurnStart?.({ state: s, force, expose, gust })
      if (thuThanh) {
        const siege = startSiege(s)
        if (siege) s.tcSiege = siege
      }
      {
        delete s.mandateReady
        const king = kingIn(s, cards, s.who * 4)
        if (
          king !== undefined &&
          m[king].form === xpForms.divine &&
          mandateTarget(s, cards, king) !== undefined
        )
          s.mandateReady = 1 << king
      }
      {
        delete s.ltMandate
        const king = indices[s.who].find((j) => m[j].form === ltForms.divine && m[j].f)
        if (king !== undefined) s.ltMandate = closingFormation(m, king)
      }
      if (tuSac[s.who]) {
        const king = tsLawSource(m, s.who)
        if (king !== undefined) s.tsMandate = { lane: king }
      }
      if (hoiTrieu[s.who]) {
        const king = tideLawSource(m, s.who)
        if (king !== -1) s.htMandate = { lane: king }
      }
      const floodKing = wakeLawSource(m, s.who)
      if (floodKing >= 0) s.lhMandate = floodKing
      if (remember && s.won < 0) trackStart(s)
    }
    function changeWeather(id: WeatherId, announce = true) {
      if (s.won >= 0 || weatherOf(s) === id || (id === 'storm' && !s.storm)) return
      if (id === defaultWeather) delete s.weather
      else s.weather = id
      if (id !== 'storm') delete s.storm
      if (announce) log?.('Thời tiết chuyển sang ' + weatherTypes[id].name, 'spell')
    }
    function gust() {
      const storm = stormOf(s)
      if (!storm) return
      const targets = all
        .filter((j) => val(j) < 5 && passiveOf(m[j].id) !== 'stormproof')
        .sort((a, b) => (a % 4) - (b % 4))
      const edge = targets.filter((j) => val(j) === 4)
      const advancing = targets.filter((j) => val(j) < 4)
      // Move the whole affected line together. Edge rulings then use the same snapshot of targets.
      for (const j of advancing) move(j, val(j) + 1, '', true)
      log?.('Bão Biển · Gió xô qua toàn sân', 'storm', advancing)
      const lost: number[] = []
      for (const j of edge) {
        move(j, 5, '', true)
        if (val(j) === 6) lost.push(j)
      }
      if (storm.remaining > 1) s.storm = { ...storm, remaining: storm.remaining - 1 }
      else {
        if (!lost.length) s.stormReadyTurn = s.turn + stormCooldownTurns
        changeWeather(defaultWeather, lost.length === 0)
      }
      if (lost.length === 2) {
        s.won = 2
        s.stormDraw = true
        log?.(stormDrawText, 'end', lost)
      } else if (lost.length === 1) {
        s.won = opposite(side(lost[0]))
        log?.(
          'Bão Biển cuốn Vua ' +
            seats[side(lost[0])] +
            ' hết Ấn qua mép. Phe ' +
            seats[s.won] +
            ' thắng!',
          'end',
          lost,
        )
      }
    }
    function move(
      j: number,
      to: number,
      direction: Man['d'] = 'up',
      gustMove = false,
      pushedBy?: Side,
    ) {
      if (j === swimming || s.won >= 0) return false
      const h = m[j],
        old = h.p,
        q = side(j)
      if (old >= 5) return false
      to = Math.max(0, to)
      if (to === old) return false
      invalidateLtMain(j)
      if (s.htLines) cutTideAt(s, j)
      if (s.lhWakes) keepWakes(s, (wake) => wake.lane !== j)
      if (to > 4 && h.form === lhForms.divine) loseWakeLaw(s, j)
      if (s.htMandate) {
        invalidateTideFall(s, j)
        if (to > 4 && s.htMandate.lane === j) delete s.htMandate
      }
      previewMove?.(j)
      delete h.swam
      if (hoiTrieu[q]) {
        delete h.htRetreat
        if (movingFor === q && to < old) h.htRetreat = old
      }
      if (tuSac[q]) {
        delete h.tsShoved
        if (to <= 4 && pushedBy !== undefined && (kind === 'move' || pushedBy !== q))
          h.tsShoved = true
      }
      if (thuThanh) {
        delete h.tcRetreat
        delete h.tcPushed
        retreats &= ~(1 << j)
        if (movingFor === q && to === old - 1 && (to === 1 || to === 2)) {
          h.tcRetreat = true
          retreats |= 1 << j
        }
        if (pushedBy !== undefined && pushedBy !== q && to <= 4) h.tcPushed = true
      }
      if (to <= 4) {
        if (h.rescue) h.rescue = 'spent'
        h.d = to < old ? 'back' : direction
        if (to < old) previewRetreat?.(j)
        h.p = to
        checkSiege()
        checkRelay(j)
        if (log && !gustMove)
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
            direction === 'swap' ? 'swap' : undefined,
          )
        return false
      }
      if (s.tsMarks) updateRelayOnMove(s, j, true)
      if (record && log && old < 4) {
        h.p = 4
        log(label(j) + ' · Tới mép cầu', 'travel', [j], old)
      }
      if (log) log(label(j) + ' vượt mép cầu', 'fall', [j], -1, gustMove ? 'gust' : undefined)
      clear(j)
      expose(j, false)
      if (!cards[h.id].king) {
        h.p = 5
        checkSiege()
        checkRelay(j)
        h.r = h.n
        h.fallen = true
        if (log) log(label(j) + ' rơi vào Vực', 'abyss', [j])
      } else if (s.seals[q] > 0) {
        s.seals[q]--
        if (log) log('Hộ Giá · Phe ' + seats[q] + ' dùng 1 Ấn', 'seal', [j], -1, 'guard')
        h.p = 0
        checkSiege()
        checkRelay(j)
        if (h.form) {
          // Hộ Giá removes the branch only. Keep current Force, cooldowns and VU.
          const previous = h.form
          delete h.form
          checkRelay(j)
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
        checkSiege()
        checkRelay(j)
        h.n = 0
        if (!previewRetreat && !gustMove) s.won = opposite(q)
        if (log && !gustMove)
          log('Vua ' + seats[q] + ' hết Ấn và bị trục xuất. ' + seats[1 - q] + ' thắng!', 'end', [
            j,
          ])
      }
      return true
    }
    function swap(x: number, y: number) {
      const r = val(x),
        v = val(y)
      if (x !== swimming && y !== swimming) {
        move(x, v, 'swap')
        move(y, r, 'swap')
      }
      return r < v ? x : y
    }
    function banish(j: number) {
      if (j === swimming) return
      invalidateTideFall(s, j)
      clear(j)
      m[j].p = 6
      checkSiege()
      checkRelay(j)
      m[j].n = 0
      s.reward = side(j)
      if (log) log(label(j) + ' bị trục xuất', 'abyss', [j])
    }
    function defeatKing(j: number) {
      if (s.htLines) cutTideAt(s, j)
      if (s.htMandate?.lane === j) delete s.htMandate
      if (s.lhWakes) keepWakes(s, (wake) => wake.lane !== j)
      if (m[j].form === lhForms.divine) loseWakeLaw(s, j)
      clear(j)
      m[j].p = 6
      checkSiege()
      checkRelay(j)
      m[j].n = 0
      s.won = opposite(side(j))
      log?.('Hợp Kích Tiễn Vua · ' + label(j) + ' bị trục xuất', 'end', [j])
    }
    function rescue(j: number) {
      const h = m[j]
      if (s.won >= 0 || !canRescue(h) || cards[h.id].king) return
      previewMove?.(j)
      clear(j)
      h.p = 2
      checkSiege()
      checkRelay(j)
      h.rescue = 'fresh'
      if (log) log(label(j) + ' được kéo từ Vực lên ô 2 · giữ ' + h.n + ' Lực', 'rescue', [j])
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
        s.announced ??= [false, false]
        s.announced[t] = true
        s.orders[t] = true
        if (log)
          log(
            seats[t] +
              ' · Vương Lệnh của ' +
              castUnit(cards, act).name +
              ' · ' +
              r.name +
              (act.a.length ? ' → ' + act.a.map(label).join(' + ') : '') +
              (act.distance ? ' · Lùi ' + act.distance + ' bước' : ''),
            'cast',
            act.a,
          )
        return
      }
      const h = m[j],
        q = side(j)
      expose(j)
      if (act.relay) {
        setRelay(s, q)
        s.tsRelayed = (s.tsRelayed ?? 0) | (1 << q)
      }
      if (act.tide) {
        setTideLine(s, q)
        log?.('Tháo Dây triều', 'note', [act.tide.anchor, act.tide.returning], j)
      }
      const wakes = ruleFor(act.code).wakeCosts?.(act)
      if (wakes?.length) {
        keepWakes(s, (wake) => !wakes.includes(wake.lane))
        log?.('Dùng Vệt Triều', 'note', wakes, j)
      }
      if (log)
        log(
          r.type === 'M'
            ? r.name
            : (formById(h.form) ?? cards[h.id]).name +
                ' khai ' +
                r.name +
                (act.a.length ? ' · ' + act.a.map(label).join(' + ') : ''),
          b === 4 || r.type === 'M' ? 'ult' : 'cast',
          r.type === 'M' && isImmediateMandate(act.code) ? all : [j, ...act.a],
          j,
          r.type === 'M' ? 'mandate' : undefined,
        )
      if ((b > 0 || h.form) && b <= 3) h.used |= 1 << b
      if (r.type === 'R') h.r = -1
      if (r.type === 'L') h.l = false
      if (r.type === 'B') s.ult[q] = true
      if (isPeerUltimate(r.type)) h.usedUltimate = true
      force(j, -r.cost)
      if (r.type === 'V') banish(j)
    }
    function resolve(act: CastAction, blocked?: CastAction) {
      const { i: j, code, a: list, hits } = act,
        [x, y] = list,
        owner = j < 0 ? opposite(t) : side(j)
      const rule = ruleFor(code)
      const tideBefore = s.htRigged ?? 0
      const relayTarget = act.relay ? rule.relayTarget?.(act) : undefined
      const singleTarget =
        !blocked &&
        tuSac[owner] &&
        !act.relay &&
        act.b < 4 &&
        hits.length === 1 &&
        side(hits[0]) !== owner
          ? hits[0]
          : undefined
      let connected = false
      let singleHit = false
      let newWakes = 0
      const push = (k: number, n: number) => {
        const before = val(k)
        const fallen = move(k, before + n, hits.length === 1 ? 'hit' : 'pushed', false, owner)
        if (fallen || val(k) !== before) {
          if (k === relayTarget) connected = true
          if (k === singleTarget) singleHit = true
        }
        return fallen
      }
      const multi = (n: number | ((k: number) => number), fn?: (k: number) => void) => {
        for (const k of hits.slice().sort((a, b) => (a % 4) - (b % 4))) {
          if (s.won >= 0) break
          if (k === swimming) continue
          if (fn) fn(k)
          push(k, typeof n === 'function' ? n(k) : n)
        }
      }
      const row = () => own(j).filter((k) => val(k) === val(j) && val(k) < 5)
      const intoLine = (k: number) => {
        if (val(other(k)) < 5) move(k, val(other(k)))
      }
      if (log && !blocked && !isImmediateMandate(code))
        log(
          'Thi triển ' + castSkill(cards, act).name,
          hits.length ? 'strike' : act.b === 4 ? 'ult' : 'spell',
          (rule.affected?.(act) ?? (hits.length ? hits : list)).filter((k) => k !== swimming),
          j,
        )
      const steal = (from: number, limit: number) => {
        if (from === swimming) return 0
        const amount = Math.min(limit, m[from].n, 3 - m[j].n)
        if (amount) {
          force(from, -amount)
          force(j, amount, from)
        }
        return amount
      }
      const empty = () => own(j).filter((k) => val(k) >= 5).length
      movingFor = owner
      rule.resolve({
        state: s,
        men: m,
        cards,
        action: act,
        blocked,
        caster: j,
        list,
        hits,
        x,
        y,
        pos: val,
        own,
        paired,
        row,
        empty,
        expose,
        move,
        swap,
        push,
        multi,
        force,
        steal,
        banish,
        defeatKing,
        rescue,
        intoLine,
        glide: (lane) => {
          if (
            s.won >= 0 ||
            lane === swimming ||
            !inRows(val(lane), 0, 3) ||
            !swimAvailable(s, lane)
          )
            return false
          const to = val(lane) + 1
          spendSwim(s, lane)
          move(lane, to, 'up')
          if (markWake(lane, 'glide')) newWakes |= 1 << lane
          return true
        },
        raiseField: (id, scope, turns) => {
          raiseField(s, id, owner, scope, turns)
          log?.(fieldEffects[id].name + ' · Phe ' + seats[owner] + ' tạo hiệu ứng sân', 'spell')
        },
        setWeather: changeWeather,
        callStorm: (turns) => {
          if (s.won >= 0 || !canCallStorm(s)) return
          s.storm = { owner, remaining: turns, pulled: 0 }
          changeWeather('storm')
        },
        pullStorm: () => {
          const storm = stormOf(s)
          if (!storm || !canPullStorm(s, owner)) return
          s.storm = {
            ...storm,
            remaining: storm.remaining - 1,
            pulled: storm.pulled | (1 << owner),
          }
          const current = activeFields(s).find(
            (field) => field.id === 'flood' && field.owner === owner,
          )
          raiseField(s, 'flood', owner, 'own', Math.max(2, (current?.expires ?? s.turn) - s.turn))
          log?.('Phe ' + seats[owner] + ' đổi một nhịp bão lấy Triều Dâng bên nhà', 'spell')
        },
        log,
        seats,
      })
      movingFor = undefined
      wakeSupply(owner, newWakes)
      if (singleHit && singleTarget !== undefined) noteRelay(owner, singleTarget)
      if (connected && act.relay) relaySuccess(owner, markColor(act.relay))
      const flag = 1 << owner
      if (
        (s.htRigged ?? 0) & flag &&
        !(tideBefore & flag) &&
        !((s.htSupply ?? 0) & flag) &&
        s.won < 0
      ) {
        const king = indices[owner].find(
          (k) =>
            val(k) >= 1 &&
            val(k) <= 3 &&
            m[k].n < 3 &&
            (m[k].form === htForms.holy || m[k].form === htForms.divine),
        )
        if (king !== undefined) {
          s.htSupply = (s.htSupply ?? 0) | flag
          log?.('Nước Bù · Vua nhận 1 Lực sau khi dựng dây', 'spell', [king], king, 'passive')
          force(king, 1)
        }
      }
      if (retreats && s.won < 0 && !((s.tcSupply ?? 0) & (1 << owner))) {
        const king = indices[owner].find(
          (j) => m[j].form === tcForms.holy || m[j].form === tcForms.divine,
        )
        if (
          king !== undefined &&
          m[king].n < 3 &&
          indices[owner].some((j) => retreats & (1 << j) && watchPair(s, j, king))
        ) {
          s.tcSupply = (s.tcSupply ?? 0) | (1 << owner)
          log?.(
            'Hậu Tuyến · Vua nhận 1 Lực sau khi Tướng rút về sau',
            'spell',
            [king],
            king,
            'passive',
          )
          force(king, 1)
        }
      }
    }
    switch (kind) {
      case 'open':
        s.cmd = i
        s.phase = 'pre'
        s.at = 0
        startTurn()
        if (log) log('Q chỉ định ' + label(i) + ' mở màn', 'order', [i])
        break
      case 'move': {
        const law = m[i] && moveLaw(s, i)
        if (
          s.phase !== 'move' ||
          s.won !== -1 ||
          s.at !== s.who ||
          !mainMoves(s).some((option) => option.i === i && option.n === a.n)
        )
          throw Error('Cú chính không hợp lệ với lệnh hiện tại.')
        if (remember) s.recent = [...(s.recent ?? []).slice(-23), moveSignature(s, a)]
        fresh(true)
        const w = m[i],
          to = w.p + a.n,
          fromPair = mirrorAt(m, i)
        const tideReply = hoiTrieu[side(i)] ? tideReplyLane(s, i, a.n) : undefined
        const command = mainCommand(s, i, a.n)
        if (law !== undefined) log?.('Bước gương · Cú chính đi 1 bước', 'spell', [i], law, 'law')
        if (fixedBridge(s.cmd) && s.cmd !== i && a.n === 2 && shiftWatch(s, s.cmd).includes(i))
          log?.(
            'Luật Chuyển Ca · ' + label(i) + ' chịu đẩy 2 bước thay Vua',
            'spell',
            [i],
            s.cmd,
            'law',
          )
        if (log) log(seats[t] + ' đẩy chính ' + label(i) + ' ' + a.n + ' bước', 'order', [i])
        const dropped = move(i, to, 'pushed', false, t)
        s.phase = 'post'
        s.at = w.p === 5 ? side(i) : t
        if (w.p === 5 && s.htMandate && side(i) === t) s.htMandate = { ...s.htMandate, fallen: i }
        if (!dropped) {
          s.main = i
          s.steps = a.n
          {
            s.ltMain = fromPair ? { to, paired: true } : { to }
            if (a.n === 1 && !cards[w.id].king && w.n < 3 && mirrorAt(m, i)) {
              const source = ltPassiveSource(m, i)
              if (source !== undefined) {
                log?.('Dư âm · Tướng vừa ghép cặp nhận 1 Lực', 'spell', [i], source, 'passive')
                force(i, 1)
              }
            }
          }
        }
        s.cmd = command
        if (s.lhWakes && log && s.won < 0) {
          for (const owner of [0, 1] as const) {
            const lanes = s.lhWakes.filter((w) => side(w.lane) === owner).map((w) => w.lane)
            if (lanes.length)
              log(
                'Luật Dư Triều · Giữ vệt qua Cú chính',
                'spell',
                lanes,
                wakeLawSource(m, owner),
                'law',
              )
          }
        }
        if (side(i) !== t && !dropped) noteRelay(t, i)
        if (log && tideReply !== undefined)
          log(
            'Luật Đối Lưu · Lệnh kế ' + label(command),
            'spell',
            [command],
            tideLawSource(m, side(i)),
            'law',
          )
        else if (log && command !== nextCommand(t, i, a.n, to))
          log('Luật Hồi Kỳ · Lệnh kế ' + label(command), 'spell', [i], tsLawSource(m, t), 'law')
        if (log && dropped && s.won < 0 && tideReply === undefined)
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
        fresh(s.phase === 'pre')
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
          expireFields(s)
          s.orders = [false, false]
          delete s.announced
          s.who = opposite(s.who)
          s.at = s.who
          s.phase = 'pre'
          for (const q of m) q.used = 0
          startTurn()
        }
        break
      case 'promote': {
        const reason = promotionOff(s, i, a.form)
        if (reason) throw Error(reason)
        const branch = formById(a.form)!,
          unit = m[i]
        expose(i, false)
        force(i, -unit.n)
        if (unit.form === lhForms.divine) loseWakeLaw(s, i)
        unit.form = a.form
        if (s.htMandate?.lane === i && a.form !== htForms.divine) delete s.htMandate
        checkSiege()
        checkRelay(i, false)
        unit.used = 0
        unit.l = false
        if (branch.king) {
          s.ult[t] = false
          s.orders[t] = false
        } else {
          unit.promotedTurn = s.turn
          delete unit.usedUltimate
        }
        if (log) log(label(i) + ' · Thăng Vị thành ' + branch.name, 'promote', [i], i)
        const immediate = immediateMandates[branch.id]
        if (immediate) {
          const mandate: CastAction = {
            kind: 'cast',
            i,
            b: 0,
            code: immediate,
            a: [],
            hits: [],
          }
          pay(mandate)
          resolve(mandate)
        }
        finish(branch.id === xpForms.emperor || immediate ? t : opposite(t))
        break
      }
      case 'reset': {
        const w = m[i]
        if (s.lhWakes) keepWakes(s, (wake) => wake.lane !== i)
        if (w.form === lhForms.divine) loseWakeLaw(s, i)
        if (s.htLines) cutTideAt(s, i)
        if (s.htMandate?.lane === i) delete s.htMandate
        else invalidateTideFall(s, i)
        s.seals[t]--
        w.p = 0
        w.n = 0
        w.f = false
        w.used = 0
        delete w.form
        checkSiege()
        checkRelay(i)
        delete w.promotedTurn
        delete w.usedUltimate
        clear(i)
        if (cards[w.id].king) {
          s.ult[t] = false
          s.orders[t] = false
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
      case 'decree': {
        const pending = requirePending(s)
        if (pending.b === 4) throw Error('Uy và Tuyệt Kỹ cần chiêu chuyên chặn.')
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
      case 'swim': {
        const pending = requirePending(s)
        if (kind === 'swim') {
          if (
            s.ask !== 'block' ||
            pending.b === 4 ||
            !swimTargets(s, pending, ruleFor(pending.code)).includes(i)
          )
            throw Error('Quân này chưa thể bơi né chiêu.')
          spendSwim(s, i)
          m[i].swam = true
          log?.(label(i) + ' bơi né ' + castSkill(cards, pending).name, 'swim', [i])
        }
        resolve(pending)
        if (kind === 'swim') {
          swimming = undefined
          if (hasLamHai(s.teams[t]) && markWake(i, 'swim')) wakeSupply(t, 1 << i)
        }
        finish(t)
        break
      }
      case 'cast':
        if (isImmediateMandate(a.code)) throw Error('Thiên Mệnh này tự khai khi lên Thiên Đế.')
        if (remember && a.b > 0 && a.i >= 0 && !a.hits.length && !s.ask) rememberCast(s, a)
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
        } else if (a.b === 4 || castSkill(cards, a).type === 'M') {
          if (
            a.b === 4 &&
            indices[opposite(t)].some((j) => {
              const unit = m[j]
              return unit.p < 5 && skills[unit.form ?? unit.id]?.some(({ skill }) => skill.blocksBP)
            })
          ) {
            s.pass = false
            s.pending = a
            s.at = opposite(t)
            s.ask = 'block'
            if (legal(s).some((reply) => reply.kind === 'cast')) break
            s.ask = ''
            s.pending = null
            s.at = t
          }
          resolve(a)
          finish(opposite(t))
        } else {
          s.pass = false
          s.pending = a
          s.at = opposite(t)
          s.ask = 'block'
        }
        break
      default:
        throw Error('Thao tác không hợp lệ ' + (kind satisfies never))
    }
    return s
  }
  function trackStart(s: State) {
    const key = openingKey(
      s.who,
      s.cmd,
      s.seals,
      s.ult,
      s.men.map((u) => [u.p, u.n, u.f, u.known, u.form]),
    )
    const fields = s.fields?.length && fieldKey(s)
    const ultimates =
      s.men.some((m) => m.usedUltimate) && s.men.map((m) => Number(!!m.usedUltimate)).join('')
    registerStart(
      s,
      [
        key,
        fields,
        weatherKey(s),
        ultimates,
        s.mandateReady,
        s.ltMandate,
        s.htMandate && `ht:${s.htMandate.lane}`,
        s.lhMandate !== undefined && `lh:${s.lhMandate}`,
        s.tcSiege && !s.tcSiege.lost && `tc:${s.tcSiege.lane}:${s.turn - s.tcSiege.turn}`,
      ]
        .filter(Boolean)
        .join('/'),
    )
  }
  // Either player may claim before the first action. Declining is not a pass.
  function decideDraw(source: State, claim: boolean): State {
    if (!currentRules(source)) throw Error(stoppedRulesText)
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
      ...(a.cells ? ['ô', ...a.cells] : []),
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
    castSignature,
    currentOrder,
    mainCommand,
    pushTargets,
    promotionOff,
  }
}
