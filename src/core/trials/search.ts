import type { Engine } from '../engine.ts'
import { opposite, sideOf, type Action, type Masked, type Side, type State } from '../model.ts'
import { observationWorlds } from '../observations.ts'
import type { TrialId } from './encounters.ts'
import { trialPlans } from './plans.ts'

const sealValue = [0, 105, 181, 242]
const exposure = [0, 5, 13, 26, 49, 76, 100]

export function* searchTrial(
  engine: Engine,
  view: Masked,
  trial: TrialId,
  played: readonly string[] = [],
) {
  const side = view.at
  const plan = trialPlans[trial]
  const possible = observationWorlds(view, engine.indices, side)
  const worlds = possible.length > 6 ? possible.slice(0, plan.reply > 0.3 ? 8 : 4) : possible
  let nodes = 0
  const casts = new Map<string, number>()
  for (const key of played) {
    if (key.startsWith('cast/')) casts.set(key, (casts.get(key) ?? 0) + 1)
  }

  function step(state: State, action: Action) {
    nodes++
    return engine.step(state, action, undefined, undefined, false)
  }
  function board(state: State, seat: Side) {
    let value = sealValue[state.seals[seat]] * plan.seal
    for (const i of engine.indices[seat]) {
      const man = state.men[i]
      const king = engine.cards[man.id].king
      value += man.n * (king ? 13 : 10)
      value -= exposure[man.p] * (king ? (state.seals[seat] ? 1.4 : 3.8) : 0.72)
      if (king && man.form) value += 32
      if (!man.known) value += king ? 12 : 3
      if (man.rescue === 'fresh') value += 5
    }
    if (state.ult[seat]) value -= 6
    return value
  }
  function command(state: State) {
    const mover = state.phase === 'post' ? opposite(state.who) : state.who
    const values = engine.pushTargets(state).map((i) => {
      const man = state.men[i]
      const danger = 7 + 5 * man.p + (engine.cards[man.id].king ? man.p * 4 : 0)
      return sideOf(i) === mover ? -danger : danger
    })
    return values.length ? Math.max(...values) * (mover === side ? 1 : -1) : 0
  }
  function score(state: State) {
    if (state.won >= 0) return state.won === 2 ? 0 : state.won === side ? 10000 : -10000
    return (
      board(state, side) -
      board(state, opposite(side)) +
      plan.order * command(state) +
      (plan.position?.(state, side) ?? 0)
    )
  }
  function resolved(state: State): State {
    // The initial estimate sees what the cast would do if allowed. Later
    // encounters also evaluate the pending state with its actual replies.
    if (state.ask === 'fork') {
      let best: State | undefined
      let value = -Infinity
      const sign = state.at === side ? 1 : -1
      for (const a of engine.legal(state)) {
        const after = resolved(step(state, a))
        const estimate = sign * score(after)
        if (estimate > value) {
          value = estimate
          best = after
        }
      }
      return best ?? state
    }
    return state.ask === 'block' ? step(state, { kind: 'allow' }) : state
  }
  function actionScore(state: State, a: Action) {
    const next = score(resolved(step(state, a)))
    if (Math.abs(next) >= 10000) return next
    // Cầu nối and Chuyền khiên can legally restore the same charges in one
    // window. Prefer a new target or pass when the repeated cast gains little.
    const castCount = a.kind === 'cast' ? (casts.get(engine.actionKey(a)) ?? 0) : 0
    const cycle = castCount ? castCount * (next - score(state) < 25 ? 34 : 9) : 0
    const repeats =
      a.kind === 'move' ? (view.recent?.lastIndexOf(engine.moveSignature(view, a)) ?? -1) : -1
    return (
      next +
      (a.kind === 'cast' ? (plan.casts?.[a.code] ?? 0) : 0) +
      (plan.move?.(state, a) ?? 0) -
      (repeats < 0 ? 0 : 60 + 8 * repeats) -
      cycle
    )
  }
  const legal = engine.legal(worlds[0])
  const moves = plan.lesson
    ? legal.filter(
        (a) =>
          a.kind === 'move' ||
          a.kind === 'open' ||
          a.kind === 'pass' ||
          a.kind === 'allow' ||
          a.kind === 'gift' ||
          a.kind === 'pick' ||
          (plan.lesson === 'command' &&
            a.kind === 'cast' &&
            (a.code === 'XP-V:0' || a.code === 'XP-V94:0')),
      )
    : legal
  if (!moves.length) throw Error('Thử thách không còn nước hợp lệ.')
  if (moves.length === 1) return { action: moves[0], nodes: 1 }

  const ranked = []
  for (const action of moves) {
    let total = 0
    for (const world of worlds) total += actionScore(world, action)
    ranked.push({ action, value: total / worlds.length })
    yield
  }
  ranked.sort((a, b) => b.value - a.value)
  if (!plan.reply) return { action: ranked[0].action, nodes }

  let chosen = ranked[0].action
  let best = -Infinity
  for (const { action, value } of ranked.slice(0, plan.reply > 0.3 ? 6 : 4)) {
    let change = 0
    for (const world of worlds) {
      const after = step(world, action)
      const estimate = score(resolved(after))
      if (after.won < 0 && after.at !== side && !after.drawWindow) {
        let worst = Infinity
        for (const response of engine.legal(after))
          worst = Math.min(worst, score(resolved(step(after, response))))
        if (Number.isFinite(worst)) change += Math.min(0, worst - estimate)
      }
      yield
    }
    const refined = value + (plan.reply * change) / worlds.length
    if (refined > best) {
      chosen = action
      best = refined
    }
  }
  return { action: chosen, nodes }
}

export function thinkTrial(
  engine: Engine,
  view: Masked,
  trial: TrialId,
  played?: readonly string[],
) {
  const task = searchTrial(engine, view, trial, played)
  let step = task.next()
  while (!step.done) step = task.next()
  return step.value
}
