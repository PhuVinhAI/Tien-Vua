<script setup lang="ts">
import {
  onMounted,
  onBeforeUnmount,
  watchEffect,
  defineAsyncComponent,
  onErrorCaptured,
  ref,
} from 'vue'
import {
  isAcademy,
  linkedLesson,
  page,
  go,
  sections,
  toast,
  show,
  theme,
  modal,
  close,
} from './domain/navigation'
import Icon from './ui/Icon.vue'
import MainNav from './ui/MainNav.vue'
import { syncTeams } from './domain/desk'
import LibraryView from './views/LibraryView.vue'
import RosterView from './views/RosterView.vue'
import SkillsView from './views/SkillsView.vue'
import RulesView from './views/RulesView.vue'
import DeskView from './views/DeskView.vue'
import ManualView from './views/ManualView.vue'
import LibraryDialog from './features/library/LibraryDialog.vue'
const DuelView = defineAsyncComponent(() => import('./views/DuelView.vue'))
const LearnView = defineAsyncComponent(() => import('./views/LearnView.vue'))
const views = {
  learn: LearnView,
  home: LibraryView,
  roster: RosterView,
  skills: SkillsView,
  mix: DeskView,
  duel: DuelView,
  board: ManualView,
  rules: RulesView,
}
const failed = ref(false)
onErrorCaptured((error) => {
  console.error(error)
  failed.value = true
  return false
})
watchEffect(() => {
  document.title = page.value === 'home' ? 'Tiễn Vua' : sections[page.value] + ' · Tiễn Vua'
})
function hash() {
  if (location.hash === '#dau-may') go('duel')
  else if (isAcademy()) go('learn', false, linkedLesson())
}
onMounted(() => {
  window.addEventListener('hashchange', hash)
  window.addEventListener('storage', syncTeams)
})
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', hash)
  window.removeEventListener('storage', syncTeams)
  close()
})
const reload = () => location.reload()
</script>
<template>
  <header :class="{ 'duel-nav': page === 'duel' }">
    <div class="shell headerin">
      <button class="brand" aria-label="Tiễn Vua, trang chính" @click="go('home')">
        <img width="39" height="43" src="./assets/crown.svg" alt="" />
        Tiễn Vua
      </button>
      <MainNav />
      <div class="toptools">
        <button id="themeBtn" class="ghost" aria-label="Chọn giao diện" @click="show('theme')">
          <Icon :name="theme" :size="21" />
        </button>
        <button id="dataBtn" class="ghost" aria-label="Quản lý dữ liệu" @click="show('data')">
          <Icon name="data" />
          <span>Dữ liệu</span>
        </button>
      </div>
    </div>
  </header>
  <main class="shell" id="main" :class="{ 'duel-page': page === 'duel' }">
    <div v-if="failed" role="alert">
      Chưa hiển thị được bàn cờ.
      <button @click="reload">Tải lại</button>
    </div>
    <Suspense v-else>
      <component :is="views[page]" :key="page" />
      <template #fallback><p role="status">Đang xếp bàn cờ…</p></template>
    </Suspense>
  </main>
  <LibraryDialog v-for="(item, i) in modal" :key="i" :entry="item" :previous="i > 0" />
  <div id="toast" role="status" :class="{ open: !!toast }">{{ toast }}</div>
</template>
