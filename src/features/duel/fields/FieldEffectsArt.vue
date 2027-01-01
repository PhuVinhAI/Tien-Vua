<script setup lang="ts">
import type { FieldEffect, FieldEffectId } from '../../../core/fieldEffects'
import type { Component } from 'vue'
import FloodArt from './FloodArt.vue'

defineProps<{ fields: readonly FieldEffect[]; still?: boolean }>()

const artwork = { flood: FloodArt } satisfies Record<FieldEffectId, Component>
</script>

<template>
  <div class="field-art" aria-hidden="true">
    <Transition v-for="(Art, id) in artwork" :key="id" :name="id">
      <component
        v-if="fields.some((field) => field.id === id)"
        :is="Art"
        :data-field="id"
        :still="still"
      />
    </Transition>
  </div>
</template>

<style scoped>
.field-art {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.field-art > svg {
  display: block;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
</style>
