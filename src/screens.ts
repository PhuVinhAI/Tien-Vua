import { defineAsyncComponent, type Component } from 'vue'
import { loadCourt, warmCourt } from './features/duel/useCourt'

const routes = {
  duel: () => import('./views/DuelView.vue'),
  pvp: () => import('./views/PvpView.vue'),
  learn: () => import('./views/LearnView.vue'),
  trials: () => import('./views/TrialsView.vue'),
  replays: () => import('./views/ReplayView.vue'),
}
type Route = keyof typeof routes
const prepared: Partial<Record<Route, Component>> = {}

// Loading module definitions does not start a bot, join a room, or mount a board.
export async function prepareScreen(key: Route | 'court') {
  if (key === 'court') {
    await loadCourt()
    return
  }
  prepared[key] ??= (await routes[key]()).default
}
export function screen(key: Route): Component {
  if (prepared[key]) return prepared[key]
  // A slow optional stage at startup can still finish on demand.
  return defineAsyncComponent(async () => {
    await Promise.all([prepareScreen(key), key === 'learn' ? undefined : warmCourt()])
    return prepared[key]!
  })
}
