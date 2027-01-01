import { shallowRef } from 'vue'
import { trialEncounters, type TrialId } from '../../core/trials/encounters'
import { prefix, read, store } from '../../domain/storage'

export const trialSaveKey = (id: TrialId) => 'trial.match.v1.' + id
const victoryKey = 'trial.victory.v1.'
const readVictories = () =>
  trialEncounters
    .filter(({ id }) => read<boolean>(victoryKey + id, false) === true)
    .map(({ id }) => id)

export const victories = shallowRef<TrialId[]>(readVictories())

export function recordVictory(id: TrialId) {
  if (read<boolean>(victoryKey + id, false) !== true) store(victoryKey + id, true)
  if (!victories.value.includes(id)) victories.value = [...victories.value, id]
}

export function syncVictories(event: StorageEvent) {
  if (event.key === null || event.key.startsWith(prefix + victoryKey))
    victories.value = readVictories()
}
