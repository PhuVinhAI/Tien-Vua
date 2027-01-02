<script setup lang="ts">
import { computed } from 'vue'
import Ability from '../../ui/Ability.vue'
import DetailTabs from '../../ui/DetailTabs.vue'
import type { PieceBadge } from './presentation'

const props = defineProps<{ effects: readonly PieceBadge[]; selected: PieceBadge }>()
const emit = defineEmits<{ select: [id: string] }>()
const tabs = computed(() =>
  props.effects.map((effect) => ({ ...effect, theme: effect.card?.display.theme })),
)
</script>

<template>
  <section class="piece-effects" aria-label="Trạng thái của quân">
    <DetailTabs
      label="Trạng thái"
      :tabs="tabs"
      :selected="selected.id"
      @select="emit('select', $event)"
    >
      <Ability
        v-if="selected.card"
        single
        :r="selected.card.skill"
        :b="selected.card.tier"
        :display="selected.card.display"
      />
      <p v-if="selected.description">{{ selected.description }}</p>
      <dl v-if="selected.facts?.length" class="effect-facts">
        <div v-for="fact in selected.facts" :key="fact.label">
          <dt>{{ fact.label }}</dt>
          <dd>{{ fact.value }}</dd>
        </div>
      </dl>
    </DetailTabs>
  </section>
</template>

<style>
.effect-facts {
  display: block;
  padding: 9px 12px;
  border: 1px solid #47627c;
  border-radius: 4px 12px;
  background: linear-gradient(144deg, #183451, #101d31);
}
.effect-facts > div {
  display: grid;
  grid-template-columns: minmax(70px, 25%) minmax(0, 1fr);
  gap: 12px;
  padding-block: 6px;
}
.effect-facts > div + div {
  border-top: 1px solid #47627c77;
}
.effect-facts dt {
  color: #a4c5da;
}
.effect-facts dd {
  margin: 0;
}

.field-pop button.piece-effect-trigger,
dialog button.piece-effect-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: linear-gradient(150deg, #234b51, #12263c);
  border: 1px solid #8aa499;
  border-radius: 4px 11px;
  color: #f7e6b7;
}
.field-pop button.piece-effect-trigger {
  grid-column: 1 / -1;
  justify-self: center;
  margin-inline: auto;
}
.piece-effect-trigger > span {
  display: inline-grid;
  place-items: center;
  min-width: 17px;
  height: 17px;
  border-radius: 50%;
  background: #102133;
  color: #d0e7df;
  font-size: 11px;
}
</style>
