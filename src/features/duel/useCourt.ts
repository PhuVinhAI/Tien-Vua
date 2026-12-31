import {
  onMounted,
  watch,
  type InjectionKey,
  provide,
  inject,
  onScopeDispose,
  ref,
  shallowRef,
  computed,
} from 'vue'
import { teamReturn } from '../../domain/navigation'
import { read, store } from '../../domain/storage'
export const tokenKey: InjectionKey<string> = Symbol('token-svg')
export type CourtKit = typeof import('./desktop/kit')
export const wideScreen =
  '(min-width:981px) and (min-height:560px) and (orientation:landscape) and (any-pointer:fine)'

let loaded: CourtKit | undefined
export async function loadCourt() {
  loaded ??= await import('./desktop/kit')
  return loaded
}
// Parallel with the duel view. A slow optional download must never hold up play.
export async function warmCourt() {
  if (loaded || read('classic-pc', false)) return
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      loadCourt().catch(() => undefined),
      new Promise<void>((ok) => {
        timer = setTimeout(ok, 120)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
}
// Both layouts share the artwork. The original preference key also preserves
// earlier players' choice. Rotation never replaces a board or its owner.
function createCourt(forceVanHai = false) {
  const query = typeof matchMedia === 'function' ? matchMedia(wideScreen) : undefined
  const wide = ref(!!query?.matches)
  const classic = ref(!forceVanHai && read<boolean>('classic-pc', false))
  const pack = shallowRef<CourtKit | undefined>(loaded)
  const art = computed(() => (!classic.value ? pack.value : undefined))
  let alive = true
  function sync() {
    wide.value = !!query?.matches
    if (!classic.value && !pack.value)
      loadCourt()
        .then((mod) => {
          if (alive) pack.value = mod
        })
        .catch(() => {
          if (alive) classic.value = true
        })
  }
  function changeCourt() {
    classic.value = !classic.value
    store('classic-pc', classic.value)
    sync()
  }
  sync()
  query?.addEventListener?.('change', sync)
  onScopeDispose(() => {
    alive = false
    query?.removeEventListener?.('change', sync)
  })
  return { art, wide, changeCourt }
}

const shared: InjectionKey<ReturnType<typeof createCourt>> = Symbol('court')
export function provideCourt(forceVanHai = false) {
  const court = createCourt(forceVanHai)
  provide(shared, court)
  return court
}
export function useCourt() {
  return inject(shared, createCourt, true)
}

// Avoid document-wide descendant queries whenever a frame mounts transient FX.
// Applied at mount (not setup) so a Suspense placeholder does not hide the menu.
export function useScreenFlag(flag: 'in-match' | 'in-lobby') {
  function apply(on: boolean) {
    document.body.classList.toggle(flag, on)
    if (flag === 'in-match') document.documentElement.classList.toggle(flag, on)
  }
  onMounted(() => apply(!teamReturn.value))
  watch(teamReturn, (destination) => apply(!destination))
  onScopeDispose(() => apply(false))
}
