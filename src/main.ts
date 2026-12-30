import { createApp } from 'vue'
import App from './App.vue'
import './css/app.css'
import './css/arena.css'
import './css/depth.css'
import './css/seals.css'
import './css/teams.css'
import './css/mobile.css'
import './css/court.css'
import './css/battle.css'
import './css/controls.css'
import './css/formation.css'
import './css/vanHai.css'
import './css/harbor.css'

// Keep the shared battle styles together with the base styles so the first
// dialog cannot render without its layout during a route chunk update.
import './features/duel/duelOptions.css'
import './features/duel/pocketCourt.css'
import './features/duel/arenaTheme.css'
import './features/duel/zones.css'

import './css/realm.css'
import './css/palace.css'
import './css/imperial.css'
import './css/filters.css'
export { prepareScreen } from './screens'

export function mountGame() {
  return createApp(App).mount('#app')
}
