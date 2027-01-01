<script setup lang="ts">
import { computed, ref } from 'vue'
import { weatherOf, weatherTypes, type WeatherState } from '../../../core/weather'
import Icon from '../../../ui/Icon.vue'
import Modal from '../../../ui/Modal.vue'
import WeatherMark from './WeatherMark.vue'

const props = defineProps<{ state: WeatherState; compact?: boolean }>()
const open = ref(false)
const weather = computed(() => weatherOf(props.state))
const definition = computed(() => weatherTypes[weather.value])
const title = computed(() => 'Thời tiết · ' + definition.value.name)
</script>

<template>
  <button
    type="button"
    class="weather-badge"
    :class="{ compact }"
    :data-weather="weather"
    :aria-label="title + ' · Xem thông tin'"
    :title="title"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click.stop="open = true"
  >
    <WeatherMark :weather="weather" />
    <span class="weather-label">{{ definition.name }}</span>
    <Icon name="more" :size="12" />
  </button>
  <Modal v-if="open" :title="title" @close="open = false">
    <div class="weather-panel">
      <WeatherMark :weather="weather" />
      <div>
        <strong>Toàn sân</strong>
        <p v-if="!definition.effects.length">Chưa có hiệu ứng thời tiết.</p>
        <ul v-else>
          <li v-for="effect in definition.effects" :key="effect.description">
            {{ effect.description }}
          </li>
        </ul>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
.weather-badge {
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
.weather-badge .ic {
  color: #b7d2e8;
}
.weather-badge.compact {
  --weather-mark-size: 25px;
  flex: none;
  gap: 4px;
  min-height: 31px;
  padding: 1px 7px 1px 3px;
  border-radius: 999px;
  font-size: 12px;
}
@media (max-width: 980px) and (orientation: landscape), (max-width: 499px) {
  .weather-badge.compact {
    --weather-mark-size: 23px;
    min-height: 27px;
  }
}
@media (max-width: 499px) {
  .weather-badge.compact {
    min-width: 33px;
    padding-inline: 3px;
  }
  .compact :is(.weather-label, .ic) {
    display: none;
  }
}
.weather-badge:focus-visible {
  outline: 2px solid #f6da9d;
  outline-offset: 2px;
}
@media (hover: hover) {
  .weather-badge:hover {
    border-color: #e1bd80;
    background: linear-gradient(135deg, #2b4b66, #142942);
  }
}
.weather-panel {
  --weather-mark-size: 44px;
  display: flex;
  align-items: start;
  gap: 12px;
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
