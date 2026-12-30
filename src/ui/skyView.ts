import { computed, ref, useId, type InjectionKey } from 'vue'

// The native dialog and its map share navigation, never game state. Nested
// profiles (e.g. from a team draft) each get their own view.
export function createSkyView() {
  const mode = ref<'split' | 'read' | 'map' | 'detail'>('split')
  const full = computed(() => mode.value === 'map' || mode.value === 'detail')
  const detail = computed(() => mode.value === 'detail')
  function back() {
    if (mode.value === 'split') return false
    mode.value = detail.value ? 'map' : 'split'
    return true
  }
  return { mode, full, detail, back, mapId: useId() }
}
export const skyViewKey: InjectionKey<ReturnType<typeof createSkyView>> = Symbol('skyView')
