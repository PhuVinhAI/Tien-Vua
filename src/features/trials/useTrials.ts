import { computed, ref, shallowRef, watch } from 'vue'
import { trialEncounters, trialOf, trialOpen, type TrialId } from '../../core/trials/encounters'
import type { Side } from '../../core/model'
import { go, scrollStage, trialId } from '../../domain/navigation'
import { start, type Match } from '../duel/match'
import { restoreMatch } from '../duel/useMatch'
import { victories } from './progress'

export function useTrials() {
  const next = trialEncounters.find(
    (trial) =>
      trial.kind !== 'side' &&
      trialOpen(trial, victories.value) &&
      !victories.value.includes(trial.id),
  )
  const selection = ref<TrialId>(next?.id ?? 'chu-van-mon')
  const selected = computed(() => trialOf(selection.value)!)
  const active = computed(() => {
    const trial = trialOf(trialId.value)
    return trial && trialOpen(trial, victories.value) ? trial : undefined
  })
  const match = shallowRef<Match>()
  const resume = computed(
    () => !trialId.value && (restoreMatch(false, selected.value.id)?.s.won ?? 0) < 0,
  )

  watch(
    trialId,
    () => {
      const trial = active.value
      if (trialId.value && !trial) return go('trials')
      if (trial) selection.value = trial.id
      const saved = trial && restoreMatch(false, trial.id)
      match.value = saved && saved.s.won < 0 ? saved : undefined
    },
    { immediate: true },
  )

  function select(id: TrialId) {
    selection.value = id
  }
  function enter() {
    if (trialOpen(selected.value, victories.value)) go('trials', false, selection.value)
  }
  function play(ids: string[], hues: number[], me: Side) {
    const trial = active.value
    if (!trial) return
    match.value = {
      ...start({
        ids,
        hues,
        me,
        bot: 'custom',
        origin: 'trials',
        difficulty: trial.difficulty,
        opponent: { name: trial.title, ids: [...trial.team] },
      }),
      trial: trial.id,
    }
    scrollStage()
  }
  function restart() {
    match.value = undefined
    scrollStage()
  }
  return { selected, active, match, resume, select, enter, play, restart }
}
