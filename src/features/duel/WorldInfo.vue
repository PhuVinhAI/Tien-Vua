<script setup lang="ts">
import { computed, ref } from 'vue'
import { stormOf, weatherOf, weatherTypes, type WeatherState } from '../../core/weather'
import DetailTabs from '../../ui/DetailTabs.vue'
import Icon from '../../ui/Icon.vue'
import Modal from '../../ui/Modal.vue'
import WeatherMark from './weather/WeatherMark.vue'

const props = defineProps<{
  state: Pick<WeatherState, 'weather' | 'storm'>
  compact?: boolean
  highlight?: boolean
}>()
const open = ref(false)
const tabs = [{ id: 'weather', label: 'Thời tiết' }]
const selected = ref(tabs[0].id)
const weather = computed(() => weatherOf(props.state))
const storm = computed(() => stormOf(props.state))
const definition = computed(() => weatherTypes[weather.value])
const owner = computed(() => (storm.value?.owner === 1 ? 'Q' : 'P'))
const forecast = computed(() =>
  storm.value ? 'Phe ' + owner.value + ' gọi · Còn ' + storm.value.remaining + ' nhịp' : '',
)
</script>

<template>
  <button
    type="button"
    class="world-badge"
    :class="{ compact, 'study-glow': highlight }"
    :data-weather="weather"
    aria-label="Thế giới"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click.stop="open = true"
  >
    <span class="world-mark"><Icon name="world" :size="16" /></span>
    <span class="world-label">Thế giới</span>
    <span v-if="storm" class="storm-count" aria-hidden="true">
      {{ owner }}·{{ storm.remaining }}
    </span>
    <Icon class="world-arrow" name="more" :size="12" />
  </button>
  <Modal v-if="open" title="Thế giới" @close="open = false">
    <DetailTabs
      label="Thông tin thế giới"
      :tabs="tabs"
      :selected="selected"
      @select="selected = $event"
    >
      <template #icon="{ tab }">
        <WeatherMark v-if="tab.id === 'weather'" :weather="weather" />
      </template>
      <div v-if="selected === 'weather'" class="weather-panel" :data-weather="weather">
        <WeatherMark :weather="weather" />
        <div>
          <h3>{{ definition.name }}</h3>
          <strong>{{ forecast || 'Toàn sân' }}</strong>
          <p v-if="!definition.effects.length">Chưa có hiệu ứng thời tiết.</p>
          <ul v-else>
            <li v-for="effect in definition.effects" :key="effect.description">
              {{ effect.description }}
            </li>
          </ul>
        </div>
      </div>
    </DetailTabs>
  </Modal>
</template>

<style scoped>
.world-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  min-width: 44px;
  padding: 3px 11px 3px 5px;
  border: 1px solid #8b805f;
  border-radius: 9px;
  color: #ffe7b1;
  background: linear-gradient(135deg, #203d56, #101f34);
  box-shadow: inset 0 0 0 2px #101f3488;
  font-size: 13px;
  font-weight: 750;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
}
.world-mark {
  display: grid;
  place-items: center;
  width: 25px;
  height: 25px;
  flex: none;
  border: 1px solid #bda874;
  border-radius: 50%;
  color: #c7e3e9;
  background: radial-gradient(circle at 35% 30%, #33576b, #12263c 74%);
}
.storm-count {
  flex: none;
  padding: 3px 4px;
  border-radius: 4px;
  color: #d9fdff;
  background: #102d48;
  font-variant-numeric: tabular-nums;
}
.world-badge.compact {
  flex: none;
  gap: 4px;
  min-height: 31px;
  padding: 1px 7px 1px 3px;
  border-radius: 999px;
  font-size: 12px;
}
@media (max-width: 980px), (max-height: 559px), (orientation: portrait), (pointer: coarse) {
  .world-badge.compact {
    min-height: 27px;
    min-width: 33px;
    padding-inline: 3px;
  }
  .compact :is(.world-arrow, .world-label, .storm-count) {
    display: none;
  }
  .compact .world-mark {
    width: 20px;
    height: 20px;
  }
}
.world-badge:focus-visible {
  outline: 2px solid #f6da9d;
  outline-offset: 2px;
}
@media (hover: hover) {
  .world-badge:hover {
    border-color: #e1bd80;
    background: linear-gradient(135deg, #2b4b66, #142942);
  }
}
.weather-panel {
  --weather-mark-size: 44px;
  display: flex;
  align-items: start;
  gap: 12px;
  padding: 14px;
  border: 1px solid #617c91;
  border-radius: 4px 16px;
  background: linear-gradient(146deg, #214258, #0d1e34 76%);
}
.weather-panel h3 {
  margin: 0 0 4px;
  color: #ffe5b1;
  font: 700 23px / 1.2 var(--serif, Georgia, serif);
}
.weather-panel p,
.weather-panel ul {
  margin: 4px 0 0;
  line-height: 1.45;
}
.weather-panel ul {
  padding-inline-start: 1.15em;
}
</style>
