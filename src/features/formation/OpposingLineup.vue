<script setup lang="ts">
import { by, group } from '../../domain/catalog'
import Insignia from '../../ui/Insignia.vue'
import Relic from '../../ui/Relic.vue'
import VanHaiMark from '../../ui/VanHaiMark.vue'

withDefaults(
  defineProps<{
    ids: readonly string[]
    title?: string
    headingId?: string
    seat?: 'P' | 'Q'
    relic?: string
  }>(),
  { title: 'Đội đối thủ', headingId: 'opposing-title', relic: 'teams' },
)
</script>

<template>
  <section class="opposing" :data-team="seat ?? 'Q'" :aria-labelledby="headingId">
    <div class="opposing-head">
      <h3 :id="headingId">
        <Relic :name="relic" />
        {{ title }}
      </h3>
      <span v-if="seat" class="opposing-seat van-hai-seat" role="img" :aria-label="'Phe ' + seat">
        <VanHaiMark kind="seat" />
        {{ seat }}
      </span>
    </div>
    <ol class="opposing-list" role="list" :aria-labelledby="headingId">
      <li v-for="(id, i) in ids" :key="id">
        <span class="opposing-id">{{ i + 1 }}</span>
        <Insignia :id="id" :king="by(id).king" :class="group(by(id).set).style" />
        <strong>{{ by(id).name }}</strong>
      </li>
    </ol>
    <p v-if="$slots.default" class="opposing-note"><slot /></p>
  </section>
</template>

<style scoped>
.opposing {
  container-type: inline-size;
  min-width: 0;
  display: grid;
  gap: 7px;
  padding: clamp(8px, 1vw, 12px);
  border: 1px solid #bd9862;
  border-radius: 14px 5px;
  background:
    radial-gradient(
      ellipse at top right,
      color-mix(in srgb, var(--badge) 18%, transparent),
      transparent 66%
    ),
    linear-gradient(155deg, #19354ae0, #0a1b30d9 78%),
    url('../../assets/van-hai-river.svg') center / cover;
  box-shadow:
    inset 0 0 0 2px #09162d,
    inset 0 0 0 3px #d9b77a33;
}
.opposing-head,
.opposing-head h3 {
  display: flex;
  align-items: center;
  gap: 7px;
}
.opposing-head {
  justify-content: space-between;
  padding: 0 2px 6px;
  border-bottom: 1px solid #d0ae7159;
}
.opposing-head h3 {
  margin: 0;
  color: #ffe3a9;
  font: 700 clamp(15px, 1.5vw, 19px) / 1.2 var(--serif);
}
.opposing-head .relic {
  width: 27px;
  height: 27px;
  flex: none;
}
.opposing-seat {
  --mark-stone: color-mix(in srgb, var(--badge) 43%, #13253c);
  flex: none;
  width: 32px;
  color: #fff1c6;
  font: 700 17px/1 var(--serif);
  text-shadow: 0 1px 2px #061124;
}
.opposing-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 5px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.opposing-list li {
  position: relative;
  display: grid;
  grid-template-columns: 18px 28px minmax(0, 1fr);
  align-items: center;
  gap: 4px;
  padding: 4px 5px;
  min-height: 43px;
  border: 1px solid #c29b606b;
  border-radius: 8px 3px;
  background: linear-gradient(150deg, #1b364c, #0b1b32 76%);
  color: #fff0d3;
}
.opposing-id {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border: 1px solid #a48458;
  border-radius: 5px 2px;
  background: #101e31;
  color: #f7d698;
  font:
    800 11px/1 Nunito,
    sans-serif;
}
.opposing-list .insignia {
  width: 100%;
  height: auto;
  filter: drop-shadow(0 2px 1px #050d20);
}
.opposing-list strong {
  font: 700 clamp(12px, 1.15vw, 15px) / 1.2 var(--serif);
  overflow-wrap: anywhere;
}
.opposing-note {
  margin: 0;
  color: #c5d8e8;
  font-size: clamp(13px, 1.15vw, 15px);
  line-height: 1.4;
}
@container (min-width: 350px) {
  .opposing-list {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .opposing-list li {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto 1fr;
    justify-items: center;
    align-items: start;
    text-align: center;
    padding: 5px;
  }
  .opposing-list .insignia {
    width: 36px;
  }
  .opposing-id {
    position: absolute;
    top: 4px;
    left: 4px;
  }
  .opposing-list strong {
    text-wrap: balance;
  }
}
</style>
