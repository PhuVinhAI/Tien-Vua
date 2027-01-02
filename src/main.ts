import { createApp } from 'vue'
import App from './App.vue'
import './gameStyles'
export { prepareScreen } from './screens'

export function mountGame() {
  return createApp(App).mount('#app')
}
