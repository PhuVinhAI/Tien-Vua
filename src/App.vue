<script setup lang="ts">
import { onMounted, onBeforeUnmount, watchEffect, computed, onErrorCaptured, ref } from 'vue'
import {
  isAcademy,
  isPvp,
  roomVisit,
  watchHash,
  watchingBots,
  teamReturn,
  spectate,
  linkedLesson,
  isTrials,
  linkedTrial,
  trialId,
  lessonId,
  linkedPage,
  page,
  go,
  sections,
  toast,
  show,
  modal,
  close,
} from './domain/navigation'
import FullscreenButton from './ui/FullscreenButton.vue'
import Icon from './ui/Icon.vue'
import LoadingScreen from './ui/LoadingScreen.vue'
import Relic from './ui/Relic.vue'
import PageTurns from './ui/PageTurns.vue'
import MainNav from './ui/MainNav.vue'
import UiArt from './ui/UiArt.vue'
import { syncTeams } from './domain/desk'
import { syncVictories } from './features/trials/progress'
import MenuView from './views/MenuView.vue'
import LibraryView from './views/LibraryView.vue'
import RosterView from './views/RosterView.vue'
import SkillsView from './views/SkillsView.vue'
import RulesView from './views/RulesView.vue'
import TeamsView from './views/TeamsView.vue'
import LibraryDialog from './features/library/LibraryDialog.vue'
import { screen } from './screens'
const views = {
  pvp: screen('pvp'),
  replays: screen('replays'),
  learn: screen('learn'),
  trials: screen('trials'),
  home: MenuView,
  library: LibraryView,
  roster: RosterView,
  skills: SkillsView,
  teams: TeamsView,
  duel: screen('duel'),
  rules: RulesView,
}
const owner = computed(() => teamReturn.value?.origin ?? page.value)
const inTrialAtlas = computed(() => page.value === 'trials' && !trialId.value)
const failed = ref(false)
onErrorCaptured((error) => {
  console.error(error)
  failed.value = true
  return false
})
watchEffect(() => {
  document.title =
    watchingBots.value && page.value === 'duel'
      ? 'Máy đấu máy · Tiễn Vua'
      : page.value === 'home'
        ? 'Tiễn Vua'
        : sections[page.value] + ' · Tiễn Vua'
})
function hash() {
  if (isPvp()) go('pvp')
  else if (location.hash === '#doi-hinh') go('teams')
  else if (location.hash === watchHash) spectate()
  else if (location.hash === '#dau-may') go('duel')
  else if (isAcademy()) go('learn', false, linkedLesson())
  else if (isTrials()) go('trials', false, linkedTrial())
  else go(linkedPage() ?? 'home')
}
onMounted(() => {
  window.addEventListener('hashchange', hash)
  window.addEventListener('storage', syncTeams)
  window.addEventListener('storage', syncVictories)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', hash)
  window.removeEventListener('storage', syncTeams)
  window.removeEventListener('storage', syncVictories)
  close()
})
const reload = () => location.reload()
</script>
<template>
  <UiArt />
  <div
    class="sky-stage"
    :data-place="page"
    v-if="page !== 'home' && page !== 'pvp' && !inTrialAtlas"
    aria-hidden="true"
  >
    <i class="high-clouds"></i>
    <i class="palace-eaves"></i>
  </div>
  <header
    v-if="page !== 'pvp' && !inTrialAtlas"
    class="game-hud"
    :class="{ 'duel-nav': page === 'duel', 'in-title': page === 'home' }"
  >
    <div class="shell headerin">
      <template v-if="page !== 'home'">
        <button
          class="brand hud-return"
          aria-label="Về sảnh chính"
          title="Về sảnh chính"
          @click="go('home')"
        >
          <img width="39" height="43" src="./assets/crown.svg" alt="" />
          <span>Sảnh chính</span>
        </button>
        <MainNav v-if="!lessonId" />
        <h1 v-if="page !== 'replays'" class="hud-title">
          <Relic :name="page === 'duel' && watchingBots ? 'watch' : page" />
          <span v-if="page === 'teams'" class="hud-teams">
            <span>Quản lý</span>
            đội hình
          </span>
          <template v-else>
            {{ page === 'duel' && watchingBots ? 'Máy đấu máy' : sections[page] }}
          </template>
        </h1>
      </template>
      <div class="toptools">
        <FullscreenButton class="ghost" />
        <button
          id="dataBtn"
          class="ghost"
          title="Quản lý dữ liệu"
          aria-label="Quản lý dữ liệu"
          @click="show('data')"
        >
          <Icon name="data" />
        </button>
      </div>
    </div>
  </header>
  <main
    class="shell"
    v-show="!teamReturn"
    :id="teamReturn ? undefined : 'main'"
    :data-page="owner"
    :class="{
      'duel-page':
        owner === 'duel' ||
        owner === 'pvp' ||
        owner === 'replays' ||
        (owner === 'trials' && trialId),
    }"
  >
    <div v-if="failed" role="alert">
      Chưa hiển thị được bàn cờ.
      <button @click="reload">Tải lại</button>
    </div>
    <Suspense v-else :timeout="0">
      <component
        :is="views[owner]"
        :key="owner === 'pvp' ? roomVisit : owner === 'duel' && watchingBots ? watchHash : owner"
      />
      <template #fallback><LoadingScreen /></template>
    </Suspense>
  </main>
  <main v-if="teamReturn" id="main" class="shell" data-page="teams"><TeamsView /></main>
  <PageTurns
    v-if="page !== 'home' && !inTrialAtlas"
    :key="page + String(!!teamReturn)"
    stage
    label="Lật màn hình"
  />
  <LibraryDialog v-for="(item, i) in modal" :key="i" :entry="item" :previous="i > 0" />
  <div id="toast" role="status" :class="{ open: !!toast }">{{ toast }}</div>
</template>
